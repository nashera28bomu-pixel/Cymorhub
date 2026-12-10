/*
  PROJECT INQUIRY — there is NO backend, so nothing is ever "submitted" silently. The form validates, builds a clear
  message, and hands it to WhatsApp (wa.me) or the visitor's email app (mailto:) using the contact details in
  data/socials.json. The success state is honest: it says the message is ready, not delivered.
*/
(function(){
  const form = document.getElementById('inquiry-form'); if(!form) return;
  const C = (window.CYMOR_CONFIG && CYMOR_CONFIG.inquiry) || {budgets:[], timelines:[]};
  const f = n => form.elements[n], $ = id => document.getElementById(id);
  const err = (name, msg) => { const el = $('err-' + name), inp = f(name); if(el) el.textContent = msg || ''; if(inp) (inp.length && inp[0] && inp[0].type === 'radio' ? [...inp] : [inp]).forEach(i => msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); return !msg; };
  const fill = (sel, items) => { sel.innerHTML = `<option value="">Select…</option>` + items.map(x => `<option>${esc(x)}</option>`).join(''); };
  fill(f('budget'), C.budgets); fill(f('timeline'), C.timelines);
  document.addEventListener('cymor:services-ready', e => { fill(f('service'), e.detail.map(s => s.name).concat(['Something else'])); const pre = form.dataset.pre; if(pre) f('service').value = pre; });
  let busy = false, built = null;

  function validate(){
    const v = n => String(f(n).value || '').trim(); let ok = true;
    ok = err('name', v('name').length < 2 ? 'Please enter your full name.' : '') && ok;
    ok = err('email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')) ? 'Enter a valid email address, e.g. name@example.com.' : '') && ok;
    ok = err('service', !v('service') ? 'Choose the service you need.' : '') && ok;
    ok = err('description', v('description').length < 20 ? 'Tell us a little more — at least 20 characters.' : v('description').length > 1500 ? 'Please keep it under 1,500 characters.' : '') && ok;
    ok = err('timeline', !v('timeline') ? 'Choose an expected timeline.' : '') && ok;
    ok = err('contact', !form.querySelector('input[name="contact"]:checked') ? 'Choose how you would like to be contacted.' : '') && ok;
    return ok;
  }
  function message(){
    const v = n => String(f(n).value || '').trim();
    return [`Hello CYMOR TECH SERVICES,`, `I'd like to start a project.`, '',
      `Name: ${v('name')}`, v('org') ? `Business: ${v('org')}` : null, `Email: ${v('email')}`, `Service: ${v('service')}`,
      `Budget (indicative): ${v('budget') || 'Not sure yet'}`, `Timeline: ${v('timeline')}`, `Preferred contact: ${form.querySelector('input[name="contact"]:checked').value}`,
      '', 'Project description:', v('description')].filter(x => x !== null).join('\n');
  }
  form.addEventListener('input', e => { if(e.target.name) err(e.target.name, ''); const d = f('description'), c = $('desc-count'); if(c) c.textContent = `${d.value.length} / 1500`; });
  form.addEventListener('submit', e => {
    e.preventDefault(); if(busy) return;
    const sum = $('form-summary'); sum.textContent = '';
    if(!validate()){
      sum.textContent = 'Please fix the highlighted fields.'; const bad = form.querySelector('[aria-invalid="true"]'); if(bad) bad.focus(); return;
    }
    busy = true; const btn = $('inquiry-submit'); btn.disabled = true; btn.textContent = 'Preparing…';
    built = message();
    const wa = CYMOR.waUrl(built), mail = CYMOR.mailUrl(`Project inquiry — ${f('service').value}`, built), pref = form.querySelector('input[name="contact"]:checked').value;
    const ok = $('inquiry-success'); ok.hidden = false; form.hidden = true;
    const a = $('send-wa'), b = $('send-mail');
    a.hidden = !wa; if(wa) a.href = wa; b.hidden = !mail; if(mail) b.href = mail;
    (pref === 'Email' ? b : a).classList.add('btn-primary'); (pref === 'Email' ? a : b).classList.remove('btn-primary');
    $('built-msg').textContent = built; ok.querySelector('h3').focus();
    setTimeout(() => { busy = false; }, 4000);
  });
  $('copy-msg').addEventListener('click', async () => {
    const b = $('copy-msg'); try{ await navigator.clipboard.writeText(built); b.textContent = 'Copied ✓'; }catch(e){ b.textContent = 'Select the text above to copy'; }
    setTimeout(() => { b.textContent = 'Copy message'; }, 2400);
  });
  $('edit-msg').addEventListener('click', () => { $('inquiry-success').hidden = true; form.hidden = false; const b = $('inquiry-submit'); b.disabled = false; b.textContent = 'Prepare my inquiry'; busy = false; f('name').focus(); });
  window.CymorInquiry = { prefill(service){ form.dataset.pre = service; if(f('service').options.length > 1) f('service').value = service; document.getElementById('inquiry').scrollIntoView({behavior:CYMOR.reduced() ? 'auto' : 'smooth'}); setTimeout(() => f('name').focus({preventScroll:true}), 500); } };
  document.addEventListener('click', e => { const b = e.target.closest('[data-inquiry-service]'); if(b) window.CymorInquiry.prefill(b.dataset.inquiryService); });
})();
