// Every product Shukra can price. Add a file, then add it here.
import kitchen from './blue-light/kitchen.js';
import wardrobe from './blue-light/wardrobe.js';
import { furniturePacks } from './blue-light/furniture.js';
import { surfacePacks } from './blue-light/surfaces.js';

export const packs = { kitchen, wardrobe, ...furniturePacks, ...surfacePacks };
