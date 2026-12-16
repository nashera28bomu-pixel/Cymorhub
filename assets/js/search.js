/* FILTERS + SEARCH. Filter chips are generated from real project metadata (category + tags) — nothing hard-coded. */
(function(){
  let active = 'all', query = '';
  const LABEL = {all:'All', apps:'Applications', tools:'Tools', bots:'Bots', ai:'AI', pwa:'PWA', automation:'Automation', education:'Education'};
  const ORDER = ['all', 'apps', 'tools', 'bots', 'ai', 'pwa'];
  const label = k => LABEL[k] || (k.length <= 3 ? k.toUpperCase() : k.charAt(0).toUpperCase() + k.slice(1));
  const hay = p => [p.name, p.shortDescription, p.description, p.category, (p.tech || []).join(' '), (p.tags || []).join(' '), (p.features || []).join(' ')].join(' ').toLowerCase();

  function apply(){
    const src = window.CYMOR_PROJECTS || [], q = query.trim().toLowerCase();
    const list = src.filter(p => (active === 'all' || p.category === active || (p.tags || []).includes(active)) && (!q || q.split(/\s+/).every(w => hay(p).includes(w))));
    renderProjects(list);
    const st = document.getElementById('filter-status');
    if(st) st.textContent = list.length === src.length ? `Showing all ${src.length} projects` : `Showing ${list.length} of ${src.length} projects`;
  }
  function reset(){ active = 'all'; query = ''; const s = document.getElementById('project-search'); if(s) s.value = ''; chips(); apply(); }
  function chips(){
    document.querySelectorAll('#filter-row .filter-chip').forEach(c => { const on = c.dataset.filter === active; c.classList.toggle('active', on); c.setAttribute('aria-pressed', on); });
  }
  document.addEventListener('cymor:projects-ready', e => {
    const keys = new Set(), tagCount = {};
    e.detail.forEach(p => { if(p.category) keys.add(p.category); (p.tags || []).forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; }); });
    Object.keys(tagCount).forEach(t => { if(tagCount[t] >= 2) keys.add(t); });   // single-use tags stay searchable but don't clutter the chip row
    const ks = ['all', ...[...keys].sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99 || a.localeCompare(b))];
    const row = document.getElementById('filter-chips'); if(!row) return;
    row.innerHTML = ks.map(k => `<button type="button" class="filter-chip" data-filter="${esc(k)}" aria-pressed="false">${esc(label(k))}</button>`).join('');
    chips(); apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('click', e => {
      const c = e.target.closest('#filter-row .filter-chip'); if(c){ active = c.dataset.filter; chips(); apply(); }
      if(e.target.closest('[data-reset-filters]')) reset();
    });
    const search = document.getElementById('project-search'); let t;
    if(search){
      search.addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { query = e.target.value; apply(); }, 150); });
      search.addEventListener('keydown', e => { if(e.key === 'Escape' && search.value){ search.value = ''; query = ''; apply(); } });
    }
  });
  window.CymorFilters = { setQuery(q){ const s = document.getElementById('project-search'); if(s) s.value = q; query = q; apply(); }, reset };
})();
