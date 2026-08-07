var express = require('express');
var router = express.Router();
var Log = require('../models/Log');

// Home page with stats
router.get('/', async function(req, res, next) {
  try {
    var totalEntries = await Log.countDocuments();
    res.render('index', { 
      title: 'TriggerLog - Food Sensitivity Tracker',
      totalEntries: totalEntries
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;