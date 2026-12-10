/*
  FESTIVE EDITION runtime — loaded on demand by theme.js only when the festive theme is active.
  Elegant golden snowfall + soft bokeh (pre-rendered sprites → cheap), gold sparkle on key interactions,
  a subtle cursor shimmer (desktop) and a one-time welcome message. Fully configurable in config.js.
  Pauses when the tab is hidden, shrinks on mobile, and stays static for reduced-motion.
*/
(function(){
  if(window.__cymorFestive) return; window.__cymorFestive = true;
  const F = CYMOR_CONFIG.festive, TAU = Math.PI * 2;
  const K = ({subtle:.5, normal:1, lush:1.5})[F.intensity] || 1;
  const mobile = CYMOR.mobile(), reduced = CYMOR.reduced(), fine = CYMOR.fine();
  let cv, ctx, w = 0, h = 0, dpr = 1, flakes = [], sparks = [], raf = 0, running = false, last = 0, flake, bokeh, star, lastTrail = 0;

  function sprite(size, draw){ const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
  function makeSprites(){
    const P = CYMOR.pal();
    flake = sprite(32, (g, s) => { const r = g.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2); r.addColorStop(0, `rgba(${P.goldHi},1)`); r.addColorStop(.35, `rgba(${P.gold},.55)`); r.addColorStop(1, `rgba(${P.gold},0)`); g.fillStyle = r; g.fillRect(0, 0, s, s); });
    bokeh = sprite(128, (g, s) => { const r = g.createRadialGradient(s/2, s/2, s*.2, s/2, s/2, s/2); r.addColorStop(0, `rgba(${P.gold},.55)`); r.addColorStop(.85, `rgba(${P.goldHi},.35)`); r.addColorStop(1, `rgba(${P.gold},0)`); g.fillStyle = r; g.beginPath(); g.arc(s/2, s/2, s/2, 0, TAU); g.fill(); });
    star = sprite(48, (g, s) => { const c = s/2; g.translate(c, c); const r = g.createRadialGradient(0, 0, 0, 0, 0, c); r.addColorStop(0, `rgba(255,248,220,1)`); r.addColorStop(.3, `rgba(${P.goldHi},.8)`); r.addColorStop(1, `rgba(${P.gold},0)`); g.fillStyle = r; g.beginPath();
      for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4, rr = i % 2 ? c*.22 : c*.95; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); });
  }
  function seed(){
    const n = Math.round((mobile ? F.snow.mobile : F.snow.desktop) * K), b = Math.round((mobile ? F.bokeh.mobile : F.bokeh.desktop) * K);
    flakes = [];
    for(let i = 0; i < n; i++) flakes.push({x:Math.random() * w, y:Math.random() * h, s:4 + Math.random() * 7, vy:16 + Math.random() * 28, sw:10 + Math.random() * 22, ph:Math.random() * TAU, a:.22 + Math.random() * .4, k:0});
    for(let i = 0; i < b; i++) flakes.push({x:Math.random() * w, y:Math.random() * h, s:40 + Math.random() * 90, vy:4 + Math.random() * 7, sw:14 + Math.random() * 20, ph:Math.random() * TAU, a:.035 + Math.random() * .05, k:1});
  }
  function size(){
    dpr = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed(); if(!running) frame(0, true);
  }
  function frame(dt, still){
    ctx.clearRect(0, 0, w, h); const t = performance.now() / 1000;
    for(const f of flakes){
      if(!still){ f.y += f.vy * dt; if(f.y - f.s > h){ f.y = -f.s; f.x = Math.random() * w; } }
      const x = f.x + Math.sin(t * .5 + f.ph) * f.sw;
      ctx.globalAlpha = f.a; ctx.drawImage(f.k ? bokeh : flake, x - f.s / 2, f.y - f.s / 2, f.s, f.s);
    }
    for(let i = sparks.length - 1; i >= 0; i--){
      const s = sparks[i]; s.life -= dt; if(s.life <= 0){ sparks.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; const k = s.life / s.max; ctx.globalAlpha = k; const sz = s.s * (.4 + k * .6); ctx.drawImage(star, s.x - sz / 2, s.y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
  }
  function loop(now){ if(!running) return; const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt); raf = requestAnimationFrame(loop); }
  function start(){ if(running || reduced || !CYMOR.festive() || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop(){ running = false; cancelAnimationFrame(raf); }

  function burst(x, y, n, spread){
    if(reduced) return;
    for(let i = 0; i < n; i++){ const a = Math.random() * TAU, v = 30 + Math.random() * (spread || 90); sparks.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 30, s:10 + Math.random() * 12, life:.55 + Math.random() * .5, max:1}); sparks[sparks.length - 1].max = sparks[sparks.length - 1].life; }
    start();
  }
  const SPARK_SEL = '.btn-primary, .btn-ghost, .btn-mini, .filter-chip, .view-toggle button, [data-theme-toggle], [data-theme-set], .stack-chip, .nav-brand';
  function interactions(){
    if(F.sparkleOnClick) document.addEventListener('pointerdown', e => { if(CYMOR.festive() && e.target.closest && e.target.closest(SPARK_SEL)) burst(e.clientX, e.clientY, mobile ? 6 : 10); }, {passive:true});
    if(F.cursorSparkle && fine && !reduced) document.addEventListener('pointermove', e => {
      if(!CYMOR.festive() || e.timeStamp - lastTrail < 70) return; lastTrail = e.timeStamp;
      sparks.push({x:e.clientX, y:e.clientY, vx:(Math.random() - .5) * 20, vy:8 + Math.random() * 14, s:8 + Math.random() * 6, life:.6, max:.6});
      if(sparks.length > 40) sparks.splice(0, sparks.length - 40);
    }, {passive:true});
  }
  /* one-time welcome message (per browser session), shown after the intro */
  function welcome(){
    let seen = false; try{ seen = !!sessionStorage.getItem('cymor-festive-welcome'); }catch(e){}
    if(seen || !CYMOR.festive()) return;
    try{ sessionStorage.setItem('cymor-festive-welcome', '1'); }catch(e){}
    const t = document.createElement('div'); t.className = 'festive-toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 5.2L20 8l-4 4 1 5.6-5-2.8-5 2.8 1-5.6-4-4 5.6-.8z"/></svg><p><b>${esc(F.greeting)}</b><span>Wishing you a season of innovation — from all of us at CYMOR TECH SERVICES.</span></p><button type="button" aria-label="Dismiss greeting">✕</button>`;
    document.body.appendChild(t);
    const kill = () => { t.classList.remove('in'); setTimeout(() => t.remove(), 500); };
    t.querySelector('button').onclick = kill; requestAnimationFrame(() => t.classList.add('in')); setTimeout(kill, 9000);
  }
  function init(){
    cv = document.createElement('canvas'); cv.id = 'festive-fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d');
    makeSprites(); size(); addEventListener('resize', size, {passive:true}); interactions();
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    document.addEventListener('cymor:theme', e => {
      if(e.detail.mode === 'festive'){ cv.hidden = false; makeSprites(); start(); welcome(); } else { stop(); cv.hidden = true; document.querySelectorAll('.festive-toast').forEach(x => x.remove()); }
    });
    if(!CYMOR.festive()) cv.hidden = true;
    const go = () => { start(); welcome(); };
    CYMOR.introActive() ? document.addEventListener('cymor:loaded', go, {once:true}) : go();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
