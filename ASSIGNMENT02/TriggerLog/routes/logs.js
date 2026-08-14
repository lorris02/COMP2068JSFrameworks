var express = require('express');
var router = express.Router();
var Log = require('../models/Log');

router.get('/', async function(req, res, next) {
  try {
    const logs = await Log.find().sort({ date: -1 }).lean();
    res.render('logs', { logs: logs });
  } catch (err) {
    next(err);
  }
});

router.get('/new', function(req, res, next) {
  res.render('log-form', { 
    title: 'New Entry - TriggerLog',
    log: null
  });
});

router.post('/', async function(req, res, next) {
  try {
    const { date, mealTime, notes } = req.body;

    const foods = (Array.isArray(req.body.foods) ? req.body.foods : [])
      .filter(f => f && f.name && f.name.trim() !== '');

    const symptoms = (Array.isArray(req.body.symptoms) ? req.body.symptoms : [])
      .filter(s => s && s.name && s.name.trim() !== '')
      .map(s => ({ ...s, severity: Number(s.severity) || 1 }));

    const log = new Log({ 
      date: date || new Date(), 
      mealTime, 
      notes, 
      foods, 
      symptoms 
    });

    await log.save();
    res.redirect('/logs');
  } catch (err) {
    next(err);
  }
});

router.get('/search', async function(req, res, next) {
  try {
    const query = req.query.q;
    let results = [];

    if (query && query.trim() !== '') {
      results = await Log.find({
        $or: [
          { 'foods.name': { $regex: query, $options: 'i' } },
          { 'symptoms.name': { $regex: query, $options: 'i' } },
          { mealTime: { $regex: query, $options: 'i' } }
        ]
      }).sort({ date: -1 }).lean();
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

router.put('/:id', async function(req, res, next) {
  try {
    const { date, mealTime, notes } = req.body;

    const foods = (Array.isArray(req.body.foods) ? req.body.foods : [])
      .filter(f => f && f.name && f.name.trim() !== '');

    const symptoms = (Array.isArray(req.body.symptoms) ? req.body.symptoms : [])
      .filter(s => s && s.name && s.name.trim() !== '')
      .map(s => ({ ...s, severity: Number(s.severity) || 1 }));

    const updatedData = { 
      date: date || new Date(), 
      mealTime, 
      notes, 
      foods, 
      symptoms 
    };

    await Log.findByIdAndUpdate(req.params.id, updatedData, { new: true, runValidators: true });
    res.redirect('/logs');
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async function(req, res, next) {
  try {
    await Log.findByIdAndDelete(req.params.id);
    res.redirect('/logs');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
