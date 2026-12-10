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

  /* rotating phrases: crossfade, paused when hidden; static first phrase for reduced motion */
  function initPhrases(){
    const el = document.getElementById('rot'); if(!el) return;
    const phrases = ['Engineering Digital Experiences.', 'Building Intelligent Systems.', 'Automating Possibilities.', 'Turning Ideas Into Products.', 'Creating Technology That Matters.', 'Beyond Traditional Development.'];
    el.textContent = phrases[0];
    if(reduced) return;
    let n = 0, timer = 0;
    const next = () => {
      el.classList.add('out');
      setTimeout(() => { n = (n + 1) % phrases.length; el.textContent = phrases[n]; el.classList.remove('out'); }, 450);
    };
    const run = () => { clearInterval(timer); timer = setInterval(next, 3400); };
    run();
    document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : run());
  }
  initCore(); initLight(); initPhrases();
})();
