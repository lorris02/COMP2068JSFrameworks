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
  return d.toISOString().substring(0,10);
});

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var logsRouter = require('./routes/logs');
const mongoose = require('mongoose');
var methodOverride = require('method-override');
const Log = require('./models/Log');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/triggerlog', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('MongoDB connected!'))
  .catch(err => console.log('MongoDB error:', err));

var app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));

app.use(function(req, res, next) {
  console.log('[REQ]', req.method, req.originalUrl);
  next();
});

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/logs', logsRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
