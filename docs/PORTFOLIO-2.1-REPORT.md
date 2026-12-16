# Portfolio 2.1 — change & test report

## Changes
| Area | Files |
|---|---|
| Intro centring | `assets/css/cymor.css`, `assets/js/intro.js` |
| Typewriter hero | `index.html` (`#hero-rot`), `assets/js/hero.js`, `assets/css/cymor.css` |
| GitHub profiles | `data/socials.json`, `assets/js/app.js`, `assets/js/util.js` (icons), `assets/css/components.css`, `index.html` (About block, JSON-LD `sameAs`) |
| Project buttons / modal / ownership | `assets/js/projects.js`, `assets/js/modal.js`, `assets/js/util.js`, `assets/js/search.js`, `assets/css/components.css` |
| New projects + repoUrl on 11 existing | `data/projects.json` |
| Tests | `scripts/test-v21.mjs` (new), `scripts/verify-urls.mjs` (additive check) |
No files removed. Original 14 projects and all their existing fields are unchanged; `repoUrl` was added to the 11 mapped ones.

## Results (headless Chromium, local server)
- `test-v21.mjs` 33/33; `test-site.mjs` (2.0 regression) 24/24; `verify-urls.mjs`: all 203 original project fields and 7 socials fields unchanged.
- Verified: all 14 repo mappings exact + `noopener noreferrer` + `_blank`; no Source button on the 3 projects without a repo (Football Live, Script Writer, TikTok Downloader); Pair button only on SmileyCymorMD; Source click opens a tab and not the modal; card click still opens the modal; GitHub links ×2 in About, Contact and footer; all five typewriter sentences typed in full, no layout shift, single loop; reduced-motion static; intro text 51–52 % of viewport height and centred at 1920/1366/768/390/360; no horizontal overflow; no JS errors.
- Lighthouse (sandbox, fonts blocked): mobile 94/100/96/100, desktop 100/100/96/100 (perf/a11y/best-practices/SEO).

## Could not verify
External sites (live demos, repos, pairing site) are not reachable from the sandbox, so links were checked for exact URL and attributes, not for the target being online. No screenshots exist yet for the 2 new live projects (branded cards are shown). Real-device/Safari testing was not possible.

## Decisions to review
- Categories use the existing schema (`apps`, `bots`) with the suggested categories as tags.
- SmileyCymorMD has no status badge and no operational claim.
- Project-name display kept as in existing data (e.g. "CymorAi"); your mapping table's names differ slightly, URLs are exact.
