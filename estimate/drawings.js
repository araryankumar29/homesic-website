// Draws each item to scale from the answers. Everything is in feet; y runs down from the top.
const F = {
  laminate: ['#b5daf1', '#8dbfdd'], acrylic: ['#e6ebf0', '#b9c3cf'], membrane: ['#d9cbb8', '#b5a48c'], painted: ['#7f9a8c', '#5f7a6d'],
  veneer: ['#9c6b41', '#7a4f2c'], glass: ['#cfe3ea', '#8fb3bf'], rattan: ['#d8b988', '#b08d57'], fluted: ['#b98d60', '#8d6640'], stone: ['#d5d1ca', '#aaa59c'], fabric: ['#b9a79a', '#93806f'],
};
const LINE = '#4b6474', WALL = '#f1f8fd', DARK = '#3b3f45', LIGHT = '#ffd98a';
const n = (v) => +v.toFixed(3);
const box = (x, y, w, h, fill = 'none', more = '') => (w > 0 && h > 0 ? `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${LINE}" stroke-width=".035" ${more}/>` : '');
const line = (x1, y1, x2, y2, colour = LINE, w = 0.03, more = '') => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round" ${more}/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
const rows = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('');

/** A surface in its finish, with just enough texture to tell finishes apart. */
function face(x, y, w, h, finish) {
  if (!(w > 0 && h > 0)) return '';
  const [fill, edge] = F[finish] ?? F.laminate;
  let marks = '';
  if (finish === 'fluted') marks = rows(Math.floor(w / 0.25), (i) => line(x + 0.25 * (i + 1), y, x + 0.25 * (i + 1), y + h, edge, 0.05));
  if (finish === 'veneer') marks = rows(Math.floor(w / 0.42), (i) => line(x + 0.42 * (i + 0.6), y + 0.08, x + 0.42 * (i + 0.6) + 0.04, y + h - 0.08, edge, 0.018, 'opacity=".55"'));
  if (finish === 'acrylic' || finish === 'glass') marks = line(x + w * 0.2, y + h * 0.3, x + w * 0.45, y + h * 0.08, '#fff', 0.07) + line(x + w * 0.28, y + h * 0.42, x + w * 0.6, y + h * 0.12, '#fff', 0.03);
  if (finish === 'rattan') marks = rows(Math.floor((w + h) / 0.3), (i) => { const d = 0.3 * (i + 1); return line(x + Math.max(0, d - h), y + Math.min(h, d), x + Math.min(w, d), y + Math.max(0, d - w), edge, 0.018); });
  if (finish === 'stone') marks = line(x, y + h * 0.7, x + w * 0.4, y + h * 0.45, '#fff', 0.05) + line(x + w * 0.4, y + h * 0.45, x + w, y + h * 0.15, '#fff', 0.04) + line(x + w * 0.4, y + h * 0.45, x + w * 0.7, y + h, edge, 0.02);
  if (finish === 'fabric') marks = rows(Math.floor(w / 0.8), (i) => line(x + 0.8 * (i + 1), y, x + 0.8 * (i + 1), y + h, edge, 0.04)) + line(x, y + h / 2, x + w, y + h / 2, edge, 0.04);
  return box(x, y, w, h, fill) + marks;
}

function handle(type, x, y, h, right) {
  const at = right ? x - 0.16 : x + 0.16, mid = y + h / 2;
  if (type === 'knob') return dot(at, mid, 0.07, DARK);
  if (type === 'groove') return line(right ? x - 0.04 : x + 0.04, y + 0.05, right ? x - 0.04 : x + 0.04, y + h - 0.05, DARK, 0.07);
  const half = Math.min(0.45, h * 0.3);
  return line(at, mid - half, at, mid + half, DARK, 0.07);
}

/** A run of doors, in pairs. */
function doors(x, y, w, h, count, a, finish = a.finish) {
  const each = w / count;
  return rows(count, (i) => face(x + i * each, y, each, h, finish) + handle(a.handle, x + (i % 2 ? i : i + 1) * each, y, h, i % 2 === 0));
}
const led = (x, y, w, on) => (on ? `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height=".5" fill="url(#glow)"/>` + line(x, y, x + w, y, LIGHT, 0.07) : '');
const pairs = (l) => Math.ceil(l / 2);
const drawer = (x, y, w, h, finish) => face(x, y, w, h, finish) + line(x + w * 0.35, y + h * 0.4, x + w * 0.65, y + h * 0.4, DARK, 0.06);

/** Frames a drawing on a wall and floor, with its two main sizes. */
function room(w, h, inside, { above = 0.8, wide = w, tall = h, lift = 0 } = {}) {
  const right = 0.7, big = Math.max(0.3, (w + h) * 0.034), below = 0.75 + big * 1.35, bottom = h - lift, left = Math.max(1.35, 0.75 + big * 1.1);
  const size = (v) => `${+v.toFixed(1)} ft`;
  return `<svg viewBox="${-left} ${-above} ${n(w + left + right)} ${n(h + above + below)}" role="img" font-size="${n(big)}" font-family="system-ui,sans-serif">
<defs><linearGradient id="glow" x2="0" y2="1"><stop stop-color="${LIGHT}" stop-opacity=".75"/><stop offset="1" stop-color="${LIGHT}" stop-opacity="0"/></linearGradient></defs>
<rect x="-90" y="-90" width="220" height="${n(h + 90)}" fill="${WALL}"/><rect x="-90" y="${n(h)}" width="220" height="90" fill="#dcebf5"/>
${inside}
${line(0, h + 0.4, wide, h + 0.4, DARK)}${line(0, h + 0.28, 0, h + 0.52, DARK)}${line(wide, h + 0.28, wide, h + 0.52, DARK)}<text x="${n(wide / 2)}" y="${n(h + 0.45 + big)}" text-anchor="middle" fill="${DARK}">${size(wide)}</text>
${tall ? `${line(-0.4, bottom - tall, -0.4, bottom, DARK)}${line(-0.52, bottom - tall, -0.28, bottom - tall, DARK)}${line(-0.52, bottom, -0.28, bottom, DARK)}<text transform="translate(-.55 ${n(bottom - tall / 2)}) rotate(-90)" text-anchor="middle" fill="${DARK}">${size(tall)}</text>` : ''}</svg>`;
}
/** A room seen from above. */
const plan = (l, b, inside) => room(l, b, box(0, 0, l, b, '#fff', 'style="stroke-width:.12"') + inside, { above: 0.6 });

const FLOORS = { vinyl: ['#c9b79c', 0.6, 3], laminate: ['#c79a6b', 0.7, 4], engineered: ['#a9774a', 0.6, 5], tile: ['#e4e1db', 2, 2], marble: ['#ece8e1', 4, 4] };
const PAINT = { basic: '#e9e2d3', premium: '#cfdcd3', luxury: '#b9cbd8' };

export const draw = {
  kitchen(a, m) {
    const long = Math.max(m.base, m.upper, 4), h = a.height, u = a.units, tone = { granite: '#4b4f55', quartz: '#e8e4de', install: '#b8b0a4', none: '#cfc8bd' }[a.worktop];
    const splash = { ceramic: '#dfe7ea' }[a.splash];
    const tallW = u.tall ? 2 : 0, w = long + tallW;
    return room(w, h, [
      splash && box(0, h - 5, m.base, 2, splash) + (rows(Math.floor(m.base), (i) => line(i + 1, h - 5, i + 1, h - 3, '#fff', 0.03)) + line(0, h - 4, m.base, h - 4, '#fff', 0.03)),
      u.base && doors(0, h - 2.8, m.base, 2.5, Math.max(1, pairs(m.base)), a) + box(0, h - 0.3, m.base, 0.3, '#6b5b4b') + box(-0.05, h - 3, m.base + 0.1, 0.2, tone),
      u.wall && doors(0, h - 7, m.wall, 2, Math.max(1, pairs(m.wall)), a, a.glass.wall ? 'glass' : a.finish) + led(0, h - 5, m.wall, a.lighting !== 'none'),
      u.loft && h > 7 && doors(0, 0, m.upper, h - 7, Math.max(1, pairs(m.upper)), a),
      a.sink !== 'none' && u.base && box(m.base * 0.35, h - 3.02, a.bowl === 'single' ? 1.6 : 2.6, 0.14, '#9aa4ad'),
      a.tap !== 'none' && u.base && `<path d="M${n(m.base * 0.35 + 0.7)} ${n(h - 3)}v-.8q0-.35.35-.35t.35.35v.2" fill="none" stroke="#7d8790" stroke-width=".09"/>`,
      u.tall && doors(long, h - 7, 2, 6.7, 1, a) + box(long, h - 0.3, 2, 0.3, '#6b5b4b'),
    ].filter(Boolean).join(''));
  },
  wardrobe: (a) => room(a.length, a.height, doors(0, 0, a.length, a.height - 0.3, pairs(a.length), a) + box(0, a.height - 0.3, a.length, 0.3, '#6b5b4b') + led(0, 0, a.length, a.lighting !== 'none')),
  tv(a) {
    const panel = a.panel !== 'none', h = Math.max(a.height + 4, panel ? a.panelHeight + 0.6 : 0, 6.5), base = h - 0.6, w = a.length, s = Math.min(w * 0.62, 5), top = Math.min(base - a.height - 0.5, h - 1.8);
    return room(w, h, (panel ? face(0, base - a.panelHeight, w, a.panelHeight, a.panel) : '') + led(0, Math.max(0, base - a.panelHeight), w, a.extras.led)
      + (a.height < 4 ? box((w - s) / 2, top - s * 0.56, s, s * 0.56, '#1d2024', 'rx=".06"') : '') + doors(0, base - a.height, w, a.height, pairs(w), a)
      + rows(Math.min(a.extras.shelf, 3), (i) => box(0.2, 1.2 + i * 1.1, Math.min(1.6, w * 0.22), 0.12, F[a.finish][1])), { tall: panel ? a.panelHeight : a.height, lift: 0.6 });
  },
  crockery(a) {
    const half = a.height / 2, c = pairs(a.length), glass = a.upper === 'glass';
    return room(a.length, a.height, (glass ? face(0, 0, a.length, half, a.finish) + rows(c, (i) => { const w = a.length / c; return face(i * w + 0.12, 0.12, w - 0.24, half - 0.24, 'glass') + rows(2, (k) => line(i * w + 0.12, half * (k + 1) / 3, (i + 1) * w - 0.12, half * (k + 1) / 3, LINE, 0.05)); }) : doors(0, 0, a.length, half, c, a))
      + led(0, 0.05, a.length, a.extras.led) + box(-0.05, half - 0.06, a.length + 0.1, 0.12, F[a.finish][1]) + doors(0, half + 0.06, a.length, half - 0.36, c, a) + box(0, a.height - 0.3, a.length, 0.3, '#6b5b4b'));
  },
  pooja(a) {
    const h = a.height, w = a.length, half = h / 2, leaf = (x) => {
      const lw = w / 2;
      if (a.screen === 'open') return '';
      if (a.screen === 'glass') return `<g opacity=".6">${face(x, 0.25, lw, half - 0.25, 'glass')}</g>`;
      const cx = x + lw / 2, cy = half / 2 + 0.12, r = Math.min(lw, half) * 0.13;
      return `<g opacity=".92">${box(x, 0.25, lw, half - 0.25, 'none', 'style="stroke-width:.12"')}${rows(3, (i) => rows(3, (k) => dot(cx + (i - 1) * r * 2, cy + (k - 1) * r * 2, r, 'none', `stroke="${F[a.finish][1]}" stroke-width=".06"`)))}</g>`;
    };
    return room(w, h + 1, face(0, 0, w, h, a.finish) + box(0.15, 0.3, w - 0.3, half - 0.3, '#fff6e4') + led(0.15, 0.3, w - 0.3, true)
      + `<path d="M${n(w / 2 - 0.35)} ${n(half)}q.35.35.7 0z" fill="#b0722d"/><path d="M${n(w / 2)} ${n(half - 0.45)}q.16.25 0 .42q-.16-.17 0-.42" fill="#f0a030"/>` + leaf(0) + leaf(w / 2)
      + box(-0.06, half, w + 0.12, 0.12, F[a.finish][1]) + doors(0, half + 0.12, w, half - 0.12, pairs(w), a), { tall: h, above: 0.6, lift: 1 });
  },
  study(a) {
    const h = 6.8, w = a.length, side = Math.min(1.5, w * 0.45), over = a.overhead === 'yes';
    return room(w, h, (over ? doors(0, 0.3, w, 2, pairs(w), a) + led(0, 2.3, w, a.extras.led) : '') + box(0, h - 2.6, w, 0.12, F[a.finish][1])
      + rows(3, (i) => drawer(w - side, h - 2.48 + i * 0.82, side, 0.8, a.finish)) + box(0, h - 2.48, 0.12, 2.48, F[a.finish][1])
      + box(w * 0.18, h - 4, 1.6, 1, '#1d2024', 'rx=".05"') + line(w * 0.18 + 0.8, h - 3, w * 0.18 + 0.8, h - 2.6, DARK, 0.1), { tall: 2.5 });
  },
  shoes: (a) => room(a.length, a.height + 0.6, (a.extras.seat ? box(0, -0.3, a.length, 0.3, F.fabric[0], 'rx=".12"') : '')
    + (a.extras.tilt ? rows(Math.min(4, a.extras.tilt), (i, k = Math.min(4, a.extras.tilt)) => drawer(0, (i * a.height) / k, a.length, a.height / k, a.finish)) : doors(0, 0, a.length, a.height, pairs(a.length), a)) + box(0.1, a.height, a.length - 0.2, 0.6, '#6b5b4b'), { tall: a.height, lift: 0.6 }),
  vanity(a) {
    const h = 6.8, w = a.length, y = h - 1 - a.height, mw = Math.min(w - 0.3, 3), top = { granite: '#4b4f55', quartz: '#e8e4de' }[a.top];
    return room(w, h, (a.mirror !== 'none' ? (a.mirror === 'lit' ? box((w - mw) / 2 - 0.12, 0.38, mw + 0.24, 2.44, LIGHT, 'rx=".1" opacity=".8"') : '') + face((w - mw) / 2, 0.5, mw, 2.2, 'glass') + (a.mirror === 'cabinet' ? line(w / 2, 0.5, w / 2, 2.7) : '') : '')
      + doors(0, y, w, a.height, pairs(w), a) + (top ? box(-0.05, y - 0.15, w + 0.1, 0.15, top) : '')
      + (a.basin === 'counter' ? `<path d="M${n(w / 2 - 0.7)} ${n(y - 0.6)}h1.4q-.1.45-.5.45h-.4q-.4 0-.5-.45z" fill="#fff" stroke="${LINE}" stroke-width=".04"/>` : a.basin === 'under' ? box(w / 2 - 0.6, y - 0.13, 1.2, 0.1, '#fff') : '')
      + (a.extras.tap || a.basin !== 'none' ? `<path d="M${n(w / 2 + 0.85)} ${n(y - 0.15)}v-.85h-.45v.18" fill="none" stroke="#7d8790" stroke-width=".09"/>` : ''), { tall: a.height, lift: 1 });
  },
  bed(a, m) {
    const w = m.width, hb = a.headboard === 'none' ? 0 : a.height, h = Math.max(hb, 2.6) + 0.3, sides = Math.min(2, a.extras.sideTable), pad = sides ? 1.7 : 0, x = pad, total = w + pad * 2;
    return room(total, h, (hb ? face(x, h - hb, w, hb, a.headboard) : '') + box(x, h - 1.9, w, 0.85, '#fdfcfa', 'rx=".2"') + rows(a.size === 'single' ? 1 : 2, (i, c = a.size === 'single' ? 1 : 2) => box(x + 0.3 + (i * (w - 0.3)) / c, h - 2.25, (w - 0.3) / c - 0.3, 0.55, '#fff', 'rx=".2"'))
      + box(x, h - 1.35, w, 0.45, '#8fa3b0', 'rx=".1"') + face(x, h - 0.95, w, 0.95, 'veneer') + (a.storage !== 'none' ? line(x, h - 0.7, x + w, h - 0.7, LINE, 0.05) : '')
      + rows(sides, (i) => drawer(i ? total - 1.5 : 0, h - 1.7, 1.5, 0.8, 'veneer') + drawer(i ? total - 1.5 : 0, h - 0.9, 1.5, 0.8, 'veneer')), { tall: hb });
  },
  ceiling(a) {
    const l = a.length, b = a.breadth, tone = { gypsum: '#f7f4ee', pop: '#efeadf', pvc: '#e3e9ec', wood: '#c79a6b' }[a.material], border = a.layout === 'border' && l > 4 && b > 4, c = border ? 2 : 0.35;
    const total = a.lights.spot, across = Math.max(1, Math.round(Math.sqrt((total * l) / b))), down = Math.ceil(total / across);
    return plan(l, b, box(0, 0, l, b, tone) + (a.material === 'wood' || a.material === 'pvc' ? rows(Math.floor(b / 0.7), (i) => line(0, (i + 1) * 0.7, l, (i + 1) * 0.7, '#0002', 0.03)) : '')
      + (border ? box(2, 2, l - 4, b - 4, '#fff') : '') + (a.also.cove ? `<rect x="${c}" y="${c}" width="${n(l - 2 * c)}" height="${n(b - 2 * c)}" fill="none" stroke="${LIGHT}" stroke-width=".28"/>` : '')
      + rows(total, (i) => { const x = ((i % across) + 0.5) * (l / across), y = (Math.floor(i / across) + 0.5) * (b / down), q = border ? [x < l / 2 ? Math.min(x, 1) : Math.max(x, l - 1), y] : [x, y]; return dot(q[0], q[1], 0.32, LIGHT, 'opacity=".5"') + dot(q[0], q[1], 0.15, '#fff', `stroke="${DARK}" stroke-width=".04"`); })
      + rows(Math.min(6, a.lights.panel), (i) => box(((i + 0.5) * l) / a.lights.panel - 0.5, b / 2 - 1.6, 1, 1, '#fff3cf'))
      + rows(Math.min(4, a.lights.fan), (i) => { const x = ((i + 0.5) * l) / a.lights.fan; return [0, 120, 240].map((r) => `<rect x="${n(x)}" y="${n(b / 2 - 0.13)}" width="1.7" height=".26" rx=".12" fill="#8b8f94" transform="rotate(${r} ${n(x)} ${n(b / 2)})"/>`).join('') + dot(x, b / 2, 0.24, DARK); }));
  },
  painting(a) {
    const w = 10, h = 7, x = 2, y = 1.3, colour = PAINT[a.paint], bare = '#efece6', wall = a.parts.walls ? colour : bare, up = a.parts.ceiling ? '#fbfaf6' : bare, poly = (p, f) => `<path d="M${p}z" fill="${f}" stroke="${LINE}" stroke-width=".04"/>`;
    return `<svg viewBox="-.2 -.2 10.4 8.5" role="img" font-size=".42" font-family="system-ui,sans-serif">${poly(`0 0H${w}L${w - x} ${y}H${x}`, up)}${poly(`0 0L${x} ${y}V${h - y}L0 ${h}`, wall)}<path d="M0 0L${x} ${y}V${h - y}L0 ${h}z" fill="#0001"/>${poly(`${w} 0L${w - x} ${y}V${h - y}L${w} ${h}`, wall)}<path d="M${w} 0L${w - x} ${y}V${h - y}L${w} ${h}z" fill="#00000009"/>${poly(`${x} ${y}H${w - x}V${h - y}H${x}`, wall)}${poly(`0 ${h}L${x} ${h - y}H${w - x}L${w} ${h}`, '#d8c5aa')}
${a.openings.door ? box(6.1, h - y - 3, 1.35, 3, '#9c6b41') + dot(7.2, h - y - 1.5, 0.08, DARK) : ''}${a.openings.window ? box(3, 2.2, 1.9, 1.5, '#cfe3ea') + line(3.95, 2.2, 3.95, 3.7) : ''}
<text x="5" y="7.75" text-anchor="middle" fill="${DARK}">${a.length} × ${a.breadth} ft room, walls ${a.height} ft high</text></svg>`;
  },
  flooring(a) {
    const [tone, bw, bl] = FLOORS[a.material], l = a.length, b = a.breadth;
    let marks = '';
    for (let y = bw; y < b; y += bw) marks += line(0, y, l, y, '#0003', 0.03);
    for (let r = 0, y = 0; y < b; y += bw, r += 1) for (let x = bl * (bw < 1 && r % 2 ? 0.5 : 1); x < l; x += bl) marks += line(x, y, x, Math.min(b, y + bw), '#0003', 0.03);
    if (a.material === 'marble') marks += line(0, b * 0.6, l * 0.5, b * 0.35, '#bdb5a8', 0.05) + line(l * 0.5, b * 0.35, l, b * 0.1, '#bdb5a8', 0.04);
    return plan(l, b, box(0, 0, l, b, tone) + marks + (a.also.skirting ? `<rect x=".1" y=".1" width="${n(l - 0.2)}" height="${n(b - 0.2)}" fill="none" stroke="#7a5b3c" stroke-width=".2"/>` : '')
      + rows(Math.min(3, a.openings.door), (i) => { const x = 0.8 + i * 4; return x + 3 <= l ? `<path d="M${x} ${b}h3" stroke="#fff" stroke-width=".34"/><path d="M${x} ${b}v-3q3 0 3 3" fill="none" stroke="${DARK}" stroke-width=".05"/>` : ''; }));
  },
  panelling: (a) => room(a.length, a.height, face(0, 0, a.length, a.height, a.panel) + led(0, 0, a.length, a.extras.led) + rows(Math.min(3, a.extras.shelf), (i) => box(a.length * 0.6, 2.4 + i * 1.3, a.length * 0.3, 0.14, '#6b4a2e'))),
  electrical(a) {
    const kinds = [['light', 'Light'], ['fan', 'Fan'], ['socket', 'Small socket'], ['power', 'Power'], ['ac', 'AC'], ['data', 'TV, internet']], p = a.points, plate = (x, y, holes) => box(x, y, 1, 1.25, '#fff', 'rx=".12"') + holes;
    const icon = { light: (x, y) => plate(x, y, box(x + 0.32, y + 0.3, 0.36, 0.65, '#eef1f3', 'rx=".05"')), fan: (x, y) => plate(x, y, dot(x + 0.5, y + 0.62, 0.28, '#eef1f3', `stroke="${LINE}" stroke-width=".04"`)), data: (x, y) => plate(x, y, box(x + 0.3, y + 0.42, 0.4, 0.4, DARK)) };
    const socket = (x, y) => plate(x, y, dot(x + 0.5, y + 0.38, 0.1, DARK) + dot(x + 0.32, y + 0.75, 0.08, DARK) + dot(x + 0.68, y + 0.75, 0.08, DARK));
    const shown = kinds.filter(([k]) => p[k]), lights = Object.values(a.lights).reduce((t, v) => t + v, 0);
    return `<svg viewBox="0 0 12 ${n(1.9 + Math.max(1, shown.length) * 1.65)}" role="img" font-size=".5" font-family="system-ui,sans-serif"><rect width="12" height="100%" fill="${WALL}"/>${rows(Math.min(lights, 12), (i) => dot(0.7 + i * 0.95, 0.7, 0.42, LIGHT, 'opacity=".45"') + dot(0.7 + i * 0.95, 0.7, 0.2, '#fff', `stroke="${DARK}" stroke-width=".04"`))}
${shown.map(([k, label], r) => `<text x=".3" y="${n(2.55 + r * 1.65)}" fill="${DARK}">${label} × ${p[k]}</text>` + rows(Math.min(p[k], 6), (i) => (icon[k] ?? socket)(4.6 + i * 1.18, 1.8 + r * 1.65))).join('')}</svg>`;
  },
};
