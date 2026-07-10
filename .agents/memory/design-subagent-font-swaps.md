---
name: Design subagent font swaps
description: Google Fonts link must be updated when a redesign introduces new font-family CSS vars, or the new typeface silently falls back to system fonts.
---

When a DESIGN subagent (or any redesign pass) changes `--app-font-sans` / `--app-font-serif` CSS custom properties to a new named typeface (e.g. 'Plus Jakarta Sans', 'Fraunces'), the browser will silently fall back to a default font unless that family is also loaded — usually via a `<link>` to Google Fonts in `index.html`.

**Why:** Subagents scoped to "theme/CSS" work often edit `index.css` variables but don't think to check `index.html` for the font `<link>`, since it's a different file outside their stated focus. The failure is silent (no error, just wrong-looking type) so it's easy to ship unnoticed.

**How to apply:** After any redesign that changes font-family variables, grep `index.html` for the existing Google Fonts `<link>` and add the new family/weights to the same `family=` query string (comma-and-`&family=`-separated), then restart the dev server and screenshot to confirm the new typeface actually renders.
