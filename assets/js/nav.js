/* NAVIGATION: floating glass bar (desktop ≥1100px), full-screen mobile menu, bottom tab bar (<900px), active-section tracking, magnetic buttons. */
(function(){
  const nav = document.getElementById('nav'), links = document.getElementById('nav-links');
  const ind = document.getElementById('nav-ind'), toggle = document.getElementById('nav-toggle');
  const mobile = document.getElementById('mobile-nav');
  if(!nav) return;
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 24), {passive:true});

  function moveIndicator(a){
    if(!a || !ind || getComputedStyle(links).display === 'none') return;
    ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; ind.style.opacity = 1;
  }
  const anchors = [...links.querySelectorAll('a')];
  const map = new Map(anchors.map(a => [a.getAttribute('href').slice(1), a]));
  const ALIAS = {why:'about', trust:'about', inquiry:'contact', system:'contact', featured:'projects'};
  const TAB = {stack:'services', lab:'projects', process:'services', why:'about', trust:'about', system:'contact', inquiry:'contact'};
  const tabs = [...document.querySelectorAll('.tabbar a')];
  let current = anchors[0];
  function setActive(id){
    const a = map.get(ALIAS[id] || id);
    if(a){ current = a; anchors.forEach(x => { x.classList.toggle('active', x === a); x === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); }); moveIndicator(a); }
    else if(id === 'top'){ anchors.forEach(x => { x.classList.remove('active'); x.removeAttribute('aria-current'); }); if(ind) ind.style.opacity = 0; }
    const alias = TAB[id] || id;
    tabs.forEach(t => { const on = t.getAttribute('href') === '#' + alias; t.classList.toggle('active', on); on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
  }
  const ids = ['top', ...anchors.map(a => a.getAttribute('href').slice(1)), 'why', 'trust', 'inquiry', 'system'];
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting) setActive(e.target.id); }), {rootMargin:'-45% 0px -50% 0px'});
  [...new Set(ids)].forEach(id => { const s = document.getElementById(id); if(s) io.observe(s); });
  addEventListener('resize', () => moveIndicator(current), {passive:true});
  document.fonts && document.fonts.ready.then(() => moveIndicator(current));
  setActive('top');

  function setMenu(open){
    mobile.classList.toggle('open', open); toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('lock-scroll', open); mobile.inert = !open;
    if(open){ const f = mobile.querySelector('a'); if(f) f.focus({preventScroll:true}); } else if(document.activeElement && mobile.contains(document.activeElement)) toggle.focus({preventScroll:true});
  }
  mobile.inert = true;
  toggle.addEventListener('click', () => setMenu(!mobile.classList.contains('open')));
  mobile.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if(e.key === 'Escape' && mobile.classList.contains('open')) setMenu(false); });
  matchMedia('(min-width: 1100px)').addEventListener('change', e => { if(e.matches) setMenu(false); });

  if(CYMOR.fine() && !CYMOR.reduced()){
    document.addEventListener('pointermove', e => {
      const b = e.target.closest && e.target.closest('.btn-primary, .btn-ghost'); if(!b || b.closest('.tilt')) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width/2) * .1}px, ${(e.clientY - r.top - r.height/2) * .18}px)`;
    }, {passive:true});
    document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.btn-primary, .btn-ghost'); if(b) b.style.transform = ''; });
  }
})();
