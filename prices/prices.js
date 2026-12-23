// The price sheet: every price in one place. Saving adds a new dated price and keeps the old one.
import { withPrices } from '../engine/live-prices.js';
import { quote } from '../engine/calculate-quote.js';
import { packs } from '../packs/index.js';
import { priceList } from './price-list.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => { const n = Object.assign(document.createElement(tag), props); n.append(...children.flat().filter((c) => c || c === 0)); return n; };
const company = await (await fetch(new URL('../estimate/company.json', import.meta.url))).json(), { brand, currency } = company;
const number = (n) => new Intl.NumberFormat(currency.locale, { maximumFractionDigits: 2 }).format(n);
const money = (n) => new Intl.NumberFormat(currency.locale, { style: 'currency', currency: currency.code, maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(n);
const worth = (r, n) => (r.unit === '%' ? `${number(n)}%` : money(n));
const day = (at) => new Date(at).toLocaleDateString(currency.locale, { day: 'numeric', month: 'short', year: 'numeric' });
const KEY = `price key ${company.id}`;
const kept = { get: () => { try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; } }, set: (v) => { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { /* private browsing */ } } };
let key = kept.get(), history = [], drafts = new Map(), looked = '';

for (const [name, value] of [['--brand', brand.colour], ['--paper', brand.paper], ['--accent', brand.accent ?? brand.colour], ['--on-accent', 'var(--ink)']]) document.documentElement.style.setProperty(name, value);
$('brand').append(el('strong', { textContent: brand.name }), el('span', { textContent: 'Price sheet' }));

async function ask(body) {
  const reply = await fetch(company.live.prices, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ company: company.id, ...body }), signal: AbortSignal.timeout(20_000) }).catch(() => null);
  return (await reply?.json().catch(() => null)) ?? { error: 'The price sheet could not be reached. Check your internet and try again.' };
}

// ---------- the door ----------
async function showDoor(message = '') {
  $('bar').hidden = true;
  const state = await fetch(`${company.live.prices}?company=${company.id}`, { signal: AbortSignal.timeout(20_000) }).then((r) => r.json()).catch(() => null), first = state?.claimable;
  const say = el('p', { className: 'fine', role: 'status', textContent: message }), box = el('input', { type: 'password', name: 'passcode', autocomplete: first ? 'new-password' : 'current-password', minLength: 6, maxLength: 60, required: true });
  $('screen').replaceChildren(el('div', { className: 'narrow door' }, el('form', { className: 'qcard', onsubmit: async (e) => {
    e.preventDefault();
    say.textContent = 'Opening…';
    const done = await ask({ action: 'open', passcode: box.value });
    if (done.error) { say.textContent = done.error; box.select(); return; }
    key = done.key;
    kept.set(key);
    openSheet();
  } }, el('h1', { textContent: first ? 'Choose your passcode' : 'Open your price sheet' }),
  el('p', { textContent: first ? 'You do this once. After that, only someone with this passcode can change a price.' : 'Enter your passcode to see and change your prices.' }),
  el('label', {}, 'Passcode', box), el('p', { className: 'fine', textContent: first ? 'At least 6 letters or numbers. Please do not reuse a password from another place.' : 'This phone stays open for 90 days.' }),
  el('button', { className: 'button', textContent: first ? 'Set passcode and open' : 'Open' }), say)));
  box.focus();
}

// ---------- the sheet ----------
const current = () => withPrices(company, [...history].reverse());
async function openSheet() {
  const got = await ask({ action: 'history', key });
  if (got.closed) { key = ''; kept.set(''); return showDoor(); }
  if (got.error) { $('screen').replaceChildren(el('div', { className: 'narrow' }, el('h1', { textContent: 'The price sheet did not open' }), el('p', { textContent: got.error }), el('button', { className: 'button', textContent: 'Try again', onclick: openSheet }))); return; }
  history = got.history;
  drafts = new Map();
  showSheet();
}

function showSheet() {
  const now = current(), groups = priceList(now), rows = groups.flatMap((g) => g.parts.flatMap((p) => p.rows.map((r) => ({ ...r, full: `${g.title}, ${p.title === r.name ? r.name : `${p.title}: ${r.name}`}` })))), byPath = new Map(rows.map((r) => [r.path, r]));
  const past = Map.groupBy(history, (h) => h.path), unsure = rows.filter((r) => !r.sure && !past.has(r.path)).length;
  const lines = [];
  const rowOf = (r) => {
    const input = el('input', { type: 'text', inputMode: 'decimal', value: number(r.amount), ariaLabel: `${byPath.get(r.path).full}, ${r.unit}` }), hint = el('small'), before = past.get(r.path) ?? [];
    const rest = () => (before.length ? `${before[0].was == null ? 'Set' : `Was ${worth(r, before[0].was)}, changed`} ${day(before[0].at)}` : r.sure ? '' : 'Not confirmed yet');
    const line = el('li', { className: before.length || r.sure ? '' : 'unsure' }, el('label', {}, el('span', {}, el('b', { textContent: r.name }), hint), el('span', { className: 'money' }, r.unit === '%' ? '' : el('i', { textContent: '₹' }), input, el('em', { textContent: r.unit }))));
    const read = () => {
      const typed = input.value.replace(/[,₹%\s]/g, ''), n = Number(typed), bad = typed === '' || !Number.isFinite(n) || n < 0 || n > (r.unit === '%' ? 100 : 1e7);
      line.classList.toggle('bad', bad);
      const changed = !bad && n !== r.amount;
      if (changed) drafts.set(r.path, { path: r.path, was: r.amount, amount: n }); else drafts.delete(r.path);
      line.classList.toggle('changed', changed);
      hint.textContent = bad ? 'Type a number' : !changed ? rest() : r.amount && r.unit !== '%' && (n > r.amount * 2 || n < r.amount / 2) ? `Now ${worth(r, r.amount)}. That is a big change, please check it.` : `Now ${worth(r, r.amount)}`;
      drawBar();
    };
    input.addEventListener('input', read);
    input.addEventListener('focus', () => input.select());
    hint.textContent = rest();
    lines.push({ line, words: byPath.get(r.path).full.toLowerCase(), unsure: line.classList.contains('unsure') });
    return line;
  };

  const folds = groups.map((g, i) => { const n = g.parts.reduce((t, p) => t + p.rows.length, 0); return el('details', { open: i === 0 }, el('summary', {}, el('span', {}, el('b', { textContent: g.title })), el('em', { textContent: n })), el('div', {}, g.parts.map((p) => el('section', {}, el('h2', { textContent: p.title }), el('ul', {}, p.rows.map(rowOf)))))); });
  let only = false;
  const none = el('p', { className: 'fine', textContent: 'No price has that name.', hidden: true });
  const search = el('input', { type: 'search', placeholder: 'Find a price, like tap or granite', ariaLabel: 'Find a price', value: looked });
  const filter = () => {
    looked = search.value;
    const asked = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean), looking = asked.length > 0 || only;
    for (const l of lines) l.line.hidden = !asked.every((w) => l.words.includes(w)) || (only && !l.unsure);
    for (const [i, f] of folds.entries()) {
      for (const s of f.querySelectorAll('section')) s.hidden = !s.querySelector('li:not([hidden])');
      f.hidden = !f.querySelector('li:not([hidden])');
      f.open = looking ? !f.hidden : i === 0;
    }
    none.hidden = folds.some((f) => !f.hidden);
  };
  search.addEventListener('input', filter);
  const check = el('button', { type: 'button', ariaPressed: false, textContent: `${unsure} not confirmed`, onclick: () => { only = !only; check.ariaPressed = only; filter(); } });

  const changes = el('details', {}, el('summary', {}, el('span', {}, el('b', { textContent: 'Past changes' }), el('small', { textContent: history.length ? 'Every old price, with its date' : 'Old prices will be kept here' })), el('em', { textContent: history.length })),
    el('ul', { className: 'past' }, history.slice(0, 200).map((h) => { const r = byPath.get(h.path); return el('li', {}, el('span', {}, el('b', { textContent: r?.full ?? h.path }), el('small', { textContent: day(h.at) })), el('span', { textContent: `${h.was == null ? '' : `${worth(r ?? {}, h.was)} → `}${worth(r ?? {}, h.amount)}` })); })));
  $('screen').replaceChildren(el('div', { className: 'narrow' }, el('h1', { textContent: 'Your prices' }), el('p', { textContent: 'Tap a price, type the new one, and save. Every quotation uses it straight away.' }),
    el('div', { className: 'find' }, search, unsure > 0 && el('div', { className: 'chips' }, check)), none, folds, changes,
    el('div', { className: 'ends' }, el('button', { type: 'button', className: 'button quiet', textContent: 'Download as a spreadsheet', onclick: () => download(rows, past) }), el('button', { type: 'button', className: 'text', textContent: 'Lock this phone', onclick: () => { key = ''; kept.set(''); showDoor('Locked.'); } }))));
  if (looked) filter();
  drawBar();
}

function drawBar() {
  $('bar').hidden = !drafts.size;
  if (!drafts.size) return;
  const total = (c) => quote(packs.kitchen, c, {}).total, before = total(current()), after = total(withPrices(current(), [...drafts.values()]));
  $('count').textContent = `${drafts.size} ${drafts.size === 1 ? 'change' : 'changes'}`;
  $('effect').textContent = before === after ? 'Not saved yet' : `Example kitchen ${after > before ? '+' : '−'}${money(Math.abs(after - before))}`;
}
$('undo').addEventListener('click', () => { drafts.clear(); showSheet(); });
$('save').addEventListener('click', async () => {
  if (document.querySelector('.bad')) { document.querySelector('.bad input').focus(); return; }
  $('save').disabled = true;
  $('save').textContent = 'Saving…';
  const done = await ask({ action: 'save', key, changes: [...drafts.values()] });
  $('save').disabled = false;
  $('save').textContent = 'Save prices';
  if (done.closed) { key = ''; kept.set(''); return showDoor('Your changes were not saved. Please enter the passcode again.'); }
  if (done.error) { $('effect').textContent = done.error; return; }
  history = done.history;
  drafts.clear();
  showSheet();
  const told = el('p', { className: 'told', role: 'status', textContent: 'Saved. New quotations use these prices.' });
  document.body.append(told);
  setTimeout(() => told.remove(), 3500);
});
addEventListener('beforeunload', (e) => { if (drafts.size) e.preventDefault(); });

/** The whole sheet as a file for Excel or Google Sheets, with the last change of each price. */
function download(rows, past) {
  const cell = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const lines = [['Price', 'Unit', 'Amount', 'Before', 'Changed on', 'Confirmed'], ...rows.map((r) => { const h = past.get(r.path)?.[0]; return [r.full, r.unit, r.amount, h?.was, h && day(h.at), h || r.sure ? 'yes' : 'no']; })];
  const link = el('a', { href: URL.createObjectURL(new Blob([`\ufeff${lines.map((l) => l.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' })), download: `${brand.name} prices ${new Date().toISOString().slice(0, 10)}.csv` });
  link.click();
  URL.revokeObjectURL(link.href);
}

if (key) openSheet(); else showDoor();
