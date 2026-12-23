// The guided estimator: choose an item, answer one screen at a time, see the quotation, add it to the home.
// It draws whatever questions a product pack asks and holds no rate or company name.
import { HOME, post, setup } from './ask.js';
import { draw } from './drawings.js';
import { ITEM_PHOTOS, photo, picture } from './pictures.js';
import { COMMON, COMPARE, FEEL, HINTS, KEEP, LAYOUT, NOTES, SCREEN, SHORT, SKIP, TIMES, TITLES, TOGETHER } from './wording.js';

const $ = (id) => document.getElementById(id);
const { brand, currency, products, open: openPrices, sources = {}, sourceDate, updated = {} } = setup;
const money = (n) => new Intl.NumberFormat(currency.locale, { style: 'currency', currency: currency.code, maximumFractionDigits: 0 }).format(n);
const plain = (n) => new Intl.NumberFormat(currency.locale, { maximumFractionDigits: 1 }).format(n);
const amount = (l) => `${plain(l.quantity)} ${l.quantity === 1 ? l.unit.replace(/(piece|sheet|metre)s$/, '$1') : l.unit}`;
const productOf = (id) => products.find((p) => p.id === id);
const spoken = (p) => p.name.toLowerCase().replace('tv', 'TV');

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.flat().filter((c) => c || c === 0));
  return node;
}
const art = (picture, className = 'art') => el('div', { className, innerHTML: picture });
const row = (left, right) => el('li', {}, el('span', { textContent: left }), el('span', { textContent: right }));

// What the visitor has chosen, kept in this browser so a refresh loses nothing.
const kept = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; } };
const keep = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing: it lasts until the page closes */ } };
const home = kept('home', []).filter((i) => productOf(i.product));
const drafts = kept('drafts', {});
const answersOf = (p) => (drafts[p.id] ??= {});

let open = ''; // which row of the quotation is unfolded
let product = null, steps = [], at = 0, quote = null, turn = 0;

/** One screen for the sizes, one for each question or small group of questions, and one for the quotation. */
function stepsOf(p) {
  const sizes = p.questions.filter((q) => q.type === 'size'), rest = p.questions.filter((q) => q.type !== 'size'), out = [];
  if (sizes.length) out.push({ id: 'measure', name: 'Size', title: sizes.length > 1 ? `How big is ${/ceiling|painting|flooring/.test(p.id) ? 'the room' : `the ${spoken(p)}`}?` : 'What size?', sizes });
  for (const q of rest) {
    if (out.some((s) => s.questions?.includes(q))) continue;
    const group = TOGETHER.find((g) => g.includes(q.id)) ?? [q.id], questions = rest.filter((x) => group.includes(x.id));
    const title = questions.length > 1 ? SCREEN[group.join(' ')] ?? questions.map((x) => x.label).join(' and ') : TITLES[q.id] ?? `Choose the ${q.label.toLowerCase()}`;
    out.push({ id: q.id, hint: HINTS[q.id], name: SHORT[q.id] ?? q.label.split(',')[0], title, questions });
  }
  return [...out, { id: 'quote', name: 'Quote' }];
}

const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const goStep = (n) => go(`#/${product.id}/${steps[n].id}`);

async function route() {
  const [, id, step] = location.hash.split('/');
  const mine = ++turn;
  closeMenu();
  open = '';
  product = productOf(id) ?? null;
  $('dock').hidden = !product;
  document.body.className = product ? 'step' : id === 'home' ? 'list' : 'start';
  showBasket();
  if (!product) { $('where').textContent = ''; await (id === 'home' ? showHome() : showStart()); return arrive(); }
  steps = stepsOf(product);
  at = Math.max(0, steps.findIndex((s) => s.id === step));
  $('where').textContent = `Step ${at + 1} of ${steps.length}`;
  if (!(await refresh()) || mine !== turn) return;
  const s = steps[at];
  if (s.id === 'quote') showQuote(); else if (s.sizes) showSizes(s); else await showQuestions(s);
  drawDock();
  arrive();
}
function arrive() {
  scrollTo(0, 0);
  const title = $('screen').querySelector('h1');
  document.title = product ? `${title?.textContent ?? product.name}, ${brand.name}` : `${brand.name}, estimates for your home`;
  $('screen').focus({ preventScroll: true });
}

let asks = 0;
async function refresh() {
  const mine = turn, ask = (asks += 1), asked = product, reply = await post('quote', { product: product.id, answers: answersOf(product) }).catch(() => null);
  if (mine !== turn || asked !== product || ask !== asks) return false; // a newer choice is already being priced
  if (!reply?.ok) { quote = null; $('total').textContent = 'Not available'; $('screen').replaceChildren(el('h1', { textContent: 'The price could not be worked out' }), el('p', { textContent: `Please refresh the page, or call ${brand.phone}.` })); return false; }
  quote = await reply.json();
  drafts[product.id] = quote.input;
  keep('drafts', drafts);
  $('total').textContent = money(quote.total);
  return true;
}
const change = (id, value) => { answersOf(product)[id] = value; };

// ---------- the floating bar ----------
function chosen(s) {
  const a = quote.input;
  if (s.sizes) return `${s.sizes.map((q) => a[q.id]).join(' × ')} ft`;
  return (s.questions ?? []).map((q) => {
    if (q.type === 'choice') return q.options[a[q.id]];
    const on = Object.entries(a[q.id]).filter(([, v]) => v);
    return on.length > 2 ? `${on.length} chosen` : on.map(([k]) => q.options[k]).join(', ');
  }).filter(Boolean).join(', ');
}
function drawDock() {
  const last = at === steps.length - 1;
  $('step-name').textContent = steps[at].name;
  $('steps').setAttribute('aria-label', `Step ${at + 1} of ${steps.length}: ${steps[at].name}. Show all steps`);
  $('dashes').replaceChildren(...steps.map((_, i) => el('i', { className: i < at ? 'done' : i === at ? 'now' : '' })));
  $('next').textContent = last ? (matchMedia('(max-width:560px)').matches ? 'Add to home' : 'Add to my home') : at === steps.length - 2 ? 'See my price' : 'Continue';
  $('menu').replaceChildren(...steps.map((s, i) => el('button', { type: 'button', className: i === at ? 'now' : '', onclick: () => goStep(i) }, el('span', { textContent: s.name }), el('span', { textContent: s.id === 'quote' ? '' : chosen(s) || 'None' }))));
}
const closeMenu = () => { $('menu').hidden = true; $('steps').setAttribute('aria-expanded', 'false'); };
$('steps').addEventListener('click', () => { $('menu').hidden = !$('menu').hidden; $('steps').setAttribute('aria-expanded', String(!$('menu').hidden)); });
document.addEventListener('click', (e) => { if (!$('dock').contains(e.target)) closeMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('menu').hidden) { closeMenu(); $('steps').focus(); } });
$('back').addEventListener('click', () => (at ? goStep(at - 1) : go('#/')));
$('next').addEventListener('click', () => (at < steps.length - 1 ? goStep(at + 1) : addToHome()));

// ---------- screens ----------
let previews = null; // every item drawn once, for the start screen
async function showStart() {
  previews ??= Promise.all(products.map(async (p) => { const q = await (await post('quote', { product: p.id, answers: {} })).json(); return [p, q]; }));
  const list = await previews;
  if (product) return;
  const card = ([p, q]) => el('a', { className: 'card item', href: `#/${p.id}` }, art(photo(ITEM_PHOTOS[p.id].card)), el('div', { className: 'words' }, el('strong', { textContent: p.name }), el('span', { textContent: `Example: ${money(q.total)}` })));
  $('screen').replaceChildren(el('div', { className: 'wide' }, el('div', { className: 'top' }, el('div', {}, el('h1', { textContent: 'What shall we price first?' }), el('p', { textContent: 'Tap anything. You can add the rest of your home later.' }))),
    [...new Set(products.map((p) => p.group))].map((g) => el('section', {}, el('h2', { textContent: g }), el('div', { className: 'cards' }, list.filter(([p]) => p.group === g).map(card))))));
}

function stepper(label, unit, value, { min, max, step }, done) {
  const input = el('input', { type: 'number', value, min, max, step, inputMode: 'decimal', ariaLabel: unit ? `${label}, in feet` : label });
  const set = (n) => { input.value = Math.min(max, Math.max(min, n)); done(Number(input.value)); };
  input.addEventListener('change', () => set(Number(input.value) || min));
  const by = (n, sign, word) => el('button', { type: 'button', textContent: sign, ariaLabel: `${word} ${label}`, onclick: () => set(Number(input.value) + n) });
  return el('div', { className: 'stepper' }, by(-step, '−', 'Less'), input, unit && el('span', { textContent: unit }), by(step, '+', 'More'));
}

function showSizes(s) {
  const own = ITEM_PHOTOS[product.id].size, look = () => (own ? photo(own) : `${photo(ITEM_PHOTOS[product.id].card)}<div class="scale">${draw[product.id](quote.input, quote.measures)}</div>`);
  const stage = el('div', { className: own ? 'stage whole' : 'stage' }), chips = el('div', { className: 'chips' });
  const list = el('div', { className: 'panel' });
  const paint = () => {
    stage.innerHTML = look();
    const common = COMMON[product.id] ?? [];
    chips.replaceChildren(el('span', { textContent: 'Common sizes' }), ...common.map((set) => el('button', { type: 'button', textContent: `${set.slice(0, 2).join(' × ')} ft`, ariaPressed: s.sizes.every((q, i) => quote.input[q.id] === set[i]), onclick: async () => { s.sizes.forEach((q, i) => change(q.id, set[i])); if (await refresh()) paint(); } })));
    chips.hidden = !common.length;
    list.replaceChildren(chips, ...s.sizes.map((q) => el('div', { className: 'measure' }, el('span', { textContent: q.label }), stepper(q.label, 'ft', quote.input[q.id], { min: q.min, max: q.max, step: 0.5 }, async (n) => { change(q.id, n); if (await refresh()) { if (!own) stage.querySelector('.scale').innerHTML = draw[product.id](quote.input, quote.measures); for (const [i, b] of [...chips.querySelectorAll('button')].entries()) b.ariaPressed = s.sizes.every((x, k) => quote.input[x.id] === common[i][k]); drawDock(); } }))));
    drawDock();
  };
  $('screen').replaceChildren(el('div', { className: 'narrow' }, el('h1', { textContent: s.title }), stage, list));
  paint();
}

const UNIT = { 'sq ft': ' / sq ft', ft: ' / ft', pieces: ' each', job: ' / project' };
/** The small line under a card: the rate where prices are public, otherwise what the choice would change. */
function priceOf(q, id, info, on) {
  const m = info?.measures, diff = info?.change ?? 0;
  if (q.id === 'shape' && m?.base) return `≈ ${plain(m.base)} ft base · ${plain(m.wall)} ft wall`;
  if (q.id === 'units') { const worth = on ? -diff : diff; return worth < 0 ? `saves ${money(-worth)}` : `≈ ${money(worth)}`; }
  if (info?.rate) return `${money(info.rate)}${UNIT[info.unit] ?? ''}`;
  if (id === 'none' && diff < 0) return `saves ${money(-diff)}`;
  if (openPrices && !diff) return q.id === 'hingeBrand' ? 'Same price' : 'Included';
  if (q.type === 'choice' && on) return 'Chosen';
  return diff ? `${diff > 0 ? '+' : '−'}${money(Math.abs(diff))}${q.type === 'counts' ? ' each' : ''}` : 'Same price';
}

function compare(id, options, seen) {
  const c = COMPARE[id], ids = Object.keys(options).filter((o) => o !== 'none');
  if (!c || (c.only && c.only !== product.id)) return null;
  const cell = (v) => (v === 1 ? '✓' : v ?? '–'), rows = Object.entries(c.rows);
  if (id === 'board' && ids.every((o) => seen[o]?.rate)) rows.push([product.questions.find((q) => q.id === 'finish').options[quote.input.finish], Object.fromEntries(ids.map((o) => [o, `${money(seen[o].rate)} / sq ft`]))]);
  return el('div', { className: `compare ${id}` }, el('h3', { textContent: c.title }), el('table', {},
    el('thead', {}, el('tr', {}, el('td'), ids.map((o) => el('th', { scope: 'col', textContent: c.short?.[o] ?? options[o], title: options[o] })))),
    el('tbody', {}, rows.map(([name, by]) => el('tr', {}, el('th', { scope: 'row', textContent: name }), ids.map((o) => el('td', { textContent: cell(by[o]) })))))));
}

async function showQuestions(s) {
  const mine = turn, blocks = new Map();
  const skips = SKIP.includes(s.questions[0].id) ? s.questions.filter((q) => q.options.none) : [];
  const skipped = () => skips.length > 0 && skips.every((q) => quote.input[q.id] === 'none');
  const set = async (values) => { for (const [k, v] of Object.entries(values)) change(k, v); show(); if (await refresh()) { drawDock(); await paint(); } }; // the screen answers at once, the price follows
  const skip = skips.length > 0 && el('button', { type: 'button', className: 'skip', onclick: () => set(Object.fromEntries(skips.map((q) => [q.id, skipped() ? Object.keys(q.options)[0] : 'none']))) });
  const big = s.questions[0].id === 'units' && ITEM_PHOTOS[product.id]?.units;
  const body = el('div', { className: 'wide' }, el('div', { className: 'top' }, el('div', {}, el('h1', { textContent: s.title }), s.hint && el('p', { textContent: s.hint })), skip), big && el('div', { className: 'overview', innerHTML: photo(big) }));
  for (const q of s.questions) {
    const block = el('div', { className: `cards ${LAYOUT[q.id] ?? 'photo'}` }), titled = s.questions.length > 1 && LAYOUT[q.id] !== 'addon';
    blocks.set(q.id, block);
    body.append(el('section', { role: 'group', ariaLabel: q.label, className: LAYOUT[q.id] === 'pills' ? 'inline' : '' }, titled && el('h2', { textContent: q.label }), block));
  }
  const table = el('div');
  if (s.questions[0].id === 'board') body.append(table);

  // Every card is made once. Choosing something only changes its words, state and, where it differs, its picture.
  const made = new Map();
  for (const q of s.questions) {
    const how = LAYOUT[q.id], block = blocks.get(q.id);
    for (const [id, label] of Object.entries(q.options)) {
      if (skips.includes(q) && id === 'none') continue;
      const keepOwn = id === 'none' && KEEP[q.id];
      const look = keepOwn ? el('div', { className: 'art keep' }, el('b', { textContent: 'Skip' }), el('span', { textContent: KEEP[q.id] })) : how === 'pills' ? null : art('');
      const note = NOTES[q.id]?.[id] && el('span', { className: 'note', textContent: NOTES[q.id][id] }), price = el('span', { className: 'price' });
      const words = el('div', { className: 'words' }, el('strong', { textContent: label }), note, price);
      let card, count;
      if (q.type === 'counts') {
        count = stepper(label, '', 0, { min: 0, max: 20, step: 1 }, (n) => set({ [q.id]: { ...quote.input[q.id], [id]: n } }));
        card = el('div', { className: 'card' }, look, words, count);
      } else {
        card = el('button', { type: 'button', className: 'card', onclick: () => {
          // choosing anything on a skipped screen brings the whole screen back
          const back = skipped() ? Object.fromEntries(skips.map((x) => [x.id, Object.keys(x.options)[0]])) : {}, now = quote.input[q.id];
          return set({ ...back, [q.id]: q.type === 'choice' ? id : { ...now, [id]: !now[id] } });
        } }, look, how === 'pills' ? el('span', { textContent: label }) : words);
      }
      block.append(card);
      made.set(`${q.id}.${id}`, { q, id, card, look: keepOwn ? null : look, note, price, count: count?.querySelector('input'), shown: '' });
    }
    if (q.id === 'lighting') { const chart = compare('lighting', q.options, {}); if (chart) block.append(chart); }
    if (q.type === 'choice') ringFor(block);
  }

  function show(seen) {
      if (skip) { skip.textContent = skipped() ? 'Skipped' : 'Skip'; skip.ariaPressed = skipped(); }
      body.classList.toggle('skipped', skipped());
      for (const c of made.values()) {
        const { q, id } = c, now = quote.input[q.id], on = q.type === 'choice' ? now === id : Boolean(now[id]), info = seen?.[q.id]?.[id];
        const off = q.id === 'glass' && !quote.input.units?.wall;
        c.card.classList.toggle('on', on);
        if (c.count) c.count.value = now[id]; else { c.card.ariaPressed = on; c.card.disabled = off; }
        if (!seen) continue;
        if (off || q.id === 'glass') c.note.textContent = off ? 'Add wall cabinets to use glass' : NOTES[q.id][id];
        c.price.textContent = LAYOUT[q.id] === 'circles' || off ? '' : priceOf(q, id, info, on);
        if (!c.look) continue;
        const own = info ?? { input: { ...quote.input, [q.id]: q.type === 'choice' ? id : now }, measures: quote.measures }, next = picture(product.id, q.id, id, own);
        if (next !== c.shown) { c.look.innerHTML = next; c.shown = next; }
      }
      for (const q of s.questions) blocks.get(q.id).flow?.();
  }
  const paint = async () => {
    const reply = await post('options', { product: product.id, answers: quote.input, questions: s.questions.map((q) => q.id) }).catch(() => null);
    const seen = reply?.ok ? await reply.json() : {};
    if (mine !== turn) return;
    show(seen);
    if (s.questions[0].id === 'board') { const t = compare('board', s.questions[0].options, seen.board ?? {}); table.replaceChildren(...(t ? [t] : [])); }
  };
  await paint();
  if (mine === turn) { $('screen').replaceChildren(body); for (const b of blocks.values()) b.flow?.(true); }
}

/** One ring of glass for a group of cards. It pours from the old choice to the new one, like a drop of water. */
function ringFor(block) {
  const ring = el('i', { className: 'ring', ariaHidden: 'true' }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  block.append(ring);
  let from = null;
  block.flow = (still = false) => {
    const card = block.querySelector('.card.on'), target = card && (block.classList.contains('circles') ? card.querySelector('.art') : card);
    ring.hidden = !target;
    if (!target?.offsetWidth) { from = null; return; }
    const a = target.getBoundingClientRect(), b = block.getBoundingClientRect(), to = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, r: getComputedStyle(target).borderRadius };
    const shape = ({ x, y, w, h, r }) => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, borderRadius: r });
    if (from && Math.hypot(from.x - to.x, from.y - to.y) < 1 && Math.abs(from.w - to.w) < 1) { Object.assign(ring.style, shape(to)); from = to; return; }
    Object.assign(ring.style, shape(to));
    if (from && !still && !calm) {
      const x = Math.min(from.x, to.x), y = Math.min(from.y, to.y), far = Math.hypot(to.x - from.x, to.y - from.y);
      const neck = { x: x + 5, y: y + 5, w: Math.max(from.x + from.w, to.x + to.w) - x - 10, h: Math.max(from.y + from.h, to.y + to.h) - y - 10, r: '46px' };
      const past = { x: to.x + (to.x - from.x) * 0.025, y: to.y + (to.y - from.y) * 0.025 + 2, w: to.w, h: to.h - 4, r: '26px' };
      ring.animate([{ ...shape(from), easing: 'cubic-bezier(.5,0,.6,1)' }, { ...shape(neck), offset: 0.36, easing: 'cubic-bezier(.2,.7,.3,1)' }, { ...shape(past), offset: 0.74, easing: 'ease-in-out' }, shape(to)], { duration: Math.min(760, 460 + far * 0.35) });
    }
    from = to;
  };
  new ResizeObserver(() => block.flow(true)).observe(block);
}
/** Where a price came from: the studio's own price sheet, a published source, or nowhere yet. */
const setOn = (at) => `Set by the studio on ${new Date(at).toLocaleDateString(currency.locale, { day: 'numeric', month: 'short', year: 'numeric' })}`;
function sourceOf(path) {
  const keys = [product.rateList, ...path];
  for (let i = keys.length; i > 1; i -= 1) { const found = sources[keys.slice(0, i).join('.')]; if (found) return found; }
  return null;
}
const link = (text, url) => (/^https:/.test(url) ? el('a', { textContent: text, href: url, target: '_blank', rel: 'noopener' }) : el('span', { textContent: text }));
const detailed = (l, from) => el('li', {}, el('div', {}, el('span', { textContent: l.label }), el('small', {}, `${amount(l)} at ${money(l.rate)}. `, from)), el('span', { textContent: money(l.amount) }));

// ---------- the quotation ----------
let wishes = { feel: [], budget: null, meeting: { how: 'Video call', date: '', time: '' } };
/** One folding row of the quotation. It stays open while the page is redrawn. */
function fold(id, mark, title, sub, count, ...inside) {
  const d = el('details', { id: `fold-${id}`, open: open === id }, el('summary', {}, el('i', { textContent: mark, ariaHidden: 'true' }), el('span', {}, el('b', { textContent: title }), el('small', { textContent: sub })), count && el('em', { textContent: count })), ...inside);
  d.addEventListener('toggle', () => { if (d.open) open = id; else if (open === id) open = ''; });
  return d;
}
const byMaterial = (c) => fold('material', '▦', 'By material used', `A second way to price it: ${money(c.total)}`, '',
  el('ul', {}, [...c.order, c.labour].map((l) => detailed(l, l.updated ? setOn(l.updated) : l.confirmed ? link('Source', l.source) : 'Not confirmed, ask a dealer')), row(`Screws, glue and small items, ${c.smallPercent}%`, money(c.small)), row(`Overheads and profit, ${c.marginPercent}%`, money(c.margin)), c.bought.map((l) => row(l.label, money(l.amount)))),
  el('p', { className: 'fine', textContent: `Needs ${c.sheets} main boards. About ${Math.round(c.wastePercent)}% of the board becomes offcuts.` }));

function meeting() {
  const m = wishes.meeting, chosen = m.date && m.time, body = el('div', { className: 'meet' });
  const say = () => { sub.textContent = m.date && m.time ? `Asked for ${new Date(`${m.date}T00:00`).toLocaleDateString(currency.locale, { day: 'numeric', month: 'short' })}, ${m.time}, ${m.how.toLowerCase()}` : 'Video call or at your home'; };
  const pick = (list, key) => el('div', { className: 'chips' }, list.map((t) => el('button', { type: 'button', textContent: t, ariaPressed: m[key] === t, onclick: (e) => { m[key] = t; for (const b of e.target.parentNode.children) b.ariaPressed = b === e.target; say(); } })));
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  body.append(pick(['Video call', 'At my home'], 'how'), el('label', {}, 'Day', el('input', { type: 'date', min: today, value: m.date, onchange: (e) => { m.date = e.target.value; say(); } })), pick(TIMES, 'time'), el('p', { className: 'fine', textContent: 'This goes with your quote. The studio will confirm the time.' }));
  const d = fold('meet', '◷', 'Meet your designer', '', '', body), sub = d.querySelector('small');
  say();
  if (chosen) d.classList.add('set');
  return d;
}

/** The quotation card, for one item or a whole home. */
function quoteCard({ title, about, picks, lines, q, items }) {
  const day = new Date().toLocaleDateString(currency.locale, { day: 'numeric', month: 'short', year: 'numeric' });
  return [el('section', { className: 'qcard' },
    el('div', { className: 'qhead' },
      el('div', {}, el('p', { className: 'eyebrow', textContent: `Estimate · ${day}` }), el('h1', { textContent: title }), el('p', { className: 'fine', textContent: about })),
      el('div', { className: 'qtotal' }, el('div', {}, el('strong', { textContent: money(q.total) }), el('small', { textContent: 'Estimated total' })), el('button', { type: 'button', className: 'button', textContent: 'Save as PDF', onclick: () => print() }))),
    meeting(), picks, lines, q.check && byMaterial(q.check),
    el('ol', { className: 'payline', ariaLabel: 'When you pay' }, q.payments.map((x) => el('li', {}, el('b', { textContent: `${x.percent}%` }), el('span', { textContent: x.name }), el('strong', { textContent: money(x.amount) })))),
    el('p', { className: 'fine', textContent: `${q.design ? `Includes ${money(q.design)} for design. ` : ''}The final price follows a site measurement.${sourceDate ? ` Prices were read in ${sourceDate}. GST is not added.` : ''}` })),
  feelCard(q.total, items)];
}

function feelCard(total, items) {
  const step = total > 2e5 ? 25000 : 5000, min = Math.max(step, Math.floor((total * 0.5) / step) * step), max = Math.ceil((total * 1.6) / step) * step;
  const gap = el('p', { className: 'fine', role: 'status' }), said = el('b');
  const lever = el('input', { type: 'range', min, max, step, ariaLabel: 'My budget', value: wishes.budget ?? Math.min(max, Math.ceil(total / step) * step) });
  const say = () => {
    said.textContent = wishes.budget ? money(wishes.budget) : 'Not set';
    gap.textContent = !wishes.budget ? 'Slide to your budget, or leave it as it is.' : wishes.budget >= total ? `Fits this budget, with ${money(wishes.budget - total)} to spare.` : `The quote is ${money(total - wishes.budget)} above this budget.`;
  };
  lever.addEventListener('input', () => { wishes.budget = Number(lever.value); say(); });
  say();
  return el('section', { className: 'qcard feel' }, el('h2', { textContent: 'How does this quote feel?' }), el('p', { className: 'fine', textContent: 'One tap or one slide. No typing.' }),
    el('div', { className: 'chips' }, FEEL.map((f) => el('button', { type: 'button', textContent: f, ariaPressed: wishes.feel.includes(f), onclick: (e) => { wishes.feel = wishes.feel.includes(f) ? wishes.feel.filter((x) => x !== f) : [...wishes.feel, f]; e.target.ariaPressed = wishes.feel.includes(f); } }))),
    el('div', { className: 'budget' }, el('span', { textContent: 'My budget' }), said), lever, el('div', { className: 'ends' }, el('span', { textContent: money(min) }), el('span', { textContent: money(max) })), gap,
    enquiry(items));
}

function showQuote() {
  const q = quote, asked = steps.slice(0, -1);
  $('screen').replaceChildren(el('div', { className: 'doc' }, quoteCard({
    title: `Your ${spoken(product)}, priced`, about: 'Tap any row to look closer or change a choice.', q, items: () => [{ product: product.id, answers: quote.input }],
    picks: fold('picks', '✎', 'Modify changes', 'Tap any box to change it', asked.length, el('div', { className: 'picks' }, asked.map((s, i) => el('div', {}, el('small', { textContent: s.name }), el('span', { textContent: chosen(s) || 'None' }), el('button', { type: 'button', textContent: 'Change', ariaLabel: `Change ${s.name}`, onclick: () => goStep(i) }))))),
    lines: fold('bill', '≡', 'Price breakdown', 'Every line in this price', q.lines.length, el('ul', {}, q.lines.map((l) => { if (!openPrices) return row(l.label, amount(l)); const s = sourceOf(l.path), at = updated[[product.rateList, ...l.path].join('.')]; return detailed(l, at ? setOn(at) : s ? link(`${s.place}: ${s.range}`, s.url) : 'Not confirmed, ask a dealer'); }))),
  }), el('div', { className: 'foot' }, el('p', { textContent: 'Pricing more than one thing? Add this to your home and carry on.' }), el('a', { className: 'button quiet', href: '#/', textContent: 'All items' }))));
}

const nameOf = (item) => { const p = productOf(item.product), sizes = p.questions.filter((q) => q.type === 'size').slice(0, 2).map((q) => item.answers[q.id]); return p.id === 'bed' ? `Bed, ${item.answers.size}` : sizes.length ? `${p.name}, ${sizes.join(' × ')} ft` : p.name; };
function addToHome() {
  if (!quote) return;
  home.push({ product: product.id, answers: quote.input });
  keep('home', home);
  delete drafts[product.id];
  keep('drafts', drafts);
  go('#/home');
}
function showBasket() {
  $('basket').hidden = !home.length;
  $('basket').textContent = `My home (${home.length})`;
}

async function showHome() {
  const mine = turn;
  if (!home.length) return $('screen').replaceChildren(el('div', { className: 'narrow' }, el('h1', { textContent: 'Your home is empty' }), el('p', { textContent: 'Price an item, then add it here to build one quotation.' }), el('a', { className: 'button', href: '#/', textContent: 'Choose an item' })));
  const reply = await post('home', { items: home }).catch(() => null);
  if (mine !== turn) return;
  if (!reply?.ok) return $('screen').replaceChildren(el('h1', { textContent: 'The total could not be worked out' }), el('p', { textContent: `Please refresh the page, or call ${brand.phone}.` }));
  const q = await reply.json(), many = `${home.length} ${home.length === 1 ? 'item' : 'items'}`;
  open = 'picks';
  $('screen').replaceChildren(el('div', { className: 'doc' }, quoteCard({
    title: 'Your whole home, priced', about: `${many} in one quotation.`, q, items: () => home,
    picks: fold('picks', '✎', 'Your items', 'Remove one, or add another', home.length, el('ul', { className: 'items' }, home.map((item, i) => el('li', {}, art(photo(ITEM_PHOTOS[item.product].card)), el('div', {}, el('strong', { textContent: nameOf(item) }), el('span', { textContent: money(q.items[i].total) })),
      el('button', { type: 'button', className: 'text', textContent: 'Remove', ariaLabel: `Remove ${nameOf(item)}`, onclick: () => { home.splice(i, 1); keep('home', home); route(); } })))), el('a', { className: 'button quiet', href: '#/', textContent: 'Add another item' })),
  })));
}

function enquiry(items) {
  const status = el('p', { role: 'status', className: 'fine' });
  const field = (label, props) => el('label', {}, label, el('input', props));
  const trap = el('label', { className: 'trap', ariaHidden: 'true' }, 'Leave this empty', el('input', { name: 'website', tabIndex: -1, autocomplete: 'off' }));
  return el('form', { className: 'enquiry', onsubmit: async (e) => {
    e.preventDefault();
    const form = e.target;
    status.textContent = 'Sending…';
    const reply = await post('enquiry', { ...Object.fromEntries(new FormData(form)), items: items(), wishes }).catch(() => null), body = await reply?.json().catch(() => null);
    status.textContent = reply?.ok ? 'Thank you. The studio has your quote and will call you.' : body?.error ?? `That did not go through. Please call ${brand.phone}.`;
    if (reply?.ok) form.reset();
  } }, field('Name', { name: 'name', autocomplete: 'name', required: true, maxLength: 80 }), field('Mobile number', { name: 'phone', type: 'tel', autocomplete: 'tel', required: true, maxLength: 20 }), trap, el('button', { className: 'button', textContent: 'Send quote to studio →' }), status);
}
// A saved or printed quotation shows everything, folded or not.
addEventListener('beforeprint', () => { for (const d of document.querySelectorAll('details')) d.open = true; });

document.documentElement.style.setProperty('--brand', brand.colour);
document.documentElement.style.setProperty('--paper', brand.paper);
if (brand.accent) { document.documentElement.style.setProperty('--accent', brand.accent); document.documentElement.style.setProperty('--on-accent', 'var(--ink)'); }
$('brand').href = HOME;
$('brand').replaceChildren(el('strong', { textContent: brand.name }), el('span', { textContent: brand.tagline }));
const asked = new URLSearchParams(location.search).get('product');
if (asked && productOf(asked) && !location.hash) history.replaceState(null, '', `${location.pathname}#/${asked}`);
addEventListener('hashchange', route);
route();
