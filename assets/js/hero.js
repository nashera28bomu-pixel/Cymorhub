/* HERO: interactive CYMOR emblem/core, mouse-following light, rotating phrases. */
(function(){
  const canvas = document.getElementById('hero-core'), stage = document.getElementById('hero-stage'), hero = document.getElementById('top');
  if(!canvas) return;
  const reduced = CYMOR.reduced(), mobile = CYMOR.mobile(), fine = CYMOR.fine();
  const tip = document.getElementById('tech-tip');
  let core = null, visible = true;

  async function initCore(){
    if(!('ResizeObserver' in window) || !canvas.getContext){ stage.classList.add('no-core'); return; }
    const stack = await window.CYMOR_STACK_P;
    core = new CymorCore(canvas, {nodes: mobile ? 70 : 130, labels: stack, rings: !mobile, radius: .21, dust: mobile ? 16 : 40, dprMax: mobile ? 1.5 : 2});
    core.onHover = (i, hit, sat) => {
      if(!hit){ tip.classList.remove('on'); return; }
      tip.innerHTML = `<b>${esc(sat.name.toUpperCase())}</b><span>${esc(sat.caption)}</span>`;
      tip.style.left = (hit.x + hit.w / 2) + 'px'; tip.style.top = (hit.y - 10) + 'px';
      tip.classList.add('on');
    };
    const rel = e => { const r = canvas.getBoundingClientRect(); core.setPointer(e.clientX - r.left, e.clientY - r.top); };
    if(fine && !reduced){
      addEventListener('pointermove', e => { core.setParallax(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); rel(e); }, {passive:true});
    }
    canvas.addEventListener('pointerdown', e => { rel(e); setTimeout(() => core.setPointer(-1e4, -1e4), 2500); });
    stage.addEventListener('pointerleave', () => core.setPointer(-1e4, -1e4));
    const sync = () => reduced ? core.resize() : (visible && !document.hidden && !CYMOR.introActive()) ? core.start() : core.stop();
    new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }).observe(stage);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('cymor:loaded', sync);
    sync();
  }

  /* soft light that follows the pointer (desktop) — updates a CSS variable at most once per frame */
  function initLight(){
    if(!fine || reduced) return;
    let raf = 0, x = 0, y = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
      if(!raf) raf = requestAnimationFrame(() => { raf = 0; hero.style.setProperty('--lx', x + 'px'); hero.style.setProperty('--ly', y + 'px'); });
    }, {passive:true});
  }

  /* TYPEWRITER: types → holds → deletes → next sentence, forever. One loop only (single timer + run token), paused while the
     tab is hidden or the hero is off-screen. The hidden ".tw-ghost" copies of all five sentences reserve the tallest height,
     so nothing below the line moves. Reduced motion: the first sentence is shown statically, with no cursor blink. */
  const SENTENCES = [
    'We engineer solutions that move businesses forward.',
    'We build intelligent systems for tomorrow.',
    'We transform creativity into digital experiences.',
    'We automate possibilities.',
    'We develop technology without boundaries.'
  ];
  const TYPE_MS = [60, 80], HOLD_MS = 1600, DELETE_MS = [28, 40], GAP_MS = 380;     // typing / pause / deleting / gap between sentences
  function initTypewriter(){
    const wrap = document.getElementById('hero-rot'), el = document.getElementById('tw-text'); if(!wrap || !el) return;
    el.textContent = SENTENCES[0];
    if(reduced){ wrap.classList.add('tw-static'); return; }
    let i = 0, n = 0, mode = 'type', timer = 0, running = false, onScreen = true;
    const rnd = r => r[0] + Math.random() * (r[1] - r[0]);
    const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
    function tick(){
      if(!running) return;
      const s = SENTENCES[i];
      if(mode === 'type'){
        n++; el.textContent = s.slice(0, n); wrap.classList.add('typing');
        if(n >= s.length){ mode = 'hold'; wrap.classList.remove('typing'); return later(tick, HOLD_MS); }
        return later(tick, rnd(TYPE_MS));
      }
      if(mode === 'hold'){ mode = 'delete'; wrap.classList.add('typing'); return later(tick, 0); }
      n--; el.textContent = s.slice(0, Math.max(n, 0));
      if(n <= 0){ mode = 'type'; i = (i + 1) % SENTENCES.length; wrap.classList.remove('typing'); return later(tick, GAP_MS); }
      later(tick, rnd(DELETE_MS));
    }
    const sync = () => {
      const should = onScreen && !document.hidden && !CYMOR.introActive();
      if(should && !running){ running = true; if(mode === 'type' && n === 0 && el.textContent === SENTENCES[0]) n = SENTENCES[0].length, mode = 'hold'; later(tick, mode === 'hold' ? 900 : 200); }
      else if(!should && running){ running = false; clearTimeout(timer); }
    };
    if('IntersectionObserver' in window) new IntersectionObserver(es => { onScreen = es[0].isIntersecting; sync(); }).observe(wrap);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('cymor:loaded', sync);
    n = SENTENCES[0].length; mode = 'hold';          // the first sentence is already on screen (no flash of empty text); it holds, then deletes
    sync();
  }
  initCore(); initLight(); initTypewriter();
})();
