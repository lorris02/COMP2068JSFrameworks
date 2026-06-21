# Fix Plan

Based on review findings, this plan addresses real issues worth fixing for this portfolio project.

## Priority 1: Security Fix

### Add `rel="noopener noreferrer"` to external links
- **File**: `views/layout.hbs`
- **Locations**: GitHub and LinkedIn footer links (lines 54–55)
- **Change**: Add `rel="noopener noreferrer"` to both `<a>` tags with `target="_blank"`
- **Reason**: Prevents the new tab from accessing `window.opener` and exploiting the referrer
- **Time**: 2 minutes

## Priority 2: Accessibility Fixes

### Add `lang` attribute to HTML element
- **File**: `views/layout.hbs`
- **Location**: `<html>` tag (line 2)
- **Change**: `<html>` → `<html lang="en">`
- **Reason**: Screen readers and browser features need this to identify page language
- **Time**: 1 minute

### Add aria-label to external links
- **File**: `views/layout.hbs`
- **Locations**: GitHub and LinkedIn footer links
- **Change**: Add `aria-label="GitHub (opens in new tab)"` and `aria-label="LinkedIn (opens in new tab)"`
- **Reason**: Blind users relying on screen readers won't know these open new windows
- **Time**: 2 minutes

### Verify muted text contrast ratio
- **File**: `public/stylesheets/style.css`
- **Current**: `--muted: #93A9C0` on background `--bg: #0F2942`
- **Action**: Run contrast checker (WCAG AA requires 4.5:1 for normal text). If it fails, change to `#A8B8D8` or lighter.
- **Locations**: Any element using `color: var(--muted)` — affects `.muted`, `.project-spec .card-text`, `.spec-label`
- **Time**: 5 minutes (including testing)

## Implementation Order
1. Fix external links (rel + aria-label) — keeps changes in one file
2. Add lang attribute
3. Test contrast ratio and adjust if needed

**Total estimated time**: ~10 minutes
