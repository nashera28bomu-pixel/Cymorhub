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
/* Inline icons (decorative; always aria-hidden) */
CYMOR.icon = {
  github: '<svg class="ic" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
  ext: '<svg class="ic" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M6 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5V10M9 2h5v5M14 2 7.5 8.5"/></svg>',
  link: '<svg class="ic" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M6.5 9.5a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.8.8M9.5 6.5a3 3 0 0 0-4.2 0L3 8.8a3 3 0 0 0 4.2 4.2l.8-.8"/></svg>'
};
/* Project link resolution. Schema (all optional): url|liveUrl = live site, repoUrl|githubUrl = source, pairingUrl = WhatsApp pairing site.
   Returned strings are the ORIGINAL values from projects.json, never rewritten; invalid / non-http(s) values are dropped. */
CYMOR.projectLinks = p => ({
  live: safeUrl(p.liveUrl || p.url) ? (p.liveUrl || p.url) : null,
  repo: safeUrl(p.repoUrl || p.githubUrl) ? (p.repoUrl || p.githubUrl) : null,
  pair: safeUrl(p.pairingUrl) ? p.pairingUrl : null
});
/* Owner of a repository (derived from its GitHub URL; nothing stored separately). */
CYMOR.repoOwner = u => { try{ const o = new URL(u).pathname.split('/')[1].toLowerCase();
  return o === 'cymortechservices' ? {id:'org', label:'CYMOR TECH SERVICES'} : o === 'nashera28bomu-pixel' ? {id:'personal', label:'Personal project'} : null; }catch(e){ return null; } };
/* Broken project screenshots fall back to the generated branded card (error events don't bubble → capture). */
document.addEventListener('error', e => { const t = e.target; if(t && t.tagName === 'IMG' && t.hasAttribute('data-shot')) t.remove(); }, true);
