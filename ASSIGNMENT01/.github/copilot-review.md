## SECURITY
Finding 1: External links missing rel="noopener noreferrer"

Location: layout.hbs — GitHub and LinkedIn footer links with target="_blank"
Verdict: ACCEPT — Real issue worth fixing. When opening external links in new tabs, the rel attribute prevents the new page from accessing window.opener, blocking potential security exploits. Quick, one-line fix.
Finding 2: Error stack trace in development mode

Location: app.js and error.hbs
Verdict: REJECT — Already handled correctly. The error handler already sanitizes err to an empty object in production (req.app.get('env') === 'development'), so the stack won't leak. This is proper practice.
Finding 3: No CSRF protection

Verdict: REJECT — Not applicable. This site has no forms or state-changing actions. CSRF tokens are only needed when you accept user input that modifies data.


## ACCESSIBILITY
Finding 1: Missing lang attribute on HTML element

Location: layout.hbs — <html> tag
Verdict: ACCEPT — Real issue worth fixing. Screen readers and browser features need this to identify the page language. Should be <html lang="en">.

Finding 2: External links don't announce they open in new tabs

Location: layout.hbs — GitHub/LinkedIn footer links
Verdict: ACCEPT — Real issue worth fixing. Blind users relying on screen readers won't know these links open new windows. Add aria-label="GitHub (opens in new tab)" or similar.

Finding 3: Muted text color contrast

Location: style.css — --muted: #93A9C0 on background --bg: #0F2942
Verdict: ACCEPT — Likely real issue. The muted color (#93A9C0) on dark navy (#0F2942) is borderline for WCAG AA contrast ratio (should be 4.5:1 for normal text). Test with a contrast checker; if it fails, lighten the muted color slightly (e.g., #A8B8D8).

Finding 4: No semantic <main> landmark

Verdict: REJECT — Not applicable at this scope. For a small portfolio with clear structure, the missing <main> tag is not critical, though it's best practice.

## PERFORMANCE
Finding 1: No HTTP caching headers

Location: app.js — No Cache-Control or ETag headers set
Verdict: REJECT — Not applicable for a portfolio project scope. Caching headers are a server deployment concern (nginx/Apache config), not a code issue. For local development or static hosting, this doesn't meaningfully impact user experience.

Finding 2: Bootstrap CSS overkill for page scope

Location: layout.hbs — Full Bootstrap 5 ~32KB minified
Verdict: REJECT — Not worth changing. Bootstrap provides the navbar, buttons, card components, and responsive grid; removing it would require writing custom CSS for minimal bytes saved. The tradeoff for dev speed is worth it.

Finding 3: Google Fonts already optimized

Location: layout.hbs — Using preconnect, display=swap
Verdict: REJECT — No issue. Font loading is already well-configured.

Summary
Security: 1 real fix (add rel to external links)
Accessibility: 3 real fixes (add lang, aria-label external links, verify muted text contrast)
Performance: 0 applicable issues for portfolio scope
