// What can be known without a graphics card: the lantern closes as this film closes it, nothing passes through anything, and every moment of the tour can be drawn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PATTERNS, packLattice } from 'daedala/solvers/lattice';
import { piece, closed, EASE, GAP } from '../web/src/film.js';
import { SIZE, twenty, cube, star, drum, vase } from '../web/src/things.js';
import { PARTS, LENGTH, at, partAt } from '../web/src/tour.js';
import { MADE } from '../web/src/making.js';
import { dot, sub, add, mul, cross, len } from '../web/src/vector.js';

test('the lantern lies flat, closes, and on the way no panel passes through another or the table', () => {
  const HALF = piece.half, R = piece.face, k = R / piece.inradius, S = Math.sqrt(3) / 2, M = [[-1, 0], [.5, S], [.5, -S]], ease = z => .0006 + EASE * (HALF - z) / (2 * HALF);
  const depth = q => Math.min(HALF - Math.abs(q[2]), ...M.map(d => (R - GAP + q[2] * k - q[0] * d[0] - q[1] * d[1]) / Math.hypot(1, k)), ...M.map(d => (2 * (R + q[2] * k) - ease(q[2]) + q[0] * d[0] + q[1] * d[1]) / Math.hypot(1, 2 * k))); // how deep a point is in a panel (m)
  const pts = [], N = 24; for (const z of [-1, -.4, .3, 1]) { const E = ease(z * HALF) - 2 * GAP, r = 2 * (R - GAP + z * HALF * k), C = [[r, 0], [-r / 2, r * S], [-r / 2, -r * S]];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const w = [i / N, j / N, 1 - (i + j) / N], q = [0, 1].map(x => w.reduce((s, v, n) => s + v * C[n][x], 0)); if (M.every(d => q[0] * d[0] + q[1] * d[1] >= E - r - 1e-9)) pts.push([...q, z * HALF]); }
    for (const d of M) for (const side of [-1, 1]) { const u = r - E, t = side * E / Math.sqrt(3) * .999; pts.push([-d[0] * u - d[1] * t, -d[1] * u + d[0] * t, z * HALF]); } }
  const flat = piece.pose(() => 0), shut = piece.pose(() => 1); for (const p of flat) assert.ok(Math.abs(p.n[1] + 1) + Math.abs(p.c[1] - HALF) < 1e-9); for (const p of shut) assert.ok(Math.abs(len(sub(p.c, piece.middle)) - piece.inradius) < 1e-9);
  let worst = 0, when = '', low = 0;
  for (let t = 1.4; t <= 8.4; t += .125) { const P = piece.pose(closed(t)), W = P.map(p => pts.map(q => add(p.c, add(add(mul(p.x, q[0]), mul(cross(p.n, p.x), q[1])), mul(p.n, q[2]))))); W.flat().forEach(q => { low = Math.min(low, q[1]); });
    for (let a = 0; a < 20; a++) for (let b = 0; b < 20; b++) { if (a === b || len(sub(P[a].c, P[b].c)) > piece.edge * 1.2) continue; const { c, n, x } = P[b], y = cross(n, x); for (const q of W[a]) { const v = sub(q, c), d = depth([dot(v, x), dot(v, y), dot(v, n)]); if (d > worst) { worst = d; when = `panels ${a} and ${b} at ${t} s`; } } } }
  assert.ok(worst <= 1e-4, `${(worst * 1000).toFixed(3)} mm: ${when}`); assert.ok(low >= -1e-6, 'it stays above the table');
});

test('every moment of the tour packs into what the page has room for, and stays above the table', () => {
  for (let T = 0; T < LENGTH; T += .21) { const s = at(T, .3, .1, .4), p = partAt(T), P = packLattice(s.things, { size: { ...SIZE, clearance: 0 }, mostPanels: 64, mostRound: 2 }); assert.ok(P.panels.every(Number.isFinite) && P.uniforms.every(Number.isFinite), p.name); assert.ok(s.eye.every(Number.isFinite) && s.lamps.length <= 4);
    for (const t of s.things) if (p.at) assert.ok(t.ball[1] > 0, p.name); }
});

test('the making: each piece keeps one slot, sixteen leaves go home, and then the panel is a hemp leaf panel', () => {
  const from = PARTS.at(-1).from; let most = 0; for (let t = .05; t < MADE; t += .05) { const s = at(from + t), slots = s.pieces.map(p => p.slot); assert.equal(new Set(slots).size, slots.length); assert.ok(slots.every(k => k >= 0 && k < 20)); most = Math.max(most, slots.length); } assert.ok(most > 5);
  const last = at(from + MADE - .01), next = at(from + MADE + .01); assert.equal([...(last.leaves >>> 0).toString(2)].filter(x => x === '1').length, 16); assert.equal(PATTERNS[last.things[0].panels[0].pattern], 'grid'); assert.equal(PATTERNS[next.things[0].panels[0].pattern], 'hemp'); assert.ok(len(sub(last.things[0].panels[0].c, next.things[0].panels[0].c)) < 1e-6);
});

test('the things have the panels their names say, with a lamp inside', () => {
  for (const [T, n] of [[twenty(), 20], [cube(), 6], [star(), 60], [drum(), 1], [vase(), 1]]) { assert.equal(T.panels.length, n); assert.ok(len(sub(T.lamp, T.ball)) < T.ball[3]); }
});
