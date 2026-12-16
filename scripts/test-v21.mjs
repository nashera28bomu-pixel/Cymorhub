// Portfolio 2.1 checks. Usage: BASE=http://localhost:8765 node scripts/test-v21.mjs
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8765';
const REPOS = { // exact mappings supplied for 2.1 (by project id)
 'cymor-code-learner':'https://github.com/nashera28bomu-pixel/cymor-ytdlp-api','cymor-bible-app':'https://github.com/nashera28bomu-pixel/CymorAllVideoDownloader',
 'cymor-news-hub':'https://github.com/nashera28bomu-pixel/Cymornewshub','cymor-website-builder':'https://github.com/nashera28bomu-pixel/Cymorwebsitebuilder',
 'cymor-ai':'https://github.com/nashera28bomu-pixel/CymorAii','cloudy':'https://github.com/cymortechservices/cloudy','cymor-vcf':'https://github.com/cymortechservices/CYMORVCF',
 'cymor-speed':'https://github.com/cymortechservices/cymoronlinespeedtest','rumion-novel-hub':'https://github.com/cymortechservices/rumionnovelhub',
 'cymor-tune':'https://github.com/cymortechservices/tune09','cymor-love-hub':'https://github.com/nashera28bomu-pixel/Cymorlovehub09',
 'cymor-todo':'https://github.com/nashera28bomu-pixel/Cymortodoapp','cymor-coursechecker':'https://github.com/cymortechservices/cymorcoursechecker','smileycymormd':'https://github.com/cymortechservices/smileycymormd'};
const SENT = ['We engineer solutions that move businesses forward.','We build intelligent systems for tomorrow.','We transform creativity into digital experiences.','We automate possibilities.','We develop technology without boundaries.'];
const res = []; const ok = (n, c, d = '') => { res.push(c); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : '  ' + d)); };
const data = await (await fetch(BASE + '/data/projects.json')).json(); const socials = await (await fetch(BASE + '/data/socials.json')).json();
const b = await chromium.launch();
async function open(opts = {}, url = '/?theme=original') {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opts }); const p = await ctx.newPage(); p.errs = [];
  await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort());      // never hit external sites
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource|ERR_/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(BASE + url); await p.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600); return p;
}
let p = await open();
ok('no JS errors', p.errs.length === 0, p.errs.join('|'));
// ---- data
ok('17 projects in JSON', data.length === 17);
ok('every mapped repo exact in data', Object.entries(REPOS).every(([id, u]) => data.find(x => x.id === id)?.repoUrl === u));
ok('3 new projects present', ['cymor-todo','cymor-coursechecker','smileycymormd'].every(id => data.some(x => x.id === id)));
const smd = data.find(x => x.id === 'smileycymormd'); ok('SmileyCymorMD pairing URL exact, no live url', smd.pairingUrl === 'https://smiley-cymor-pair.onrender.com' && !smd.url);
ok('Todo/CourseChecker live URLs exact', data.find(x => x.id === 'cymor-todo').url === 'https://cymortodoapp.vercel.app' && data.find(x => x.id === 'cymor-coursechecker').url === 'https://www.synchro.co.ke');
// ---- cards
const cardN = await p.locator('#projects-grid .project-card').count(); ok('gallery renders all 17 cards (' + cardN + ')', cardN >= 17);
const card = id => p.locator(`.project-card:has([data-open="${id}"])`).first();
for (const [id, u] of Object.entries(REPOS)) { const a = card(id).locator('a:has-text("Source Code")'); const h = await a.getAttribute('href'); const rel = await a.getAttribute('rel'); const t = await a.getAttribute('target');
  if (h !== u || !/noopener/.test(rel) || !/noreferrer/.test(rel) || t !== '_blank') ok('Source Code ' + id, false, `${h} ${rel} ${t}`); }
ok('Source Code buttons correct on all mapped cards', true);
const unmapped = data.filter(x => !REPOS[x.id]).map(x => x.id);
for (const id of unmapped) ok('no Source Code on unmapped ' + id, await card(id).locator('a:has-text("Source Code")').count() === 0);
ok('Pair button only on SmileyCymorMD, correct URL', await p.locator('a:has-text("Pair WhatsApp Device")').count() === 1 && await card('smileycymormd').locator('a:has-text("Pair WhatsApp Device")').getAttribute('href') === 'https://smiley-cymor-pair.onrender.com');
ok('SmileyCymorMD has no Live Demo', await card('smileycymormd').locator('a:has-text("Live Demo")').count() === 0);
ok('no empty/placeholder hrefs on cards', await p.$$eval('.project-card a', a => a.every(x => /^https:\/\//.test(x.getAttribute('href') || ''))));
// click Source Code must not open modal
await card('cymor-todo').scrollIntoViewIfNeeded();
const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 3000 }).catch(() => null), card('cymor-todo').locator('a:has-text("Source Code")').click()]);
await p.waitForTimeout(300);
ok('Source Code click opens new tab, not modal', !!pop && await p.locator('#project-modal-overlay.open, #project-modal-overlay[aria-hidden="false"]').count() === 0);
if (pop) await pop.close();
// modal
await card('smileycymormd').locator('.btn-mini[data-open]').click(); await p.waitForTimeout(500);
ok('modal shows Source + Pair links', await p.locator('#project-modal a:has-text("Source Code")').getAttribute('href') === REPOS.smileycymormd && await p.locator('#project-modal a:has-text("Pair WhatsApp Device")').count() === 1);
ok('modal shows maintained-by', /CYMOR TECH SERVICES/.test(await p.locator('#project-modal').innerText()));
await p.keyboard.press('Escape'); await p.waitForTimeout(400);
await card('cymor-ai').locator('.thumb, .pc-thumb, h3').first().click().catch(() => {}); await p.waitForTimeout(400);
ok('card click still opens modal (regression)', await p.locator('#project-modal-overlay.open, #project-modal-overlay[aria-hidden="false"]').count() > 0);
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
// filters/search
const chips = await p.locator('[data-filter]').count(); ok('filter chips still tidy (' + chips + ')', chips > 0 && chips < 14);
await p.fill('#project-search, input[type=search]', 'kuccps').catch(() => {}); await p.waitForTimeout(400);
ok('search finds CourseChecker by tag', await p.locator('.project-card:visible').count() === 1);
// ---- GitHub profiles
const gh = await p.$$eval('a[href^="https://github.com/nashera28bomu-pixel"],a[href="https://github.com/cymortechservices"]', a => a.filter(x => /^https:\/\/github\.com\/[^/]+$/.test(x.href)).map(x => ({ h: x.href, rel: x.rel, t: x.target, where: x.closest('#about') ? 'about' : x.closest('#contact') ? 'contact' : x.closest('footer') ? 'footer' : 'other' })));
for (const w of ['about', 'contact', 'footer']) ok('GitHub links in ' + w, gh.filter(x => x.where === w).length === 2 && gh.filter(x => x.where === w).every(x => x.t === '_blank' && /noopener/.test(x.rel) && /noreferrer/.test(x.rel)));
ok('both profile URLs exact', socials.github[0].url === 'https://github.com/nashera28bomu-pixel' && socials.github[1].url === 'https://github.com/cymortechservices');
ok('labels present', /Personal GitHub/.test(await p.locator('#about').innerText()) && /CYMOR TECH SERVICES GitHub/.test(await p.locator('#about').innerText()));
ok('no horizontal overflow (1440)', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await p.context().close();
// ---- typewriter (festive page too)
p = await open({}, '/?theme=festive');
await p.evaluate(() => { window.__m = 0; window.__seen = new Set(); window.__h = new Set(); window.__top = new Set(); const el = document.getElementById('tw-text'); const rot = document.getElementById('hero-rot'); const sub = document.querySelector('.hero-sub');
  new MutationObserver(() => { window.__m++; }).observe(el, { childList: true, characterData: true, subtree: true });
  setInterval(() => { window.__seen.add(el.textContent); window.__h.add(Math.round(rot.getBoundingClientRect().height)); window.__top.add(Math.round(sub.getBoundingClientRect().top + scrollY)); }, 40); });
const t0 = Date.now(); await p.waitForTimeout(34000);
const r = await p.evaluate(() => ({ m: window.__m, seen: [...window.__seen], h: [...window.__h], top: [...window.__top] }));
ok('all five sentences typed in full', SENT.every(s => r.seen.includes(s)), JSON.stringify(r.seen.filter(x => x.length > 30)));
ok('typed progressively (partial states seen)', r.seen.some(x => x.length > 3 && x.length < 20));
ok('no layout shift (rot height ' + r.h + ', next block top ' + r.top + ')', r.h.length === 1 && r.top.length === 1);
ok('single loop (mutation rate ≤ 1 per 22ms) m=' + r.m, r.m < (34000 / 22));
ok('cursor present', await p.locator('.tw-cursor').count() === 1);
await p.locator('#hero-rot').screenshot({ path: '/tmp/tw.png' });
ok('no JS errors (festive)', p.errs.length === 0, p.errs.join('|'));
await p.context().close();
p = await open({ reducedMotion: 'reduce' }); await p.waitForTimeout(3000);
ok('reduced motion: static first sentence, no cursor', (await p.locator('#tw-text').innerText()) === SENT[0] && await p.locator('.tw-cursor').evaluate(e => getComputedStyle(e).display) === 'none');
await p.context().close(); await b.close();
const f = res.filter(x => !x).length; console.log(`\n${res.length - f}/${res.length} passed`); process.exit(f ? 1 : 0);
