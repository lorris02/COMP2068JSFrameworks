# TriggerLog

A food and symptom journal built with Node.js, Express, Handlebars, and MongoDB.

## Features

- Create, edit, and delete dated journal entries
- Record foods, symptoms, severity, and notes
- Search recent entries using literal text
- Validate dates and severity on the server
- Public demo with fictional entries isolated by browser session
- Private MongoDB mode with administrator sign-in

## Run locally

```sh
npm ci
COOKIE_SECURE=0 npm start
```

Demo mode is the default and requires no database. Demo sessions expire after two hours, allow 50 entries each, and reset on server restart. The server retains at most 1,000 temporary sessions.

For private storage, set `APP_MODE=database`, `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a random `SESSION_SECRET`. Use HTTPS and `COOKIE_SECURE=1` on hosting. The list and search cover the latest 100 entries.

```sh
npm test
```
