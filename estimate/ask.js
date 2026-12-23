// Takes the place of ask.js on a host that only serves files. The page does the pricing itself, with the same price desk
// the server uses, so nothing has to wake up. Only for a company whose prices are public: anyone can read them here.
import { withPrices } from '../engine/live-prices.js';
import { openDesk } from '../engine/price-desk.js';

const company = await (await fetch(new URL('company.json', import.meta.url))).json();
const KEY = `prices ${company.id}`;

/** The newest prices from the price sheet. If it is slow or away, the last ones this browser saw. */
async function newest() {
  try {
    const reply = await fetch(`${company.live.prices}?company=${company.id}`, { signal: AbortSignal.timeout(4000) });
    if (!reply.ok) throw new Error(reply.status);
    const { prices } = await reply.json();
    try { localStorage.setItem(KEY, JSON.stringify(prices)); } catch { /* private browsing */ }
    return prices;
  } catch {
    try { return JSON.parse(localStorage.getItem(KEY)) ?? []; } catch { return []; }
  }
}
const desk = openDesk(withPrices(company, await newest()));

async function sendEnquiry(body) {
  const lead = desk.enquiry(body);
  if (!lead) return [true, { saved: true }];
  if (lead.error) return [false, lead];
  const reply = await fetch(company.live.enquiries, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), company: company.id, ...lead }), signal: AbortSignal.timeout(15_000) }).catch(() => null);
  return reply?.ok ? [true, { saved: true }] : [false, { error: `That could not be saved. Please call ${company.brand.phone}.` }];
}

export async function post(question, body) {
  const [ok, answer] = question === 'enquiry' ? await sendEnquiry(body) : [true, desk[question](structuredClone(body))];
  return { ok, json: async () => answer };
}
export const setup = desk.setup();
export const HOME = '../';
