// Blue Light, walls, floors, ceilings and wiring. These have no front, doors or hinges.
// Each is billed on the surface it covers, its edges in running feet, and its fittings by count. No prices.
import { readAnswers } from '../read-answers.js';
import { counted, namer, PANELS } from './parts.js';

const DOOR_AREA = 21, WINDOW_AREA = 16, DOOR_WIDTH = 3, BORDER = 2; // square feet, feet
const size = (id, label, min, max, start) => ({ id, type: 'size', label, min, max, start });
const choice = (id, label, options, start) => ({ id, type: 'choice', label, options, ...(start && { start }) });
const room = [size('length', 'Room length', 3, 60, 12), size('breadth', 'Room breadth', 3, 60, 10)];
const around = (l, b) => 2 * (l + b);

function surface({ id, name, rateList = 'surfaces', questions, measure, lines }) {
  const say = namer(questions);
  return {
    id, name, group: 'Walls, floors and ceilings', rateList, questions, measure,
    read: (answers) => readAnswers(questions, answers),
    lines: (a, m, method) => lines(a, m, say, method).filter(Boolean),
  };
}

export const surfacePacks = {
  ceiling: surface({
    id: 'ceiling', name: 'False ceiling',
    questions: [
      ...room,
      choice('layout', 'Layout', { full: 'Whole room', border: 'Border only' }),
      choice('material', 'Material', { gypsum: 'Gypsum', pop: 'POP', pvc: 'PVC', wood: 'Wood finish' }),
      { id: 'also', type: 'many', label: 'Also include', start: ['cove', 'paint'], options: { cove: 'Cove light', paint: 'Ceiling paint' } },
      { id: 'lights', type: 'counts', label: 'Lights', start: { spot: 6 }, options: { spot: 'Spotlight', panel: 'Panel light', fan: 'Fan point' } },
    ],
    measure({ length: l, breadth: b, layout }) {
      const inL = Math.max(0, l - 2 * BORDER), inB = Math.max(0, b - 2 * BORDER), open = inL * inB;
      return layout === 'border' ? { area: l * b - open, cove: open ? around(inL, inB) : 0 } : { area: l * b, cove: around(l, b) };
    },
    lines: (a, m, say) => [
      { label: `${say('material', a.material)} ceiling`, quantity: m.area, unit: 'sq ft', rate: ['ceiling', a.material] },
      a.also.cove && { label: 'Cove with strip light', quantity: m.cove, unit: 'ft', rate: ['cove'] },
      a.also.paint && ['gypsum', 'pop'].includes(a.material) && { label: 'Ceiling paint', quantity: m.area, unit: 'sq ft', rate: ['ceilingPaint'] },
      ...counted(a, 'lights', say),
    ],
  }),
  painting: surface({
    id: 'painting', name: 'Painting',
    questions: [
      ...room, size('height', 'Wall height', 7, 20, 10),
      { id: 'parts', type: 'many', label: 'What to paint', start: ['walls', 'ceiling'], options: { walls: 'Walls', ceiling: 'Ceiling' } },
      choice('paint', 'Paint', { basic: 'Basic emulsion', premium: 'Premium emulsion', luxury: 'Luxury emulsion' }, 'premium'),
      choice('wall', 'Wall condition', { fresh: 'New wall, needs putty', repaint: 'Painted before' }),
      { id: 'openings', type: 'counts', label: 'Doors and windows', start: { door: 1, window: 1 }, options: { door: 'Doors', window: 'Windows' } },
    ],
    measure({ length: l, breadth: b, height: h, parts, openings: o }) {
      const walls = parts.walls ? around(l, b) * h : 0;
      return { walls, ceiling: parts.ceiling ? l * b : 0, openings: parts.walls ? Math.min(walls, o.door * DOOR_AREA + o.window * WINDOW_AREA) : 0 };
    },
    lines(a, m, say, method) {
      const area = m.walls + m.ceiling - (method.openings === 'full' ? 0 : m.openings); // some companies do not deduct doors and windows
      return [
        { label: say('paint', a.paint), quantity: area, unit: 'sq ft', rate: ['paint', a.paint] },
        { label: a.wall === 'fresh' ? 'Putty and primer' : 'Touch-up and primer', quantity: area, unit: 'sq ft', rate: ['prepare', a.wall] },
      ];
    },
  }),
  flooring: surface({
    id: 'flooring', name: 'Flooring',
    questions: [
      ...room,
      choice('material', 'Material', { vinyl: 'Vinyl', laminate: 'Laminate wood', engineered: 'Engineered wood', tile: 'Tile', marble: 'Marble' }),
      { id: 'also', type: 'many', label: 'Also include', start: ['skirting'], options: { skirting: 'Skirting', remove: 'Remove the old floor' } },
      { id: 'openings', type: 'counts', label: 'Doors in the room', start: { door: 1 }, options: { door: 'Doors' } },
    ],
    measure: ({ length: l, breadth: b, openings: o }) => ({ area: l * b, skirting: Math.max(0, around(l, b) - o.door * DOOR_WIDTH) }),
    lines: (a, m, say, method) => [
      { label: `${say('material', a.material)} floor, with cutting waste`, quantity: m.area * (1 + (method.wastePercent ?? 0) / 100), unit: 'sq ft', rate: ['floor', a.material] },
      a.also.skirting && { label: 'Skirting', quantity: m.skirting, unit: 'ft', rate: ['skirting'] },
      a.also.remove && { label: 'Removing the old floor', quantity: m.area, unit: 'sq ft', rate: ['remove'] },
    ],
  }),
  panelling: surface({
    id: 'panelling', name: 'Wall panelling', rateList: 'joinery', // the same panels, at the same rates, as behind a TV
    questions: [
      size('length', 'Wall length', 2, 40, 10), size('height', 'Panel height', 2, 14, 9),
      choice('panel', 'Panel', PANELS, 'fluted'),
      { id: 'extras', type: 'counts', label: 'Extras', options: { led: 'Strip light, per foot', shelf: 'Floating shelf' } },
    ],
    measure: ({ length, height }) => ({ area: length * height }),
    lines: (a, m, say) => [{ label: `${say('panel', a.panel)} panels`, quantity: m.area, unit: 'sq ft', rate: ['panel', a.panel] }, ...counted(a, 'extras', say)],
  }),
  electrical: surface({
    id: 'electrical', name: 'Electrical and lights',
    questions: [
      { id: 'points', type: 'counts', label: 'Points, wired and with a switch', start: { light: 6, fan: 1, socket: 4 }, options: { light: 'Light point', fan: 'Fan point', socket: 'Small socket', power: 'Power socket', ac: 'AC point', data: 'TV or internet point' } },
      { id: 'lights', type: 'counts', label: 'Lights', start: { spot: 6 }, options: { spot: 'Spotlight', panel: 'Panel light', wall: 'Wall light', pendant: 'Hanging light' } },
    ],
    measure: ({ points }) => ({ points: Object.values(points).reduce((t, n) => t + n, 0) }),
    lines: (a, m, say) => [...counted(a, 'points', say), ...counted(a, 'lights', say)],
  }),
};
