# Copilot Instructions 

## Main Objective
Build a 4-page personal portfolio site (Home, About Me, Projects, Contact Me) using
Express.js and the Handlebars (HBS) templating engine, following the Express Generator
project structure.

## Rules
1. Only one router object is allowed: `routers/index.js`. All 4 page routes must be
   defined there.
2. All views must live in the `views/` folder. Each page is a separate `.hbs` file.
3. `layout.hbs` holds the shared header, navigation, and footer — CSS links and the
   Bootstrap CDN reference belong here, not in individual page views.
4. The footer must link to my GitHub (https://github.com/lorris02) and LinkedIn
   (https://www.linkedin.com/in/jonathanilori/).
5. Use Bootstrap 5 for layout and components — no other CSS frameworks.
6. Keep the code beginner-appropriate: plain Express/HBS/Bootstrap patterns, no advanced
   build tooling, no custom Handlebars helpers.

## Personal Brand Customization
Theme: "Engineering Blueprint" — reflects my interest in building bots, automation, and
technical systems.

- **Colors:**
  - Background (navy): #0F2942
  - Header/footer (deep navy): #0A1F33
  - Grid lines: #1B3A56
  - Primary accent (cyan): #4FD1C5
  - Secondary accent (amber): #F2A65A
  - Text (light): #E8EEF4
  - Muted text: #93A9C0
- **Fonts:**
  - Headings: 'Space Grotesk' (Google Fonts)
  - Body text: 'Inter' (Google Fonts)
  - Labels/dat
  a/utility text: 'IBM Plex Mono' (Google Fonts)
- **Style notes:** subtle grid-line background pattern, project cards styled like
  numbered technical spec sheets, monospace labels for metadata (status, stack).
  Keep it clean and professional, not cluttered.