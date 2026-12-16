/*
  CINEMATIC BRAND REVEAL — "BEYOND DIGITAL."
  dark → golden particles → emerald light → metallic emblem forms and rotates → "BEYOND DIGITAL." →
  "ENGINEERING THE FUTURE." → CYMOR TECH SERVICES with a travelling gold sheen → crossfade into the site.
  Safe by design: Skip button (always visible after 0.6s), Escape, click-to-skip, a quick version for repeat
  visits in the same session / Save-Data, a motion-free version for reduced-motion, and a hard failsafe
  (inline script in <head> removes the lock after 12s even if this file never runs).
*/
(function(){
  const root = document.documentElement, intro = document.getElementById('intro');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduced = CYMOR.reduced(), mobile = CYMOR.mobile();
  const conn = navigator.connection;
  let seen = false; try{ seen = !!sessionStorage.getItem('cymor-intro'); sessionStorage.setItem('cymor-intro', '1'); }catch(e){}
  const quickMode = seen || (conn && conn.saveData);
  let done = false, skipped = false, core = null;

  function release(){ root.classList.remove('intro-on'); document.dispatchEvent(new CustomEvent('cymor:loaded')); }
  async function finish(fast){
    if(done) return; done = true;
    if(!intro){ release(); return; }
    intro.classList.add(fast || reduced ? 'fast-out' : 'exit');
    await wait(fast || reduced ? 260 : 520);
    release();
    await wait(700);
    if(core) core.dispose();
    intro.remove();
  }
  function tween(obj, key, to, ms){
    return new Promise(res => {
      const from = obj[key], t0 = performance.now();
      (function step(now){
        if(skipped) return res();
        const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2*p*p : 1 - Math.pow(-2*p + 2, 2) / 2;
        obj[key] = from + (to - from) * e;
        p < 1 ? requestAnimationFrame(step) : res();
      })(t0);
    });
  }
  const wl = ms => skipped ? Promise.resolve() : wait(ms);
  const show = id => { const el = document.getElementById(id); if(el) el.classList.add('on'); return el; };
  const hide = id => { const el = document.getElementById(id); if(el) el.classList.remove('on'); };

  async function sequence(){
    const skip = document.getElementById('intro-skip');
    const quick = () => { skipped = true; finish(true); };
    skip.addEventListener('click', e => { e.stopPropagation(); quick(); });
    intro.addEventListener('click', quick);
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !done) quick(); });
    setTimeout(() => { skip.classList.add('show'); try{ skip.focus({preventScroll:true}); }catch(e){} }, 600);

    if(reduced){                                    // motion-free: static emblem + name, fade only
      intro.classList.add('static'); show('intro-brand'); await wait(1100); return finish(true);
    }
    const stack = [];                               // no labels in the intro — the emblem is the star
    core = new CymorCore(document.getElementById('intro-canvas'), {
      nodes: mobile ? 70 : 120, labels: stack, rings: false, radius: mobile ? .19 : .18, grow: 0, sat: 0, dust: mobile ? 34 : 70, dprMax: mobile ? 1.5 : 2
    });
    core.dustA = 0; core.oy = mobile ? -.2 : -.24;   // emblem sits above the (viewport-centred) intro text
    core.start();

    if(quickMode){                                  // repeat visit: ~1.8s
      tween(core, 'dustA', 1, 500); tween(core, 'grow', 1, 800);
      await wl(500); show('intro-brand'); await wl(1000); return finish(false);
    }
    await wl(350); tween(core, 'dustA', 1, 1600);   // 1 — golden particles surface from the dark
    await wl(500);
    await tween(core, 'grow', 1, 2000);             // 2 — emerald light, the emblem materialises and turns
    core.beat = true;
    show('intro-l1'); await wl(1250); hide('intro-l1'); await wl(350);   // 3 — brand statement
    show('intro-l2'); await wl(1250); hide('intro-l2'); await wl(350);
    show('intro-brand'); core.pulse = 1;            // 4 — name with a gold sheen
    await wl(1700);
    finish(false);                                  // 5 — crossfade to the homepage
  }
  if(intro) sequence(); else release();
})();
