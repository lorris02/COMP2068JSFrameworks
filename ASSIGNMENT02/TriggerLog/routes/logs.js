const express = require('express');
const router = express.Router();
const storage = require('../lib/storage');
const { validate } = require('../lib/validation');
const createError = require('http-errors');

router.param('id', (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) return next(createError(400, 'Invalid entry ID.'));
  next();
});
router.get('/', async (req, res, next) => {
  try { res.render('logs', { title: 'Entries - TriggerLog', logs: await storage(req).list() }); }
  catch (error) { next(error); }
});
router.get('/new', (req, res) => res.render('log-form', { title: 'New Entry - TriggerLog', editing: false }));
router.get('/search', async (req, res, next) => {
  try {
    if (req.query.q != null && typeof req.query.q !== 'string') throw createError(400, 'Use a text search.');
    const query = (req.query.q || '').trim();
    if (query.length > 100) throw createError(400, 'Use up to 100 characters for search.');
    const needle = query.toLowerCase();
    const results = query ? (await storage(req).list()).filter(log =>
      [log.mealTime, ...log.foods.map(f => f.name), ...log.symptoms.map(s => s.name)].some(value => value.toLowerCase().includes(needle))) : [];
    res.render('search-results', { title: 'Search - TriggerLog', query, results });
  } catch (error) { next(error); }
});
router.get('/:id/edit', async (req, res, next) => {
  try {
    const log = await storage(req).find(req.params.id);
    if (!log) throw createError(404, 'Entry not found.');
    res.render('log-form', { title: 'Edit Entry - TriggerLog', log, editing: true });
  } catch (error) { next(error); }
});
async function save(req, res, next) {
  const editing = req.method === 'PUT';
  let value;
  try { value = validate(req.body); }
  catch (error) {
    return res.status(400).render('log-form', {
      title: (editing ? 'Edit' : 'New') + ' Entry - TriggerLog', error: error.message, editing,
      log: { ...req.body, _id: editing ? req.params.id : undefined }
    });
  }
  try {
    if (editing) {
      if (!await storage(req).update(req.params.id, value)) throw createError(404, 'Entry not found.');
    } else {
      await storage(req).create(value);
    }
    res.redirect(303, '/logs');
  } catch (error) { next(error); }
}
router.post('/', save);
router.put('/:id', save);
router.delete('/:id', async (req, res, next) => {
  try {
    if (!await storage(req).remove(req.params.id)) throw createError(404, 'Entry not found.');
    res.redirect(303, '/logs');
  } catch (error) { next(error); }
});
module.exports = router;
