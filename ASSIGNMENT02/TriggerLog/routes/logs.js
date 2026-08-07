// Bring in express and the Log model
var express = require('express');
var router = express.Router();
var Log = require('../models/Log');

// Show all logs
router.get('/', async function(req, res, next) {
  try {
    var logs = await Log.find().sort({ date: -1 }).lean();
    res.render('logs', { 
      title: 'All Entries - TriggerLog',
      logs: logs
    });
  } catch (err) {
    next(err);
  }
});

// Show the form to create a new log
router.get('/new', function(req, res, next) {
  res.render('log-form', { 
    title: 'New Entry - TriggerLog',
    log: null
  });
});

// Save a new log to the database
router.post('/', async function(req, res, next) {
  try {
    var log = new Log(req.body);
    await log.save();
    res.redirect('/logs');
  } catch (err) {
    next(err);
  }
});

module.exports = router;