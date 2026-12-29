// The cut: which shot is on screen, and until when, in seconds. Times follow Mordecai's voice (see voice.mjs).
import * as A from './shots-1.mjs'; import * as B from './shots-2.mjs'; import * as D from './shots-3.mjs';
const list = [['awake', A.awake, 6.5], ['shelf', A.shelf, 23], ['unearth', A.unearth, 30.75], ['letters', A.letters, 36.75], ['whole', A.whole, 42.5], ['deriving', B.deriving, 53.25], ['crown', B.crown, 58.25], ['travel', B.travel, 68.25], ['grow', B.grow, 87],
  ['relief', B.relief, 97.25], ['cultures', B.cultures, 106], ['power', B.power, 110.5], ['protection', B.protection, 115.5], ['anger', B.anger, 126.25], ['daynight', B.daynight, 133.5], ['breaking', D.breaking, 139.25], ['flames', D.flames, 150], ['eras', D.eras, 156], ['sanctuary', D.sanctuary, 169], ['buried', D.buried, 175],
  ['knead', D.knead, 179.5], ['making', D.making, 182.75], ['kiln', D.kiln, 186], ['gallery', D.gallery, 197.5], ['mordecai', D.mordecai, 208], ['title', D.title, 216.5]];
let at = 0; export const SHOTS = list.map(([name, make, end]) => { const s = { name, make, start: at, end }; at = end; return s; }); export const LENGTH = at;
