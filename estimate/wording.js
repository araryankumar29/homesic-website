// The words around each question. No product maths, rate or company name.
export const TITLES = {
  shape: 'Pick your kitchen shape', units: 'How much storage?', board: 'Choose the board', finish: 'Choose the finish', handle: 'Choose the handles', hinge: 'Choose the hinges', drawers: 'Add drawer units',
  worktop: 'Choose the worktop', splash: 'Choose the backsplash', sink: 'Choose the sink', bowl: 'How many bowls?', tap: 'Choose the tap', lighting: 'Choose the lighting', extras: 'Add any extras',
  panel: 'Choose the panel', upper: 'What about the upper half?', screen: 'Choose the upper doors', overhead: 'Storage above the desk?', top: 'Choose the counter', basin: 'Choose the basin', mirror: 'Choose the mirror',
  size: 'What size is the bed?', storage: 'Storage under the bed?', headboard: 'Choose the headboard', layout: 'How much of the ceiling?', material: 'Choose the material', also: 'What else should be included?',
  lights: 'How many lights?', parts: 'What should be painted?', paint: 'Choose the paint', wall: 'What are the walls like now?', openings: 'Doors and windows in the room', points: 'How many points?',
};
/** Questions that belong on one screen. Any other question gets a screen of its own. */
export const TOGETHER = [['board', 'finish', 'glass'], ['hingeBrand', 'hinge'], ['worktop', 'splash'], ['sink', 'bowl', 'tap'], ['basin', 'mirror'], ['storage', 'headboard'], ['paint', 'wall'], ['layout', 'material'], ['also', 'openings']];
export const SCREEN = { 'board finish glass': 'Board and finish', 'hingeBrand hinge': 'Hinge brand and function', 'worktop splash': 'Worktop and backsplash', 'sink bowl tap': 'Sink and faucet', 'basin mirror': 'Basin and mirror', 'storage headboard': 'Storage and headboard', 'paint wall': 'Paint and walls', 'layout material': 'Layout and material', 'also openings': 'The details' };
/** Short names for the bar and the step list. */
export const SHORT = { units: 'Storage', board: 'Build', handle: 'Handles', hingeBrand: 'Hinges', hinge: 'Hinges', extras: 'Extras', worktop: 'Surfaces', sink: 'Sink', basin: 'Basin', storage: 'Style', paint: 'Paint', layout: 'Ceiling', also: 'Details', points: 'Points', openings: 'Doors', overhead: 'Overhead', screen: 'Doors', upper: 'Doors', panel: 'Panel', parts: 'Surfaces' };
export const COMMON = {
  kitchen: [[8, 6, 9], [10, 8, 9], [12, 10, 9], [14, 12, 10]], wardrobe: [[5, 7], [6, 7], [7, 7], [8, 9]], tv: [[6, 1.5, 5], [7, 1.5, 6], [9, 1.5, 7], [10, 7, 7]], crockery: [[3, 7], [4, 7], [5, 7]], pooja: [[2, 4], [3, 5], [4, 7]],
  study: [[3], [4], [5], [6]], shoes: [[2, 3], [3, 4], [4, 4]], vanity: [[2, 2], [3, 2], [4, 2]], ceiling: [[10, 10], [12, 10], [14, 12], [18, 12]], painting: [[10, 10, 10], [12, 10, 10], [14, 12, 10], [18, 12, 10]], flooring: [[10, 10], [12, 10], [14, 12], [18, 12]], panelling: [[6, 9], [8, 9], [10, 9], [12, 9]],
};
/** One line under a title. */
export const HINTS = {
  shape: 'The shape closest to your room sets the runs.', units: 'Base, wall and loft are on by default.', board: 'One rate per sq ft covers both.', handle: 'How you open the doors.', worktop: 'One rate per square foot, fitted.',
  sink: 'Pick a material, a bowl type and a tap.', hingeBrand: 'Who makes them, and how the doors close.', hinge: 'How the doors close.', lighting: 'Task and ambient light.', drawers: 'Set how many of each type you need. Optional.', extras: 'Set how many you need. Optional.',
};
/** How a question is laid out. Anything not named here is a grid of picture cards, four by three. */
export const LAYOUT = { panel: 'five', headboard: 'square', board: 'pills', finish: 'six', glass: 'addon', sink: 'circles', drawers: 'list', shape: 'plan', units: 'square', handle: 'square', lighting: 'square' };
/** Screens where one button skips everything. */
export const SKIP = ['sink', 'lighting'];
/** Words for a card that means "keep what you have". */
export const KEEP = { worktop: 'Keep the worktop you have', splash: 'Keep the tiles you have', top: 'Keep the counter you have', basin: 'Keep the basin you have', mirror: 'Keep the mirror you have' };
export const COMPARE = {
  board: { title: 'Compare boards', rows: { Water: { hdhmr: 'Moisture resistant', bwr: 'Water resistant', bwp: 'Waterproof' }, Termites: { hdhmr: 'Resistant', bwr: '–', bwp: 'Resistant' }, 'Usual life': { hdhmr: '12 to 18 years', bwr: '10 to 15 years', bwp: '20 to 30 years' } } },
  lighting: { title: 'What each plan includes', rows: { Inside: { standard: 1, premium: 1, full: 1 }, Outside: { premium: 1, full: 1 }, Outlets: { premium: 1, full: 1 }, Hidden: { full: 1 } }, short: { standard: 'Std', premium: 'Pre', full: 'Elite' }, only: 'kitchen' },
};
export const FEEL = ['Exactly what I expected', 'Good value', 'Slightly over budget', 'Too expensive', 'Change some choices', 'Need help deciding'];
export const TIMES = ['10:00', '11:30', '1:00', '3:00', '4:30', '6:00'];
export const NOTES = {
  drawers: { normal: 'Drawer box on standard channels', jali: 'Wire-mesh front, wooden box', tandem: 'Closes softly on hidden runners' }, glass: { wall: 'Wall cabinets only, added to the finish' },
  storage: { box: 'Lift the mattress base', hydraulic: 'Rises on gas struts' }, layout: { full: 'Flat, wall to wall', border: 'Two feet around the edge' }, wall: { fresh: 'Putty and primer first', repaint: 'Touch-up and primer' }, overhead: { yes: 'A cabinet above', no: 'Desk only' },
  upper: { glass: 'Shows what is inside', solid: 'Hides what is inside' }, paint: { basic: 'For rented or spare rooms', premium: 'Washable, for most rooms', luxury: 'Smoothest, longest lasting' },
};
