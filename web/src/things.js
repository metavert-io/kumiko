// The things the lattice is made into, each a list of panels round a lamp. The shapes are Daedala's (daedala/solvers/lattice); how large, which pattern
// and where the lamp stands are this project's. Metres, y up, the table at y = 0.
import { latticeSize, icosahedronPanels, cubePanels, starPanels, screenPanels, roundPanels, placeLattice } from 'daedala/solvers/lattice';
import { mul, cross, dot, add, unit } from './vector.js';

export const SIZE = latticeSize({ side: .038, strip: .0032, leaf: .0024, depth: .0095, leafDepth: .0088, round: .0002, frame: .0034 }); // (chosen beside photographs of made panels)
const about = (k, t) => { const c = Math.cos(t), s = Math.sin(t); return v => add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
export const spin = t => about([0, 1, 0], t), lean = (k, t) => about(unit(k), t);
// a thing moved as one, its lamp with it: turned by `by` about its own origin, made `size` as large, and set down at `to`
export const place = (thing, { to = [0, 0, 0], by = v => v, size = 1 }) => ({ ...placeLattice(thing, { to, turn: by, scale: size }), lamp: thing.lamp && add(to, mul(by(thing.lamp), size)) });

const lit = thing => ({ ...thing, lamp: [0, 0, 0] });
export const twenty = (pattern = 'hemp', spread = 1) => lit(icosahedronPanels({ size: SIZE, pattern, spread }));
export const cube = (pattern = 'squarehemp') => lit(cubePanels({ size: SIZE, pattern }));
export const star = (pattern = 'hemp') => lit(starPanels({ size: SIZE, pattern })); // sixty panels, a lamp in the middle shining up into all twenty points
export const screen = ({ leaves, fold }) => screenPanels({ size: SIZE, leaves, fold });
const onFoot = (thing, high) => ({ ...thing, lamp: [0, thing.height * high, 0] });
export const drum = (pattern = 'cherry') => onFoot(roundPanels({ size: SIZE, around: 22, rows: 8, pattern }), .5);
// a vase: its girth by height (0..1), chosen by eye
const R0 = 20 * SIZE.side * Math.sqrt(3) / 2 / (2 * Math.PI), girth = t => R0 * (1.14 + .40 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * .92 + .04))) ** 1.3 - .62 * Math.exp(-(((t - .80) / .15) ** 2)));
export const vase = (pattern = 'hemp') => onFoot(roundPanels({ size: SIZE, around: 20, rows: 11, girth, pattern }), .36);
