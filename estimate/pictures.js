// A picture for every option: a photo where there is one, the item itself where the option changes it, or a small drawing.
import { draw } from './drawings.js';
import { PHOTOS } from './photo-list.js';

const INK = '#46525c', STEEL = '#c3ccd3', DARK = '#7f8d98', PAPER = '#e9eff4', WOOD = '#9fcbe6', GLOW = '#ffd98a';
const p = (d, fill = 'none', w = 2.5, stroke = INK) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const r = (x, y, w, h, fill, round = 0, sw = 2.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${round}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const c = (x, y, s, fill, sw = 2.5) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const frame = (inside) => `<svg viewBox="0 0 160 110" aria-hidden="true"><rect width="160" height="110" fill="${PAPER}"/>${inside}</svg>`;
const none = p('M56 31L104 79M104 31L56 79', 'none', 6, '#b4c0ca');

/** A slab seen from the corner: top face, front edge, side edge. */
const slab = (top, front, side, marks = '', edges = '') => p('M18 58L92 30L144 50L70 82z', top) + marks + p('M18 58L70 82V94L18 70z', front) + p('M144 50V62L70 94V82z', side) + edges;
const plies = (n, tone) => Array.from({ length: n }, (_, i) => { const y = (12 * (i + 1)) / (n + 1); return p(`M18 ${58 + y}L70 ${82 + y}L144 ${50 + y}`, 'none', 1.2, tone); }).join('');
const speckle = (n, tones) => Array.from({ length: n }, (_, i) => { const u = 0.05 + 0.9 * ((i * 0.7549) % 1), v = 0.05 + 0.9 * ((i * 0.5698) % 1); return `<circle cx="${(18 + 74 * u + 52 * v).toFixed(1)}" cy="${(58 - 28 * u + 24 * v).toFixed(1)}" r="${1 + (i % 3) * 0.7}" fill="${tones[i % tones.length]}"/>`; }).join('');
const veins = (tone) => p('M40 62Q70 46 96 52T132 46', 'none', 1.6, tone) + p('M62 44Q80 58 78 78', 'none', 1.2, tone);
const door = (inside) => r(26, 14, 108, 82, WOOD) + p('M80 14V96', 'none', 2) + inside;
const drawerBox = (open, extra = '') => r(28, 20, 104, 70, '#d9e2e9') + r(28 - open / 3, 40 + open / 5, 104 + open / 1.5, 36, WOOD, 2) + p(`M66 ${58 + open / 5}H94`, 'none', 5) + extra;
const plan = (path) => r(30, 12, 100, 86, '#fff') + `<path d="${path}" fill="none" stroke="${INK}" stroke-width="17"/><path d="${path}" fill="none" stroke="${WOOD}" stroke-width="13"/>`;
const tap = (extra = '') => p('M70 92V48Q70 26 92 26T114 48V56', 'none', 13, INK) + p('M70 92V48Q70 26 92 26T114 48V56', 'none', 8, STEEL) + r(56, 88, 28, 8, DARK, 2) + p('M70 66L50 58', 'none', 6, DARK) + extra;
const sink = (tone, bowls = 1, tray = false) => r(16, 26, 128, 62, tone, 8) + (bowls === 2 ? r(26, 36, 50, 42, '#0002', 6) + r(84, 36, 50, 42, '#0002', 6) + c(51, 57, 4, '#fff8') + c(109, 57, 4, '#fff8') : r(26, 36, tray ? 58 : 108, 42, '#0002', 6) + c(tray ? 55 : 80, 57, 5, '#fff8') + (tray ? [96, 106, 116, 126].map((x) => p(`M${x} 38V76`, 'none', 2)).join('') : ''));
const glowLine = (x1, y, x2) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="20" fill="${GLOW}" opacity=".55"/>` + p(`M${x1} ${y}H${x2}`, 'none', 4, '#f2b73f');
const lit = (level) => r(20, 10, 120, 30, WOOD) + p('M60 10V40M100 10V40', 'none', 2) + r(20, 68, 120, 32, WOOD) + p('M60 68V100M100 68V100', 'none', 2) + (level > 0 ? '<rect x="24" y="14" width="32" height="22" fill="#ffe6ad"/><rect x="64" y="14" width="32" height="22" fill="#ffe6ad"/>' : '') + (level > 1 ? glowLine(20, 41, 140) : '') + (level > 2 ? glowLine(20, 101, 140) + `<path d="M0 0H160V9H0z" fill="${GLOW}"/>` : '');
const plate = (inside) => r(48, 14, 64, 82, '#fff', 8) + inside;
const lamp = (inside) => `<path d="M46 98L68 44H92L114 98z" fill="${GLOW}" opacity=".45"/>` + inside;

const CLOSE = {
  shape: { straight: plan('M42 26H118'), parallel: plan('M42 26H118M42 84H118'), lshape: plan('M42 90V26H122'), ushape: plan('M42 90V26H118V90') },
  board: { hdhmr: slab('#b98f63', '#a87e53', '#97704a'), bwr: slab('#d2a878', '#c0966a', '#ac855c', '', plies(3, '#8d6640')), bwp: slab('#b9824f', '#a57243', '#8f6239', '', plies(6, '#6d4526')) },
  handle: { profile: door(p('M72 14V96', 'none', 7, STEEL) + p('M88 14V96', 'none', 7, STEEL)), grip: door(p('M74 38V72M86 38V72', 'none', 7, STEEL)), groove: door(p('M75 18V92M85 18V92', 'none', 5, '#7a5a3b')), knob: door(c(66, 55, 7, STEEL) + c(94, 55, 7, STEEL)), bar: door(p('M68 28V82M92 28V82', 'none', 6, STEEL)) },
  hinge: { standard: drawerBox(16), soft: drawerBox(10, p('M120 24Q132 30 128 42M112 22Q120 26 119 34', 'none', 2.5, '#4d86b5')), push: drawerBox(6, c(80, 62, 9, '#fff') + p('M80 57V67M75 62H85', 'none', 2.5, '#4d86b5')) },
  worktop: { granite: slab('#737a82', '#5c636b', '#4c525a', speckle(70, ['#2f3338', '#c9ced3', '#949ba2'])), quartz: slab('#f3f0ea', '#ddd8cf', '#cdc7bc', veins('#b9b2a5')), tile: slab('#c9c1b4', '#b3ab9d', '#a29a8c'), none },
  splash: { ceramic: r(20, 14, 120, 82, '#e4eef2') + [47, 74].map((y) => p(`M20 ${y - 6}H140`, 'none', 2, '#fff')).join('') + p('M60 14V41M100 14V41M40 41V68M80 41V68M120 41V68M60 68V96M100 68V96', 'none', 2, '#fff'), acrylic: r(20, 14, 120, 82, '#a9d3cf') + p('M44 78L92 26M62 86L104 40', 'none', 4, '#fff9'), mosaic: r(20, 14, 120, 82, '#fff') + Array.from({ length: 48 }, (_, i) => `<rect x="${23 + (i % 8) * 14.5}" y="${17 + Math.floor(i / 8) * 13}" width="12" height="10.5" fill="${['#b8c9a8', '#8fae9b', '#d9d2b8', '#a9b8bf'][(i * 7) % 4]}"/>`).join(''), none },
  sink: { steel: sink(STEEL), granite: sink('#4a4f55'), quartz: sink('#e6e1d8'), none }, bowl: { single: sink(STEEL), double: sink(STEEL, 2), tray: sink(STEEL, 1, true) },
  tap: { lever: tap(), pullout: tap(p('M114 56Q120 78 104 92', 'none', 4, DARK) + r(106, 54, 16, 16, DARK, 3)), filter: tap(p('M126 92V66Q126 56 136 56', 'none', 6, '#4d86b5') + p('M136 66q-5 7 0 9q5-2 0-9', '#9ccbe8', 1.5)), none },
  lighting: { inside: lit(1), task: lit(2), full: lit(3), standard: lit(1), premium: lit(2), none: lit(0) },
  top: { granite: slab('#737a82', '#5c636b', '#4c525a', speckle(70, ['#2f3338', '#c9ced3', '#949ba2'])), quartz: slab('#f3f0ea', '#ddd8cf', '#cdc7bc', veins('#b9b2a5')), none },
  basin: { counter: r(16, 74, 128, 14, '#5c636b') + p('M42 44H118Q112 74 92 74H68Q48 74 42 44z', '#fff'), under: r(16, 44, 128, 14, '#5c636b') + p('M46 58H114Q110 88 92 88H68Q50 88 46 58z', '#fff'), none },
  mirror: { plain: r(44, 12, 72, 86, '#cfe3ea', 4) + p('M60 44L82 22M66 58L96 28', 'none', 3, '#fff'), lit: `<rect x="36" y="4" width="88" height="102" rx="10" fill="${GLOW}"/>` + r(44, 12, 72, 86, '#cfe3ea', 4), cabinet: r(34, 12, 92, 86, '#cfe3ea', 3) + p('M80 12V98', 'none', 2.5) + c(74, 56, 3, INK) + c(86, 56, 3, INK), none },
  storage: { none: r(20, 40, 120, 14, '#fff', 4) + p('M28 54V80M132 54V80', 'none', 6), box: r(20, 56, 120, 32, WOOD) + p('M20 54L132 22L138 32L26 64z', '#fff'), hydraulic: r(20, 58, 120, 32, WOOD) + p('M20 56L120 8L128 18L28 66z', '#fff') + p('M100 58L88 30', 'none', 5, DARK) },
  wall: { fresh: r(20, 12, 120, 86, '#c9c4bb') + speckle(30, ['#aaa49a', '#ddd8ce']) + p('M96 66L132 44L138 54L102 76z', '#e9eff4'), repaint: r(20, 12, 120, 86, '#cfdcd3') + r(84, 30, 44, 16, '#fff', 4) + p('M106 46V58H94V76', 'none', 4) },
  also: { cove: r(16, 14, 128, 82, '#fff') + `<rect x="30" y="28" width="100" height="54" fill="none" stroke="${GLOW}" stroke-width="10"/>`, paint: r(84, 24, 48, 18, '#cfdcd3', 4) + p('M108 42V56H94V84', 'none', 5) + r(24, 30, 46, 54, '#fff', 4) + r(24, 30, 46, 14, '#cfdcd3', 4), skirting: r(16, 14, 128, 58, '#fff') + r(16, 72, 128, 14, WOOD) + p('M16 86H144V98H16z', '#d8c5aa'), remove: slab('#c9c1b4', '#b3ab9d', '#a29a8c') + p('M52 26L104 88', 'none', 6, '#b9563c') },
  parts: { walls: r(16, 14, 128, 82, '#cfdcd3') + r(98, 44, 28, 52, WOOD), ceiling: p('M8 14H152L128 44H32z', '#fff') + r(32, 44, 96, 52, '#dfe5e9') },
  openings: { door: r(54, 10, 52, 90, WOOD) + c(96, 58, 3.5, INK), window: r(34, 18, 92, 70, '#cfe3ea') + p('M80 18V88M34 53H126', 'none', 3) },
  points: { light: plate(r(66, 34, 28, 42, '#eef2f5', 4)), fan: plate(c(80, 55, 18, '#eef2f5') + p('M80 55L90 44', 'none', 3)), socket: plate(c(80, 40, 5, INK) + c(69, 66, 4, INK) + c(91, 66, 4, INK)), power: plate(c(80, 38, 7, INK) + c(67, 68, 6, INK) + c(93, 68, 6, INK)), ac: r(22, 24, 116, 36, '#fff', 8) + p('M34 50H126M52 72q-6 8 0 16M80 72q-6 8 0 16M108 72q-6 8 0 16', 'none', 2.5, '#4d86b5'), data: plate(r(64, 40, 32, 26, INK, 3)) },
  lights: { spot: lamp(r(60, 24, 40, 18, STEEL, 4)), panel: `<rect x="34" y="18" width="92" height="74" rx="10" fill="${GLOW}" opacity=".5"/>` + r(46, 28, 68, 54, '#fffbe9', 4), wall: lamp(r(70, 20, 20, 24, STEEL, 3)) + p('M58 20H102', 'none', 4), pendant: p('M80 0V34', 'none', 3) + p('M58 60Q60 34 80 34T102 60z', '#d9a066') + `<path d="M58 60H102L118 104H42z" fill="${GLOW}" opacity=".45"/>`, fan: c(80, 55, 9, INK) + [0, 120, 240].map((a) => `<rect x="86" y="49" width="50" height="12" rx="6" fill="${STEEL}" stroke="${INK}" stroke-width="2" transform="rotate(${a} 80 55)"/>`).join('') },
  extras: {
    corner: r(24, 16, 112, 80, '#d9e2e9') + p('M34 44H92Q112 44 112 62H54Q34 62 34 44zM48 70H106Q126 70 126 88H68Q48 88 48 70z', STEEL), basket: r(28, 24, 104, 66, '#e9dcc8') + p('M28 46H132M28 68H132M54 24V90M80 24V90M106 24V90', 'none', 2, '#a9865c'),
    cutlery: r(18, 20, 124, 70, '#d9e2e9') + p('M50 20V90M82 20V90M112 20V90', 'none', 2.5) + p('M34 34V78M66 34V78M97 34V78', 'none', 5, DARK), bottle: r(52, 10, 56, 90, '#d9e2e9') + p('M66 90V62Q66 56 69 52V44H75V52Q78 56 78 62V90zM84 90V62Q84 56 87 52V44H93V52Q96 56 96 62V90z', '#8fae9b'),
    drawer: drawerBox(16), bolt: p('M40 55H120', 'none', 12, STEEL) + r(52, 42, 18, 26, DARK, 3) + r(92, 42, 18, 26, DARK, 3), lock: r(56, 48, 48, 40, '#d6a94e', 6) + p('M66 48V38Q66 24 80 24T94 38V48', 'none', 6) + c(80, 66, 5, INK), rod: p('M18 30H142', 'none', 8, STEEL) + p('M80 34V44M80 44L52 64H108zM112 34V44M112 44L88 62H136z', 'none', 3),
    shelf: r(18, 58, 124, 11, WOOD) + r(34, 32, 12, 26, '#4d86b5') + r(48, 26, 10, 32, '#d9a066') + r(60, 36, 14, 22, '#8fae9b'), led: glowLine(16, 44, 144), tray: r(18, 48, 124, 12, WOOD) + p('M62 48Q80 62 98 48z', '#b0722d') + p('M80 44q6-10 0-18q-6 8 0 18', '#f0a030', 1.5), keyboard: r(18, 26, 124, 12, WOOD) + r(36, 54, 88, 26, '#fff', 4) + p('M46 63H114M46 71H114', 'none', 3, DARK),
    tilt: r(30, 14, 100, 84, '#d9e2e9') + p('M30 98L16 40H116L130 98z', WOOD) + p('M54 52H88', 'none', 5), seat: r(22, 34, 116, 24, '#93a9b8', 12) + r(28, 58, 104, 34, WOOD), tap: tap(), sideTable: r(48, 26, 64, 60, WOOD) + p('M48 56H112M72 41H88M72 71H88', 'none', 3) + p('M56 86V100M104 86V100', 'none', 4),
  },
};
/** Items with a picture of their own, for the opening page, the size screen and the storage screen. */
export const ITEM_PHOTOS = {
  kitchen: { card: 'kitchen-storage', size: 'kitchen-size', units: 'kitchen-storage' }, wardrobe: { card: 'finish-laminate', size: 'wardrobe-size' },
  tv: { card: 'tv-panel-fluted' }, crockery: { card: 'crockery-upper-glass' }, pooja: { card: 'pooja-screen-open' }, study: { card: 'study-overhead-yes' }, shoes: { card: 'shoes-finish-laminate' }, vanity: { card: 'mirror-lit' }, bed: { card: 'bed-size-queen' },
  ceiling: { card: 'ceiling-layout-border' }, painting: { card: 'parts-walls' }, flooring: { card: 'flooring-material-engineered' }, panelling: { card: 'extras-led' }, electrical: { card: 'lights-pendant' },
};
const SAME = { top: 'worktop' }; // a vanity counter is the same stone as a kitchen worktop
/** The photo for one option, if there is one: the item's own first, then the one every item shares. */
export const photoOf = (product, question, option) => [`${product}-${question}-${option}`, `${question}-${option}`, `${SAME[question]}-${option}`].find((n) => PHOTOS.has(n)) ?? null;
export const photo = (name) => `<img src="photos/${name}.jpg" alt="" decoding="async">`;

/** Questions whose options are best seen on the item itself. */
const ON_ITEM = new Set(['finish', 'units', 'panel', 'upper', 'screen', 'overhead', 'size', 'headboard', 'layout', 'material', 'paint']);

export function picture(product, question, option, seen) {
  const own = photoOf(product, question, option);
  if (own) return photo(own);
  const close = CLOSE[question]?.[option];
  if (ON_ITEM.has(question) && seen) return draw[product](question === 'size' ? { ...seen.input, headboard: seen.input.headboard } : seen.input, seen.measures);
  return close ? frame(close) : draw[product](seen.input, seen.measures);
}
