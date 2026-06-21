## Tech Stack

- Framework: Express.js ~4.16.1
- Templating engine: Handlebars via `hbs` ~4.0.4
- HTTP utilities and middleware:
  - `express` ~4.16.1
  - `morgan` ~1.9.1
  - `cookie-parser` ~1.4.4
  - `http-errors` ~1.6.3
  - `debug` ~2.6.9
- Project layout:
  - `app.js` entry point
  - `bin/www` server bootstrap
  - `public/` static assets (`images/`, `javascripts/`, `stylesheets/`)
  - `routers/` route definitions
  - `views/` Handlebars templates (`.hbs` files)
  - `.github/` repository metadata and Copilot config

## Project Structure

- `app.js`: main Express application setup and middleware configuration
- `bin/www`: HTTP server startup script
- `routers/index.js`: primary route definitions and route handling
- `views/`: Handlebars templates for rendered pages
  - `layout.hbs`: main layout wrapper
  - `index.hbs`: home page template
  - `about.hbs`: about page template
  - `contact.hbs`: contact page template
  - `projects.hbs`: projects page template
  - `error.hbs`: error page template
- `public/`: static assets served by Express
  - `images/`: image assets
  - `javascripts/`: client-side JavaScript files
  - `stylesheets/`: CSS stylesheets (including `style.css`)

