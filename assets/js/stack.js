/*
  TECHNOLOGY ECOSYSTEM — interactive 3D constellation from data/stack.json.
  Every technology sits on its group's orbit; faint gold links join technologies that actually appear together
  in the same project (derived from project data, never invented). Drag to rotate, click a node (or use the
  accessible list below) to fly the camera to it and see its purpose + related projects.
  Also exports window.CymorTech.forProject(p) (used by case studies / project detail).
*/
(function(){
  const GROUPS = ['Frontend', 'Backend', 'Databases', 'Programming', 'AI & Automation', 'Deployment & Infrastructure'];
  const GTONE = {Frontend:'gold', Backend:'emerald', Databases:'ivory', Programming:'goldHi', 'AI & Automation':'silver', 'Deployment & Infrastructure':'accent2'};
  const TAU = Math.PI * 2;
  let stack = [], projects = [], nodes = [], links = [];
  const cv = document.getElementById('stack-canvas'), list = document.getElementById('stack-list'), detail = document.getElementById('stack-detail');

  const needle = n => n.toLowerCase().replace(/\.js$/, '');
  const mentions = (p, s) => {
    const k = needle(s.name), text = [p.name, p.description, (p.features || []).join(' '), (p.tech || []).join(' ')].join(' ').toLowerCase();
    return new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)').test(text);
  };
  window.CymorTech = { forProject: p => stack.filter(s => mentions(p, s)), all: () => stack };

  function toneOf(g){ return GTONE[g] || 'gold'; }
  function build(){
    nodes = []; const groups = GROUPS.filter(g => stack.some(s => s.group === g));
    groups.forEach((g, gi) => {
      const items = stack.filter(s => s.group === g), tilt = (gi / groups.length) * Math.PI - Math.PI / 2 + .35, r = 1 + gi * .13;
      items.forEach((s, i) => nodes.push({s, g, gi, r, tilt, a:i / items.length * TAU + gi * .9, tone:toneOf(g), x:0, y:0, z:0, f:1}));
    });
    links = [];
    for(let i = 0; i < nodes.length; i++) for(let j = i + 1; j < nodes.length; j++){
      const a = nodes[i].s, b = nodes[j].s;
      if(projects.some(p => mentions(p, a) && mentions(p, b))) links.push([i, j]);
    }
    list.innerHTML = groups.map(g => `<div class="stack-group" data-tone="${toneOf(g)}"><h3>${esc(g)}</h3><div>${stack.filter(s => s.group === g).map(s => `<button type="button" class="stack-chip" data-n="${esc(s.name)}">${esc(s.name)}</button>`).join('')}</div></div>`).join('');
  }
  function showDetail(s){
    const ps = projects.filter(p => mentions(p, s));
    detail.innerHTML = `<div class="sd-head"><span class="eyebrow">${esc(s.group)}</span><h3>${esc(s.name)}</h3><p class="stack-cap">${esc(s.caption)}</p></div>
      <p class="sd-purpose">${esc(s.purpose || '')}</p>
      ${ps.length ? `<p class="stack-sub">Related projects</p><div class="project-tags">${ps.map(p => `<button type="button" class="chip-btn" data-open="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</div>` : '<p class="stack-sub">Used across CYMOR work — no specific project example is listed yet.</p>'}`;
    document.querySelectorAll('.stack-chip').forEach(b => b.classList.toggle('active', b.dataset.n === s.name));
  }

  /* ----- 3D rendering ----- */
  let w = 0, h = 0, ctx, yaw = 0, tyaw = null, pitch = .45, vel = 0, drag = false, lx = 0, sel = -1, hov = -1, mx = -1e4, my = -1e4, raf = 0, running = false, visible = false, last = 0, t = 0;
  const reduced = CYMOR.reduced();
  function size(){ const dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; if(!w) return; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if(!running) draw(); }
  function project(){
    const R = Math.min(w, h) * (w < 520 ? .31 : .30), cx = w / 2, cy = h / 2, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    for(const n of nodes){
      const a = n.a, lx0 = Math.cos(a) * n.r, lz0 = Math.sin(a) * n.r;
      const x0 = lx0 * Math.cos(n.tilt), y0 = lx0 * Math.sin(n.tilt), z0 = lz0;
      const x1 = x0 * cyw + z0 * syw, z1 = -x0 * syw + z0 * cyw, y2 = y0 * cp - z1 * sp, z2 = y0 * sp + z1 * cp, f = 3.4 / (3.4 + z2);
      n.x = cx + x1 * R * f; n.y = cy + y2 * R * f; n.z = z2; n.f = f;
    }
    return {R, cx, cy, cyw, syw, cp, sp};
  }
  function draw(){
    if(!w) return; const P = CYMOR.pal(), c = ctx; c.clearRect(0, 0, w, h);
    const cam = project(), {R, cx, cy} = cam;
    const glow = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6); glow.addColorStop(0, `rgba(${P.gold},.22)`); glow.addColorStop(.5, `rgba(${P.emeraldDeep},.18)`); glow.addColorStop(1, `rgba(${P.bg},0)`);
    c.fillStyle = glow; c.fillRect(0, 0, w, h);
    // orbit rings
    const groups = [...new Set(nodes.map(n => n.gi))];
    for(const gi of groups){
      const n0 = nodes.find(n => n.gi === gi); c.strokeStyle = `rgba(${P[n0.tone]},.16)`; c.lineWidth = 1; c.beginPath();
      for(let k = 0; k <= 64; k++){
        const a = k / 64 * TAU, lx0 = Math.cos(a) * n0.r, lz0 = Math.sin(a) * n0.r, x0 = lx0 * Math.cos(n0.tilt), y0 = lx0 * Math.sin(n0.tilt);
        const x1 = x0 * cam.cyw + lz0 * cam.syw, z1 = -x0 * cam.syw + lz0 * cam.cyw, y2 = y0 * cam.cp - z1 * cam.sp, z2 = y0 * cam.sp + z1 * cam.cp, f = 3.4 / (3.4 + z2);
        const X = cx + x1 * R * f, Y = cy + y2 * R * f; k ? c.lineTo(X, Y) : c.moveTo(X, Y);
      }
      c.stroke();
    }
    // spokes + project co-occurrence links
    const act = sel >= 0 ? sel : hov;
    for(const [i, j] of links){ const a = nodes[i], b = nodes[j], on = act === i || act === j; c.strokeStyle = `rgba(${P.goldHi},${on ? .55 : .10})`; c.lineWidth = on ? 1.4 : 1; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(cx, cy, b.x, b.y); c.stroke(); }
    nodes.forEach((n, i) => { c.strokeStyle = `rgba(${P[n.tone]},${i === act ? .6 : .08})`; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(n.x, n.y); c.stroke(); });
    // centre emblem
    const cg = c.createRadialGradient(cx, cy, 0, cx, cy, 22); cg.addColorStop(0, `rgba(${P.goldHi},1)`); cg.addColorStop(1, `rgba(${P.gold},0)`); c.fillStyle = cg; c.beginPath(); c.arc(cx, cy, 22, 0, TAU); c.fill();
    c.fillStyle = `rgba(${P.bg},.95)`; c.font = "700 8px 'IBM Plex Mono', monospace"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CYMOR', cx, cy + 1);
    // nodes back→front
    [...nodes].sort((a, b) => b.z - a.z).forEach(n => {
      const i = nodes.indexOf(n), on = i === act, depth = (1 - n.z / 1.8) * .5 + .35, a = Math.min(1, Math.max(.35, depth));
      const size = Math.max(10, 11.5 * n.f * (w < 520 ? .9 : 1)); c.font = `500 ${size}px 'IBM Plex Mono', monospace`;
      const tw = c.measureText(n.s.name).width, bw = tw + 20, bh = size + 11, x = n.x - bw / 2, y = n.y - bh / 2;
      c.globalAlpha = on ? 1 : a; c.shadowColor = on ? `rgba(${P[n.tone]},1)` : 'transparent'; c.shadowBlur = on ? 20 : 0;
      c.fillStyle = `rgba(${P.bg},.86)`; c.strokeStyle = `rgba(${P[n.tone]},${on ? 1 : .5})`; c.lineWidth = on ? 1.6 : 1;
      c.beginPath(); c.roundRect ? c.roundRect(x, y, bw, bh, bh / 2) : c.rect(x, y, bw, bh); c.fill(); c.stroke(); c.shadowBlur = 0;
      c.fillStyle = on ? `rgba(${P.ivory},1)` : `rgba(${P.ivory},.82)`; c.fillText(n.s.name, n.x, n.y + 1); c.globalAlpha = 1;
      n.box = {x, y, w:bw, h:bh};
    });
  }
  function angDiff(a, b){ let d = (b - a) % TAU; if(d > Math.PI) d -= TAU; if(d < -Math.PI) d += TAU; return d; }
  function focus(i){   // choose the yaw that brings node i to the front
    const n = nodes[i], lx0 = Math.cos(n.a) * n.r, lz0 = Math.sin(n.a) * n.r, x0 = lx0 * Math.cos(n.tilt);
    const cand = [Math.atan2(-x0, lz0), Math.atan2(-x0, lz0) + Math.PI];
    const zf = th => -x0 * Math.sin(th) + lz0 * Math.cos(th);
    tyaw = zf(cand[0]) < zf(cand[1]) ? cand[0] : cand[1];
    if(reduced){ yaw = tyaw; tyaw = null; draw(); }
  }
  function select(i){ sel = i; showDetail(nodes[i].s); focus(i); if(!running) draw(); }
  function loop(now){
    if(!running) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if(tyaw != null){ const d = angDiff(yaw, tyaw); yaw += d * Math.min(1, dt * 4); if(Math.abs(d) < .002) tyaw = null; }
    else if(!drag){ yaw += (vel + .12 * dt * (sel >= 0 ? .2 : 1)); vel *= .94; }
    draw(); raf = requestAnimationFrame(loop);
  }
  function sync(){
    const want = visible && !document.hidden && !reduced;
    if(want && !running){ running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    else if(!want && running){ running = false; cancelAnimationFrame(raf); }
    if(!want) draw();
  }
  function hit(){ let k = -1; nodes.forEach((n, i) => { const b = n.box; if(b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h && (k < 0 || n.z < nodes[k].z)) k = i; }); return k; }
  function rel(e){ const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }

  function init(){
    if(!cv) return; ctx = cv.getContext('2d');
    cv.addEventListener('pointerdown', e => { rel(e); drag = true; lx = e.clientX; vel = 0; tyaw = null; cv.setPointerCapture(e.pointerId); cv.dataset.moved = ''; });
    cv.addEventListener('pointermove', e => {
      rel(e); if(drag){ const dx = e.clientX - lx; lx = e.clientX; yaw += dx * .006; vel = dx * .0016; if(Math.abs(dx) > 2) cv.dataset.moved = '1'; if(!running) draw(); }
      else { const k = hit(); if(k !== hov){ hov = k; cv.style.cursor = k >= 0 ? 'pointer' : 'grab'; if(!running) draw(); } }
    });
    cv.addEventListener('pointerup', e => { drag = false; rel(e); if(!cv.dataset.moved){ const k = hit(); if(k >= 0) select(k); } });
    cv.addEventListener('pointerleave', () => { hov = -1; });
    cv.addEventListener('keydown', e => { if(e.key === 'ArrowLeft'){ yaw -= .2; draw(); } if(e.key === 'ArrowRight'){ yaw += .2; draw(); } });
    list.addEventListener('click', e => { const b = e.target.closest('.stack-chip'); if(!b) return; const i = nodes.findIndex(n => n.s.name === b.dataset.n); if(i >= 0) select(i); });
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }).observe(cv);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('cymor:theme', () => { if(!running) draw(); });
    size(); sync(); detail.innerHTML = `<p class="stack-cap">Select a technology — drag the orbit to explore.</p>`;
  }
  Promise.all([window.CYMOR_STACK_ALL_P, new Promise(res => { document.addEventListener('cymor:projects-ready', e => res(e.detail), {once:true}); setTimeout(() => res([]), 8000); })]).then(([s, p]) => {
    stack = s; projects = p; build(); init();
  });
  window.CYMOR_STACK_ALL_P.then(s => { if(!stack.length) stack = s; });   // CymorTech works even if projects fail to load
})();
