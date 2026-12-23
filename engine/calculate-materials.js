// The second way to price a cabinet: build it on paper, count what must be bought, then add
// labour, small items and margin. It knows no product, brand or price.
import { packSheets } from './pack-sheets.js';
import { split } from './calculate-quote.js';

const FT = 304.8, BOARD = 18, UNIT = 3, DOOR = 2; // mm; widest cabinet and widest door, in feet
const hingesFor = (height) => (height < 3 ? 2 : height < 5.5 ? 3 : 4); // a tall door needs more than two

/** Every panel of one run of cabinets. */
function panels({ length, height, depth, shelves = 1 }) {
  if (!(length > 0 && height > 0)) return {};
  const units = Math.ceil(length / UNIT), wide = (length * FT) / units, tall = height * FT, deep = depth * FT, inside = wide - 2 * BOARD;
  const doors = Math.ceil(length / DOOR), door = { width: (length * FT) / doors, height: tall, grain: true };
  const each = (n, panel) => Array.from({ length: n }, () => ({ ...panel }));
  const sides = each(units * 2, { width: deep, height: tall }), flats = each(units * 2, { width: deep, height: inside }), inner = each(units * shelves, { width: deep, height: inside });
  const backs = each(units, { width: wide, height: tall }), fronts = each(doors, door);
  const edge = [...fronts.map((p) => 2 * (p.width + p.height)), ...sides.map((p) => p.height), ...[...flats, ...inner].map((p) => p.height)].reduce((t, mm) => t + mm, 0) / 1000;
  return {
    board: [...sides, ...flats, ...inner, ...fronts], back: backs,
    outside: [...fronts, ...each(2, { width: deep, height: tall, grain: true })], // doors and the two end panels
    liner: [...sides, ...flats, ...inner, ...inner, ...backs, ...fronts],
    count: { edge, doors, hinges: doors * hingesFor(height) }, front: length * height,
  };
}

/** Lines a pack bills by area that this method replaces with real quantities. */
const REPLACED = new Set(['board', 'finish', 'woodwork', 'handle', 'hinge']);
const add = (rows) => rows.reduce((t, r) => t + r.amount, 0);

/**
 * Price one item, or a whole home, by what must really be bought.
 * Items that share a board or finish are cut from the same sheets, so a whole home wastes less.
 * `items` is a list of { pack, quoted }, where quoted comes from quote().
 */
export function materials(items, company) {
  const list = company.materials;
  if (!list) return null;
  const runs = items.flatMap(({ pack, quoted: q }) => (pack.cabinets?.(q.input, q.measures) ?? []).map((c) => ({ ...panels(c), boardType: q.input.board, finish: q.input.finish, hinge: q.input.hinge })).filter((r) => r.board && r.front));
  if (!runs.length) return null;
  const buy = (item, quantity, unit) => ({ label: item.name, quantity, unit, rate: item.price, amount: Math.round(quantity * item.price), confirmed: item.confirmed, source: item.source, ...(item.updated && { updated: item.updated }) });
  const of = (key, from = runs) => from.reduce((t, r) => t + r.count[key], 0);
  const groups = (key) => Object.entries(Object.groupBy(runs, (r) => r[key]));

  const boards = groups('boardType').map(([type, rs]) => [type, packSheets(rs.flatMap((r) => r.board))]);
  const order = [
    ...boards.map(([type, s]) => buy(list.board[type], s.sheets, 'sheets')),
    buy(list.back, packSheets(runs.flatMap((r) => r.back)).sheets, 'sheets'),
    ...groups('finish').map(([finish, rs]) => buy(list.outside[finish] ?? list.outside.laminate, packSheets(rs.flatMap((r) => r.outside)).sheets, 'sheets')),
    buy(list.liner, packSheets(runs.flatMap((r) => r.liner)).sheets, 'sheets'),
    buy(list.edge, Math.ceil(of('edge') * 1.1), 'metres'),
    ...groups('hinge').map(([hinge, rs]) => buy(list.hinge[hinge], of('hinges', rs), 'pieces')),
    buy(list.handle, of('doors'), 'pieces'),
  ];
  const front = runs.reduce((t, r) => t + r.front, 0), labour = buy(list.labour, front, 'sq ft');
  const bought = items.flatMap(({ quoted }) => quoted.lines.filter((l) => !REPLACED.has(l.path[0])).map(({ label, quantity, unit, rate, amount }) => ({ label, quantity, unit, rate, amount })));
  const small = Math.round((add(order) * list.smallItemsPercent) / 100), cost = add(order) + small + labour.amount;
  const margin = Math.round((cost * list.marginPercent) / 100), work = cost + margin + add(bought);
  const design = Math.round((work * company.method.designFeePercent) / 100), total = work + design;
  const usedSqFt = boards.reduce((t, [, b]) => t + b.usedSqFt, 0), boughtSqFt = boards.reduce((t, [, b]) => t + b.boughtSqFt, 0);
  return { order, labour, small, smallPercent: list.smallItemsPercent, margin, marginPercent: list.marginPercent, bought, work, design, total, payments: split(total, company.method.payments), front, sheets: boards.reduce((t, [, b]) => t + b.sheets, 0), wastePercent: (1 - usedSqFt / boughtSqFt) * 100, perSqFt: Math.round((cost + margin) / front) };
}
