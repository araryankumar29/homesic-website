// Answers every question the estimator asks: what can be priced, what it costs, what each choice would change.
// The server uses it for any company. A page may use it by itself only for a company whose prices are public.
import { quote, split } from './calculate-quote.js';
import { materials } from './calculate-materials.js';
import { packs } from '../packs/index.js';

const text = (value, max) => String(value ?? '').trim().slice(0, max);

/**
 * What a visitor's browser may see: the brand, never the rate list or billing method.
 * Only a demo company built from published prices sets openRates, and then every price is shown.
 */
export const publicView = ({ brand, currency, openRates, sources, sourceDate, updated }) => ({ brand, currency, ...(openRates && { open: true, sources, sourceDate, updated }) });

export function openDesk(company) {
  const open = Boolean(company.openRates);
  const price = ({ product, answers }) => {
    if (!Object.hasOwn(packs, product)) throw new Error('Unknown product');
    return quote(packs[product], company, answers);
  };

  // Quantities and amounts together would give the rates away, so lines carry no amount unless the prices are public.
  const shown = ({ product, lines, payments, work, design, total, input, measures }) => ({
    product, payments, work, design, total, input, measures,
    lines: lines.map(({ label, quantity, unit, path, rate, amount }) => (open ? { label, quantity, unit, path, rate, amount } : { label, quantity, unit })),
  });
  /** Finds the line one option is billed on. Combined woodwork bills board and finish together. */
  const billed = (q, o) => ({ path: [list, ...rest] }) => (list === 'woodwork' ? ['board', 'finish'].includes(q.id) && rest.includes(o) : list === (q.billedAs ?? q.id) && (q.billedAs || !rest.length || rest.includes(o)));
  const byMaterial = (priced) => (open ? materials(priced.map(([item, quoted]) => ({ pack: packs[item.product], quoted })), company) : null);

  const priceHome = (items) => {
    if (!Array.isArray(items) || !items.length || items.length > 40) throw new Error('A home has 1 to 40 items');
    return items.map((item) => [item, price(item)]);
  };
  /** What the studio receives for a whole home: each item, what was chosen and its price. */
  const homeQuote = (items) => {
    const list = priceHome(items).map(([, { product, input, total }]) => ({ product, input, total }));
    return { product: 'home', total: list.reduce((t, i) => t + i.total, 0), items: list };
  };
  /** What the visitor said about the quotation: how it feels, their budget, and when to meet. Only a request, never a booking. */
  const wishes = ({ feel, budget, meeting } = {}) => ({
    ...(Array.isArray(feel) && feel.length && { feel: feel.slice(0, 6).map((f) => text(f, 40)) }),
    ...(Number.isFinite(budget) && budget > 0 && { budget: Math.min(1e9, Math.round(budget)) }),
    ...(meeting?.date && { meeting: { how: text(meeting.how, 20), date: text(meeting.date, 10), time: text(meeting.time, 10) } }),
  });

  return {
    setup: () => ({ ...publicView(company), products: Object.values(packs).map(({ id, name, group, rateList = id, questions }) => ({ id, name, group, rateList, questions })) }),
    quote(item) {
      const q = price(item);
      return { ...shown(q), check: byMaterial([[item, q]]) };
    },
    /** One quotation for many rooms. The payment stages are worked out once, on the whole amount. */
    home({ items }) {
      const priced = priceHome(items), total = priced.reduce((t, [, q]) => t + q.total, 0);
      return { items: priced.map(([, q]) => shown(q)), total, payments: split(total, company.method.payments), check: byMaterial(priced) };
    },
    /** The price of every option of some questions, so each card can show what it would change. */
    options({ product, answers = {}, questions = [] }) {
      const base = price({ product, answers });
      const found = packs[product].questions.filter((q) => q.options && questions.includes(q.id));
      const change = (q, o) => ({ ...base.input, [q.id]: q.type === 'choice' ? o : { ...base.input[q.id], [o]: q.type === 'many' ? !base.input[q.id][o] : Math.min(20, base.input[q.id][o] + 1) } });
      return Object.fromEntries(found.map((q) => [q.id, Object.fromEntries(Object.keys(q.options).map((o) => {
        const { total, input, measures, lines } = price({ product, answers: change(q, o) });
        const line = open && (lines.find(billed(q, o)) ?? base.lines.find(billed(q, o))); // where prices are public, the card shows the rate itself
        return [o, { change: total - base.total, input, measures, ...(line && { rate: line.rate, unit: line.unit }) }];
      }))]));
    },
    /** A clean enquiry, priced again here, or what is missing. Null for a hidden box that only spam robots fill in. */
    enquiry(body) {
      if (body.website) return null;
      const lead = { name: text(body.name, 80), phone: text(body.phone, 20), email: text(body.email, 120) };
      if (!lead.name || !/^[+\d][\d\s-]{6,}$/.test(lead.phone)) return { error: 'Please give a name and a phone number.' };
      return { ...lead, quote: { ...(body.items ? homeQuote(body.items) : price(body)), wishes: wishes(body.wishes ?? {}) } };
    },
  };
}
