/*
  CONTACT LAYER — single source of truth is data/socials.json (never hard-code numbers elsewhere).
  Expected: email, whatsapp[] (local format e.g. "0113821327"), instagram[], telegram, tiktok.
  Any element with data-wa-link (optionally data-wa-msg="…") becomes a properly encoded wa.me link;
  data-mailto-link becomes a mailto: link (optionally data-mail-subject="…").
*/
window.CYMOR_SOCIALS_P = fetch('data/socials.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
CYMOR.social = {};
const DEFAULT_WA = "Hello CYMOR TECH SERVICES, I'd like to talk about a project.";

function toWhatsAppUrl(localNumber, message){
  const digits = String(localNumber).replace(/\D/g, '').replace(/^0/, '254');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
CYMOR.waUrl = (msg, idx) => { const n = (CYMOR.social.whatsapp || [])[idx || 0]; return n ? toWhatsAppUrl(n, msg || DEFAULT_WA) : null; };
CYMOR.mailUrl = (subject, body) => CYMOR.social.email ? `mailto:${CYMOR.social.email}?subject=${encodeURIComponent(subject || 'Project enquiry')}${body ? '&body=' + encodeURIComponent(body) : ''}` : null;

/* (Re)bind contact links inside root — call after rendering dynamic markup. */
CYMOR.bindContact = function(root){
  (root || document).querySelectorAll('[data-wa-link]').forEach(el => {
    const u = CYMOR.waUrl(el.dataset.waMsg || DEFAULT_WA, +el.dataset.waIdx || 0); if(u) el.setAttribute('href', u);
  });
  (root || document).querySelectorAll('[data-mailto-link]').forEach(el => {
    const u = CYMOR.mailUrl(el.dataset.mailSubject); if(u) el.setAttribute('href', u);
  });
};
CYMOR.socialLinks = function(){
  const d = CYMOR.social, out = [], hs = v => String(v).replace(/[^\w.\-]/g, '');
  (d.whatsapp || []).forEach((n, i) => out.push({kind:'WhatsApp', text:n, label:'WhatsApp ' + n, href:CYMOR.waUrl(DEFAULT_WA, i)}));
  if(d.email) out.push({kind:'Email', text:d.email, label:'Email ' + d.email, href:CYMOR.mailUrl('Project enquiry')});
  if(d.telegram) out.push({kind:'Telegram', text:'@' + hs(d.telegram), label:'Telegram @' + hs(d.telegram), href:`https://t.me/${hs(d.telegram)}`});
  (d.instagram || []).forEach(h => out.push({kind:'Instagram', text:'@' + hs(h), label:'Instagram @' + hs(h), href:`https://instagram.com/${hs(h)}`}));
  if(d.tiktok) out.push({kind:'TikTok', text:'@' + hs(d.tiktok), label:'TikTok @' + hs(d.tiktok), href:`https://tiktok.com/@${hs(d.tiktok)}`});
  (d.github || []).forEach(g => { const u = safeUrl(g.url); if(u) out.push({kind:'GitHub', rowKind:g.label, text:g.handle, label:g.label + ' on GitHub (opens in a new tab)', href:g.url}); });
  return out.filter(x => x.href);
};
function renderSocialLists(){
  const links = CYMOR.socialLinks();
  document.querySelectorAll('[data-social-list]').forEach(box => {
    const compact = box.dataset.socialList === 'compact';
    box.innerHTML = links.map(s => `<li><a class="${compact ? 'social-chip' : 'contact-row'}" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}"><b>${esc(compact ? s.kind : (s.rowKind || s.kind))}</b>${compact ? (/WhatsApp|Instagram|GitHub/.test(s.kind) ? `<span>&nbsp;· ${esc(s.text)}</span>` : '') : `<span>${esc(s.text)}</span>`}</a></li>`).join('');
  });
}
/* GitHub profile cards (About section): label, purpose and link come from data/socials.json → "github". */
function renderGithubCards(d){
  document.querySelectorAll('[data-github-list]').forEach(box => {
    const list = (d.github || []).filter(g => safeUrl(g.url)); if(!list.length){ box.hidden = true; return; }
    box.innerHTML = list.map(g => `<li><a class="gh-card ${g.id === 'organization' ? 'org' : 'personal'}" href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(g.label)}: github.com/${esc(g.handle)} (opens in a new tab)">
      <span class="gh-ic">${CYMOR.icon.github}</span>
      <span class="gh-tx"><span class="gh-kind">${g.id === 'organization' ? 'Organization' : 'Personal'}</span><b>${esc(g.label)}</b><span class="gh-handle">github.com/${esc(g.handle)}</span><span class="gh-desc">${esc(g.description)}</span></span>
      <span class="gh-go" aria-hidden="true">${CYMOR.icon.ext}</span></a></li>`).join('');
    box.hidden = false;
  });
}
window.CYMOR_SOCIALS_P.then(d => {
  renderGithubCards(d || {});
  CYMOR.social = d || {};
  CYMOR.bindContact(document); renderSocialLists();
  const e = document.querySelectorAll('[data-social-email]'); e.forEach(x => { x.textContent = d.email || ''; });
  document.dispatchEvent(new CustomEvent('cymor:socials-ready', {detail:d}));
});
