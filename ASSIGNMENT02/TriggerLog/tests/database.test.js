const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const Client = require('./client');
const enabled = Boolean(process.env.TEST_MONGODB_URI);
let server, base, mongoose;
before(async () => {
  if (!enabled) return;
  process.env.APP_MODE = 'database';
  process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
  process.env.ADMIN_USERNAME = 'test-admin';
  process.env.ADMIN_PASSWORD = crypto.randomBytes(24).toString('hex');
  process.env.SESSION_SECRET = crypto.randomBytes(32).toString('hex');
  process.env.COOKIE_SECURE = '0';
  const app = require('../app');
  mongoose = require('mongoose');
  await mongoose.connection.asPromise?.() || await new Promise((resolve, reject) => {
    if (mongoose.connection.readyState === 1) return resolve();
    mongoose.connection.once('open', resolve).once('error', reject);
  });
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) { server.closeAllConnections(); server.close(); }
  if (mongoose) await mongoose.disconnect();
});
test('private MongoDB access and persistence', { skip: !enabled }, async t => {
  const anonymous = new Client(base);
  const authorization = 'Basic ' + Buffer.from(process.env.ADMIN_USERNAME + ':' + process.env.ADMIN_PASSWORD).toString('base64');
  const admin = new Client(base, authorization), other = new Client(base, authorization);
  let id;
  await t.test('health endpoint is ready', async () => assert.equal((await anonymous.request('/health')).status, 200));
  for (const path of ['/', '/logs', '/logs/new', '/logs/search']) {
    await t.test('administrator required for ' + path, async () => assert.equal((await anonymous.request(path)).status, 401));
  }
  await t.test('wrong password rejected', async () => assert.equal((await new Client(base, 'Basic ' + Buffer.from('test-admin:wrong').toString('base64')).request('/logs')).status, 401));
  const token = await admin.token();
  const fields = { date: '2026-09-30', mealTime: 'Lunch', 'foods[0][name]': 'Private test entry', csrfToken: token };
  await t.test('administrator creates entry', async () => assert.equal((await admin.request('/logs', fields)).status, 303));
  const body = (await admin.request('/logs')).body;
  id = [...body.matchAll(/href="\/logs\/([a-f0-9]{24})\/edit"/g)][0][1];
  await t.test('entry persists across authenticated sessions', async () => assert.match((await other.request('/logs')).body, /Private test entry/));
  await t.test('anonymous mutation blocked', async () => assert.equal((await anonymous.request('/logs/' + id + '?_method=DELETE', { csrfToken: token })).status, 401));
  await t.test('invalid change does not replace entry', async () => {
    assert.equal((await admin.request('/logs/' + id + '?_method=PUT', { ...fields, mealTime: 'Invalid' })).status, 400);
    assert.match((await admin.request('/logs')).body, /Private test entry/);
  });
  await t.test('administrator deletes entry', async () => assert.equal((await admin.request('/logs/' + id + '?_method=DELETE', { csrfToken: token })).status, 303));
  await t.test('deleted entry is absent', async () => assert.doesNotMatch((await other.request('/logs')).body, /Private test entry/));
});
