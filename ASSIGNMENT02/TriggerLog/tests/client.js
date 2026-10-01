const assert = require('node:assert/strict');
class Client {
  constructor(base, authorization) { this.base = base; this.cookie = ''; this.authorization = authorization; }
  async request(path, fields, extra = {}) {
    const headers = { ...extra };
    if (this.cookie) headers.Cookie = this.cookie;
    if (this.authorization) headers.Authorization = this.authorization;
    let body;
    if (fields) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      body = new URLSearchParams(fields);
    }
    const response = await fetch(this.base + path, { method: fields ? 'POST' : 'GET', body, headers, redirect: 'manual' });
    const cookie = response.headers.get('set-cookie');
    if (cookie) this.cookie = cookie.split(';')[0];
    return { status: response.status, body: await response.text(), headers: response.headers };
  }
  async token(path = '/logs/new') {
    const response = await this.request(path);
    assert.equal(response.status, 200);
    const match = response.body.match(/name="csrfToken" value="([^"]+)"/);
    assert.ok(match, 'CSRF field is present');
    return match[1];
  }
}
module.exports = Client;
