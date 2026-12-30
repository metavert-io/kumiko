// Wood, and the small sums it needs: straight-grained strips, each split from its own place. It reads u.lat and u.wid.
const PI = 3.14159265; const S3 = 1.7320508;
var<private> seed: u32;
var<private> CH: f32; // the height of the lattice's triangles here (m)
fn pcg(v: u32) -> u32 { let s = v * 747796405u + 2891336453u; let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
fn rnd() -> f32 { seed = pcg(seed); return f32(seed >> 8u) / 16777216.; }
fn h1(p: vec3f) -> f32 { let q = vec3u(bitcast<vec3u>(vec3i(floor(p)))); return f32(pcg(q.x ^ pcg(q.y ^ pcg(q.z))) >> 8u) / 16777216.; }
fn noise(p: vec3f) -> f32 { let i = floor(p); let f = p - i; let w = f * f * (3. - 2. * f); var s = 0.;
  for (var k = 0; k < 8; k++) { let o = vec3f(f32(k & 1), f32((k >> 1) & 1), f32((k >> 2) & 1)); let g = mix(1. - w, w, o); s += h1(i + o) * g.x * g.y * g.z; } return s; }
fn fbm(p: vec3f) -> f32 { return noise(p) * .5 + noise(p * 2.03 + 7.) * .27 + noise(p * 4.1 + 3.) * .15 + noise(p * 8.3 + 1.) * .08; }

// ---- the triangles of the grid
struct Tri { c: vec3f, e: vec3f, id: vec3f };
fn tri(p: vec2f) -> Tri { let H = CH; let c0 = p.x / H; let c2 = (-.5 * p.x + S3 * .5 * p.y) / H; let i = floor(vec2f(c0, c2)); let f = vec2f(c0, c2) - i; var t: Tri;
  t.c = vec3f(c0, c0 + c2, c2); let up = f.x + f.y >= 1.; t.e = select(vec3f(f.x, 1. - f.x - f.y, f.y), vec3f(1. - f.x, f.x + f.y - 1., 1. - f.y), up); t.id = vec3f(i, select(0., 1., up)); return t; }
fn middle(id: vec3f) -> vec2f { let H = CH; let c = id.xy + select(1. / 3., 2. / 3., id.z > .5); let x = H * c.x; return vec2f(x, (H * c.y + x * .5) * 2. / S3); }
fn filled(id: vec3f) -> bool { let i = vec2i(id.xy); return i.x >= 0 && i.y >= 0 && i.x < 4 && i.y < 4 && ((bitcast<u32>(u.leaves.x) >> u32(i.x * 4 + i.y + select(0, 16, id.z > .5))) & 1u) == 1u; } // whether its leaf is home, in the panel being made

var<private> FOOT: f32; // how much of the surface a pixel covers (m): what is finer fades to its average, so that it doesn't glitter
fn fine(freq: f32) -> f32 { return 1. - smoothstep(.18, .60, FOOT * freq); }
// ---- wood: straight-grained strips, each split from its own place
fn wood(p: vec3f, along: f32, across: f32, id: f32, light: vec3f, dark: vec3f, ring: f32) -> vec3f { let th = h1(vec3f(id, 3., 1.)) * 1.3; let wob = (noise(vec3f(along * 9., id * 7.1, 2.)) - .5) * ring * 2.2 + (noise(vec3f(along * 40., id, 5.)) - .5) * ring * .35;
  let r = (across * cos(th) + p.z * sin(th) + wob + id * .37) / ring; let f = fract(r + noise(vec3f(floor(r), id, 9.)) * .4); let late = mix(.30, smoothstep(.35, .86, f) * (1. - smoothstep(.9, 1., f)), fine(1. / ring));
  let fib = mix(.5, noise(vec3f(along * 60., across * 9000. + id * 31., p.z * 9000.)), fine(9000.)) * .5 + mix(.5, noise(vec3f(along * 35., across * 2200. + id * 13., p.z * 2200.)), fine(2200.)) * .5; let tone = mix(.88, 1.08, h1(vec3f(id, 8., 2.))); let warm = (h1(vec3f(id, 1., 6.)) - .5) * .07;
  return mix(light, dark, late * .72 + fib * .20) * tone * vec3f(1. + warm, 1., 1. - warm); }
const LIGHT = vec3f(.74, .555, .36); const DARK = vec3f(.50, .315, .165); // (hinoki, chosen beside photographs)
// p: in the panel's plane, from a crossing; which: which panel; leaf: one of the hemp leaf's slips, or a strip of the grid
fn stripColour(p: vec3f, which: f32, leaf: bool) -> vec3f { let t = tri(p.xy); let H = CH; 
  if (leaf) { let m = max(t.e.x, max(t.e.y, t.e.z)); var k = 0.; var s = 0.; if (t.e.x == m) { s = t.e.y - t.e.z; } else if (t.e.y == m) { k = 1.; s = t.e.x - t.e.z; } else { k = 2.; s = t.e.x - t.e.y; }
    let u3 = (t.e.x - 1. / 3.) * H; let v3 = abs(t.e.y - t.e.z) * H / S3; let W = u.wid.y; let seam = select(1., smoothstep(.00002, .00013, abs(v3 * .8660254 - (u3 + .5774 * W) * .5)), v3 < W * .5 && u3 < W * .45); // (one slip is folded, the point of a second lies in the fold)
    return wood(p, m * H, s * H / S3, h1(t.id + k * 17. + which * 5.) * 900., LIGHT, DARK, .0011) * mix(.35, 1., seam); }
  // the strips cross in laps: at the front one family runs through, the others stop against it
  let g = abs(t.c - round(t.c)) * H; let w = u.wid.x * .5 + 2e-5; let front = p.z > 0.; var k = 0; if (front) { if (g.x < w) { k = 0; } else if (g.y < w) { k = 1; } else { k = 2; } } else { if (g.z < w) { k = 2; } else if (g.y < w) { k = 1; } else { k = 0; } }
  var n = vec2f(1., 0.); if (k == 1) { n = vec2f(.5, S3 * .5); } if (k == 2) { n = vec2f(-.5, S3 * .5); } var gap = 1.; if (abs(p.z) > u.lat.y - 4e-5) { for (var j = 0; j < 3; j++) { if (j != k) { let into = abs(g[k] - w); if (g[j] < w && g[k] < w) { gap = min(gap, mix(.4, 1., smoothstep(0., .00012, into))); } } } }
  return wood(p, dot(p.xy, vec2f(-n.y, n.x)), dot(p.xy, n) - round(t.c[k]) * H, f32(k) * 101. + round(t.c[k]) * 7. + which * 23., LIGHT, DARK, .0013) * gap; }
