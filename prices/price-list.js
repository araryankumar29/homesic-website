// Every price a company can change, in plain words and in groups. Names come from the questions a visitor is asked,
// so a new option in a pack appears here by itself.
import { packs } from '../packs/index.js';
import { BOARDS, FINISHES } from '../packs/blue-light/parts.js';

const LISTS = { kitchen: 'Kitchen', wardrobe: 'Wardrobe', joinery: 'Other furniture', surfaces: 'Ceiling, paint, floor and wiring' };
const FT2 = 'per sq ft', EACH = 'each', FT = 'per ft';
/** What each rate list bills: a name and a unit. `ask` is the question that names its options, where that is not the same word. */
const PARTS = {
  woodwork: ['Cabinets', FT2], board: ['Board', FT2], finish: ['Finish', FT2], glass: ['Glass doors, extra', FT2], jaali: ['Jaali doors, extra', FT2], handle: ['Handles', EACH], hinge: ['Hinges', EACH],
  worktop: ['Worktop', FT2], splash: ['Backsplash', FT2], sink: ['Sink', EACH], tap: ['Tap', EACH], drawers: ['Drawers', EACH], lighting: ['Lighting', FT], leg: ['Cabinet legs', EACH], skirting: ['Skirting', EACH], extras: ['Extras', EACH],
  panel: ['Panels', FT2], top: ['Counters and desk tops', FT2], basin: ['Basin', EACH], mirror: ['Mirror', EACH], bed: ['Bed', EACH, 'size'], storage: ['Bed storage', EACH],
  ceiling: ['False ceiling', FT2, 'material', 'ceiling'], cove: ['Cove with strip light', FT], ceilingPaint: ['Ceiling paint', FT2], lights: ['Lights', EACH], paint: ['Paint', FT2], prepare: ['Wall preparation', FT2, 'wall'],
  floor: ['Floor', FT2, 'material', 'flooring'], remove: ['Removing the old floor', FT2], points: ['Points, wired with a switch', EACH],
};
const OWN = { surfaces: { skirting: ['Skirting', FT] } };
const SPECIAL = { 'top.desk': 'Desk top' };
const words = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

function nameOf(list, part, option) {
  if (SPECIAL[`${part}.${option}`]) return SPECIAL[`${part}.${option}`];
  const [, , ask = part, only] = PARTS[part] ?? [];
  for (const p of Object.values(packs)) {
    if ((p.rateList ?? p.id) !== list || (only && p.id !== only)) continue;
    const name = p.questions.find((q) => q.id === ask)?.options?.[option];
    if (name) return name.replace(/, per foot$/, '');
  }
  return words(option);
}

/** [{ id, title, parts: [{ title, rows: [{ path, name, unit, amount, sure }] }] }] */
export function priceList(company) {
  const sourced = (path) => { const keys = path.split('.'); return keys.some((_, i) => company.sources?.[keys.slice(0, i + 1).join('.')]); };
  const row = (path, name, unit, amount, sure) => ({ path, name, unit, amount, sure });
  const groups = Object.entries(company.rates).map(([list, rates]) => ({
    id: list, title: LISTS[list] ?? words(list),
    parts: Object.entries(rates).map(([part, value]) => {
      const [title, unit] = OWN[list]?.[part] ?? PARTS[part] ?? [words(part), ''], at = `rates.${list}.${part}`;
      const add = (path, name, amount, u = unit) => row(path, name, u, amount, sourced(path.slice(6)));
      if (typeof value === 'number') return { title, rows: [add(at, title, value)] };
      return { title, rows: Object.entries(value).flatMap(([a, x]) => (typeof x === 'number'
        ? [add(`${at}.${a}`, nameOf(list, part, a), x, part === 'extras' && a === 'led' ? FT : unit)]
        : Object.entries(x).map(([b, y]) => add(`${at}.${a}.${b}`, `${BOARDS[a] ?? words(a)}, ${(FINISHES[b] ?? words(b))}`, y)))) };
    }),
  }));
  const m = company.materials;
  if (m) {
    const item = (path, x, unit) => row(`materials.${path}.price`, x.name, unit, x.price, x.confirmed);
    const many = (key, unit) => Object.entries(m[key]).map(([k, x]) => item(`${key}.${k}`, x, unit));
    groups.push({ id: 'materials', title: 'Materials and labour', parts: [
      { title: 'Sheets, 8 × 4 ft', rows: [...many('board', 'per sheet'), item('back', m.back, 'per sheet'), ...many('outside', 'per sheet'), item('liner', m.liner, 'per sheet')] },
      { title: 'Hardware', rows: [item('edge', m.edge, 'per metre'), ...many('hinge', EACH), item('handle', m.handle, EACH)] },
      { title: 'Labour and margin', rows: [item('labour', m.labour, FT2), row('materials.smallItemsPercent', 'Screws, glue and small items', '%', m.smallItemsPercent, true), row('materials.marginPercent', 'Overheads and profit', '%', m.marginPercent, true)] },
    ] });
  }
  groups.push({ id: 'method', title: 'Design fee', parts: [{ title: 'Design fee', rows: [row('method.designFeePercent', 'Design fee, on top of the work', '%', company.method.designFeePercent, true)] }] });
  return groups;
}
