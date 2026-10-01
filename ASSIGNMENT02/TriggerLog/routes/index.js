const express = require('express');
const router = express.Router();
const storage = require('../lib/storage');
router.get('/', async (req, res, next) => {
  try {
    res.render('index', { title: 'TriggerLog - Food and Symptom Journal', totalEntries: await storage(req).count() });
  } catch (error) { next(error); }
});
module.exports = router;
