/* Shared helpers (loaded first). Everything dynamic is escaped with esc(); URLs are validated with safeUrl(). */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Returns the ORIGINAL string when it is a valid http(s) URL (never rewrites it), otherwise null. */
function safeUrl(u){ try{ const x = new URL(u, location.href); return (x.protocol === 'https:' || x.protocol === 'http:') ? String(u) : null; }catch(e){ return null; } }
function hue(id){ let h = 0; for(const c of id) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
window.CYMOR = window.CYMOR || {};
CYMOR.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
CYMOR.mobile = () => matchMedia('(max-width: 767px)').matches;
CYMOR.fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
CYMOR.introActive = () => document.documentElement.classList.contains('intro-on');
CYMOR.festive = () => document.documentElement.dataset.theme === 'festive';
CYMOR.pal = () => window.CYMOR_PAL || {gold:'213,182,108', goldHi:'232,202,131', emerald:'52,164,122', emeraldDeep:'18,76,56', ivory:'244,241,233', silver:'167,169,174', accent2:'139,38,53', bg:'8,10,14'};
/* Broken project screenshots fall back to the generated branded card (error events don't bubble → capture). */
document.addEventListener('error', e => { const t = e.target; if(t && t.tagName === 'IMG' && t.hasAttribute('data-shot')) t.remove(); }, true);
