/* PROJECT DETAIL — bottom-sheet on phones, centred panel on desktop; editorial layout for case-study projects.
   Accessible: aria-modal dialog, focus trap, Escape closes, focus returns, page title reflects the open project. */
(function(){
  let lastFocus = null, baseTitle = document.title;
  const sec = (title, body) => body ? `<h4 class="modal-sub">${esc(title)}</h4>${body}` : '';
  function standard(p){
    const techs = window.CymorTech ? window.CymorTech.forProject(p).map(t => t.name) : [];
    const tags = [...new Set([...(p.tech || []), ...techs])];
    return `
      <div class="modal-thumb project-thumb">${thumbHTML(p, true)}</div>
      <div class="modal-title"><h3 id="modal-heading">${esc(p.name)}</h3>${badge(p)}</div>
      <p class="modal-desc">${esc(p.description || p.shortDescription)}</p>
      ${sec('Capabilities', (p.features || []).length ? `<ul class="modal-features">${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '')}
      ${tags.length ? sec('Technologies', `<div class="modal-tags project-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>`) : ''}
      <dl class="modal-facts">${p.status ? `<div><dt>Status</dt><dd>${esc(p.status)}</dd></div>` : ''}${p.version ? `<div><dt>Version</dt><dd>${esc(p.version)}</dd></div>` : ''}<div><dt>Type</dt><dd>${esc(catLabel(p.category))}</dd></div>${CYMOR.projectLinks(p).repo && CYMOR.repoOwner(CYMOR.projectLinks(p).repo) ? `<div><dt>Maintained by</dt><dd>${esc(CYMOR.repoOwner(CYMOR.projectLinks(p).repo).label)}</dd></div>` : ''}</dl>`;
  }
  function html(p){
    const cs = window.CYMOR.caseStudy && window.CYMOR.caseStudy.has(p);
    const L = CYMOR.projectLinks(p), owner = L.repo && CYMOR.repoOwner(L.repo);
    const waMsg = `Hello CYMOR TECH SERVICES, I saw ${p.name} on your website and I'd like to discuss something similar.`;
    return `
      <button class="modal-close" id="modal-close-btn" type="button" aria-label="Close project details">✕</button>
      <div class="modal-handle"></div>
      ${cs ? window.CYMOR.caseStudy.render(p) : standard(p)}
      <div class="modal-ctas">
        ${L.live ? `<a class="btn-primary" href="${esc(L.live)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>` : ''}
        ${L.pair ? `<a class="${L.live ? 'btn-ghost' : 'btn-primary'}" href="${esc(L.pair)}" target="_blank" rel="noopener noreferrer">Pair WhatsApp Device ↗</a>` : ''}
        ${L.repo ? `<a class="btn-ghost" href="${esc(L.repo)}" target="_blank" rel="noopener noreferrer" aria-label="Source code of ${esc(p.name)} on GitHub${owner ? ' — ' + esc(owner.label) : ''} (opens in a new tab)">${CYMOR.icon.github} Source Code ↗</a>` : ''}
        ${!L.live && !L.pair && !L.repo ? '<span class="btn-ghost disabled">Coming Soon</span>' : ''}
        <a class="btn-ghost" data-wa-link data-wa-msg="${esc(waMsg)}" href="#contact" target="_blank" rel="noopener noreferrer">Build something like this</a>
      </div>`;
  }
  function close(){
    const o = document.getElementById('project-modal-overlay');
    if(!o.classList.contains('open')) return;
    o.classList.remove('open'); o.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock-scroll'); document.title = baseTitle;
    if(lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
  }
  window.openProjectModal = async function(id){
    const p = (window.CYMOR_PROJECTS || []).find(x => x.id === id); if(!p) return;
    if(window.CYMOR.caseStudy) await window.CYMOR.caseStudy.ready;
    const o = document.getElementById('project-modal-overlay'), m = document.getElementById('project-modal');
    lastFocus = document.activeElement;
    m.innerHTML = html(p); m.scrollTop = 0; CYMOR.bindContact(m);
    m.classList.toggle('is-case', !!(window.CYMOR.caseStudy && window.CYMOR.caseStudy.has(p)));
    o.classList.add('open'); o.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock-scroll');
    document.title = `${p.name} — CYMOR TECH SERVICES`;
    const x = document.getElementById('modal-close-btn'); x.addEventListener('click', close); x.focus({preventScroll:true});
  };
  document.addEventListener('DOMContentLoaded', () => {
    baseTitle = document.title;
    const o = document.getElementById('project-modal-overlay');
    o.addEventListener('click', e => { if(e.target === o) close(); });
    document.addEventListener('keydown', e => {
      if(!o.classList.contains('open')) return;
      if(e.key === 'Escape'){ close(); e.stopPropagation(); }
      if(e.key === 'Tab'){
        const f = [...o.querySelectorAll('a[href], button:not(:disabled)')];
        if(!f.length) return; const first = f[0], last = f[f.length - 1];
        if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    });
  });
  window.CymorModal = { close };
})();
