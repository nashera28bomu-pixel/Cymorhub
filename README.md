# Cymor Hub

The single home for every Cymor Tech Services project, service and way to get in touch.

## Structure

- `index.html` — the whole page shell (loading screen, header, hero, sections)
- `assets/css/` — `variables` (design tokens) → `style` (layout/sections) → `components` (buttons/chips/timeline/stats) → `cards` (project/service cards) → `modal` → `animations` → `responsive`
- `assets/js/` — `core` (CYMOR Core canvas engine) → `intro` (cinematic intro) → `hero` (core + rotating phrase) → `lattice` → `app` (socials) → `nav` (floating nav, mobile menu) → `projects` / `services` (render from JSON) → `search` (project filter) → `modal` (project detail) → `lab` → `stack` / `network` / `activity` → `system` (telemetry) → `palette` (Ctrl/⌘+K) → `animations` → `cursor` → `main`
- `assets/css/cymor.css` — the v3 theme layer (loads last; glass system, nav, hero, intro, cards).
- `data/` — `projects.json`, `services.json`, `socials.json`, `stack.json` (orbiting technologies), `lab.json` (Lab + Currently building). **Add a new project or service by editing these JSON files only** — no HTML/JS changes needed.

## Adding a new project

Open `data/projects.json` and add a new object to the array:

```json
{
  "id": "your-project-id",
  "name": "Project Name",
  "icon": "🚀",
  "shortDescription": "One line for the card.",
  "description": "Longer description for the modal.",
  "features": ["Feature one", "Feature two", "Feature three"],
  "category": "apps",
  "status": "Live",
  "version": "v1.0",
  "url": "https://your-live-url.com"
}
```

`category` must be `"apps"`, `"bots"`, or `"tools"` to match the filter chips. Leave `"url": null` if it's not live yet — the card will show "Coming Soon" instead of a broken link.

## Deployment note

This site fetches `data/*.json` with `fetch()`, which **will not work if you just double-click `index.html` locally** (browsers block `fetch` over `file://`). It works correctly once deployed to Vercel, Render, GitHub Pages, or any real static host.

**Deploy the whole folder as-is** (e.g. push it to a GitHub repo and connect that repo to Vercel, rather than dragging individual files into a web upload tool) — this preserves the `assets/` and `data/` folder structure, which is what broke on a previous project when folders got flattened during upload.

## Before going live

- Replace the WhatsApp numbers/email/socials in `data/socials.json` if anything changes
- `sitemap.xml`, canonical and OG URLs use https://www.cymortechservices.my.id/ — change them if the domain changes
- Swap `assets/images/logo.svg` / `assets/icons/icon.svg` for a raster logo later if you commission one — SVG works fine as-is for web and favicon use

## CYMOR — Beyond Digital (v4, Original + Festive editions)

Still 100% vanilla HTML/CSS/JS — no framework, no build step, no trackers, no API keys.

**Page order:** Intro → Hero → Services → Projects (featured carousel, grid/network, filters, detail modal) → Technology constellation → Innovation Lab → Process → Why CYMOR → Founder → Trust/Testimonials → System dashboard → Inquiry form → Footer. `Ctrl/⌘+K` opens the command palette.

### Portfolio 2.1 additions
- **Intro text** is now centred in the viewport (`.intro-copy` fills the screen as a centred grid, `z-index` above canvas and vignette; `100vh`→`100dvh`; emblem lifted above it in `intro.js`).
- **Typewriter hero** (`hero.js`): five exact sentences, type → hold → delete → next, one timer loop, paused when the tab/hero is off-screen, invisible ghost copies reserve the tallest height (no layout shift), static first sentence under reduced motion. Edit the sentences in the `SENTENCES` array.
- **GitHub profiles**: `data/socials.json` → `github[]` (label, handle, url, description). Rendered as cards in About, rows in Contact and chips in the footer.
- **Project buttons**: each card/modal shows *Live Demo* (`url`/`liveUrl`), *Source Code* (`repoUrl`, legacy `githubUrl` still works) and *Pair WhatsApp Device* (`pairingUrl`) **only when that URL exists**. Add a project = add one object to `data/projects.json`.
- `shot:false` on a project means "no screenshot yet" (branded card instead of a 404). Remove it once `assets/projects/<id>.jpg` exists (the weekly screenshots workflow creates it for projects with a live `url`).
- Ownership ("Maintained by: Personal project / CYMOR TECH SERVICES") is derived from the repo URL and shown in the project modal. Tag filter chips appear only for tags used by 2+ projects; every tag stays searchable.

### Themes (Original / Festive)
- All seasonal settings live in **`assets/js/config.js`**: `festive.start/end` (Nairobi time), `enabled`, `auto`, `intensity`, `greeting`, `footerLines`.
- Inside the window Festive is the default; after `end` the site is permanently Original. Visitors can switch any time (nav button / mobile menu / palette); the choice is saved in `localStorage` (`cymor-theme`).
- Preview any time: `/?theme=festive` or `/?theme=original`. Kill switch: `festive.enabled = false`.
- Mechanics: `html[data-theme]` + CSS variables (`theme.css`, `festive.css`); `theme.js` runs in `<head>`; `festive.js` (snow, bokeh, sparkles, toast) loads only when festive is active. Copy that differs per theme uses `data-theme-only="original|festive"`.

### Intro
Full cinematic (~6s) on first visit; a quick version for repeat visits in the same session / Save-Data; static fade for reduced-motion. Skip with button, Esc or click. It never locks scrolling without JS and has a 12s failsafe.

### Data (edit JSON, no code changes) — see `docs/DATA-SCHEMA.md`
`projects.json` (**URLs are authoritative — never auto-modified**), `services.json`, `socials.json` (the only source of WhatsApp/email/social contacts), `stack.json`, `lab.json`, `activity.json`, `testimonials.json` (empty = honest placeholder), `case-studies.json` (empty = sections omitted). Sections only render what exists in the data.

### Contact & privacy
WhatsApp links are built from `socials.json` only. The inquiry form validates, then opens WhatsApp/mail with a prefilled message (or copies it) — it never claims a message was delivered. The system dashboard reads device info locally; the IP/location lookup runs only after the visitor clicks, and nothing is stored.

### Tests & verification
```bash
node scripts/verify-urls.mjs <folder-with-original-projects.json-and-socials.json>   # URL/social regression
npm i -D playwright && BASE=http://localhost:8765 node scripts/test-site.mjs          # functional suite
```
See `docs/TESTING-REPORT.md`, `docs/PERFORMANCE-REPORT.md`, `docs/SEO-REPORT.md`, `docs/CONTENT-GAPS.md`.

### Removed
`assets/js/particles.js`, `assets/js/loader.js` (legacy, unreferenced). `data/*` originals unchanged.

## Live screenshots

Project cards automatically show `assets/projects/<project-id>.jpg` when it exists (otherwise the generated card is shown). The images are produced by the GitHub Actions workflow `.github/workflows/screenshots.yml`, which visits each `url` in `data/projects.json` and commits fresh screenshots. Run it from the Actions tab or let it run weekly.

## Activity feed

Add entries to `data/activity.json` like `{ "date": "2026-10-05", "text": "Shipped v3", "type": "deployed" }`. The section stays hidden while the list is empty.
