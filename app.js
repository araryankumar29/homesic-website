const header = document.getElementById('siteHeader');
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const dialog = document.getElementById('bookingDialog');
const dialogClose = document.getElementById('bookingClose');
const bookingForm = document.getElementById('bookingForm');
const bookingError = document.getElementById('bookingError');
const bookingSuccess = document.getElementById('bookingSuccess');
const toast = document.getElementById('toast');
let toastTimer;

/* ---------------------------------------------------------------
   LEADS: every form posts to the shared Google Sheet (leads/SETUP.md).
   Leave endpoint empty to keep the preview behaviour (nothing sent).
   --------------------------------------------------------------- */
const LEADS = {
  endpoint: 'https://script.google.com/macros/s/AKfycbweShh7izjNJV9jyLSBsJ3RIL3WV_gtTRWHxTZnmcNdA_JPgOSxayYgkVhdcuPg0ext1A/exec',
  token: 'hs-3ee2dfbd99f469a50e9e593e'   // same as TOKEN in leads/apps-script.gs
};

function sendLead(data) {
  if (!LEADS.endpoint) return Promise.resolve('preview');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  return fetch(LEADS.endpoint, {
    method: 'POST',
    body: JSON.stringify({
      token: LEADS.token,
      source: 'Website',
      ref: 'WEB-' + Date.now().toString(36).toUpperCase(),
      page: location.pathname,
      ...data
    }),
    signal: ctrl.signal
  })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => { if (!j || j.ok !== true) throw new Error('rejected'); return 'sent'; })
    .finally(() => clearTimeout(timer));
}

function setBusy(form, busy, label) {
  const btn = form.querySelector('button[type="submit"]');
  if (!btn) return;
  if (busy) { btn.dataset.label = btn.textContent; btn.textContent = label; }
  else if (btn.dataset.label) btn.textContent = btn.dataset.label;
  btn.disabled = busy;
}

const SEND_FAILED = 'We could not send this. Please try again, or WhatsApp us on +91 85270 25058.';

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 2600);
}

function setHeaderState() {
  header.classList.toggle('scrolled', window.scrollY > 12);
}
window.addEventListener('scroll', setHeaderState, { passive: true });
setHeaderState();

function closeMenu() {
  mobileMenu.hidden = true;
  menuBtn.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Open menu');
  document.body.style.overflow = '';
  document.body.classList.remove('modal-open');
}
function openMenu() {
  mobileMenu.hidden = false;
  menuBtn.classList.add('open');
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', 'Close menu');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('modal-open');
}
menuBtn.addEventListener('click', () => mobileMenu.hidden ? openMenu() : closeMenu());
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !mobileMenu.hidden) closeMenu();
});

function localISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function openBooking() {
  bookingForm.hidden = false;
  bookingSuccess.hidden = true;
  bookingError.textContent = '';
  const date = document.getElementById('bookingDate');
  if (date && !date.min) date.min = localISODate(new Date());
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('modal-open');
  setTimeout(() => document.getElementById('bookingName').focus(), 80);
}
function closeBooking() {
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
  document.body.style.overflow = '';
  document.body.classList.remove('modal-open');
}
document.querySelectorAll('[data-open-booking]').forEach(btn => btn.addEventListener('click', openBooking));
dialogClose.addEventListener('click', closeBooking);
dialog.addEventListener('click', e => {
  if (e.target === dialog) closeBooking();
});

bookingForm.addEventListener('submit', e => {
  e.preventDefault();
  bookingError.textContent = '';
  const name = document.getElementById('bookingName');
  const phone = document.getElementById('bookingPhone');
  const city = document.getElementById('bookingCity');
  const date = document.getElementById('bookingDate');
  const time = document.getElementById('bookingTime');
  if (!name.value.trim()) { bookingError.textContent = 'Please add your name.'; name.focus(); return; }
  if (phone.value.replace(/\D/g, '').length < 10) { bookingError.textContent = 'Please add a phone number with at least 10 digits.'; phone.focus(); return; }
  if (date.value && date.value < localISODate(new Date())) { bookingError.textContent = 'Please choose today or a later date.'; date.focus(); return; }
  if (bookingForm.dataset.sending) return;
  bookingForm.dataset.sending = '1';
  setBusy(bookingForm, true, 'Sending…');
  const note = document.getElementById('bookingNote');
  sendLead({
    form: 'Book a call',
    name: name.value.trim(),
    phone: phone.value.trim(),
    city: city.value,
    date: date.value,
    time: time.value,
    message: note ? note.value.trim() : ''
  }).then(result => {
    bookingForm.hidden = true;
    bookingSuccess.hidden = false;
    showToast(result === 'preview' ? 'Call request saved for this preview.' : 'Call request sent.');
  }).catch(() => {
    bookingError.textContent = SEND_FAILED;
  }).finally(() => {
    delete bookingForm.dataset.sending;
    setBusy(bookingForm, false);
  });
});

document.querySelectorAll('#bookingForm input, #bookingForm select, #bookingForm textarea').forEach(input => {
  input.addEventListener('input', () => { bookingError.textContent = ''; });
});

const contactForm = document.getElementById('contactForm');
const contactError = document.getElementById('contactError');
const contactSuccess = document.getElementById('contactSuccess');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    contactError.textContent = '';
    const name = document.getElementById('cName');
    const phone = document.getElementById('cPhone');
    const city = document.getElementById('cCity');
    if (!name.value.trim()) { contactError.textContent = 'Please add your name.'; name.focus(); return; }
    if (phone.value.replace(/\D/g, '').length < 10) { contactError.textContent = 'Please add a phone number with at least 10 digits.'; phone.focus(); return; }
    if (!city.value) { contactError.textContent = 'Please choose a city.'; city.focus(); return; }
    if (contactForm.dataset.sending) return;
    contactForm.dataset.sending = '1';
    setBusy(contactForm, true, 'Sending…');
    const field = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    sendLead({
      form: 'Contact enquiry',
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: field('cEmail'),
      city: city.value,
      interest: field('cService'),
      message: field('cMessage')
    }).then(result => {
      contactForm.hidden = true;
      contactSuccess.hidden = false;
      showToast(result === 'preview' ? 'Enquiry saved for this preview.' : 'Enquiry sent.');
    }).catch(() => {
      contactError.textContent = SEND_FAILED;
    }).finally(() => {
      delete contactForm.dataset.sending;
      setBusy(contactForm, false);
    });
  });
  contactForm.querySelectorAll('input, select, textarea').forEach(input => {
    input.addEventListener('input', () => { contactError.textContent = ''; });
  });
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top, behavior: 'smooth' });
    history.replaceState(null, '', id);
  });
});


const filterBar = document.querySelector('.project-filters');
if (filterBar) {
  const cards = [...document.querySelectorAll('.project-grid .project-card')];
  filterBar.addEventListener('click', e => {
    const button = e.target.closest('button[data-filter]');
    if (!button) return;
    filterBar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === button));
    const filter = button.dataset.filter;
    cards.forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  });
}


// close a focused desktop dropdown when the click lands outside its nav item
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-item')) {
    document.querySelectorAll('.nav-parent').forEach(el => el.blur());
  }
});

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('mouseleave', () => {
    const parent = item.querySelector('.nav-parent');
    if (parent && parent === document.activeElement) parent.blur();
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.nav-parent').forEach(el => el.blur());
  }
});


// image lightbox for project, render and detail photography
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxLink = document.getElementById('lightboxLink');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxClose = document.getElementById('lightboxClose');
let lightboxImages = [];
let lightboxIndex = 0;
const lightboxSelector = '.hero-frame img, .hero-small img, .page-hero-media img, .side-image img, .studio-media img, .work-item img, .project-card img, .design-card img, .detail-item img, .render-card img, .listing-card img, .range-card img, .article-image img, .gallery-grid img';
function gatherLightboxImages() {
  return [...document.querySelectorAll(lightboxSelector)].filter(img => img.offsetParent !== null);
}
function paintLightbox() {
  const img = lightboxImages[lightboxIndex];
  if (!img) return;
  lightboxImage.src = img.currentSrc || img.src;
  lightboxImage.alt = img.alt || '';
  lightboxCaption.textContent = img.alt || '';
  const anchor = img.closest('a');
  if (anchor && anchor.href && !anchor.href.startsWith('file:')) {
    lightboxLink.href = anchor.href;
    lightboxLink.hidden = false;
  } else if (anchor && anchor.getAttribute('href') && !anchor.getAttribute('href').startsWith('#')) {
    lightboxLink.href = anchor.href;
    lightboxLink.hidden = false;
  } else {
    lightboxLink.hidden = true;
  }
}
function openLightbox(img) {
  lightboxImages = gatherLightboxImages();
  lightboxIndex = Math.max(0, lightboxImages.indexOf(img));
  paintLightbox();
  if (typeof lightbox.showModal === 'function') lightbox.showModal();
  else lightbox.setAttribute('open', '');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('modal-open');
}
function closeLightbox() {
  if (typeof lightbox.close === 'function') lightbox.close();
  else lightbox.removeAttribute('open');
  document.body.style.overflow = '';
  document.body.classList.remove('modal-open');
}
if (lightbox) {
  document.querySelectorAll(lightboxSelector).forEach(img => {
    img.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      openLightbox(img);
    });
  });
  document.querySelectorAll('[data-open-renders]').forEach(btn => {
    btn.addEventListener('click', () => {
      const first = document.querySelector('.render-card img');
      if (first) openLightbox(first);
    });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  lightbox.addEventListener('close', () => { document.body.style.overflow = '';
  document.body.classList.remove('modal-open'); });
  lightboxPrev.addEventListener('click', e => { e.stopPropagation(); lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length; paintLightbox(); });
  lightboxNext.addEventListener('click', e => { e.stopPropagation(); lightboxIndex = (lightboxIndex + 1) % lightboxImages.length; paintLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.open) return;
    if (e.key === 'ArrowLeft') { lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length; paintLightbox(); }
    if (e.key === 'ArrowRight') { lightboxIndex = (lightboxIndex + 1) % lightboxImages.length; paintLightbox(); }
  });
}


// payment stage detail dialog
const paymentDialog = document.getElementById('paymentDialog');
const paymentClose = document.getElementById('paymentClose');
const paymentShare = document.getElementById('paymentShare');
const paymentTitle = document.getElementById('paymentTitle');
const paymentCopy = document.getElementById('paymentCopy');
const paymentTerms = document.getElementById('paymentTerms');
const paymentData = {
  booking: {share:'10%', title:'Booking', copy:'Booking amount. Confirms the booking and starts site measurement.', terms:['Stage 1 of 4','Booking and site measurement']},
  production: {share:'50%', title:'Production', copy:'Material is released to the factory for production.', terms:['Stage 2 of 4','Material release to production']},
  shutters: {share:'35%', title:'Before shutters', copy:'Carcass is installed. This is the stage before shutters and hardware.', terms:['Stage 3 of 4','Before shutters and hardware']},
  handover: {share:'5%', title:'Handover', copy:'The final payment is due after handover.', terms:['Stage 4 of 4','After handover']}
};
if (paymentDialog) {
  document.querySelectorAll('[data-payment]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = paymentData[btn.dataset.payment];
      if (!d) return;
      paymentShare.textContent = d.share;
      paymentTitle.textContent = d.title;
      paymentCopy.textContent = d.copy;
      paymentTerms.innerHTML = d.terms.map(t => `<span>${t}</span>`).join('');
      paymentDialog.showModal();
      document.body.style.overflow = 'hidden';
  document.body.classList.add('modal-open');
    });
  });
  paymentClose.addEventListener('click', () => { paymentDialog.close(); document.body.style.overflow = '';
  document.body.classList.remove('modal-open'); });
  paymentDialog.addEventListener('click', e => { if (e.target === paymentDialog) { paymentDialog.close(); document.body.style.overflow = '';
  document.body.classList.remove('modal-open'); } });
  paymentDialog.addEventListener('close', () => { document.body.style.overflow = '';
  document.body.classList.remove('modal-open'); });
}

// testimonial wheel
const wheel = document.getElementById('testimonialWheel');
if (wheel) {
  const cards = [...wheel.querySelectorAll('.testimonial-card')];
  let active = 0;
  const paintWheel = () => {
    cards.forEach((card, i) => {
      const offset = (i - active + cards.length) % cards.length;
      card.classList.remove('front', 'left', 'right', 'hidden');
      if (offset === 0) card.classList.add('front');
      else if (offset === 1) card.classList.add('right');
      else if (offset === cards.length - 1) card.classList.add('left');
      else card.classList.add('hidden');
    });
  };
  let touchStartX = 0, touchStartY = 0, swiped = false;
  wheel.addEventListener('touchstart', e => {
    const t = e.touches[0];
    if (!t) return;
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    swiped = false;
  }, { passive: true });
  wheel.addEventListener('touchend', e => {
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      active = dx < 0 ? (active + 1) % cards.length : (active - 1 + cards.length) % cards.length;
      paintWheel();
      swiped = true;
      setTimeout(() => { swiped = false; }, 400);
    }
  }, { passive: true });
  wheel.addEventListener('click', e => {
    if (swiped) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.getElementById('wheelPrev').addEventListener('click', () => { active = (active - 1 + cards.length) % cards.length; paintWheel(); });
  document.getElementById('wheelNext').addEventListener('click', () => { active = (active + 1) % cards.length; paintWheel(); });
  paintWheel();
}

// only one mobile-menu accordion open at a time
document.querySelectorAll('.mobile-menu details').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    document.querySelectorAll('.mobile-menu details').forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
