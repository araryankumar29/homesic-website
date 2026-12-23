// The calculation engine. It knows no product, no company and no rate.
//
// A product pack says what is measured and which lines are billed.
// A company says how it bills, what it charges and when it is paid.

const at = (rates, path) => {
  const value = path.reduce((node, key) => node?.[key], rates);
  if (!Number.isFinite(value)) throw new Error(`No rate for ${path.join(' > ')}`);
  return value;
};

/** Split a total into payment stages. The last stage takes the rounding, so the parts always add up. */
export function split(total, stages) {
  const sum = stages.reduce((t, s) => t + s.percent, 0);
  if (sum !== 100) throw new Error(`Payment stages add up to ${sum}, not 100`);
  let left = total;
  return stages.map((s, i) => {
    const amount = i === stages.length - 1 ? left : Math.round((total * s.percent) / 100);
    left -= amount;
    return { ...s, amount };
  });
}

/** Price one product for one company. */
export function quote(pack, company, answers) {
  const input = pack.read(answers);
  const measures = pack.measure(input);
  const list = pack.rateList ?? pack.id; // packs made the same way share one rate list
  const rates = company.rates[list];

  const lines = pack.lines(input, measures, company.method[list] ?? {})
    .map(({ rate, times = 1, ...line }) => {
      const unitRate = at(rates, rate) * times;
      return { ...line, path: rate, rate: unitRate, amount: Math.round(line.quantity * unitRate) };
    })
    .filter((line) => line.amount > 0);

  const work = lines.reduce((t, l) => t + l.amount, 0);
  const design = Math.round((work * company.method.designFeePercent) / 100);
  const total = work + design;
  return { product: pack.id, input, measures, lines, work, design, total, payments: split(total, company.method.payments) };
}
