// The front page's small movements. Without this file every link and price still works.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The price card in the hero: a drop of glass moves to what you tap, and the photo follows.
const picks = document.querySelector('.picks');
if (picks) {
  const drop = Object.assign(document.createElement('i'), { className: 'drop' });
  picks.prepend(drop);
  const place = () => { const b = picks.querySelector('[aria-pressed=true]'); Object.assign(drop.style, { left: `${b.offsetLeft}px`, top: `${b.offsetTop}px`, width: `${b.offsetWidth}px`, height: `${b.offsetHeight}px` }); };
  const show = (id) => {
    const from = drop.getBoundingClientRect();
    for (const b of picks.querySelectorAll('button')) b.ariaPressed = b.dataset.pick === id;
    for (const a of document.querySelectorAll('[data-shown]')) a.hidden = a.dataset.shown !== id;
    place();
    const to = drop.getBoundingClientRect(), x = from.left - to.left;
    if (!calm && x) drop.animate([{ transform: `translateX(${x}px)`, width: `${from.width}px` }, { transform: `translateX(${Math.min(x, 0)}px)`, width: `${Math.abs(x) + Math.max(from.width, to.width)}px`, offset: 0.38 }, { transform: `translateX(${x > 0 ? -4 : 4}px)`, width: `${to.width}px`, offset: 0.76 }, { transform: 'none', width: `${to.width}px` }], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)' });
  };
  picks.addEventListener('click', (e) => { if (e.target.dataset.pick) { show(e.target.dataset.pick); clearInterval(turn); } });
  // It shows a few by itself until someone touches it.
  const ids = [...picks.querySelectorAll('button')].map((b) => b.dataset.pick);
  let n = 0;
  const turn = calm ? 0 : setInterval(() => { if (!document.hidden) show(ids[(n += 1) % ids.length]); }, 4200);
  new ResizeObserver(place).observe(picks);
}

// Things settle into place as they come into view.
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
  for (const box of document.querySelectorAll('.items,.ideas,.steps,.pay')) [...box.children].forEach((c, i) => { c.classList.add('wait'); c.style.setProperty('--n', i % 4); seen.observe(c); });
}

// On a host with no server, the example prices are worked out again here, so a price changed today is already right.
if ('local' in document.body.dataset) {
  const { post, setup } = await import(new URL('estimate/ask.js', import.meta.url));
  if (Object.keys(setup.updated ?? {}).length) {
    const money = (n) => new Intl.NumberFormat(setup.currency.locale, { style: 'currency', currency: setup.currency.code, maximumFractionDigits: 0 }).format(n);
    const all = Map.groupBy(document.querySelectorAll('data[value]'), (d) => d.value);
    for (const [product, places] of all) { const { total } = await (await post('quote', { product, answers: {} })).json(); for (const d of places) d.textContent = money(total); }
  }
}
