# AGENTS.md

Context for AI agents working on this repo.

## What this is
Personal consulting site for **Ofir Shtrull** (DevOps & platform engineering), under the **FTC-Cloud** brand. Goal: convert qualified visitors into intro calls. Voice is first-person ("I"), senior, plain-spoken — never agency "we", never hype adjectives.

Strategy + visual system live in **`PRODUCT.md`** (who/what/why) and **`DESIGN.md`** (colors, type, components). Read both before design work.

## Stack & build
- **Static site. No build step, no framework, no package manager.** Plain HTML + one CSS file + one JS file.
- Pages: `index.html` (single-page sections: hero, services, process, about, technologies, contact), `privacy-policy.html`, `terms-of-service.html`.
- `css/styles.css` — all styles, OKLCH tokens, dark (default) + light themes.
- `scripts/script.js` — theme toggle, mobile menu, scroll reveals, contact form, scroll-to-top.
- Assets in `assests/` (note the spelling — keep it).

## Deploy
GitHub Pages, auto-deploys on **push to `main`** (`.github/workflows/static.yml`). Pushing to main ships to production.

## Conventions & gotchas
- **Cache-bust on every CSS/JS change.** Bump the `?v=N` query on the `styles.css` / `script.js` links in all three HTML files together (currently `v=10`). Stale CSS in browsers is otherwise a real problem.
- **Scope global element selectors.** Header is `<header role="banner">` and section/footer headings are also `<header>`/`<nav>`. Bare `header {}` / `nav ul {}` rules leak and break section heads/footer — always scope to `header[role="banner"]`. (Bit us twice.)
- **Icons are inline SVG, theme-aware.** Service-card icons and nav icons use `currentColor` / `var(--accent)` so they adapt dark↔light. No raster image icons — don't reintroduce PNG icons. Favicon: `assests/favicon/mark.svg` (+ PNG fallbacks).
- **Theme:** dark is the default; set pre-paint via inline `<head>` script to avoid flash; user choice persisted in `localStorage`. Light theme must stay coherent.
- **Fonts are self-hosted.** Three latin-subset variable woff2 files in `assests/fonts/`, declared with `@font-face` at the top of `styles.css`, two preloaded in each HTML `<head>`. No Google Fonts request — don't add one back.
- **Hero entrance is CSS-only** (`.hero-in`, staggered with `--i`). Don't put `.reveal` on hero elements: `.js .reveal` hides them until `script.js` runs, and forever if it fails to load.
- **In-page links scroll natively** (CSS `scroll-behavior` + `scroll-padding-top`), so the URL hash updates. Don't `preventDefault` them.
- **Reveal motion is enhancement-only.** Content ships visible; JS adds entrance animation. Never gate visibility on a class transition (blanks in headless/background tabs). Respect `prefers-reduced-motion`.
- **Accessibility:** WCAG AA. Body text ≥4.5:1, visible focus rings, keyboard-navigable. Verify contrast in both themes after color changes.

## Deploy artifact
The workflow `rm`s `AGENTS.md`, `PRODUCT.md`, `DESIGN.md` before upload so internal docs don't ship. Add any new repo-only file to that step.

## Logo
The logo is the mono wordmark `~/ftc-cloud` with an accent cursor block (`.logo-wordmark`, static, no blink), the same system as the `~/section` labels. The square version for favicons is `assests/favicon/mark.svg` (`~/` plus the cursor); the PNG favicons and `assests/og/logo-512.png` are rendered from it with headless Chrome (`--default-background-color=00000000` keeps the corners transparent).

## Share images
`assests/og/og-image.png` (1200×630, og/twitter/schema image) and `assests/og/logo-512.png` (schema logo) are rendered from HTML with headless Chrome. If the hero headline changes, regenerate the OG card.
Source is `assests/og/og-image.html` (repo-only, removed at deploy). Regenerate with:
`chrome --headless=new --hide-scrollbars --window-size=1200,630 --screenshot=assests/og/og-image.png file://$PWD/assests/og/og-image.html`

## Hero terminal
The terminal shows true facts about this site, not sample numbers. The deploy workflow stamps the commit sha and date over the `<!--sha-->` / `<!--date-->` markers in `index.html` and fails the deploy if the markers are gone. Locally it reads "working tree". If a line stops being true (a build step, a dependency, a fourth font file), change the line.

## Contact tagging
Site mail goes to the `+site` plus-address with a `[ftc-cloud.com]` subject tag, so it can be filtered. The visible address stays the plain one.

## Known follow-ups
- Contact form has no backend: it opens the visitor's mail app (`mailto:` built from the form `action`). A real backend (Formspree etc.) would stop losing leads from visitors with no mail client set up.
