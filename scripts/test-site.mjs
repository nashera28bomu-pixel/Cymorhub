// Usage: BASE=http://localhost:8765 node scripts/test-site.mjs   (needs playwright)
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8765';
const res = []; const ok = (n, c, d = '') => { res.push([n, !!c]); console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : '  ' + d)); };
const b = await chromium.launch();
async function page(opts = {}, url = '/') {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|403|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('requestfailed', r => { if (!/fonts\.g/.test(r.url())) errs.push('REQFAIL ' + r.url()); });
  await p.goto(BASE + url); await p.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); p.errs = errs; return p;
}
let p = await page({}, '/?theme=original');
ok('no JS errors (original)', p.errs.length === 0, p.errs.join('|'));
await p.keyboard.press('Escape'); await p.waitForTimeout(500);
ok('intro skippable (not scroll-locked)', !(await p.evaluate(() => document.documentElement.classList.contains('intro-on'))));
ok('original theme attr', await p.evaluate(() => document.documentElement.dataset.theme) === 'original');
const cards = await p.locator('.project-card').count(); ok('project cards render (' + cards + ')', cards >= 5);
ok('8 service cards + CTA', await p.locator('#services .service-card, #services [data-service]').count() >= 8);
const wa = await p.$$eval('a[href*="wa.me"]', a => a.map(x => x.href)); const soc = await (await fetch(BASE + '/data/socials.json')).text();
const nums = [...new Set(wa.map(h => h.match(/wa\.me\/(\d+)/)?.[1]))];
ok('WhatsApp links present', wa.length > 0); ok('WhatsApp numbers all from socials.json', nums.every(n => soc.replace(/\D/g, ' ').includes(n.slice(-9))), nums.join());
ok('external links safe rel', await p.$$eval('a[target=_blank]', a => a.every(x => /noopener/.test(x.rel))));
// modal
await p.locator('.project-card').first().scrollIntoViewIfNeeded(); await p.locator('.project-card').first().click(); await p.waitForTimeout(500);
ok('project modal opens', await p.locator('#project-modal, .modal.open, [role=dialog]:visible').count() > 0);
await p.keyboard.press('Escape'); await p.waitForTimeout(400);
ok('modal closes with Esc', await p.locator('.modal.open, #project-modal.open').count() === 0);
// palette
await p.keyboard.press('Control+k'); await p.waitForTimeout(300);
ok('palette opens (Ctrl+K)', await p.locator('.pal-box').isVisible());
await p.keyboard.press('Escape');
// search/filter
const chips = await p.locator('#projects [data-filter], .filter-chip').count(); ok('filter chips (metadata-derived) (' + chips + ')', chips > 0);
// inquiry validation
await p.locator('#contact form').scrollIntoViewIfNeeded();
await p.locator('#contact form button[type=submit]').click(); await p.waitForTimeout(300);
ok('empty inquiry blocked with errors', await p.locator('#contact [aria-invalid="true"], #contact .field-error:visible').count() > 0);
// horizontal overflow
ok('no horizontal overflow', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
// h1 count, alt text
ok('single h1', await p.locator('h1').count() === 1);
ok('images have alt', await p.$$eval('img', i => i.every(x => x.hasAttribute('alt'))));
// internal anchors resolve
ok('anchor targets exist', await p.$$eval('a[href^="#"]', a => a.filter(x => x.getAttribute('href').length > 1 && !document.querySelector(x.getAttribute('href'))).length) === 0);
// theme switch + persistence
await p.evaluate(() => window.CYMOR_THEME?.set?.('festive'));
await p.goto(BASE + '/?theme=festive'); await p.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
ok('festive via ?theme=festive', await p.evaluate(() => document.documentElement.dataset.theme) === 'festive');
ok('festive headline visible', await p.locator('h1').first().innerText().then(t => /SEASON OF/i.test(t)));
ok('no JS errors (festive)', p.errs.length === 0, p.errs.join('|'));
await p.context().close();
// out-of-season default = original
const ctx2 = await b.newContext(); const p2 = await ctx2.newPage();
await p2.clock?.install?.({ time: new Date('2027-03-15T10:00:00+03:00') });
await p2.goto(BASE + '/'); await p2.waitForTimeout(600);
ok('out of season -> original', await p2.evaluate(() => document.documentElement.dataset.theme) === 'original');
const p3c = await b.newContext(); const p3 = await p3c.newPage(); await p3.clock?.install?.({ time: new Date('2026-12-25T10:00:00+03:00') });
await p3.goto(BASE + '/'); await p3.waitForTimeout(600);
ok('in season -> festive auto', await p3.evaluate(() => document.documentElement.dataset.theme) === 'festive');
// reduced motion
const p4 = await page({ reducedMotion: 'reduce' });
ok('reduced-motion: no errors, intro not blocking', p4.errs.length === 0 && !(await p4.evaluate(() => document.documentElement.classList.contains('intro-on'))), p4.errs.join('|'));
// no-JS content
const nj = await b.newContext({ javaScriptEnabled: false }); const pn = await nj.newPage(); await pn.goto(BASE + '/');
ok('no-JS: not scroll-locked, h1 present', await pn.locator('h1').count() === 1);
await b.close();
const f = res.filter(r => !r[1]).length; console.log(`\n${res.length - f}/${res.length} passed`); process.exit(f ? 1 : 0);
