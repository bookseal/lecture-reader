import first from './seq1a.js';
import last from './seq1b.js';
export default [...first, ...last.slice(0, 33), ...Array(6).fill(null), ...last.slice(33)];
