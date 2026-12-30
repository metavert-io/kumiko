// The tour: one thing after another in the same room, each with its own play of light, and last how one is made. Seconds; every path and time is chosen by eye.
import * as film from './film.js'; import { twenty, cube, star, drum, vase, screen, place, spin, lean } from './things.js';
import { placeLattice } from 'daedala/solvers/lattice';
import { unit, add } from './vector.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t, wave = (t, p, q = 0) => Math.sin(2 * Math.PI * t / p + q);
// an incandescent lamp's unrest: slow and small, never a candle's
export const flicker = (t, k = 0) => 1 + .018 * wave(t, 2.9, k) * wave(t, 1.31, k * 2.1) + .012 * wave(t, .47, k * 1.7) * wave(t, 5.3, k);
const glow = (t, on = .5, k = 0) => smooth(on, on + 1.3, t) * flicker(t, k);
// a night in the room: eye and look as they are before anyone walks; dusk: how much of the evening is left (0..1)
const night = (t, { eye, look = [0, .2, 0], fov = .42, lamp = glow(t), dusk = .10 + .5 * (1 - smooth(.4, 2.4, t)), exposure = 1.45, ...more }) => ({ eye, look, fov, sun: [...unit([1, .2, .4]), 0], day: 0, sky: .62 * dusk, lamp, dusk: 1, loose: 0, exposure, leaves: 0, ...more });
const sit = T => [0, T.low, 0];
const T20 = twenty(), G20 = twenty('grid', 2), STAR = star(), KUBE = cube(), DRUM = drum(), VASE = vase(), stones = cube('stones'), cherry = cube('cherry'), hemp = cube('hemp');
const lampIn = (T, foot = 0, w = 1) => ({ p: T.lamp, foot, w });
export const PARTS = [
  { name: 'Star', says: ['Twenty points, sixty panels', 'The hemp leaf thrown on every wall'], secs: 13, at: t => { // it hangs from the ceiling and sways, and the whole room with it
    const a = .075 * wave(t, 2.6) * (.5 + .5 * smooth(0, 5, t)), b = .04 * wave(t, 2.6, 1.3), turn = spin(.25 + t * .11), one = lean([0, 0, 1], a), two = lean([1, 0, 0], b), by = v => two(one(turn(v))), nail = [0, 1.76, 0]; // (a cord of this length swings once in about 2.3 s; a little slower, chosen)
    const T = place(STAR, { to: add(nail, by([0, -1.35, 0])), by, size: .74 }); return night(t, { things: [T], lamps: [{ p: T.lamp, cord: true, w: 1.9 }], eye: [.16, .30, 1.16], look: [0, .42, -.1], fov: .50 }); } },
  { name: 'One within another', says: ['A lantern inside a lantern', 'They turn against each other'], secs: 14, at: t => { const out = place(T20, { to: sit(T20), by: spin(.18 + t * .10) }), inn = place(G20, { to: sit(T20), by: spin(.5 - t * .22), size: .46 }); return night(t, { things: [out, inn], lamps: [lampIn(out, 0, 1.5)], eye: [.12, .27, .98], look: [0, .20, -.05] }); } },
  { name: 'Cube', says: ['The hemp leaf on a square grid', 'The lamp is raised, and lowered'], secs: 13, at: t => { const T = place(KUBE, { to: sit(KUBE), by: spin(.52 + t * .035) }), y = .062 * wave(t - 2.4, 8.4) * smooth(2, 3.6, t); return night(t, { things: [T], lamps: [{ p: add(T.lamp, [0, y, 0]) }], eye: [.10, .38, 1.08], look: [0, .20, -.05] }); } },
  { name: 'Drum', says: ['Cherry blossom, bent round', 'It turns, and the walls go by'], secs: 12, at: t => { const T = place(DRUM, { by: spin(t * .20) }); return night(t, { things: [T], lamps: [lampIn(T)], eye: [.10, .24, 1.08], look: [0, .235, -.05] }); } },
  { name: 'Vase', says: ['The leaves widen with it'], secs: 11, at: t => { const T = place(VASE, { by: spin(.3 + t * .07) }); return night(t, { things: [T], lamps: [lampIn(T)], eye: [.10, .30, 1.18], look: [0, .235, -.05] }); } },
  { name: 'Screen', says: ['Sesame, hemp leaf, cherry blossom', 'An afternoon goes by'], secs: 14, at: t => { // the sun comes down behind it and its shadow runs out over the table
    const k = smooth(.5, 13.5, t), T = place(screen({ leaves: ['sesame', 'hemp', 'cherry', 'stones'], fold: .34 + .40 * smooth(.6, 4.2, t) }), { to: [.20, 0, .02], by: spin(1.32) }), s = unit([1, mix(.72, .17, k), mix(.0, .40, k)]); return { ...night(t, { eye: [-.70, .46, .86], look: [.04, .17, -.04], fov: .50 }), things: [T], lamps: [], sun: [...s, 0], day: 1, sky: 1, lamp: 0, exposure: mix(.86, 1.05, k) }; } },
  { name: 'Tower', says: ['Four cubes, four patterns', 'The light climbs from one to the next'], secs: 13, at: t => { const S = .56, h = 2 * KUBE.low * S + .0006, all = [KUBE, stones, cherry, hemp].map((c, i) => place(c, { to: [0, (i + .5) * h, 0], by: spin(.35 + i * .42 + (i % 2 ? -1 : 1) * .30 * smooth(2, 12.5, t) * 3), size: S })); return night(t, { things: [...all], lamps: all.map((c, i) => ({ p: c.lamp, foot: i * h, w: (.10 * smooth(.4, 1.4, t) + 1.25 * Math.exp(-(((t - 2.2 - i * 2.35) / 1.25) ** 2)) + (i === 1 ? .8 * smooth(10.6, 12, t) : 0)) * flicker(t, i) })), lamp: 1, eye: [.14, .40, 1.20], look: [0, .28, -.05], fov: .46 }); } },
  { name: 'Together', says: ['Light, let through wood'], secs: 14, at: t => { const all = [place(KUBE, { to: [-.40, KUBE.low, -.16], by: spin(.52) }), place(DRUM, { to: [.42, 0, -.20], by: spin(.2 + t * .1) }), place(VASE, { to: [.03, 0, -.30], by: spin(.1) }), place(T20, { to: [.09, T20.low, .16], by: spin(.18 + t * .06) })]; return night(t, { things: [...all], lamps: all.map((c, i) => ({ p: c.lamp, w: [.16, .16, .16, 1.0][i] * smooth(.5 + i * .6, 1.7 + i * .6, t) * flicker(t, i) })), lamp: 1, eye: [.30, .44, 1.20], look: [.0, .16, -.10], fov: .50 }); } },
  { name: 'How one is made', says: [], secs: film.LENGTH, at: null }];
let from = 0; for (const p of PARTS) { p.from = from; from += p.secs; } export const LENGTH = from;
export const partAt = T => PARTS.findLast(p => T >= p.from) ?? PARTS[0];
// own: how far the thing has been turned by hand; walk: how far round the table one has gone; lift: higher or lower
export const at = (T, own = 0, lift = 0, walk = 0) => { T = clamp(T, 0, LENGTH - 1e-3); const p = partAt(T), t = T - p.from; if (!p.at) return film.at(t, own, lift, walk);
  const s = p.at(t), c = Math.cos(walk + .05 * Math.sin(t * .23)), n = Math.sin(walk + .05 * Math.sin(t * .23)), go = v => [c * v[0] + n * v[2], v[1], c * v[2] - n * v[0]], shut = smooth(0, .45, t) * (1 - smooth(p.secs - .5, p.secs - .02, t)); if (own) { const by = spin(own); s.things = s.things.map(q => placeLattice(q, { turn: by })); s.lamps = s.lamps.map(l => ({ ...l, p: by(l.p) })); }
  const eye = go(s.eye); eye[1] = Math.min(1.5, Math.max(.05, eye[1] + lift)); return { ...s, key: p.name, eye, look: go(s.look), exposure: s.exposure * Math.max(shut, .002) }; };

export const words = PARTS.flatMap(p => (p.at ? p.says.map((s, i) => [p.from + 1.6 + i * (p.secs - 2) / p.says.length, s]) : film.words.map(([t, s]) => [p.from + t, s])));
