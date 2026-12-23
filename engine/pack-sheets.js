// Places panels on whole sheets, the way a carpenter cuts them, and counts the sheets.
// It knows no product, brand or price. Sizes are in millimetres.
//
// Method: longest panel first, into the offcut it fits most tightly. Cuts run straight across,
// as on a panel saw, and every cut loses one blade width.
// Panels with grain keep their direction; the rest may turn. The answer is a workable
// layout, not always the best possible one, so it never promises fewer sheets than needed.
const SHEET = { width: 1220, height: 2440 };
const CUT = 4, TRIM = 5;

/** Splits a panel that is longer or wider than a sheet into parts that fit. */
function fit({ width, height, grain, ...rest }) {
  const maxW = SHEET.width - 2 * TRIM, maxH = SHEET.height - 2 * TRIM;
  if (!grain && width > height) [width, height] = [height, width];
  const across = Math.ceil(width / maxW), down = Math.ceil(height / maxH);
  return Array.from({ length: across * down }, () => ({ ...rest, grain, width: width / across, height: height / down }));
}

export function packSheets(panels) {
  const list = panels.filter((p) => p.width > 0 && p.height > 0).flatMap(fit).sort((a, b) => Math.max(b.width, b.height) - Math.max(a.width, a.height) || b.width * b.height - a.width * a.height);
  const free = []; // offcuts still large enough to use, each on a numbered sheet
  let sheets = 0;
  for (const p of list) {
    const ways = p.grain ? [[p.width, p.height]] : [[p.width, p.height], [p.height, p.width]];
    let best = null;
    const look = (f, i) => { for (const [w, h] of ways) if (w <= f.w && h <= f.h) { const spare = Math.min(f.w - w, f.h - h); if (!best || spare < best.spare) best = { i, w, h, spare }; } };
    free.forEach(look);
    if (!best) { free.push({ w: SHEET.width - 2 * TRIM, h: SHEET.height - 2 * TRIM }); sheets += 1; look(free.at(-1), free.length - 1); }
    const [f] = free.splice(best.i, 1), right = f.w - best.w - CUT, below = f.h - best.h - CUT;
    // One straight cut across the offcut, leaving the larger piece whole.
    if (right * f.h >= below * f.w) free.push({ w: right, h: f.h }, { w: best.w, h: below });
    else free.push({ w: f.w, h: below }, { w: right, h: best.h });
  }
  const used = list.reduce((t, p) => t + p.width * p.height, 0), bought = sheets * SHEET.width * SHEET.height;
  return { sheets, usedSqFt: used / 92903.04, boughtSqFt: bought / 92903.04, wastePercent: bought ? (1 - used / bought) * 100 : 0 };
}
