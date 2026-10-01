require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var hbs = require('hbs');

// Register Handlebars helpers first so routes can find them
hbs.registerHelper('formatDate', function(date) {
  if (!date) return '';
  var d = new Date(date);
  return d.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

hbs.registerHelper('formatDateInput', function(date) {
  if (!date) return '';
  var d = new Date(date);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().substring(0,10);
});

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var logsRouter = require('./routes/logs');
const mongoose = require('mongoose');
var methodOverride = require('method-override');
const session = require('express-session');
const crypto = require('node:crypto');
const DemoSessionStore = require('./lib/session-store');

var app = express();
app.locals.databaseMode = process.env.APP_MODE === 'database';
if (process.env.APP_MODE && !['demo', 'database'].includes(process.env.APP_MODE)) throw new Error('Invalid APP_MODE.');
if (app.locals.databaseMode) {
  if (!process.env.MONGODB_URI || !process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    throw new Error('Private database mode requires database, administrator, and session configuration.');
  }
  mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .catch(() => console.error('Database connection unavailable.'));
}
app.set('trust proxy', 1);
app.get('/health', (req, res) => {
  const ready = !app.locals.databaseMode || mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' });
});

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: true, limit: '64kb', parameterLimit: 500 }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));

app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false, saveUninitialized: false,
  store: new DemoSessionStore(),
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === '1', maxAge: 7200000 }
}));
app.disable('x-powered-by');
app.use(function(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (app.locals.databaseMode) {
    const encoded = (req.headers.authorization || '').match(/^Basic ([A-Za-z0-9+/=]+)$/i);
    const value = encoded ? Buffer.from(encoded[1], 'base64').toString('utf8') : '';
    const separator = value.indexOf(':');
    const equal = (a, b) => {
      const left = Buffer.from(a), right = Buffer.from(b);
      return left.length === right.length && crypto.timingSafeEqual(left, right);
    };
    if (separator < 0 || !equal(value.slice(0, separator), process.env.ADMIN_USERNAME)
        || !equal(value.slice(separator + 1), process.env.ADMIN_PASSWORD)) {
      res.setHeader('WWW-Authenticate', 'Basic realm="TriggerLog", charset="UTF-8"');
      return res.status(401).send('Administrator sign-in required.');
    }
  }
  req.session.csrfToken ||= crypto.randomBytes(32).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;
  res.locals.demoMode = !app.locals.databaseMode;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const token = req.body?.csrfToken;
    if (typeof token !== 'string' || token !== req.session.csrfToken) {
      return res.status(403).send('This form has expired. Reload the page and try again.');
    }
  }
  next();
});

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/logs', logsRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.status && err.status < 500 ? err.message : 'The request could not be completed. Please try again.';
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
