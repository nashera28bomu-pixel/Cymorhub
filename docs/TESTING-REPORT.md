# Testing report — CYMOR Beyond Digital (Original + Festive)

Environment: headless Chromium (Playwright) against a local static server, 2026-12-10. Google Fonts hosts are unreachable from the sandbox, so fonts fell back to system fonts; this is the only network failure and not a site defect.

## Automated functional suite (`scripts/test-site.mjs`) — 24/24 pass
No JS errors/failed requests (Original, Festive, reduced-motion) · intro finishes and does not scroll-lock · 14 project cards render from JSON · 8 services render · all WhatsApp links use numbers from `socials.json` · external links carry `noopener` · project modal opens/closes with Esc · Ctrl+K palette opens · metadata-derived filter chips · empty inquiry blocked with errors · no horizontal overflow · single `h1`, all images have `alt`, all `#anchors` resolve · `?theme=festive` works · out-of-season (2027-03-15) → Original · in-season (2026-12-25) → Festive automatically · no-JS page is readable and not locked.

## Programmatic URL / contact regression (`scripts/verify-urls.mjs`)
`data/projects.json` (203 fields) and `data/socials.json` (7 fields) compared with the original upload: **identical, byte-for-byte** (`cmp`). No project URL, name or socials value changed.

## Responsive sweep
Section screenshots reviewed / overflow-checked at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×740, in both themes: zero console errors, **zero horizontal overflow** at every size. Phone layout shows the bottom tab bar and menu; the custom cursor is disabled below 900px.

## Not tested / limits
Real-device touch and Safari/Firefox were not available; the form was tested up to validation and message building (WhatsApp/mail open externally); the optional IP lookup depends on a third-party service and was not exercised against the live service.
