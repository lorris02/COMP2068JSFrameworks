require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var logsRouter = require('./routes/logs');
const mongoose = require('mongoose');
var methodOverride = require('method-override');

// Connect to MongoDB using either local host or cluster
//couldnt set up the cluster earlier so i used local host set up
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/triggerlog', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})

  .then(() => console.log('MongoDB connected!'))
  .catch(err => console.log('MongoDB error:', err));
var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/logs', logsRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

// Register Handlebars helper for date formatting
var hbs = require('hbs');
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

module.exports = app;
