// Prices changed in the price sheet, laid over the company file. The file itself never changes.
// A change is { path, amount, at }, for example { path: 'rates.kitchen.tap.standard', amount: 1800, at: '2026-12-23T…' }.

/** The object that holds a price, and its key. Null unless the path already leads to a number. */
function find(company, path) {
  const keys = String(path).split('.'), last = keys.pop();
  if (!['rates', 'materials', 'method'].includes(keys[0])) return null;
  let node = company;
  for (const key of keys) {
    if (!node || typeof node !== 'object' || !Object.hasOwn(node, key)) return null;
    node = node[key];
  }
  return node && typeof node === 'object' && Object.hasOwn(node, last) && Number.isFinite(node[last]) ? [node, last] : null;
}

/** A copy of the company with the newest prices. Anything that is not a price it already has is ignored. */
export function withPrices(company, changes = []) {
  const copy = structuredClone(company);
  copy.updated = {};
  for (const { path, amount, at } of changes) {
    const found = find(copy, path), n = Number(amount);
    if (!found || !Number.isFinite(n) || n < 0 || n > 1e7) continue;
    const [node, key] = found;
    node[key] = n;
    if (key === 'price') node.updated = at;
    if (path.startsWith('rates.')) copy.updated[path.slice(6)] = at;
  }
  return copy;
}
