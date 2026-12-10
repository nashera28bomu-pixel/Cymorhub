/* COMMAND PALETTE — Ctrl/⌘ + K. Sections, projects, services, theme, contact options, project views. */
(function(){
  const root = document.getElementById('pal'), input = document.getElementById('pal-input'), list = document.getElementById('pal-list');
  if(!root) return;
  let items = [], shown = [], idx = 0, lastFocus = null;
  const go = sel => () => { const el = document.querySelector(sel); if(el) el.scrollIntoView({behavior:CYMOR.reduced() ? 'auto' : 'smooth'}); };
  const ext = url => () => window.open(url, '_blank', 'noopener,noreferrer');
  const view = v => () => { const b = document.querySelector(`[data-view="${v}"]`); if(b) b.click(); go('#projects')(); };

  function build(){
    const base = [
      {t:'Go to Services', h:'Navigate', run:go('#services')}, {t:'Go to Projects', h:'Navigate', run:go('#projects')},
      {t:'Go to Technology ecosystem', h:'Navigate', run:go('#stack')}, {t:'Go to Innovation Lab', h:'Navigate', run:go('#lab')},
      {t:'How we work', h:'Navigate', run:go('#process')}, {t:'Why CYMOR', h:'Navigate', run:go('#why')}, {t:'About the founder', h:'Navigate', run:go('#about')},
      {t:'System dashboard', h:'Navigate', run:go('#system')}, {t:'Start a project (inquiry form)', h:'Contact', run:go('#inquiry')}, {t:'Contact options', h:'Contact', run:go('#contact')},
      {t:'Projects: visual grid', h:'View', run:view('grid')}, {t:'Projects: interactive network', h:'View', run:view('network')}
    ];
    if(window.CymorTheme){
      const m = CymorTheme.get();
      if(CymorTheme.inSeason()) base.push({t: m === 'festive' ? 'Switch to CYMOR Original theme' : 'Switch to CYMOR Festive theme', h:'Theme', run:() => CymorTheme.toggle()});
    }
    const S = CYMOR.social || {};
    (S.whatsapp || []).forEach((n, i) => { const u = CYMOR.waUrl("Hello CYMOR TECH SERVICES, I'd like to talk about a project.", i); if(u) base.push({t:`Chat on WhatsApp ${S.whatsapp.length > 1 ? '(' + n + ')' : ''}`.trim(), h:'Contact', run:ext(u)}); });
    if(S.email) base.push({t:'Send an email', h:'Contact', run:() => { location.href = CYMOR.mailUrl('Project enquiry'); }});
    if(S.telegram) base.push({t:'Open Telegram', h:'Contact', run:ext(`https://t.me/${S.telegram}`)});
    const proj = (window.CYMOR_PROJECTS || []).map(p => ({t:'Open ' + p.name, h:'Project', run:() => window.openProjectModal(p.id)}));
    const svc = (window.CYMOR_SERVICES || []).map(s => ({t:'Service: ' + s.name, h:'Service', run:() => window.CymorInquiry && window.CymorInquiry.prefill(s.name)}));
    items = base.concat(proj, svc);
  }
  function render(){
    const q = input.value.trim().toLowerCase();
    shown = items.filter(i => !q || q.split(/\s+/).every(w => (i.t + ' ' + i.h).toLowerCase().includes(w))).slice(0, 12);
    idx = Math.min(idx, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((i, n) => `<li role="option" id="pal-${n}" aria-selected="${n === idx}" data-n="${n}"><span>${esc(i.t)}</span><em>${esc(i.h)}</em></li>`).join('') : `<li class="pal-empty" role="presentation">No matching command</li>`;
    input.setAttribute('aria-activedescendant', shown.length ? 'pal-' + idx : '');
    const sel = list.querySelector('[aria-selected="true"]'); if(sel && sel.scrollIntoView) sel.scrollIntoView({block:'nearest'});
  }
  function open(){ build(); lastFocus = document.activeElement; root.hidden = false; input.value = ''; idx = 0; render(); input.focus(); document.body.classList.add('lock-scroll'); }
  function close(){ root.hidden = true; document.body.classList.remove('lock-scroll'); if(lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true}); }
  function run(n){ const it = shown[n]; if(!it) return; close(); setTimeout(it.run, 60); }

  document.addEventListener('keydown', e => {
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); if(CYMOR.introActive()) return; root.hidden ? open() : close(); return; }
    if(root.hidden) return;
    if(e.key === 'Escape') close();
    else if(e.key === 'ArrowDown'){ e.preventDefault(); idx = (idx + 1) % Math.max(1, shown.length); render(); }
    else if(e.key === 'ArrowUp'){ e.preventDefault(); idx = (idx - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if(e.key === 'Enter'){ e.preventDefault(); run(idx); }
    else if(e.key === 'Tab') e.preventDefault();
  });
  input.addEventListener('input', () => { idx = 0; render(); });
  list.addEventListener('click', e => { const li = e.target.closest('li[data-n]'); if(li) run(+li.dataset.n); });
  root.addEventListener('pointerdown', e => { if(e.target === root) close(); });
  document.querySelectorAll('[data-pal-open]').forEach(b => b.addEventListener('click', open));
  window.CymorPalette = { open, close };
})();
