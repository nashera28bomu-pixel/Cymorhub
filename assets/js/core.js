/*
  CYMOR CORE — dependency-free pseudo-3D engine on a 2D canvas (no WebGL, runs on low-end phones).
  Draws: golden/emerald dust, an emerald node-mesh sphere, orbiting technology satellites and a
  flat-shaded METALLIC GEM (icosahedron lit like polished gold). In the festive theme the gem becomes
  a hanging ornament. Used by the intro (intro.js) and the hero (hero.js). Colours come from CYMOR.pal().
*/
(function(){
  const TAU = Math.PI * 2;
  const DEFAULT_STACK = [
    {name:'JavaScript',caption:'WEB • APPS • BOTS'},{name:'Node.js',caption:'BACKEND • APIs'},
    {name:'Express',caption:'SERVERS • REST'},{name:'MongoDB',caption:'DATA • ATLAS'},
    {name:'Python',caption:'TOOLS • SCRIPTING'},{name:'HTML',caption:'STRUCTURE'},{name:'CSS',caption:'INTERFACES'}
  ];
  // Shared single fetch of data/stack.json (also used by the constellation). Falls back to defaults.
  window.CYMOR_STACK_ALL_P = fetch('data/stack.json').then(r => r.ok ? r.json() : DEFAULT_STACK).catch(() => DEFAULT_STACK);
  window.CYMOR_STACK_P = window.CYMOR_STACK_ALL_P.then(l => l.filter(s => s.orbit !== false));

  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
  const rgba = (c, a) => `rgba(${c},${a})`;

  // icosahedron
  const PHI = (1 + Math.sqrt(5)) / 2, IV = [];
  [[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],[0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]]
    .forEach(v => { const l = Math.hypot(...v); IV.push([v[0]/l, v[1]/l, v[2]/l]); });
  const IF = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const norm3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
  const LIGHT = norm3([-.45, -.7, -.62]);                 // towards viewer, upper-left (y down, viewer at -z)
  const HALF = norm3([LIGHT[0], LIGHT[1], LIGHT[2] - 1]);
  const mix = (a, b, t) => [a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t, a[2] + (b[2]-a[2])*t];

  class CymorCore{
    constructor(canvas, opts){
      this.cv = canvas;
      this.ctx = canvas.getContext('2d');
      this.o = Object.assign({nodes:140, link:.46, labels:[], dprMax:2, rings:true, grow:1, sat:1, radius:.27, gem:true, dust:0}, opts);
      this.grow = this.o.grow; this.sat = this.o.sat; this.gemA = 1; this.dustA = 1;
      this.ox = 0; this.oy = 0; this.scale = 1; this.pulse = 0;
      this.yaw = 0; this.pitch = .28; this.px = 0; this.py = 0; this.tpx = 0; this.tpy = 0; this.gy = .6;
      this.mx = -1e4; this.my = -1e4; this.hover = -1; this.onHover = null; this.beat = false;
      this.hits = []; this.lit = 0; this.litAt = 0;
      this.raf = 0; this.last = 0; this.t = 0; this.running = false;
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this._build();
      this._loop = this._loop.bind(this);
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas);
      this.resize();
    }
    _build(){
      const n = this.o.nodes, pts = [];
      const ga = Math.PI * (3 - Math.sqrt(5));
      for(let i = 0; i < n; i++){
        const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y*y), a = i * ga;
        pts.push({x:Math.cos(a)*r, y, z:Math.sin(a)*r});
      }
      this.pts = pts; this.edges = [];
      const L2 = this.o.link * this.o.link;
      for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++){
        const dx = pts[i].x-pts[j].x, dy = pts[i].y-pts[j].y, dz = pts[i].z-pts[j].z;
        if(dx*dx + dy*dy + dz*dz < L2) this.edges.push([i, j]);
      }
      const labels = this.o.labels;
      this.sats = labels.map((l, i) => ({
        name:l.name, caption:l.caption || '',
        r:1.45 + (i % 3) * .2, tilt:((i * 1.13) % Math.PI) - Math.PI/2,
        speed:(.16 + (i % 4) * .035) * (i % 2 ? -1 : 1), phase:i / labels.length * TAU
      }));
      // dust: normalised canvas coordinates, drifting upward with twinkle
      this.dust = Array.from({length:this.o.dust}, () => ({x:Math.random(), y:Math.random(), r:.5 + Math.random()*1.5, v:.004 + Math.random()*.012, ph:Math.random()*TAU, k:Math.random() < .62 ? 0 : Math.random() < .6 ? 1 : 2}));
    }
    resize(){
      const dpr = Math.min(window.devicePixelRatio || 1, this.o.dprMax);
      const w = this.cv.clientWidth, h = this.cv.clientHeight;
      if(!w || !h) return;
      this.w = w; this.h = h;
      this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(!this.running) this._draw();
    }
    setPointer(x, y){ this.mx = x; this.my = y; }
    setParallax(nx, ny){ this.tpx = nx; this.tpy = ny; }
    start(){ if(this.running) return; this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this._loop); }
    stop(){ this.running = false; cancelAnimationFrame(this.raf); }
    dispose(){ this.stop(); this._ro.disconnect(); }
    _loop(now){
      if(!this.running) return;
      const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
      if(!this.reduced){ this.t += dt; this.yaw += dt * .12; this.gy += dt * .55; }
      this.px += (this.tpx - this.px) * .05; this.py += (this.tpy - this.py) * .05;
      this.pulse = this.beat ? .32 + .22 * Math.sin(this.t * 3.2) : this.pulse * .94;
      if(this.t - this.litAt > 2.2 && this.sats.length){ this.litAt = this.t; this.lit = (this.lit + 1 + Math.floor(Math.random()*2)) % this.sats.length; }
      for(const d of this.dust){ d.y -= d.v * dt * 6; if(d.y < -.02){ d.y = 1.02; d.x = Math.random(); } }
      this._draw();
      this.raf = requestAnimationFrame(this._loop);
    }
    _proj(x, y, z, ry, rx, cx, cy, R){
      const x1 = x*Math.cos(ry) + z*Math.sin(ry), z1 = -x*Math.sin(ry) + z*Math.cos(ry);
      const y2 = y*Math.cos(rx) - z1*Math.sin(rx), z2 = y*Math.sin(rx) + z1*Math.cos(rx);
      const f = 3.2 / (3.2 + z2);
      return {x:cx + x1*R*f, y:cy + y2*R*f, z:z2, f};
    }
    _dust(c, P){
      if(!this.dust.length || this.dustA <= 0) return;
      const cols = [P.gold, P.emerald, P.ivory], fest = CYMOR.festive();
      for(const d of this.dust){
        const tw = .45 + .55 * Math.sin(this.t * 1.4 + d.ph), col = cols[d.k];
        c.fillStyle = rgba(fest && d.k === 2 ? P.goldHi : col, (.18 + .5 * tw) * this.dustA);
        c.beginPath(); c.arc(d.x * this.w, d.y * this.h, d.r, 0, TAU); c.fill();
      }
    }
    /* polished-gold icosahedron; faces sorted back→front and lit by a fixed key light */
    _gem(c, cx, cy, R, P, a){
      const fest = CYMOR.festive();
      const gy = this.gy + this.px * .8, gx = .42 + Math.sin(this.t * .6) * .18 + this.py * .4;
      const cyw = Math.cos(gy), syw = Math.sin(gy), cxp = Math.cos(gx), sxp = Math.sin(gx);
      const V = IV.map(v => {
        const x1 = v[0]*cyw + v[2]*syw, z1 = -v[0]*syw + v[2]*cyw, y2 = v[1]*cxp - z1*sxp, z2 = v[1]*sxp + z1*cxp;
        return [x1, y2, z2];
      });
      const dark = [88, 64, 24], light = [246, 228, 170], em = [16, 84, 60];
      const faces = [];
      for(const f of IF){
        const A = V[f[0]], B = V[f[1]], Cc = V[f[2]];
        const n = norm3([(A[0]+B[0]+Cc[0]), (A[1]+B[1]+Cc[1]), (A[2]+B[2]+Cc[2])]);
        if(n[2] > 0) continue;                                   // facing away from the viewer
        const diff = Math.max(0, n[0]*LIGHT[0] + n[1]*LIGHT[1] + n[2]*LIGHT[2]);
        const spec = Math.pow(Math.max(0, n[0]*HALF[0] + n[1]*HALF[1] + n[2]*HALF[2]), 22);
        faces.push({f, diff, spec, z:(A[2]+B[2]+Cc[2])/3});
      }
      faces.sort((p, q) => q.z - p.z);
      const S = R * .46;
      c.save(); c.globalAlpha = a;
      // soft golden halo behind the gem
      const halo = c.createRadialGradient(cx, cy, 0, cx, cy, S * 2.1);
      halo.addColorStop(0, rgba(P.gold, .34 + this.pulse * .2)); halo.addColorStop(.55, rgba(P.emerald, .10)); halo.addColorStop(1, rgba(P.gold, 0));
      c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, S * 2.1, 0, TAU); c.fill();
      for(const fc of faces){
        let col = mix(dark, light, Math.min(1, Math.pow(fc.diff, .85) * 1.05));
        if(fc.diff < .3) col = mix(col, em, (.3 - fc.diff) / .3 * .7);          // emerald bounce light in the shadows
        col = mix(col, [255, 255, 245], Math.min(.7, fc.spec * .8));
        c.fillStyle = `rgb(${col[0]|0},${col[1]|0},${col[2]|0})`;
        c.strokeStyle = rgba(P.ivory, .28); c.lineWidth = .8; c.lineJoin = 'round';
        c.beginPath();
        fc.f.forEach((vi, k) => { const v = V[vi], pf = 3.2 / (3.2 + v[2]), x = cx + v[0]*S*pf, y = cy + v[1]*S*pf; k ? c.lineTo(x, y) : c.moveTo(x, y); });
        c.closePath(); c.fill(); c.stroke();
      }
      if(fest){                                                   // festive: hanging-ornament cap + loop on the highest vertex
        let top = 0; V.forEach((v, i) => { if(v[1] < V[top][1]) top = i; });
        const v = V[top], pf = 3.2 / (3.2 + v[2]), tx = cx + v[0]*S*pf, ty = cy + v[1]*S*pf, dx = v[0], dy = v[1], dl = Math.hypot(dx, dy) || 1;
        const ux = dx / dl, uy = dy / dl, r = S * .12;
        c.fillStyle = rgba(P.goldHi, 1); c.strokeStyle = rgba(P.gold, 1); c.lineWidth = 1.2;
        c.beginPath(); c.arc(tx + ux*r*.6, ty + uy*r*.6, r, 0, TAU); c.fill();
        c.beginPath(); c.arc(tx + ux*r*2.6, ty + uy*r*2.6, r*1.5, 0, TAU); c.stroke();
        c.fillStyle = rgba(P.accent2, .95); c.beginPath(); c.arc(tx + ux*r*.6, ty + uy*r*.6, r*.42, 0, TAU); c.fill();
      }
      c.restore();
    }
    _draw(){
      const c = this.ctx, w = this.w, h = this.h; if(!w) return;
      const P = CYMOR.pal();
      c.clearRect(0, 0, w, h);
      this._dust(c, P);
      const g = ease(Math.min(1, Math.max(0, this.grow)));
      const R = Math.min(w, h) * this.o.radius * this.scale * (.12 + .88 * g);
      const cx = w/2 + this.ox * w, cy = h/2 + this.oy * h;
      const ry = this.yaw + this.px * .6, rx = this.pitch + this.py * .35;
      // atmosphere: emerald light with a warm gold core
      const glow = c.createRadialGradient(cx, cy, 0, cx, cy, R * (1.9 + this.pulse * .4));
      glow.addColorStop(0, rgba(P.emerald, (.20 + this.pulse * .2) * g));
      glow.addColorStop(.5, rgba(P.emeraldDeep, .16 * g));
      glow.addColorStop(1, rgba(P.bg, 0));
      c.fillStyle = glow; c.fillRect(0, 0, w, h);
      // the initial point of light
      const dotA = 1 - g * .7;
      c.beginPath(); c.arc(cx, cy, 2 + 3 * (1 - g), 0, TAU);
      c.fillStyle = rgba(P.goldHi, dotA); c.shadowColor = rgba(P.gold, 1); c.shadowBlur = 18; c.fill(); c.shadowBlur = 0;
      if(g <= 0) return;
      const sp = this.sats.map((s, i) => {
        const a = s.phase + this.t * s.speed, lx = Math.cos(a) * s.r, lz = Math.sin(a) * s.r;
        const p = this._proj(lx*Math.cos(s.tilt), lx*Math.sin(s.tilt), lz, ry, rx, cx, cy, R);
        p.s = s; p.i = i; return p;
      });
      this.hits = [];
      if(this.o.rings && this.sat > 0) this._rings(c, P, ry, rx, cx, cy, R);
      sp.filter(p => p.z > .1).forEach(p => this._label(c, P, p));
      // mesh
      const PP = this.pts.map(p => this._proj(p.x, p.y, p.z, ry, rx, cx, cy, R));
      for(const [i, j] of this.edges){
        const a = PP[i], b = PP[j], d = (1 - (a.z + b.z) / 2) * .5;
        c.strokeStyle = rgba(P.emerald, (.05 + d * .30) * g);
        c.lineWidth = 1; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      }
      for(const p of PP){
        const d = (1 - p.z) * .5, dx = p.x - this.mx, dy = p.y - this.my;
        const near = Math.max(0, 1 - Math.sqrt(dx*dx + dy*dy) / 120);
        c.fillStyle = near > .05 ? rgba(P.goldHi, (.5 + near * .5) * g) : rgba(P.ivory, (.2 + d * .6) * g);
        c.beginPath(); c.arc(p.x, p.y, (1 + d * 1.3 + near * 1.5) * p.f * (1 + this.pulse * .5), 0, TAU); c.fill();
      }
      if(this.o.gem && this.gemA > 0) this._gem(c, cx, cy, R, P, g * this.gemA);
      sp.filter(p => p.z <= .1).forEach(p => this._label(c, P, p));
      let hv = -1;
      for(const h of this.hits) if(this.mx >= h.x && this.mx <= h.x + h.w && this.my >= h.y && this.my <= h.y + h.h) hv = h.i;
      if(hv !== this.hover){ this.hover = hv; if(this.onHover) this.onHover(hv, hv < 0 ? null : this.hits.find(h => h.i === hv), this.sats[hv]); }
    }
    _rings(c, P, ry, rx, cx, cy, R){
      c.lineWidth = 1;
      for(const s of this.sats){
        c.strokeStyle = rgba(P.gold, .08 * this.sat); c.beginPath();
        for(let k = 0; k <= 48; k++){
          const a = k / 48 * TAU, lx = Math.cos(a) * s.r, lz = Math.sin(a) * s.r;
          const p = this._proj(lx*Math.cos(s.tilt), lx*Math.sin(s.tilt), lz, ry, rx, cx, cy, R);
          k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y);
        }
        c.stroke();
      }
    }
    _label(c, P, p){
      const s = p.s, d = (1 - p.z) * .5, a = (.35 + d * .65) * this.sat;
      if(a <= .01) return;
      const size = Math.max(9, Math.round(11.5 * p.f)), hovered = this.hover === p.i, lit = this.lit === p.i;
      c.font = `500 ${size}px 'IBM Plex Mono', monospace`;
      const tw = c.measureText(s.name).width, w = tw + 22, h = size + 12, x = p.x - w/2, y = p.y - h/2;
      c.globalAlpha = a;
      c.shadowColor = hovered || lit ? rgba(P.gold, 1) : 'transparent'; c.shadowBlur = hovered ? 22 : lit ? 14 : 0;
      c.fillStyle = rgba(P.bg, .8); c.strokeStyle = hovered || lit ? rgba(P.goldHi, .95) : rgba(P.gold, .38);
      c.lineWidth = 1; c.beginPath();
      c.roundRect ? c.roundRect(x, y, w, h, h/2) : c.rect(x, y, w, h);
      c.fill(); c.stroke(); c.shadowBlur = 0;
      c.fillStyle = hovered || lit ? rgba(P.ivory, 1) : rgba(P.ivory, .8); c.textBaseline = 'middle'; c.textAlign = 'center';
      c.fillText(s.name, p.x, p.y + 1); c.globalAlpha = 1;
      if(this.sat > .5) this.hits.push({i:p.i, x, y, w, h});
    }
  }
  window.CymorCore = CymorCore;
})();
