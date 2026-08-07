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

// Show a single log entry
router.get('/:id', async function(req, res, next) {
  try {
    var log = await Log.findById(req.params.id).lean();
    res.render('log-detail', { 
      title: 'Entry Details - TriggerLog',
      log: log
    });
  } catch (err) {
    next(err);
  }
});

// Show edit form
router.get('/:id/edit', async function(req, res, next) {
  try {
    var log = await Log.findById(req.params.id).lean();
    res.render('log-form', { 
      title: 'Edit Entry - TriggerLog',
      log: log
    });
  } catch (err) {
    next(err);
  }
});

// Update a log entry
router.put('/:id', async function(req, res, next) {
  try {
    await Log.findByIdAndUpdate(req.params.id, req.body);
    res.redirect('/logs');
  } catch (err) {
    next(err);
  }
});

// Delete a log entry
router.delete('/:id', async function(req, res, next) {
  try {
    await Log.findByIdAndDelete(req.params.id);
    res.redirect('/logs');
  } catch (err) {
    next(err);
  }
});

// Search logs
router.get('/search', async function(req, res, next) {
  try {
    var query = req.query.q;
    var results = [];
    
    if (query) {
      results = await Log.fuzzySearch(query);
    }
    
    res.render('search-results', {
      title: 'Search Results - TriggerLog',
      query: query,
      results: results
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;