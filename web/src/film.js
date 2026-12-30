// What happens when, in seconds. Everything here is chosen by eye; the light and the folding follow from it.
import { foldingLantern } from 'daedala/solvers/lattice';
import { SIZE } from './things.js';
import { unit } from './vector.js';
import { maker, MADE } from './making.js';
export const FOLD = MADE + 3.4, LENGTH = FOLD + 16;
export const EASE = .005; // what is planed off each panel's inner corners (m): swinging on its outer edge, a thick panel's corners sweep sideways
export const GAP = .0001; // and off each mitre (m)
export const piece = foldingLantern({ size: SIZE, cells: 4, ease: EASE });
export const LID = { held: .62, from: 7.0 };
export const panelMade = maker({ side: SIZE.side, piece, depth: SIZE.depth });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
// a hand's way of bringing something over: it starts gently, is quickest early, and takes its time to arrive
const carry = x => { x = clamp(x); const y = x ** .86; return y * y * y * (y * (6 * y - 15) + 10); };
export const closed = t => j => { const L = piece.layer[j]; if (!L) return 1; const late = [0, .24, .09][piece.arm[j]]; // no two arms quite together
  if (L === 5) return LID.held * carry((t - 2.9) / 4.0) + (1 - LID.held) * smooth(LID.from, LID.from + 1.15, t);     // the lid waits, open, until the ring under it is still; then it is let down
  const begin = 1.5 + late + (L - 1) * .16; const end = 6.6; return carry((t - begin) / (end - begin)); };       // they leave apart; the rings arrive one after another, so that no corner brushes the next
// own: how far the lantern has been turned; walk: how far round the table one has gone; lift: higher or lower
export const at = (T, own = 0, lift = 0, walk = 0) => { T = clamp(T, 0, LENGTH); const t = T - FOLD, making = T < MADE, down = smooth(-1.5, 9.0, t), dusk = smooth(5.6, 9.3, t), on = smooth(9.0, 10.7, t), see = smooth(1.2, 8.6, t), early = 1 - clamp(T / FOLD), rise = mix(.62, .13, down) + .16 * early, round = mix(.24, .46, down) - .10 * early; // (the sun's height, and how far round it has gone)
  let eye = mix3([.10, .98, .70], [.12, .30, 1.14], see), look = mix3([.0, .0, .025], [0, .215, -.05], see); eye[0] += .05 * clamp(t, 0, 16) / 16;
  if (t < 1.2) { const f = panelMade.first, near = smooth(10.6, 12.6, T) * (1 - smooth(16.4, 19.2, T)), away = smooth(MADE - 1.6, FOLD + 1.2, T), drift = T / MADE; const back = smooth(17.0, 21.0, T); let e = mix3([.045 - .07 * smooth(0, 11, T), .150, .165], [.055, .185, .150], back), l = mix3([.004, .002, .008], [.004, 0, .004], back); const rock = .012 * Math.sin((T - 12) * .5); e = mix3(e, [f[0] + .018 + rock, .118, f[2] + .070], near); l = mix3(l, [f[0] + .004, .012, f[2] - .001], near); eye = mix3(e, eye, away); look = mix3(l, look, away); }
  eye[1] = Math.min(1.5, Math.max(.05, eye[1] + lift)); const s = unit([1, rise, round]), c = Math.cos(walk), n = Math.sin(walk), go = v => [c * v[0] + n * v[2], v[1], c * v[2] - n * v[0]], m = making ? panelMade.at(T) : null, spin = .18 + .62 * smooth(11.0, 17.5, t) + own;
  let panels = m ? m.panels : piece.pose(closed(t), spin); if (!m && t < 0) panels = panels.map((p, j) => { const r = Math.hypot(p.c[0], p.c[2]), g = 1 - smooth(MADE + 1.0 + .10 * piece.arm[j] + .07 * piece.layer[j], FOLD - .35 + .05 * piece.arm[j], T); return j ? { ...p, c: [p.c[0] * (1 + .028 * piece.layer[j] * g / r), p.c[1], p.c[2] * (1 + .028 * piece.layer[j] * g / r)] } : p; }); // (the other nineteen, slid up to the first)
  return { t: T, making, leaves: m?.leaves ?? 0, key: 'made', lamps: making ? [] : [{ p: piece.middle, lift: t < 0 ? .42 * (1 - smooth(MADE + .2, FOLD - .1, T)) : 0 }], things: [{ panels, ball: [0, 0, 0, 99] }], pieces: m?.pieces, eye: go(eye), look: go(look), fov: .42, sun: [...s, 0], day: 1 - smooth(6.6, 9.0, t), sky: mix(1, .62, dusk) * mix(1, .06, on), lamp: on, dusk, loose: 1 - smooth(8.0, 8.3, t), exposure: mix(mix(.90, 2.2, dusk ** 3), 1.45, on) }; };
export const words = [[.8, 'Strips of cypress, notched by thirds'], [3.9, 'Three ways, and every crossing shares one thickness'], [11.6, 'A slip, cut until a paper’s thickness holds, is folded'], [13.9, 'The point of a second fits the fold'], [16.2, 'A hemp leaf'], [20.5, 'No nails'], [FOLD - 1.8, 'Twenty panels'], [FOLD + 2.4, 'They close around a small lamp'], [FOLD + 7.0, 'The last one is pressed home'], [FOLD + 9.0, 'Dusk']];
