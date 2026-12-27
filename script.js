{
  /* ============================================================
     YOUR DETAILS. This is the only part you need to change.
     Type between the quote marks and save the file.
     Every page that loads this file uses these details.
     ============================================================ */
  const YOUR = {
    phone: '+971 55 845 3100',       // every call button
    whatsapp: '+971 55 845 3100',    // receives every WhatsApp message and form
    office: '+971 4 268 5750',
    email: 'sales@worldevents.ae',

    // Full addresses. If one is left empty, its name shows but cannot be clicked.
    portfolio: 'https://worldevents.ae/portfolio',
    instagram: 'https://www.instagram.com/worldevents.ae/',
    linkedin: 'https://www.linkedin.com/company/world-events-management-services-llc/',
    facebook: 'https://www.facebook.com/WorldEvents.ae',
    youtube: 'https://www.youtube.com/@worldeventsdxb',

    // Change to true after you replace work-1.jpg to work-4.jpg with your own photos
    realPhotos: false,
  };
  /* ============================================================ */

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const digits = (n) => n.replace(/\D/g, '');
  const waLink = (text) => `https://wa.me/${digits(YOUR.whatsapp)}?text=${encodeURIComponent(text)}`;
  const HELLO = document.body.dataset.message;

  /* ---------- Contact links ---------- */
  $$('[data-text]').forEach((e) => { e.textContent = YOUR[e.dataset.text]; });
  const HREF = { call: 'tel:+' + digits(YOUR.phone), office: 'tel:+' + digits(YOUR.office), email: 'mailto:' + YOUR.email, whatsapp: waLink(HELLO) };
  $$('[data-contact]').forEach((a) => { a.href = HREF[a.dataset.contact]; });
  $$('[data-link]').forEach((a) => {
    const to = YOUR[a.dataset.link];
    if (to) { a.href = to; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-photos]').forEach((p) => { p.hidden = (p.dataset.photos === 'real') !== YOUR.realPhotos; });

  /* ---------- Navigation ---------- */
  const nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menu-btn');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.inert = !open;
    menuBtn.setAttribute('aria-expanded', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));

  /* ---------- Movement linked to scroll, at most once per frame ---------- */
  /* Not every page has every section: a section that is missing is skipped */
  const depth = $('.depth'), build = $('.build'), pin = $('.pin'), foot = $('.foot'), giant = $('.giant');
  const capA = $('.cap-a'), capB = $('.cap-b'), cards = $$('.card'), last = cards.length - 1;
  const caps = (w) => { capA.style.opacity = w > 0.16 ? 1 : 0; capB.style.opacity = w < 0.84 ? 1 : 0; };
  const set = (el, name, v) => { const s = v.toFixed(4); if (el[name] !== s) { el[name] = s; el.style.setProperty(name, s); } };
  let queued = false;
  const frame = () => {
    queued = false;
    const y = scrollY, vh = innerHeight;
    if (y > 48) nav.classList.add('short'); else if (y < 16) nav.classList.remove('short');
    if (still) return;
    if (innerWidth >= 900 && y < vh * 1.2) set(depth, '--y', y);
    const r = pin?.getBoundingClientRect();
    if (r && r.top < vh && r.bottom > 0) {
      set(build, '--g', clamp((vh - r.top) / vh));
      const w = clamp((-r.top - vh * 0.15) / (vh * 1.1));
      set(build, '--w', w);
      set(build, '--e', w > 0.002 && w < 0.998 ? 1 : 0);
      caps(w);
    }
    const tops = cards.map((c) => c.getBoundingClientRect().top);
    if (tops[0] < vh && tops[last] > -vh) cards.forEach((c, i) => {
      if (i < last) set(c, '--k', clamp(1 - (tops[i + 1] - tops[i]) / c.offsetHeight) * (last - i) / 2);
    });
    const f = giant.getBoundingClientRect();
    if (f.top < vh * 1.2) set(foot, '--f', clamp((vh - f.top + f.height * 0.2) / (f.height * 1.1)));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  if (still && build) { build.style.setProperty('--w', 0.5); caps(0.5); }
  frame();

  /* ---------- Sections rise in once, and each drawing builds itself when it is seen ---------- */
  const once = (options) => {
    const o = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); }
    }), options);
    return (e) => o.observe(e);
  };
  $$('[data-r]').forEach(once({ rootMargin: '0px 0px -10% 0px' }));
  $$('.iso').forEach(once({ threshold: 0.35 }));

  /* ---------- Swipe rail ---------- */
  const rail = $('#rail'), prev = $('#prev'), next = $('#next');
  if (rail) {
    const step = (d) => rail.scrollBy({ left: d * (rail.firstElementChild.offsetWidth + 20), behavior: still ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    rail.addEventListener('keydown', (e) => {
      if (e.target !== rail) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    const ends = () => { prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
    rail.addEventListener('scroll', ends, { passive: true });
    addEventListener('resize', ends);
    ends();
  }

  /* ---------- Quote form: the answers open in WhatsApp ---------- */
  const form = $('#form'), send = $('#send'), mail = $('#mail'), sent = $('#sent');
  /* Each page asks its own questions: only the boxes on this page are used */
  const FIELDS = ['name', 'phone', 'company', 'show', 'venue', 'exhibition', 'size', 'type', 'event', 'date', 'guests', 'place', 'notes'].filter((n) => form.elements[n]);
  const val = (n) => form.elements[n]?.value.trim();

  const request = () => {
    const size = val('size');
    const rows = [
      ['Name', val('name')],
      ['WhatsApp or phone', val('phone')],
      ['Company', val('company')],
      ['Show name and dates', val('show')],
      ['Venue', val('venue')],
      ['Exhibition', val('exhibition')],
      ['Stand size', /^[\d.,]+$/.test(size) ? size + ' m²' : size],
      ['Stand type', val('type')],
      ['Event type', val('event')],
      ['Event date', val('date')],
      ['Number of guests', val('guests')],
      ['Venue, if booked', val('place')],
      ['Anything else', val('notes')],
    ];
    return HELLO + '\n\n' + rows.filter((r) => r[1]).map(([k, v]) => `${k}: ${v}`).join('\n');
  };

  const fail = (name, text) => {
    $('#err-' + name).textContent = text;
    form.elements[name].setAttribute('aria-invalid', !!text);
    return !text;
  };
  const RULES = {
    name: () => fail('name', val('name') ? '' : 'Your name is required.'),
    phone: () => fail('phone', digits(val('phone')).length >= 7 ? '' : val('phone') ? 'This number looks too short. Please check it.' : 'Your WhatsApp or phone number is required.'),
  };
  const valid = () => {
    const ok = [RULES.name(), RULES.phone()].every(Boolean);
    if (!ok) $('[aria-invalid="true"]', form).focus();
    return ok;
  };

  /* Answers survive a page reload in this tab */
  const save = () => {
    try { sessionStorage.setItem('we-quote', JSON.stringify(Object.fromEntries(FIELDS.map((f) => [f, form.elements[f].value])))); } catch { /* storage is off: the form still works */ }
  };
  try {
    const d = JSON.parse(sessionStorage.getItem('we-quote'));
    if (d) FIELDS.forEach((f) => { if (d[f]) form.elements[f].value = d[f]; });
  } catch { /* nothing saved */ }

  form.addEventListener('input', (e) => {
    const n = e.target.name;
    if (RULES[n] && form.elements[n].getAttribute('aria-invalid') === 'true') RULES[n]();
    sent.replaceChildren();
    save();
  });
  send.addEventListener('click', (e) => {
    if (!valid()) { e.preventDefault(); return; }
    send.href = waLink(request());
    const p = document.createElement('p'), a = document.createElement('a');
    p.textContent = 'Your request is written in WhatsApp. Press send there and we’ll reply. ';
    Object.assign(a, { href: send.href, target: '_blank', rel: 'noopener', textContent: 'Open WhatsApp again' });
    p.append(a);
    sent.replaceChildren(p);
  });
  mail.addEventListener('click', () => {
    mail.href = `mailto:${YOUR.email}?subject=${encodeURIComponent(document.body.dataset.subject || 'Exhibition stand quote')}&body=${encodeURIComponent(request())}`;
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); send.click(); }
  });

  /* A stand type or event type chosen higher on the page is already selected in the form */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-kind]');
    if (!a) return;
    (form.elements.type || form.elements.event).value = a.dataset.kind;
    save();
  });

  /* On phones the floating buttons step aside while the form is on screen */
  const float = $('.float');
  new IntersectionObserver(([e]) => float.classList.toggle('away', e.isIntersecting), { rootMargin: '-25% 0px -15% 0px' }).observe($('#quote'));
}
