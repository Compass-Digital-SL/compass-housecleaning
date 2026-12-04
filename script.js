/* Wrenfold Home Care · Compass Digital concept
   ---------------------------------------------------------------
   BUSINESS CONFIG — edit these values before using this page for a
   real business. Empty values show as clearly marked placeholders.
   --------------------------------------------------------------- */
const CONFIG = {
  businessName: 'Wrenfold Home Care',
  // WhatsApp number in international format, digits only (e.g. '447700900123').
  // Leave empty for the demo: WhatsApp then asks the visitor to choose a chat.
  whatsappNumber: '',
  // Booking inbox for the email fallback. The default is a placeholder that cannot receive mail.
  email: 'bookings@wrenfold-home.example',
  emailIsPlaceholder: true,
  // Optional: a real booking API or scheduling webhook (POST, JSON). When set, it is used
  // instead of WhatsApp/email and success is only shown after a 2xx response.
  bookingEndpoint: '',
  phoneDisplay: '',      // e.g. '+44 20 0000 0000'
  serviceArea: '',       // e.g. 'Serving North London'
  social: { instagram: '', facebook: '' }
};

const SERVICES = {
  'regular': 'Regular Cleaning',
  'deep': 'Deep Cleaning',
  'move-in': 'Move-In Cleaning',
  'move-out': 'Move-Out Cleaning',
  'kitchen-bath': 'Kitchen & Bathroom Cleaning',
  'custom': 'Custom Cleaning'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;
const root = document.documentElement;
const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const motion = hasGsap && !reduceMotion;
if (!motion) root.classList.remove('js-motion');

let lenis = null;

/* ---------- placeholders & year ---------- */
(function fillContact() {
  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
  const set = (key, value, fallback, href) => {
    const el = $(`[data-contact="${key}"]`); if (!el) return;
    if (value) {
      el.textContent = '';
      if (href) { const a = document.createElement('a'); a.href = href; a.textContent = value; el.append(a); }
      else el.textContent = value;
    } else { el.textContent = fallback; el.classList.add('is-placeholder'); }
  };
  set('phone', CONFIG.phoneDisplay, 'Phone: add business number', CONFIG.phoneDisplay ? `tel:${CONFIG.phoneDisplay.replace(/[^\d+]/g, '')}` : '');
  set('email', CONFIG.emailIsPlaceholder ? '' : CONFIG.email, `Email: ${CONFIG.email} (placeholder)`, `mailto:${CONFIG.email}`);
  set('area', CONFIG.serviceArea, 'Service area: to be confirmed');
  $$('[data-social]').forEach(a => {
    const url = CONFIG.social[a.dataset.social];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-label'); }
    else { a.addEventListener('click', e => e.preventDefault()); a.textContent += ' (placeholder)'; a.classList.add('is-placeholder'); }
  });
})();

/* ---------- smooth scroll ---------- */
function navOffset() { return ($('[data-nav]')?.offsetHeight || 70) + 12; }
function scrollToEl(el, after) {
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el === document.body ? 0 : el, { offset: -navOffset(), duration: 1.3, onComplete: after });
  } else {
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    if (after) setTimeout(after, reduceMotion ? 0 : 700);
  }
}
if (motion && typeof window.Lenis !== 'undefined') {
  lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.hasAttribute('data-done-reopen')) return;
  const id = a.getAttribute('href');
  if (id === '#' ) return;
  const target = id === '#top' ? document.body : $(id);
  if (!target) return;
  e.preventDefault();
  closeMenu();
  if (id === '#top') { lenis ? lenis.scrollTo(0, { duration: 1.3 }) : window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
  else scrollToEl(target);
  history.replaceState(null, '', id === '#top' ? location.pathname : id);
});

/* ---------- nav & menu ---------- */
const nav = $('[data-nav]');
const menu = $('[data-menu]');
const toggle = $('[data-menu-toggle]');
function onScrollNav() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
window.addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
function closeMenu() {
  if (!menu || menu.hidden) return;
  menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open');
  nav.classList.remove('is-scrolled-menu'); lenis?.start(); onScrollNav();
}
toggle?.addEventListener('click', () => {
  const open = menu.hidden;
  if (open) {
    menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); document.body.classList.add('menu-open'); nav.classList.add('is-scrolled'); lenis?.stop();
    $('a', menu)?.focus();
  } else { closeMenu(); toggle.focus(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu && !menu.hidden) { closeMenu(); toggle.focus(); } });
window.addEventListener('resize', () => { if (window.innerWidth > 1080) closeMenu(); });

/* ---------- services ---------- */
const svcList = $('[data-svc-list]');
const svcItems = $$('.svc', svcList);
function setService(item, { toggleable = false } = {}) {
  const wasActive = item.classList.contains('is-active');
  svcItems.forEach(s => { s.classList.remove('is-active'); $('.svc__btn', s).setAttribute('aria-expanded', 'false'); });
  if (toggleable && wasActive && !isDesktop()) return;
  item.classList.add('is-active'); $('.svc__btn', item).setAttribute('aria-expanded', 'true');
}
svcItems.forEach(item => {
  const btn = $('.svc__btn', item);
  btn.addEventListener('click', () => setService(item, { toggleable: true }));
  btn.addEventListener('mouseenter', () => { if (isDesktop() && window.matchMedia('(hover: hover)').matches) setService(item); });
  btn.addEventListener('focus', () => { if (isDesktop()) setService(item); });
});
function sizeSvcList() {
  if (!svcList) return;
  if (!isDesktop()) { svcList.style.minHeight = ''; return; }
  const h = Math.max(...svcItems.map(s => $('.svc__body', s).offsetHeight));
  svcList.style.minHeight = `${h + 8}px`;
}
window.addEventListener('resize', sizeSvcList);
window.addEventListener('load', sizeSvcList); sizeSvcList();

/* ---------- rooms tabs ---------- */
function makeTabs(tabs, onSelect) {
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', e => {
      const k = e.key; let n = null;
      if (k === 'ArrowRight') n = (i + 1) % tabs.length;
      if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') n = 0; if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(n); tabs[n].focus(); }
    });
  });
  function select(i) {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
    onSelect(i, tabs[i]);
  }
}
const roomTabs = $$('.rooms__tabs [role="tab"]');
makeTabs(roomTabs, (i, tab) => {
  $$('.rooms__panel').forEach(p => { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
  const panel = $('#' + tab.getAttribute('aria-controls'));
  if (motion) gsap.fromTo(panel.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, stagger: .08, ease: 'power3.out' });
  window.ScrollTrigger?.refresh();
});

/* ---------- before / after ---------- */
const BA = {
  kitchen: { b: ['ba-kitchen-before-1200.webp', 1200, 1800, 'Before (concept): a cluttered kitchen counter with dishes stacked by the sink', '50% 60%'], a: ['ba-kitchen-after-1800.webp', 1800, 1186, 'After (concept): a bright, tidy kitchen with clear white counters and wooden stools', '50% 50%'] },
  bath: { b: ['ba-bath-before-1200.webp', 1200, 1600, 'Before (concept): a dim, dated bathroom with a basin and toilet under a wooden ceiling', '50% 62%'], a: ['ba-bath-after-1200.webp', 1200, 1600, 'After (concept): a clean grey-tiled bathroom with a white vanity, round mirror and bathtub', '50% 55%'] },
  living: { b: ['ba-living-before-1800.webp', 1800, 1080, 'Before (concept): a living room with cushions and throws scattered across a white sofa', '50% 55%'], a: ['ba-living-after-1800.webp', 1800, 1200, 'After (concept): a calm living room with neatly arranged cushions and a clear coffee table', '50% 50%'] },
  bed: { b: ['ba-bed-before-1800.webp', 1800, 1200, 'Before (concept): an unmade bed with rumpled pink bedding and clutter on the floor', '50% 55%'], a: ['ba-bed-after-1200.webp', 1200, 1800, 'After (concept): a neatly made white bed beside a plant and a tall mirror', '50% 62%'] }
};
const compare = $('[data-compare]');
const range = $('[data-compare-range]');
function setPos(v) { v = Math.max(0, Math.min(100, v)); compare.style.setProperty('--pos', v + '%'); range.value = Math.round(v); range.setAttribute('aria-valuetext', `${Math.round(v)}% before image shown`); }
range.addEventListener('input', () => setPos(+range.value));
range.style.pointerEvents = 'none';
let dragging = false;
const posFromEvent = e => { const r = compare.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
compare.addEventListener('pointerdown', e => { dragging = true; compare.setPointerCapture(e.pointerId); setPos(posFromEvent(e)); });
compare.addEventListener('pointermove', e => { if (dragging) setPos(posFromEvent(e)); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => compare.addEventListener(t, () => { dragging = false; }));
function applyImg(img, [file, w, h, alt, pos]) {
  const small = file.replace('-1800.', '-900.').replace('-1200.', '-640.');
  const sw = file.includes('-1800.') ? 900 : 640;
  img.srcset = `assets/img/${small} ${sw}w, assets/img/${file} ${w}w`;
  img.sizes = '(min-width: 1400px) 1320px, 94vw';
  img.src = 'assets/img/' + file; img.width = w; img.height = h; img.alt = alt; img.style.objectPosition = pos;
}
function showBA(key) {
  const d = BA[key]; if (!d) return;
  const swap = () => { applyImg($('[data-before]'), d.b); applyImg($('[data-after]'), d.a); setPos(50); };
  if (reduceMotion) { swap(); return; }
  compare.classList.add('is-swapping');
  setTimeout(() => { swap(); const done = () => compare.classList.remove('is-swapping'); const a = $('[data-after]'); a.complete ? done() : a.addEventListener('load', done, { once: true }); setTimeout(done, 900); }, 280);
}
makeTabs($$('[data-ba-tabs] [role="tab"]'), (i, tab) => showBA(tab.dataset.ba));
applyImg($('[data-before]'), BA.kitchen.b); applyImg($('[data-after]'), BA.kitchen.a); setPos(50);

/* ---------- faq ---------- */
$$('.qa button').forEach(btn => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    const panel = $('#' + btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', String(!open));
    if (!open) {
      panel.hidden = false;
      if (motion) gsap.fromTo(panel, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .55, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
    } else if (motion) {
      gsap.to(panel, { height: 0, opacity: 0, duration: .4, ease: 'power2.inOut', onComplete: () => { panel.hidden = true; panel.style.height = ''; ScrollTrigger.refresh(); } });
    } else panel.hidden = true;
  });
});

/* =================================================================
   BOOKING REQUEST
   ================================================================= */
const form = $('[data-booking-form]');
const steps = $$('.bstep', form);
const progressItems = $$('[data-progress] li');
const statusEl = $('[data-step-status]');
const btnPrev = $('[data-prev]', form);
const btnNext = $('[data-next]', form);
const btnSubmit = $('[data-submit]', form);
const formError = $('[data-form-error]');
const card = $('.book__card');
const doneEl = $('[data-done]');
const STEP_NAMES = ['Choose your service', 'Tell us about your home', 'Preferred appointment', 'Contact details', 'Review & submit'];
const STORE = 'wrenfold-booking-draft';
let current = 1;
let submitting = false;
let lastHandoff = null;

const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
$('#f-date').min = todayISO(); $('#f-altdate').min = todayISO();

const val = name => { const el = form.elements[name]; if (!el) return ''; return (el instanceof RadioNodeList ? el.value : el.value || '').trim(); };

/* draft persistence (this browser tab only) */
function saveDraft() {
  try { const data = {}; new FormData(form).forEach((v, k) => { data[k] = v; }); sessionStorage.setItem(STORE, JSON.stringify(data)); } catch (_) {}
}
function restoreDraft() {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (!data) return;
    Object.entries(data).forEach(([k, v]) => {
      const el = form.elements[k]; if (!el) return;
      if (el instanceof RadioNodeList) { const r = [...el].find(x => x.value === v); if (r) r.checked = true; }
      else el.value = v;
    });
  } catch (_) {}
}
restoreDraft();
form.addEventListener('input', e => { saveDraft(); clearError(e.target.name); });
form.addEventListener('change', e => { saveDraft(); clearError(e.target.name); if (e.target.name === 'service') maybeDefaultFrequency(); if (e.target.name === 'channel') updateChannelNote(); });

function maybeDefaultFrequency() {
  const s = val('service');
  if ((s === 'move-in' || s === 'move-out') && !val('frequency')) { const r = [...form.elements.frequency].find(x => x.value === 'One-time'); if (r) r.checked = true; }
}

/* errors */
function groupEl(name) { const el = form.elements[name]; return el instanceof RadioNodeList ? el[0].closest('.seg, .tiles') : el; }
function setError(name, msg) {
  const p = $(`[data-err="${name}"]`, form); if (p) p.textContent = msg;
  const g = groupEl(name); if (!g) return;
  if (g.matches('.seg, .tiles')) { g.classList.add('is-invalid'); g.setAttribute('aria-invalid', 'true'); }
  else g.setAttribute('aria-invalid', 'true');
}
function clearError(name) {
  if (!name) return;
  const p = $(`[data-err="${name}"]`, form); if (p) p.textContent = '';
  const g = groupEl(name); if (!g) return;
  g.classList?.remove('is-invalid'); g.removeAttribute('aria-invalid');
  formError.textContent = '';
}
function validateStep(n) {
  const errs = [];
  const need = (name, msg) => { if (!val(name)) errs.push([name, msg]); };
  if (n === 1) need('service', 'Please choose a service to continue.');
  if (n === 2) {
    need('propertyType', 'Please choose a property type.');
    need('bedrooms', 'Please select the number of bedrooms.');
    need('bathrooms', 'Please select the number of bathrooms.');
    need('frequency', 'Please choose how often you’d like a clean.');
  }
  if (n === 3) {
    const d = val('date'), alt = val('altDate'), t = todayISO();
    if (!d) errs.push(['date', 'Please choose a preferred date.']);
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < t) errs.push(['date', 'Please choose today or a future date.']);
    if (alt && alt < t) errs.push(['altDate', 'The alternative date should be today or later.']);
    else if (alt && alt === d) errs.push(['altDate', 'Choose a different day from your preferred date, or leave this empty.']);
    need('time', 'Please choose a preferred time of day.');
  }
  if (n === 4) {
    const name = val('name'), phone = val('phone'), email = val('email');
    if (name.length < 2) errs.push(['name', 'Please enter your full name.']);
    const digits = phone.replace(/\D/g, '');
    if (!phone) errs.push(['phone', 'Please enter a phone number.']);
    else if (!/^[+\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) errs.push(['phone', 'Please enter a valid phone number (7–15 digits).']);
    if (!email) errs.push(['email', 'Please enter your email address.']);
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.push(['email', 'Please enter a valid email address.']);
    if (val('address').length < 4) errs.push(['address', 'Please enter the property address.']);
    if (val('city').length < 2) errs.push(['city', 'Please enter the city or area.']);
  }
  errs.forEach(([k, m]) => setError(k, m));
  if (errs.length) {
    const first = form.elements[errs[0][0]];
    (first instanceof RadioNodeList ? first[0] : first).focus({ preventScroll: false });
  }
  return errs.length === 0;
}

/* summary + message */
function bookingRequest() {
  return {
    service: { id: val('service'), label: SERVICES[val('service')] || '' },
    home: { propertyType: val('propertyType'), bedrooms: val('bedrooms'), bathrooms: val('bathrooms'), size: val('size'), frequency: val('frequency') },
    appointment: { preferredDate: val('date'), preferredTime: val('time'), alternativeDate: val('altDate') },
    contact: { name: val('name'), phone: val('phone'), email: val('email'), address: val('address'), city: val('city') },
    access: val('access'), notes: val('notes'),
    requestedAt: new Date().toISOString(), source: 'website-booking-request'
  };
}
function homeLine(r) {
  const h = r.home; const parts = [h.propertyType];
  parts.push(h.bedrooms === 'Studio' ? 'Studio' : `${h.bedrooms} bedroom${h.bedrooms === '1' ? '' : 's'}`);
  parts.push(`${h.bathrooms} bathroom${h.bathrooms === '1' ? '' : 's'}`);
  if (h.size) parts.push(`approx. ${h.size}`);
  return parts.join(' · ');
}
function summaryRows(r) {
  return [
    ['Service', r.service.label, 1],
    ['Home', homeLine(r), 2],
    ['Frequency', r.home.frequency, 2],
    ['Preferred', `${fmtDate(r.appointment.preferredDate)} · ${r.appointment.preferredTime}`, 3],
    ['Alternative', r.appointment.alternativeDate ? fmtDate(r.appointment.alternativeDate) : 'None given', 3],
    ['Name', r.contact.name, 4],
    ['Phone', r.contact.phone, 4],
    ['Email', r.contact.email, 4],
    ['Address', `${r.contact.address}, ${r.contact.city}`, 4],
    ['Pets / access', r.access || 'None given', 4],
    ['Notes', r.notes || 'None given', 4]
  ];
}
function messageText(r) {
  const lines = [`Hello ${CONFIG.businessName}, I’d like to request a cleaning.`, ''];
  summaryRows(r).forEach(([k, v]) => lines.push(`${k}: ${v}`));
  lines.push('', 'I understand this is a booking request, and that you’ll contact me to confirm availability and pricing.');
  return lines.join('\n');
}
function renderSummary() {
  const dl = $('[data-summary]'); dl.textContent = '';
  summaryRows(bookingRequest()).forEach(([k, v, step]) => {
    const row = document.createElement('div'); row.className = 'summary__row';
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'summary__edit'; b.textContent = 'Edit';
    b.setAttribute('aria-label', `Edit ${k.toLowerCase()}`); b.addEventListener('click', () => goTo(step));
    row.append(dt, dd, b); dl.append(row);
  });
  updateChannelNote();
}
function updateChannelNote() {
  const ch = val('channel'); const note = $('[data-channel-note]');
  if (CONFIG.bookingEndpoint) { note.textContent = 'Your request is sent securely to our booking system.'; return; }
  note.textContent = ch === 'email'
    ? `Opens your email app with the request written out, addressed to ${CONFIG.email}. You press send.`
    : CONFIG.whatsappNumber ? 'Opens WhatsApp with your request written out. You press send.' : 'Opens WhatsApp with your request written out. You choose the chat and press send.';
  const demo = $('[data-demo-note]');
  const isDemo = !CONFIG.whatsappNumber || CONFIG.emailIsPlaceholder;
  demo.hidden = !isDemo;
  demo.textContent = isDemo ? 'Demo concept: Wrenfold Home Care is not a real business, and no business WhatsApp number or booking inbox is connected yet. Your request will not reach a real cleaning team.' : '';
}

/* navigation between steps */
function goTo(n, { focus = true, scroll = true } = {}) {
  const from = steps[current - 1]; const to = steps[n - 1];
  const dir = n > current ? 1 : -1;
  if (n === 5) renderSummary();
  if (from !== to) {
    from.hidden = true; from.classList.remove('is-active');
    to.hidden = false; to.classList.add('is-active');
    if (motion) gsap.fromTo(to, { opacity: 0, x: 28 * dir }, { opacity: 1, x: 0, duration: .55, ease: 'power3.out', clearProps: 'transform' });
  }
  current = n;
  progressItems.forEach((li, i) => {
    li.classList.toggle('is-done', i < n - 1); li.classList.toggle('is-current', i === n - 1);
    if (i === n - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  $('[data-progress]').style.setProperty('--p', (n - 1) / 4);
  statusEl.textContent = `Step ${n} of 5 · ${STEP_NAMES[n - 1]}`;
  btnPrev.hidden = n === 1; btnNext.hidden = n === 5; btnSubmit.hidden = n !== 5;
  formError.textContent = '';
  const top = card.getBoundingClientRect().top;
  if (scroll && (top < 0 || top > window.innerHeight * .6)) scrollToEl(card);
  if (focus) { const l = $('legend', to); l.tabIndex = -1; l.focus({ preventScroll: true }); }
}
btnNext.addEventListener('click', () => { if (validateStep(current)) goTo(current + 1); });
btnPrev.addEventListener('click', () => goTo(current - 1));
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && current < 5 && e.target.type !== 'button' && e.target.type !== 'submit') { e.preventDefault(); btnNext.click(); }
});

/* handoff */
function buildHandoff(r) {
  const text = messageText(r);
  const ch = val('channel') || 'whatsapp';
  if (ch === 'email') {
    const subject = `Booking request: ${r.service.label} · ${fmtDate(r.appointment.preferredDate)}`;
    return { channel: 'email', text, url: `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` };
  }
  const num = CONFIG.whatsappNumber.replace(/\D/g, '');
  return { channel: 'whatsapp', text, url: `https://wa.me/${num}?text=${encodeURIComponent(text)}` };
}
function showDone(h) {
  lastHandoff = h;
  const title = $('[data-done-title]'); const text = $('[data-done-text]'); const reopen = $('[data-done-reopen]');
  if (h.channel === 'api') {
    title.textContent = 'Request received.';
    text.textContent = 'Your booking request has reached our team. We’ll be in touch using the details you gave.';
    reopen.hidden = true;
  } else if (h.channel === 'email') {
    title.textContent = 'Your request is ready in your email app.';
    text.textContent = `We’ve opened a new email with your booking summary. Press send to deliver it; until you do, it hasn’t reached us. If no email app opened, copy the summary and send it to ${CONFIG.email}.`;
    reopen.hidden = false; reopen.href = h.url; reopen.textContent = 'Open email again'; reopen.removeAttribute('target');
  } else {
    title.textContent = 'Your request is ready in WhatsApp.';
    text.textContent = 'We’ve opened WhatsApp with your booking summary filled in. Press send in WhatsApp to deliver it; until you do, it hasn’t reached us.';
    reopen.hidden = false; reopen.href = h.url; reopen.textContent = 'Open WhatsApp again'; reopen.target = '_blank';
  }
  form.hidden = true; $('[data-progress]').hidden = true; statusEl.hidden = true;
  doneEl.hidden = false;
  if (motion) gsap.fromTo(doneEl.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, stagger: .07, duration: .6, ease: 'power3.out' });
  doneEl.focus({ preventScroll: true });
  scrollToEl(card);
  try { sessionStorage.removeItem(STORE); } catch (_) {}
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (submitting) return;
  for (let s = 1; s <= 4; s++) { if (!validateStep(s)) { goTo(s, { focus: false }); validateStep(s); formError.textContent = 'Some details need attention before sending.'; return; } }
  submitting = true; btnSubmit.disabled = true; btnSubmit.textContent = 'Preparing…';
  const r = bookingRequest();
  try {
    if (CONFIG.bookingEndpoint) {
      const res = await fetch(CONFIG.bookingEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showDone({ channel: 'api', text: messageText(r) });
      return;
    }
    const h = buildHandoff(r);
    if (h.channel === 'whatsapp') {
      const w = window.open(h.url, '_blank');
      if (!w) {
        formError.textContent = '';
        const a = document.createElement('a'); a.href = h.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open WhatsApp';
        formError.append('Your browser blocked the new tab. ', a, ' to send your request.');
        a.addEventListener('click', () => showDone(h), { once: true });
        submitting = false; btnSubmit.disabled = false; btnSubmit.textContent = 'Request My Booking';
        return;
      }
      try { w.opener = null; } catch (_) {}
      showDone(h);
    } else {
      window.location.href = h.url;
      showDone(h);
    }
  } catch (err) {
    formError.textContent = 'Sorry, your request couldn’t be sent just now. Please try again, or choose another way to send it.';
  } finally {
    if (!doneEl.hidden) { submitting = false; }
    else { submitting = false; btnSubmit.disabled = false; btnSubmit.textContent = 'Request My Booking'; }
  }
});
$('[data-copy-summary]').addEventListener('click', async () => {
  const msg = $('[data-copied]');
  const text = lastHandoff?.text || messageText(bookingRequest());
  try { await navigator.clipboard.writeText(text); msg.textContent = 'Summary copied to your clipboard.'; }
  catch (_) { msg.textContent = 'Copy isn’t available here. Please select and copy the summary manually.'; }
});
$('[data-restart]').addEventListener('click', () => {
  form.reset(); doneEl.hidden = true; form.hidden = false; $('[data-progress]').hidden = false; statusEl.hidden = false;
  btnSubmit.disabled = false; btnSubmit.textContent = 'Request My Booking'; $('[data-copied]').textContent = '';
  $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid')); $$('.err', form).forEach(p => { p.textContent = ''; });
  try { sessionStorage.removeItem(STORE); } catch (_) {}
  goTo(1);
});

/* preselect a service from anywhere on the page */
function bookService(id) {
  const radio = [...form.elements.service].find(r => r.value === id);
  if (!radio) return;
  if (!doneEl.hidden) $('[data-restart]').click();
  radio.checked = true; clearError('service'); maybeDefaultFrequency(); saveDraft();
  goTo(1, { focus: false, scroll: false });
  const tile = radio.closest('.tile');
  scrollToEl(card, () => { tile.classList.remove('is-flash'); void tile.offsetWidth; tile.classList.add('is-flash'); radio.focus({ preventScroll: true }); });
}
$$('[data-book-service]').forEach(b => b.addEventListener('click', () => bookService(b.dataset.bookService)));
$$('[data-book-service-link]').forEach(a => a.addEventListener('click', () => {
  const item = svcItems.find(s => s.dataset.svc === a.dataset.bookServiceLink); if (item) setService(item);
}));
goTo(1, { focus: false, scroll: false });

/* ---------- mobile booking bar ---------- */
(function mobileBar() {
  const bar = $('[data-mbar]'); if (!bar || !('IntersectionObserver' in window)) return;
  let pastHero = false, bookVisible = false;
  const update = () => bar.classList.toggle('is-visible', pastHero && !bookVisible);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }).observe($('.hero__actions'));
  new IntersectionObserver(([e]) => { bookVisible = e.isIntersecting; update(); }, { rootMargin: '0px 0px -10% 0px' }).observe($('#book'));
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { bookVisible = true; update(); } else { bookVisible = false; update(); } }).observe($('.footer'));
})();

/* =================================================================
   MOTION
   ================================================================= */
if (motion) {
  gsap.registerPlugin(ScrollTrigger);
  const ease = 'power3.out';

  // hero
  const tl = gsap.timeline({ defaults: { ease } });
  tl.to('.nav', { opacity: 1, duration: .8 }, 0)
    .to('[data-hero-arch]', { clipPath: 'inset(0% 0 0 0 round 999px 999px 18px 18px)', duration: 1.6, ease: 'expo.inOut' }, 0.05)
    .from('[data-hero-arch] img', { scale: 1.18, duration: 2.2, ease: 'power2.out' }, 0.05)
    .to('.hero__title .line > span', { y: 0, duration: 1.2, stagger: .12, ease: 'expo.out' }, 0.45)
    .to('[data-hero-fade]', { opacity: 1, y: 0, duration: .9, stagger: .08 }, 0.85)
    .to('[data-hero-detail]', { opacity: 1, y: 0, scale: 1, duration: 1.1 }, 1.05)
    .fromTo('.hero__light', { opacity: 0, xPercent: 0 }, { opacity: 1, xPercent: 420, duration: 2.4, ease: 'power1.inOut' }, 1.2)
    .to('.hero__light', { opacity: 0, duration: .4 }, '>-0.4')
    .add(() => gsap.set('[data-hero-arch]', { clearProps: 'clipPath' }));

  // gentle hero drift on scroll
  gsap.to('[data-hero-arch] img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('[data-hero-detail]', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // text reveals
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: .09, ease, overwrite: true })
  });

  // image reveals
  gsap.utils.toArray('[data-reveal-img]').forEach(fig => {
    gsap.to(fig, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: fig, start: 'top 85%', once: true } });
    const img = fig.querySelector('img'); if (img && !img.hasAttribute('data-parallax')) gsap.from(img, { scale: 1.15, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: fig, start: 'top 85%', once: true } });
  });

  // subtle parallax (desktop + tablet only)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    gsap.utils.toArray('[data-parallax]').forEach(img => {
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.diff__stamp', { rotate: -40, scale: .6, opacity: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.diff', start: 'top 60%', once: true } });
  });

  // services: numbered rows
  gsap.from('.svc__head', { opacity: 0, y: 30, duration: .9, stagger: .08, ease, scrollTrigger: { trigger: '.svc-list', start: 'top 80%', once: true } });
  gsap.from('.svc__num', { yPercent: 60, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.svc-list', start: 'top 80%', once: true } });

  // how it works: drawing rule + numerals
  gsap.fromTo('.how__steps', { '--rule': 0 }, { '--rule': 1, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top 75%', end: 'center 55%', scrub: true } });
  gsap.from('.how__num', { yPercent: 40, opacity: 0, duration: 1.2, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.how__steps', start: 'top 80%', once: true } });

  // booking card rises in
  gsap.from('.book__card', { opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: '.book', start: 'top 75%', once: true } });

  window.addEventListener('load', () => ScrollTrigger.refresh());
} else {
  root.classList.remove('js-motion');
}
