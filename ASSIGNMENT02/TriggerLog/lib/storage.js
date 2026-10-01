const crypto = require('node:crypto');
const Log = require('../models/Log');

function records(req) {
  if (!req.session.logs) {
    req.session.logs = [{
      _id: crypto.randomBytes(12).toString('hex'), date: '2026-01-15',
      mealTime: 'Breakfast', foods: [{ name: 'Sample oatmeal', quantity: 'One bowl' }],
      symptoms: [{ name: 'Sample observation', severity: 2 }], notes: 'Fictional example entry.'
    }];
  }
  return req.session.logs;
}
module.exports = function storage(req) {
  if (req.app.locals.databaseMode) {
    return {
      list: () => Log.find().sort({ date: -1 }).limit(100).lean(),
      find: id => Log.findById(id).lean(),
      create: value => Log.create(value),
      update: (id, value) => Log.findByIdAndUpdate(id, value, { new: true, runValidators: true }).lean(),
      remove: id => Log.findByIdAndDelete(id).lean(),
      count: () => Log.countDocuments()
    };
  }
  return {
    list: async () => [...records(req)].sort((a, b) => new Date(b.date) - new Date(a.date)),
    find: async id => records(req).find(item => item._id === id) || null,
    create: async value => {
      if (records(req).length >= 50) {
        const error = new Error('The demo allows 50 entries. Delete an entry before adding another.');
        error.status = 400;
        throw error;
      }
      const item = { ...value, _id: crypto.randomBytes(12).toString('hex') };
      records(req).push(item);
      return item;
    },
    update: async (id, value) => {
      const index = records(req).findIndex(item => item._id === id);
      if (index < 0) return null;
      req.session.logs[index] = { ...value, _id: id };
      return req.session.logs[index];
    },
    remove: async id => {
      const index = records(req).findIndex(item => item._id === id);
      if (index < 0) return null;
      return req.session.logs.splice(index, 1)[0];
    },
    count: async () => records(req).length
  };
};
