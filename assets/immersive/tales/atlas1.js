import first from './atlas1a.js';
import middle from './atlas1b.js';
import last from './atlas1d.js';
// Keep source captions in the intervening chapters.
export default [...first, ...middle, ...Array(18).fill(null), ...last];
