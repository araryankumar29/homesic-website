// Blue Light, wardrobes: the questions, the measurements and the lines. No prices.
import { readAnswers } from '../read-answers.js';
import { BOARDS, FINISHES, HINGE_BRANDS, counted, hardware, namer, woodwork } from './parts.js';

const questions = [
  { id: 'length', type: 'size', label: 'Length', min: 2, max: 30, start: 6 },
  { id: 'height', type: 'size', label: 'Height', min: 5, max: 14, start: 7 },
  { id: 'board', type: 'choice', label: 'Board', options: BOARDS },
  { id: 'finish', type: 'choice', label: 'Finish', options: { ...FINISHES, rattan: 'Rattan' } },
  { id: 'handle', type: 'choice', label: 'Handles', options: { profile: 'Profile', bar: 'Bar pull', groove: 'Groove', knob: 'Knob' } },
  { id: 'hingeBrand', type: 'choice', label: 'Brand', options: HINGE_BRANDS },
  { id: 'hinge', type: 'choice', label: 'Function', start: 'soft', options: { standard: 'Standard', soft: 'Soft-close', push: 'Push to open' } },
  { id: 'lighting', type: 'choice', label: 'Lighting', options: { standard: 'Standard', premium: 'Premium', full: 'Elite', none: 'No lighting' } },
  { id: 'extras', type: 'counts', label: 'Accessories', options: { bolt: 'Tower bolt', lock: 'Lock', rod: 'Hanging rod' } },
];

const name = namer(questions);

export default {
  id: 'wardrobe', name: 'Wardrobe', group: 'Storage and furniture', questions,
  read: (answers) => readAnswers(questions, answers),

  measure({ length, height }) {
    const doors = Math.ceil(length / 2);
    return { area: length * height, doors, legs: doors * 4, skirting: Math.ceil(length / 10) };
  },

  cabinets: (a) => [{ length: a.length, height: a.height, depth: 1.88, shelves: 3 }],

  lines(a, m, method) {
    const lighting = method.lighting === 'running' ? { quantity: a.length, unit: 'ft' } : { quantity: 1, unit: 'job' };
    return [
      ...woodwork(a, m.area, method, name, 'cabinet'),
      ...hardware(a, m.doors, name),
      { label: 'Legs', quantity: m.legs, unit: 'pieces', rate: ['leg'] },
      { label: 'Skirting', quantity: m.skirting, unit: 'pieces', rate: ['skirting'] },
      a.lighting !== 'none' && { label: `${name('lighting', a.lighting)} lighting`, ...lighting, rate: ['lighting', a.lighting] },
      ...counted(a, 'extras', name),
    ].filter(Boolean);
  },
};
