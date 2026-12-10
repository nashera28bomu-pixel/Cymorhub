/*
  CASE STUDY renderer (editorial layout used by the project detail view for FEATURED projects and for any
  project that has an entry in data/case-studies.json). Only verified facts are shown: sections whose data
  does not exist (problem, solution, approach, results) are omitted — never invented. See docs/CONTENT-GAPS.md.
*/
(function(){
  let extras = [];
  const ready = fetch('data/case-studies.json').then(r => r.ok ? r.json() : []).catch(() => []).then(x => { extras = Array.isArray(x) ? x : []; });
  const extra = id => extras.find(e => e.id === id) || {};
  const has = p => !!p.featured || extras.some(e => e.id === p.id);
  const block = (n, title, body) => body ? `<section class="cs-block"><h4><i>${n}</i>${esc(title)}</h4>${body}</section>` : '';
  const list = a => a && a.length ? `<ul class="cs-list">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const para = t => t ? `<p>${esc(t)}</p>` : '';

  function render(p){
    const x = extra(p.id), techs = window.CymorTech ? window.CymorTech.forProject(p) : [];
    let n = 0;
    const shots = (x.screenshots || []).filter(safeUrl);
    return `
      <div class="cs-hero"><div class="project-thumb">${thumbHTML(p, true)}</div></div>
      <div class="cs-body">
        <div class="cs-head"><span class="eyebrow">Case study</span><h3 id="modal-heading">${esc(p.name)}</h3>
          <div class="cs-meta">${badge(p)}${p.version ? `<span>${esc(p.version)}</span>` : ''}<span>${esc(catLabel(p.category))}</span></div></div>
        ${block(String(++n).padStart(2, '0'), 'Overview', para(p.description || p.shortDescription))}
        ${block(String(++n).padStart(2, '0'), 'The problem', para(x.problem))}
        ${block(String(++n).padStart(2, '0'), 'The solution', para(x.solution))}
        ${block(String(++n).padStart(2, '0'), 'Main features', list(p.features))}
        ${block(String(++n).padStart(2, '0'), 'Technologies', techs.length || (p.tech || []).length ? `<div class="project-tags">${[...new Set([...(p.tech || []), ...techs.map(t => t.name)])].map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '')}
        ${block(String(++n).padStart(2, '0'), 'Development approach', para(x.approach))}
        ${block(String(++n).padStart(2, '0'), 'Results', list(x.results))}
        ${shots.length ? `<div class="cs-shots">${shots.map(s => `<img src="${esc(s)}" alt="${esc(p.name)} screenshot" loading="lazy" decoding="async" data-shot>`).join('')}</div>` : ''}
      </div>`;
  }
  window.CYMOR.caseStudy = { has, render, ready };
})();
