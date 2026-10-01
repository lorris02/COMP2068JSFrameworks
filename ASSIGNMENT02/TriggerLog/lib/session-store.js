const session = require('express-session');

class DemoSessionStore extends session.Store {
  constructor(limit = 1000) {
    super();
    this.limit = limit;
    this.records = new Map();
  }
  get(id, callback) {
    const record = this.records.get(id);
    if (!record || record.expires <= Date.now()) {
      this.records.delete(id);
      return queueMicrotask(() => callback(null, null));
    }
    queueMicrotask(() => callback(null, JSON.parse(record.data)));
  }
  set(id, value, callback = () => {}) {
    for (const [key, record] of this.records) {
      if (record.expires <= Date.now()) this.records.delete(key);
    }
    if (!this.records.has(id) && this.records.size >= this.limit) {
      this.records.delete(this.records.keys().next().value);
    }
    this.records.set(id, {
      data: JSON.stringify(value),
      expires: value.cookie?.expires ? new Date(value.cookie.expires).getTime() : Date.now() + 7200000
    });
    queueMicrotask(() => callback(null));
  }
  destroy(id, callback = () => {}) {
    this.records.delete(id);
    queueMicrotask(() => callback(null));
  }
  touch(id, value, callback = () => {}) {
    const record = this.records.get(id);
    if (record) record.expires = new Date(value.cookie.expires).getTime();
    queueMicrotask(() => callback(null));
  }
}
module.exports = DemoSessionStore;
