/*
  THEME ENGINE — "original" (permanent identity) and "festive" (seasonal edition).
  Loaded in <head> so data-theme is set before first paint. Choice is stored in localStorage and
  only honoured inside the festive window; after the window ends the site is always "original".
  Preview any time with ?theme=festive or ?theme=original (not stored).
*/
(function(){
  const C = window.CYMOR_CONFIG, F = C.festive, KEY = 'cymor-theme', root = document.documentElement;
  const PAL = {   // rgb triplets for canvas engines (core, lattice, network, constellation, festive)
    original:{gold:'213,182,108', goldHi:'232,202,131', emerald:'52,164,122', emeraldDeep:'18,76,56', ivory:'244,241,233', silver:'167,169,174', accent2:'139,38,53', bg:'8,10,14'},
    festive: {gold:'226,194,112', goldHi:'244,220,150', emerald:'46,176,128', emeraldDeep:'12,70,50', ivory:'248,244,232', silver:'178,182,184', accent2:'160,44,62', bg:'6,16,12'}
  };
  const COLOR = {original:'#080A0E', festive:'#06100c'};
  const listeners = [];
  let mode = 'original', preview = false;

  const inSeason = (d = new Date()) => !!F.enabled && d >= new Date(F.start) && d <= new Date(F.end);
  function stored(){ try{ return JSON.parse(localStorage.getItem(KEY)); }catch(e){ return null; } }
  function save(m){ try{ localStorage.setItem(KEY, JSON.stringify({mode:m, season:F.id})); }catch(e){} }
  function resolve(){
    const q = new URLSearchParams(location.search).get('theme');
    if(q === 'festive' || q === 'original'){ preview = true; return q; }
    if(!inSeason()) return 'original';                       // season over → always original
    const s = stored();
    if(s && s.season === F.id && (s.mode === 'festive' || s.mode === 'original')) return s.mode;
    return F.auto ? 'festive' : 'original';
  }
  function loadFestive(){
    if(document.getElementById('festive-js')) return;
    const s = document.createElement('script'); s.src = 'assets/js/festive.js'; s.id = 'festive-js'; s.defer = true; document.head.appendChild(s);
  }
  function syncUI(){
    const seasonal = inSeason() || preview;
    document.querySelectorAll('[data-season-control]').forEach(el => { el.hidden = !seasonal; });
    document.querySelectorAll('[data-theme-set]').forEach(b => { const on = b.dataset.themeSet === mode; b.setAttribute('aria-checked', on); b.classList.toggle('on', on); });
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      b.setAttribute('aria-checked', mode === 'festive');
      b.setAttribute('aria-label', mode === 'festive' ? 'Festive theme on. Switch to CYMOR Original' : 'Switch to CYMOR Festive theme');
      b.title = mode === 'festive' ? 'Switch to CYMOR Original' : 'Switch to CYMOR Festive';
    });
    document.querySelectorAll('[data-brand-icon]').forEach(img => { img.src = mode === 'festive' ? 'icon-festive.svg' : 'icon.svg'; });
    const meta = document.querySelector('meta[name="theme-color"]'); if(meta) meta.setAttribute('content', COLOR[mode]);
  }
  function apply(m, animate){
    if(animate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      root.classList.add('theme-switching'); setTimeout(() => root.classList.remove('theme-switching'), 900);
    }
    mode = m; root.dataset.theme = m; window.CYMOR_PAL = PAL[m];
    if(m === 'festive') loadFestive();
    syncUI();
    document.dispatchEvent(new CustomEvent('cymor:theme', {detail:{mode:m}}));
    listeners.forEach(fn => fn(m));
  }
  function set(m, opts){
    if(m !== 'festive' && m !== 'original') return;
    if(m === 'festive' && !(inSeason() || preview)) return;
    apply(m, true);
    if(!(opts && opts.persist === false) && !preview) save(m);
  }
  window.CymorTheme = { get: () => mode, set, toggle: () => set(mode === 'festive' ? 'original' : 'festive'), inSeason: () => inSeason() || preview, onChange: fn => listeners.push(fn) };

  apply(resolve(), false);
  document.addEventListener('DOMContentLoaded', () => {
    syncUI();
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-theme-toggle]'); if(t){ window.CymorTheme.toggle(); return; }
      const s = e.target.closest('[data-theme-set]'); if(s) set(s.dataset.themeSet);
    });
  });
})();
