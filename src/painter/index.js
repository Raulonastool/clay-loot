// The Painter: Lohmen Dreisler, his tools, and the camp of Fire Horse Fire. See docs/PAINTER.md.
import { carvePart } from '../sculpt/sculptor.js'; import { THINGS } from './things.js';
export { THINGS, pageHeight } from './things.js'; export { PAINTS, lohmen, carveLohmen, assembleLohmen, brushParts, sit } from './lohmen.js';
/** One of THINGS as carved pieces, like any other sculpture's. */
export const carveThing = (name, detail = 0.6) => THINGS[name]().map((p) => carvePart(p, detail));
export { build, painting, camp } from './scene.js';
