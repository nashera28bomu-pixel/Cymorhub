/*
  PROJECT SHOWCASE — renders data/projects.json (URLs are used EXACTLY as written; never rewritten).
  Fields: id, name, icon, shortDescription, description, features[], category, status, version, url
  Links: url (live site) | liveUrl, repoUrl (source code; legacy githubUrl still works), pairingUrl (WhatsApp pairing site)
  Optional: shot:false (no screenshot yet → branded card instead of a 404), featured, tags[], tech[], thumb (default screenshot: assets/projects/<id>.jpg)
  Provides: featured carousel + gallery cards. Detail view: modal.js / case-studies.js. Filters: search.js.
*/
window.CYMOR_PROJECTS = [];
const CAT_LABEL = {apps:'Application', bots:'Bot', tools:'Tool'};
const catLabel = c => CAT_LABEL[c] || (c ? c.charAt(0).toUpperCase() + c.slice(1) : '');

function buildTags(p){
  const tags = [];
  (p.tags || []).forEach(t => tags.push(t.length <= 3 ? t.toUpperCase() : t.charAt(0).toUpperCase() + t.slice(1)));
  (p.tech || []).forEach(t => tags.push(t));
  return tags;
}
function thumbHTML(p, eager){
  const src = p.shot === false ? '' : p.thumb || (CYMOR.projectLinks(p).live ? `assets/projects/${p.id}.jpg` : '');
  const img = src ? `<img src="${esc(src)}" alt="Screenshot of ${esc(p.name)}" width="1280" height="720" ${eager ? '' : 'loading="lazy"'} decoding="async" data-shot>` : '';
  return `<div class="thumb-art" style="--h:${hue(p.id)}"><span class="ta-icon" aria-hidden="true">${esc(p.icon || '🚀')}</span><b>${esc(p.name)}</b></div>${img}`;
}
function badge(p){ if(!p.status) return ''; return `<span class="status-badge ${esc((p.status || '').toLowerCase())}"><span class="dot"></span>${esc(p.status || '')}</span>`; }
const host = u => { try{ return new URL(u).hostname.replace(/^www\./, ''); }catch(e){ return ''; } };

/* Independent action buttons — each renders only when its URL exists. They are real <a> links, so a click never reaches the card's modal handler. */
function actionsHTML(p){
  const L = CYMOR.projectLinks(p), owner = L.repo && CYMOR.repoOwner(L.repo);
  const ext = (href, cls, text, aria, icon) => `<a class="btn-mini ${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(aria)} (opens in a new tab)">${icon || ''}<span>${text}</span>${CYMOR.icon.ext}</a>`;
  const btns = [];
  if(L.live) btns.push(ext(L.live, 'primary', 'Live Demo', `Live demo of ${p.name}`));
  if(L.pair) btns.push(ext(L.pair, L.live ? '' : 'primary', 'Pair WhatsApp Device', `Pair a WhatsApp device with ${p.name}`));
  if(L.repo) btns.push(ext(L.repo, 'src', 'Source Code', `Source code of ${p.name} on GitHub${owner ? ' — ' + owner.label : ''}`, CYMOR.icon.github));
  if(!btns.length) btns.push('<span class="btn-mini disabled">Coming Soon</span>');
  return `<div class="pc-actions">${btns.join('')}<button type="button" class="btn-mini ghost" data-open="${esc(p.id)}" aria-label="Details for ${esc(p.name)}">Details</button></div>`;
}
function projectCardHTML(p, i){
  return `
    <article class="project-card tilt rv" data-rv="up" style="--d:${(i % 3) * 90}ms" data-id="${esc(p.id)}" data-category="${esc(p.category)}">
      <div class="project-thumb">${thumbHTML(p)}${badge(p)}${p.featured ? '<span class="feat-star">★ FEATURED</span>' : ''}</div>
      <div class="project-body">
        <div class="pc-meta"><span class="pc-cat">${esc(catLabel(p.category))}</span>${p.version ? `<span class="pc-ver">${esc(p.version)}</span>` : ''}</div>
        <h3><button type="button" class="pc-title" data-open="${esc(p.id)}">${esc(p.name)}</button></h3>
        <p class="desc">${esc(p.shortDescription)}</p>
        <div class="project-tags">${buildTags(p).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        ${actionsHTML(p)}
      </div>
    </article>`;
}
function renderProjects(list){
  const grid = document.getElementById('projects-grid'); if(!grid) return;
  if(!list.length){ grid.innerHTML = `<div class="empty-state">No projects match that search. <button type="button" class="link-btn" data-reset-filters>Reset filters</button></div>`; return; }
  grid.innerHTML = list.map(projectCardHTML).join('');
  document.dispatchEvent(new CustomEvent('cymor:rv-refresh'));
}

/* ---------- featured carousel (uses the existing "featured" flag — nothing invented) ---------- */
function renderFeatured(list){
  const box = document.getElementById('featured'), track = document.getElementById('featured-track'); if(!box) return;
  const f = list.filter(p => p.featured); if(!f.length){ box.hidden = true; return; }
  track.innerHTML = f.map((p, i) => `
    <article class="feat-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${f.length}: ${esc(p.name)}" data-id="${esc(p.id)}">
      <div class="feat-shot"><div class="project-thumb">${thumbHTML(p, i === 0)}${badge(p)}</div></div>
      <div class="feat-copy">
        <span class="eyebrow">Featured · ${esc(catLabel(p.category))}</span>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.shortDescription)}</p>
        <ul class="feat-points">${(p.features || []).slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="project-tags">${buildTags(p).map(t => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="feat-cta">${CYMOR.projectLinks(p).live ? `<a class="btn-primary" href="${esc(CYMOR.projectLinks(p).live)}" target="_blank" rel="noopener noreferrer">Explore ${esc(p.name)} ↗</a>` : ''}${CYMOR.projectLinks(p).repo ? `<a class="btn-ghost" href="${esc(CYMOR.projectLinks(p).repo)}" target="_blank" rel="noopener noreferrer" aria-label="Source code of ${esc(p.name)} on GitHub (opens in a new tab)">${CYMOR.icon.github} Source Code</a>` : ''}<button type="button" class="btn-ghost" data-open="${esc(p.id)}">Read case study</button></div>
      </div>
    </article>`).join('');
  const dots = document.getElementById('featured-dots');
  dots.innerHTML = f.map((p, i) => `<button type="button" aria-label="Go to ${esc(p.name)}" data-slide="${i}"></button>`).join('');
  const slides = [...track.children];
  const go = i => { const s = slides[Math.max(0, Math.min(slides.length - 1, i))]; track.scrollTo({left:s.offsetLeft - track.offsetLeft, behavior:CYMOR.reduced() ? 'auto' : 'smooth'}); };
  const cur = () => { let k = 0, best = 1e9; slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft - track.offsetLeft - track.scrollLeft); if(d < best){ best = d; k = i; } }); return k; };
  const upd = () => { const k = cur(); dots.querySelectorAll('button').forEach((d, i) => { d.classList.toggle('on', i === k); i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); }); box.querySelector('.fc-prev').disabled = k === 0; box.querySelector('.fc-next').disabled = k === slides.length - 1; };
  box.querySelector('.fc-prev').onclick = () => go(cur() - 1);
  box.querySelector('.fc-next').onclick = () => go(cur() + 1);
  dots.addEventListener('click', e => { const b = e.target.closest('[data-slide]'); if(b) go(+b.dataset.slide); });
  let t = 0; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(upd, 60); }, {passive:true});
  track.addEventListener('keydown', e => { if(e.key === 'ArrowRight'){ e.preventDefault(); go(cur() + 1); } if(e.key === 'ArrowLeft'){ e.preventDefault(); go(cur() - 1); } });
  upd(); box.hidden = false;
}

function initInteractions(){
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-open]'); if(btn){ window.openProjectModal(btn.dataset.open); return; }
    const card = e.target.closest('.project-card');
    if(card && !e.target.closest('a, button')) window.openProjectModal(card.dataset.id);
  });
  // 3D tilt + cursor glow (desktop only)
  if(!CYMOR.fine() || CYMOR.reduced()) return;
  let raf = 0;
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('.tilt'); if(!t) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.setProperty('--mx', x * 100 + '%'); t.style.setProperty('--my', y * 100 + '%');
      t.style.setProperty('--ry', (x - .5) * 6 + 'deg'); t.style.setProperty('--rx', (.5 - y) * 6 + 'deg'); t.style.setProperty('--lift', '-5px');
    });
  }, {passive:true});
  document.addEventListener('pointerout', e => {
    const t = e.target.closest && e.target.closest('.tilt'); if(!t || t.contains(e.relatedTarget)) return;
    ['--rx', '--ry', '--lift'].forEach(k => t.style.removeProperty(k));
  });
}

function loadProjects(){
  const grid = document.getElementById('projects-grid');
  if(grid) grid.innerHTML = `<div class="empty-state">Loading projects…</div>`;
  fetch('data/projects.json')
    .then(res => { if(!res.ok) throw new Error('Failed to load projects.json'); return res.json(); })
    .then(data => {
      data.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));   // stable: featured first, original order otherwise
      window.CYMOR_PROJECTS = data; renderProjects(data); renderFeatured(data);
      const n = data.length;
      document.querySelectorAll('[data-project-count]').forEach(el => { el.textContent = n; el.dataset.target = n; });
      document.dispatchEvent(new CustomEvent('cymor:projects-ready', {detail:data}));
    })
    .catch(err => { console.error(err); if(grid) grid.innerHTML = `<div class="empty-state">Couldn't load projects right now. Check data/projects.json.</div>`; });
}
document.addEventListener('DOMContentLoaded', () => { initInteractions(); loadProjects(); });
