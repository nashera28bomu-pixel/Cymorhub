/* SERVICES — rendered from data/services.json (all 8 preserved). Fields: icon, name, description, points[], category.
   Each card gets a crafted line icon, category styling and a "Discuss This Service" button that opens a
   properly encoded WhatsApp message built from data/socials.json (never a hard-coded number). */
(function(){
  const I = { // 24x24 stroke icons
    'WhatsApp Bots':'<path d="M4 5h16v11H9l-5 4z"/><circle cx="9" cy="10.5" r=".8"/><circle cx="12" cy="10.5" r=".8"/><circle cx="15" cy="10.5" r=".8"/>',
    'Website Development':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><path d="M9 14l-2 2 2 2M15 14l2 2-2 2"/>',
    'Automation':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    'Photo Editing':'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    'Video Editing':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/><path d="M7 3v2M12 3v2M17 3v2"/>',
    'Custom Software':'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
    'Tech Support':'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
    'Custom Digital Services':'<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 3v3M17.5 4.5h3"/>'
  };
  const icon = s => I[s.name] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[s.name]}</svg>` : `<span aria-hidden="true">${esc(s.icon)}</span>`;
  const msg = s => `Hello CYMOR TECH SERVICES, I'm interested in your ${s.name} service. Could we discuss my project?`;

  function card(s, i){
    return `<article class="service-card glass tilt rv" data-rv="up" data-cat="${esc((s.category || 'custom').toLowerCase())}" style="--d:${(i % 3) * 80}ms">
      <header><span class="service-icon">${icon(s)}</span><span class="service-cat">${esc(s.category || '')}</span><span class="service-num">${String(i + 1).padStart(2, '0')}</span></header>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.description)}</p>
      ${(s.points || []).length ? `<ul class="service-points">${s.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <div class="service-actions">
        <a class="btn-mini primary" data-wa-link data-wa-msg="${esc(msg(s))}" href="#contact" target="_blank" rel="noopener noreferrer" aria-label="Discuss ${esc(s.name)} on WhatsApp">Discuss This Service <span aria-hidden="true">→</span></a>
        <button type="button" class="btn-mini" data-inquiry-service="${esc(s.name)}">Request a quote</button>
      </div>
    </article>`;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('services-grid'); if(!grid) return;
    fetch('data/services.json').then(r => { if(!r.ok) throw 0; return r.json(); })
      .then(data => {
        window.CYMOR_SERVICES = data;
        grid.innerHTML = data.map(card).join('') + `<article class="service-card service-cta tilt rv" data-rv="up"><h3>Not sure which service fits?</h3><p>Describe the idea in your own words — we'll shape it into a plan together.</p><a class="btn-primary" href="#inquiry">Start a project</a></article>`;
        CYMOR.bindContact(grid);
        document.querySelectorAll('[data-service-count]').forEach(el => { el.textContent = data.length; el.dataset.target = data.length; });
        document.dispatchEvent(new CustomEvent('cymor:services-ready', {detail:data}));
        document.dispatchEvent(new CustomEvent('cymor:rv-refresh'));
      })
      .catch(() => { grid.innerHTML = `<div class="empty-state">Couldn't load services right now. Check data/services.json.</div>`; });
  });
})();
