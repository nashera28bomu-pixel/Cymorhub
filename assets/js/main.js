/* Cross-module orchestration (all feature modules self-initialise on DOMContentLoaded). */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  // technologies count for the founder stats (from data, not hard-coded)
  window.CYMOR_STACK_ALL_P.then(s => document.querySelectorAll('[data-tech-count]').forEach(el => { el.textContent = s.length; el.dataset.target = s.length; }));
  // smooth in-page anchors respect reduced motion + move focus for keyboard/screen-reader users
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if(!a || a.getAttribute('href') === '#') return;
    const t = document.getElementById(a.getAttribute('href').slice(1)); if(!t) return;
    e.preventDefault(); t.scrollIntoView({behavior:CYMOR.reduced() ? 'auto' : 'smooth', block:'start'});
    if(!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({preventScroll:true});
    history.replaceState(null, '', '#' + t.id);
  });
});
document.addEventListener('cymor:loaded', () => { document.documentElement.classList.add('loaded'); });

/* Testimonials: ONLY real entries from data/testimonials.json are shown. Empty file → the honest placeholder stays. */
document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('testimonials'); if(!box) return;
  fetch('data/testimonials.json').then(r => r.ok ? r.json() : []).catch(() => []).then(list => {
    const ok = (Array.isArray(list) ? list : []).filter(t => t && t.quote && t.name);
    if(!ok.length) return;
    box.innerHTML = `<div class="testi-grid">${ok.map(t => `<figure class="testi-card"><blockquote>“${esc(t.quote)}”</blockquote><figcaption><b>${esc(t.name)}</b>${t.role ? `<span>${esc(t.role)}</span>` : ''}</figcaption></figure>`).join('')}</div>`;
  });
});
