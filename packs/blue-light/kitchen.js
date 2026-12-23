// Blue Light, kitchens: the questions, the measurements and the lines. No prices.
import { readAnswers } from '../read-answers.js';
import { BOARDS, FINISHES, HINGE_BRANDS, counted, hardware, namer, woodwork } from './parts.js';

const DOOR = 2, DEPTH = 2, SPLASH = 2, FRIDGE = 2, LOFT_STARTS = 7, TALL_AREA = 4; // feet, square feet

const SHAPES = {
  straight: { walls: (l) => l, corner: 0, upper: 0 },
  parallel: { walls: (l) => 2 * l, corner: 0, upper: 0 },
  lshape: { walls: (l, b) => l + b, corner: 2, upper: 1.5 },
  ushape: { walls: (l, b) => 2 * l + b, corner: 4, upper: 3 },
};

const questions = [
  { id: 'length', type: 'size', label: 'Length', min: 3, max: 40, start: 10 },
  { id: 'breadth', type: 'size', label: 'Breadth', min: 3, max: 40, start: 8 },
  { id: 'height', type: 'size', label: 'Height', min: 7, max: 14, start: 9 },
  { id: 'shape', type: 'choice', label: 'Shape', start: 'lshape', options: { straight: 'Straight', parallel: 'Parallel', lshape: 'L-shape', ushape: 'U-shape' } },
  { id: 'units', type: 'many', label: 'Cabinets', start: ['base', 'wall', 'loft'], options: { base: 'Base', wall: 'Wall', loft: 'Loft', tall: 'Tall', fridge: 'Space for a fridge' } },
  { id: 'board', type: 'choice', label: 'Board', options: BOARDS },
  { id: 'finish', type: 'choice', label: 'Finish', options: { ...FINISHES, rattan: 'Rattan' } },
  { id: 'glass', type: 'many', label: 'Glass', start: [], options: { wall: 'Glass doors on wall cabinets' } },
  { id: 'handle', type: 'choice', label: 'Handles', options: { profile: 'Profile', bar: 'Standard', premium: 'Premium', knob: 'Designer', groove: 'Groove' } },
  { id: 'worktop', type: 'choice', label: 'Worktop', options: { granite: 'Granite', quartz: 'Quartz', install: 'Only installation', none: 'Already existing' } },
  { id: 'splash', type: 'choice', label: 'Backsplash', options: { ceramic: 'Tiles', none: 'Already existing' } },
  { id: 'sink', type: 'choice', label: 'Material', options: { steel: 'Stainless steel', granite: 'Granite', quartz: 'Quartz', ceramic: 'Ceramic', none: 'No sink' } },
  { id: 'bowl', type: 'choice', label: 'Type', billedAs: 'sink', options: { single: 'Single bowl', double: 'Double bowl', board: 'Double with drainboard', worktop: 'Worktop sink' } },
  { id: 'tap', type: 'choice', label: 'Faucet', options: { standard: 'Standard', premium: 'Premium', designer: 'Designer', none: 'No tap' } },
  { id: 'hingeBrand', type: 'choice', label: 'Brand', options: HINGE_BRANDS },
  { id: 'hinge', type: 'choice', label: 'Function', options: { soft: 'Soft-close', push: 'Push-to-open' } },
  { id: 'lighting', type: 'choice', label: 'Lighting', options: { standard: 'Standard', premium: 'Premium', full: 'Elite', none: 'No lighting' } },
  { id: 'drawers', type: 'counts', label: 'Drawers', options: { normal: 'Normal channel', jali: 'Jali with channels', tandem: 'Soft-close tandem' } },
];

const name = namer(questions);

export default {
  id: 'kitchen', name: 'Kitchen', group: 'Storage and furniture', questions,
  read: (answers) => readAnswers(questions, answers),

  measure({ length, breadth, height, shape, units }) {
    const s = SHAPES[shape], walls = s.walls(length, breadth), gap = units.fridge ? FRIDGE : 0;
    const base = Math.max(0, walls - s.corner - gap);
    const upper = Math.max(0, walls - s.upper);
    const wall = Math.max(0, upper - gap);
    const doors = (on, run) => (on ? Math.ceil(run / DOOR) : 0);
    return {
      base, wall, upper, walls: Math.max(0, walls - gap),
      area: (units.base ? base * 3 : 0) + (units.wall ? wall * 2 : 0) + (units.loft ? upper * Math.max(0, height - LOFT_STARTS) : 0) + (units.tall ? TALL_AREA : 0),
      doors: doors(units.base, base) + doors(units.wall, wall) + doors(units.loft, upper),
    };
  },

  /** The boxes a carpenter would build, for pricing by material. */
  cabinets: ({ height, units: u }, m) => [
    u.base && { length: m.base, height: 2.5, depth: 1.85, shelves: 1 }, // the rest of the 3 ft is plinth
    u.wall && { length: m.wall, height: 2, depth: 1, shelves: 1 },
    u.loft && { length: m.upper, height: height - LOFT_STARTS, depth: 1.85, shelves: 0 },
    u.tall && { length: 2, height: TALL_AREA / 2, depth: 1.85, shelves: 1 },
  ].filter(Boolean),

  lines(a, m, method) {
    const lighting = method.lighting === 'flat' ? { quantity: 1, unit: 'job' } : { quantity: m.walls, unit: 'ft' };
    return [
      ...woodwork(a, m.area, method, name),
      a.units.wall && a.glass.wall && { label: 'Glass doors, wall cabinets', quantity: m.wall * 2, unit: 'sq ft', rate: ['glass'] },
      ...hardware(a, m.doors, name),
      a.units.base && a.worktop !== 'none' && { label: a.worktop === 'install' ? 'Worktop fitting only' : `${name('worktop', a.worktop)} worktop`, quantity: m.base * DEPTH, unit: 'sq ft', rate: ['worktop', a.worktop] },
      a.splash !== 'none' && { label: `Backsplash, ${name('splash', a.splash).toLowerCase()}`, quantity: m.walls * SPLASH, unit: 'sq ft', rate: ['splash', a.splash] },
      a.sink !== 'none' && { label: `${name('sink', a.sink)} sink, ${name('bowl', a.bowl).toLowerCase()}`, quantity: 1, unit: 'piece', rate: ['sink', a.sink], times: { single: 1, double: 2, board: 2.5, worktop: 1.5 }[a.bowl] },
      a.tap !== 'none' && { label: `${name('tap', a.tap)} tap`, quantity: 1, unit: 'piece', rate: ['tap', a.tap] },
      a.lighting !== 'none' && { label: `Lighting: ${name('lighting', a.lighting).toLowerCase()}`, ...lighting, rate: ['lighting', a.lighting] },
      ...counted(a, 'drawers', name),
    ].filter(Boolean);
  },
};
