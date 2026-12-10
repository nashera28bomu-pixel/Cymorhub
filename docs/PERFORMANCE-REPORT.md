# Performance report

Lighthouse (local server, headless Chromium, default throttling; fonts blocked in sandbox):

| Run | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile | 95 | 100 | 96 | 100 | 2.8 s | 0 | 80 ms |
| Desktop | 100 | 100 | 96 | 100 | 0.7 s | 0 | 0 ms |

Best-practices 96 is caused by the blocked font request in the sandbox; re-run on the deployed URL for final numbers.

Techniques: no frameworks or third-party scripts; canvas loops pause when off-screen or tab hidden; particle counts scale down on phones and for Save-Data; reduced-motion respected; festive.js only loaded in Festive mode; fonts non-blocking; `og-cover.png` optimized 546 KB → 87 KB.
