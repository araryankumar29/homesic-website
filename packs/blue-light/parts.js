// Pieces that several packs share, so one rule lives in one place.
export const BOARDS = { hdhmr: 'HDHMR', bwr: 'BWR ply', bwp: 'BWP ply' };
export const FINISHES = { laminate: 'Laminate', acrylic: 'Acrylic', membrane: 'Membrane', painted: 'PU', veneer: 'Veneer' };
export const HINGE_BRANDS = { hettich: 'Hettich', moda: 'Moda', dorset: 'Dorset' };
export const PANELS = { laminate: 'Laminate', fluted: 'Fluted', veneer: 'Wood veneer', stone: 'Stone look', fabric: 'Padded fabric' };

/** The words a visitor sees for an answer. */
export const namer = (questions) => (id, value) => questions.find((q) => q.id === id).options[value];

/** Woodwork is billed on its front, width times height. Some companies bill board and finish apart, some together. */
export const woodwork = (a, area, method, name, noun = 'cabinets') => (method.woodwork === 'combined'
  ? [{ label: `${name('board', a.board)} with ${name('finish', a.finish)}`, quantity: area, unit: 'sq ft', rate: ['woodwork', a.board, a.finish] }]
  : [{ label: `${name('board', a.board)} ${noun}`, quantity: area, unit: 'sq ft', rate: ['board', a.board] },
     { label: `${name('finish', a.finish)} finish`, quantity: area, unit: 'sq ft', rate: ['finish', a.finish] }]);

export const hardware = (a, doors, name) => [
  { label: `${name('handle', a.handle)} handles`, quantity: doors, unit: 'pieces', rate: ['handle', a.handle] },
  { label: `${name('hinge', a.hinge)} hinges${a.hingeBrand ? `, ${name('hingeBrand', a.hingeBrand)}` : ''}`, quantity: doors * 2, unit: 'pieces', rate: ['hinge', a.hinge] },
];

/** Things that are simply counted. */
export const counted = (a, id, name) => Object.entries(a[id]).filter(([, n]) => n)
  .map(([k, n]) => ({ label: name(id, k), quantity: n, unit: 'pieces', rate: [id, k] }));
