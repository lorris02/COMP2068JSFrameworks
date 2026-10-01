const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const Client = require('./client');
process.env.APP_MODE = 'demo';
process.env.COOKIE_SECURE = '0';
const app = require('../app');
let server, base;
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => { server.closeAllConnections(); server.close(); });

test('demo journal lifecycle and session isolation', async t => {
  const a = new Client(base), b = new Client(base);
  let token, id;
  const fields = { date: '2026-09-30', mealTime: 'Lunch', 'foods[0][name]': 'Toast [sample]', 'symptoms[0][name]': 'Fictional headache', 'symptoms[0][severity]': '2', notes: '<script>sample</script>' };
  await t.test('healthy without MongoDB', async () => assert.equal((await a.request('/health')).status, 200));
  await t.test('fictional demo is labelled', async () => assert.match((await a.request('/logs')).body, /fictional examples/));
  await t.test('create requires CSRF', async () => assert.equal((await a.request('/logs', fields)).status, 403));
  token = await a.token();
  await t.test('session cookie is HttpOnly and SameSite', async () => {
    const client = new Client(base);
    const response = await client.request('/logs/new');
    assert.match(response.headers.get('set-cookie'), /HttpOnly/i);
    assert.match(response.headers.get('set-cookie'), /SameSite=Lax/i);
    assert.equal(response.headers.get('x-powered-by'), null);
  });
  for (const severity of ['0', '11', '1.5', '']) {
    await t.test('reject severity ' + JSON.stringify(severity), async () => assert.equal((await a.request('/logs', { ...fields, csrfToken: token, 'symptoms[0][severity]': severity })).status, 400));
  }
  await t.test('reject nonexistent calendar date without crashing', async () => assert.equal((await a.request('/logs', { ...fields, csrfToken: token, date: '2026-02-30' })).status, 400));
  await t.test('reject unknown meal time', async () => assert.equal((await a.request('/logs', { ...fields, csrfToken: token, mealTime: 'Unknown' })).status, 400));
  await t.test('preserve invalid form content', async () => assert.match((await a.request('/logs', { ...fields, csrfToken: token, 'symptoms[0][severity]': '11' })).body, /Toast \[sample\]/));
  await t.test('create valid entry', async () => assert.equal((await a.request('/logs', { ...fields, csrfToken: token })).status, 303));
  const body = (await a.request('/logs')).body;
  id = [...body.matchAll(/href="\/logs\/([a-f0-9]{24})\/edit"/g)][0][1];
  await t.test('output is escaped', async () => { assert.match(body, /&lt;script&gt;sample&lt;\/script&gt;/); assert.doesNotMatch(body, /<script>sample<\/script>/); });
  await t.test('another session cannot read entry', async () => assert.doesNotMatch((await b.request('/logs')).body, /Toast \[sample\]/));
  await t.test('another session cannot open entry', async () => assert.equal((await b.request('/logs/' + id + '/edit')).status, 404));
  const bToken = await b.token();
  await t.test('another session cannot delete entry', async () => assert.equal((await b.request('/logs/' + id + '?_method=DELETE', { csrfToken: bToken })).status, 404));
  await t.test('malformed entry IDs return 400', async () => assert.equal((await a.request('/logs/bad/edit')).status, 400));
  await t.test('missing entries return 404', async () => assert.equal((await a.request('/logs/000000000000000000000000/edit')).status, 404));
  await t.test('search treats regex syntax as literal text', async () => {
    const response = await a.request('/logs/search?q=%5B');
    assert.equal(response.status, 200);
    assert.match(response.body, /Toast \[sample\]/);
  });
  await t.test('object search input returns 400', async () => assert.equal((await a.request('/logs/search?q[x]=bad')).status, 400));
  await t.test('long search input returns 400', async () => assert.equal((await a.request('/logs/search?q=' + 'a'.repeat(101))).status, 400));
  await t.test('edit requires CSRF', async () => assert.equal((await a.request('/logs/' + id + '?_method=PUT', fields)).status, 403));
  await t.test('edit valid entry', async () => assert.equal((await a.request('/logs/' + id + '?_method=PUT', { ...fields, csrfToken: token, 'foods[0][name]': 'Updated sample' })).status, 303));
  await t.test('edited content appears', async () => assert.match((await a.request('/logs')).body, /Updated sample/));
  await t.test('GET cannot delete entry', async () => assert.equal((await a.request('/logs/' + id + '?_method=DELETE')).status, 404));
  await t.test('delete requires CSRF', async () => assert.equal((await a.request('/logs/' + id + '?_method=DELETE', {})).status, 403));
  await t.test('delete valid entry', async () => assert.equal((await a.request('/logs/' + id + '?_method=DELETE', { csrfToken: token })).status, 303));
  await t.test('deleted entry is gone', async () => assert.equal((await a.request('/logs/' + id + '/edit')).status, 404));
});
