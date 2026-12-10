# Optional data files

`data/testimonials.json` — **empty on purpose** (no verified testimonials exist). Add real ones only:
`[{ "quote": "…", "name": "…", "role": "…", "project": "project-id (optional)" }]`
While empty, the site shows a clearly-marked placeholder invitation instead.

`data/case-studies.json` — optional editorial extras for any project id, used only when verified:
`[{ "id": "cymor-ai", "problem": "…", "solution": "…", "approach": "…", "results": ["verified result"], "screenshots": ["assets/projects/extra.jpg"] }]`
Featured projects (`"featured": true` in projects.json) automatically get the case-study layout; missing fields are simply omitted.

`data/stack.json` — `{ name, caption, group, purpose, orbit? }`. `orbit:false` keeps a technology out of the hero/intro orbit but shows it in the Technology constellation.
`group` ∈ Frontend · Backend · Databases · Programming · AI & Automation · Deployment & Infrastructure.
