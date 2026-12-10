/* CYMOR INNOVATION LAB — from data/lab.json. Items are grouped by what the data says (current flag / status text).
   A progress bar only appears if an item has a hand-set numeric "progress" (0-100). No invented percentages or dates. */
(function(){
  const GROUPS = ['Currently building', 'In development', 'Upcoming releases', 'Experimental technology', 'Future concepts', 'More from the lab'];
  function group(p){
    const s = (p.status || '').toLowerCase();
    if(p.current) return GROUPS[0];
    if(/develop|build/.test(s)) return GROUPS[1];
    if(/coming|upcoming|soon|release/.test(s)) return GROUPS[2];
    if(/experiment/.test(s)) return GROUPS[3];
    if(/concept|future|idea/.test(s)) return GROUPS[4];
    return GROUPS[5];
  }
  document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('lab-grid'), sec = document.getElementById('lab'); if(!box) return;
    fetch('data/lab.json').then(r => r.ok ? r.json() : []).catch(() => []).then(list => {
      if(!list.length) return;
      const by = {}; list.forEach(p => (by[group(p)] = by[group(p)] || []).push(p));
      box.innerHTML = GROUPS.filter(g => by[g]).map(g => `
        <div class="lab-group"><h3 class="lab-group-title"><span class="dot"></span>${esc(g)}</h3>
        <div class="lab-items">${by[g].map(p => `<article class="lab-card glass rv" data-rv="up">
          <span class="lab-status ${p.current ? 'live' : ''}"><span class="dot"></span>${esc(p.status)}</span>
          <h4>${esc(p.name)}</h4><p>${esc(p.description)}</p>
          ${(p.focus || []).length ? `<div class="lab-focus"><small>Development focus</small><div class="project-tags">${p.focus.map(f => `<span>${esc(f)}</span>`).join('')}</div></div>` : ''}
          ${typeof p.progress === 'number' ? `<div class="lab-bar" role="progressbar" aria-valuenow="${+p.progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, +p.progress))}%"></i></div>` : ''}
          ${p.url && safeUrl(p.url) ? `<a class="btn-mini primary" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>` : ''}</article>`).join('')}</div></div>`).join('');
      sec.hidden = false; CYMOR.bindContact(box); document.dispatchEvent(new CustomEvent('cymor:rv-refresh'));
    });
  });
})();
