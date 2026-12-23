// Blue Light, built-in furniture. Same rule as a wardrobe: the front, width times height, then
// handles, hinges and add-ons. Each piece below only says what is different about it. No prices.
import { readAnswers } from '../read-answers.js';
import { BOARDS, counted, FINISHES, hardware, namer, PANELS, woodwork } from './parts.js';

const DOOR = 2, DESK_DEPTH = 2, DESK_HEIGHT = 2.5, OVERHEAD = 2, COUNTER_DEPTH = 1.75; // feet
const size = (id, label, min, max, start) => ({ id, type: 'size', label, min, max, start });
const choice = (id, label, options, start) => ({ id, type: 'choice', label, options, ...(start && { start }) });
const extras = (options) => ({ id: 'extras', type: 'counts', label: 'Extras', options });
const doors = (length) => Math.ceil(length / DOOR);

function furniture({ id, name, build, sizes, ask = [], add, board, front = (a) => ({ area: a.length * a.height, doors: doors(a.length) }), more = () => [] }) {
  const questions = [
    ...sizes, ...ask,
    choice('board', 'Board', BOARDS, board),
    choice('finish', 'Finish', FINISHES),
    choice('handle', 'Handles', { profile: 'Profile', groove: 'Groove', knob: 'Knob' }),
    choice('hinge', 'Hinges', { standard: 'Standard', soft: 'Soft-close', push: 'Push to open' }, 'soft'),
    extras(add),
  ];
  const say = namer(questions);
  return {
    id, name, group: 'Storage and furniture', rateList: 'joinery', questions,
    read: (answers) => readAnswers(questions, answers),
    measure: front,
    cabinets: build,
    lines: (a, m, method) => [...woodwork(a, m.area, method, say), ...hardware(a, m.doors, say), ...more(a, m, say), ...counted(a, 'extras', say)].filter(Boolean),
  };
}

const bedQuestions = [
  choice('size', 'Size', { single: 'Single', queen: 'Queen', king: 'King' }, 'queen'),
  choice('storage', 'Storage', { none: 'No storage', box: 'Lift-up lid', hydraulic: 'Hydraulic lift' }, 'hydraulic'),
  choice('headboard', 'Headboard', { ...PANELS, none: 'No headboard' }, 'fabric'),
  size('height', 'Headboard height', 2, 9, 4),
  extras({ sideTable: 'Side table', drawer: 'Soft-close drawer' }),
];
const bedName = namer(bedQuestions);
const BED_WIDTH = { single: 3, queen: 5, king: 6 };

export const furniturePacks = {
  tv: furniture({
    build: (a) => [{ length: a.length, height: a.height, depth: 1.5, shelves: 1 }],
    id: 'tv', name: 'TV unit',
    sizes: [size('length', 'Length', 3, 24, 7), size('height', 'Cabinet height', 1, 9, 1.5), size('panelHeight', 'Back panel height', 2, 12, 6)],
    ask: [choice('panel', 'Back panel', { ...PANELS, none: 'No back panel' })],
    add: { shelf: 'Floating shelf', drawer: 'Soft-close drawer', led: 'Strip light, per foot' },
    more: (a, m, say) => [a.panel !== 'none' && { label: `${say('panel', a.panel)} back panel`, quantity: a.length * a.panelHeight, unit: 'sq ft', rate: ['panel', a.panel] }],
  }),
  crockery: furniture({
    build: (a) => [{ length: a.length, height: a.height, depth: 1.25, shelves: 4 }],
    id: 'crockery', name: 'Crockery unit',
    sizes: [size('length', 'Length', 2, 16, 4), size('height', 'Height', 2, 12, 7)],
    ask: [choice('upper', 'Upper half', { glass: 'Glass doors', solid: 'Solid doors' })],
    add: { shelf: 'Glass shelf', drawer: 'Soft-close drawer', led: 'Strip light, per foot' },
    more: (a, m) => [a.upper === 'glass' && { label: 'Glass doors, extra', quantity: m.area / 2, unit: 'sq ft', rate: ['glass'] }],
  }),
  pooja: furniture({
    build: (a) => [{ length: a.length, height: a.height, depth: 1.25, shelves: 2 }],
    id: 'pooja', name: 'Pooja unit',
    sizes: [size('length', 'Length', 1.5, 12, 3), size('height', 'Height', 2, 10, 5)],
    ask: [choice('screen', 'Upper doors', { jaali: 'Cut-pattern jaali', glass: 'Glass', open: 'Open' })],
    add: { drawer: 'Soft-close drawer', tray: 'Pull-out lamp tray', led: 'Strip light, per foot' },
    more: (a, m, say) => [a.screen !== 'open' && { label: `${say('screen', a.screen)} doors, extra`, quantity: m.area / 2, unit: 'sq ft', rate: a.screen === 'glass' ? ['glass'] : ['jaali'] }],
  }),
  study: furniture({
    // One drawer unit under the desk, not a cabinet across its full width.
    build: (a) => [{ length: Math.min(a.length, 1.5), height: DESK_HEIGHT, depth: 1.85, shelves: 2 }, a.overhead === 'yes' && { length: a.length, height: OVERHEAD, depth: 1, shelves: 1 }].filter(Boolean),
    id: 'study', name: 'Study table',
    sizes: [size('length', 'Length', 2, 16, 4)],
    ask: [choice('overhead', 'Overhead storage', { yes: 'Yes', no: 'No' })],
    add: { drawer: 'Soft-close drawer', keyboard: 'Keyboard tray', led: 'Strip light, per foot' },
    front: (a) => ({ area: a.length * (DESK_HEIGHT + (a.overhead === 'yes' ? OVERHEAD : 0)), doors: doors(a.length) * (a.overhead === 'yes' ? 2 : 1) }),
    more: (a) => [{ label: 'Desk top', quantity: a.length * DESK_DEPTH, unit: 'sq ft', rate: ['top', 'desk'] }],
  }),
  shoes: furniture({
    build: (a) => [{ length: a.length, height: a.height, depth: 1.1, shelves: Math.max(1, Math.round(a.height / 0.7) - 1) }],
    id: 'shoes', name: 'Shoe rack',
    sizes: [size('length', 'Length', 1.5, 12, 3), size('height', 'Height', 1.5, 10, 4)],
    add: { tilt: 'Tilt-out tray', seat: 'Padded seat', drawer: 'Soft-close drawer' },
  }),
  vanity: furniture({
    build: (a) => [{ length: a.length, height: a.height, depth: 1.6, shelves: 1 }],
    id: 'vanity', name: 'Bathroom vanity', board: 'bwp', // a wet room starts on the most water-resistant board
    sizes: [size('length', 'Length', 1.5, 10, 3), size('height', 'Height', 1, 3, 2)],
    ask: [
      choice('top', 'Counter', { granite: 'Granite', quartz: 'Quartz', none: 'No counter' }),
      choice('basin', 'Basin', { counter: 'On the counter', under: 'Under the counter', none: 'No basin' }),
      choice('mirror', 'Mirror', { plain: 'Plain', lit: 'With light', cabinet: 'With storage', none: 'No mirror' }),
    ],
    add: { tap: 'Basin tap', drawer: 'Soft-close drawer', shelf: 'Open shelf' },
    more: (a, m, say) => [
      a.top !== 'none' && { label: `${say('top', a.top)} counter`, quantity: a.length * COUNTER_DEPTH, unit: 'sq ft', rate: ['top', a.top] },
      a.basin !== 'none' && { label: `Basin, ${say('basin', a.basin).toLowerCase()}`, quantity: 1, unit: 'pieces', rate: ['basin', a.basin] },
      a.mirror !== 'none' && { label: `Mirror, ${say('mirror', a.mirror).toLowerCase()}`, quantity: 1, unit: 'pieces', rate: ['mirror', a.mirror] },
    ],
  }),
  // A bed has no useful front, so the body is priced by size. Only the headboard is an area.
  bed: {
    id: 'bed', name: 'Bed', group: 'Storage and furniture', rateList: 'joinery', questions: bedQuestions,
    read: (answers) => readAnswers(bedQuestions, answers),
    measure: ({ size: s, height }) => ({ width: BED_WIDTH[s], headboard: BED_WIDTH[s] * height }),
    lines: (a, m) => [
      { label: `${bedName('size', a.size)} bed`, quantity: 1, unit: 'pieces', rate: ['bed', a.size] },
      a.storage !== 'none' && { label: bedName('storage', a.storage), quantity: 1, unit: 'pieces', rate: ['storage', a.storage] },
      a.headboard !== 'none' && { label: `${bedName('headboard', a.headboard)} headboard`, quantity: m.headboard, unit: 'sq ft', rate: ['panel', a.headboard] },
      ...counted(a, 'extras', bedName),
    ].filter(Boolean),
  },
};
