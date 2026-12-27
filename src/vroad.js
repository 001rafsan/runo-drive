// The pass as numbers: an 8 km road from the lake through the woods, over the switchbacks to the snow and down to the
// village; and the height of the land everywhere around it. No graphics here.
import { fbm, ridge, value } from './vmat.js';
const { PI, sin, cos, abs, min, max, floor, hypot, exp } = Math; export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const STEP = 2, HALF = 3.7; // metres between road points, half the asphalt
// [metres, degrees to the left, metres of climb]
const PLAN = [
  [120, 0, 0], [170, 34, 1], [130, -26, 1], [160, -48, 2], [110, 18, 0], [170, 62, 1], [90, 0, 0], [150, -40, 1], [180, -30, 2], [120, 38, 1], [170, 46, 2], [130, -20, 2], [150, -44, 3], [120, 10, 3],   // the lake
  [180, 30, 10], [140, -36, 8], [170, -28, 10], [120, 44, 7], [220, 8, 12], [140, -58, 8], [150, 36, 9], [190, 42, 12], [120, -34, 7], [160, -26, 10], [150, 40, 9], [140, 0, 8],                    // the woods
  [150, -30, 9], [104, 172, 5], [230, -14, 16], [112, -176, 5], [240, 16, 17], [108, 170, 5], [220, -20, 16], [150, -52, 11], [170, 38, 12], [140, -34, 9], [190, 46, 12], [160, -20, 8],              // the pass
  [180, -46, -2], [150, 30, -8], [170, 48, -12], [140, -52, -11], [190, -18, -14], [150, 44, -11], [160, 20, -10], [140, -46, -8], [190, -12, -6], [170, 26, -4], [200, 8, -1], [160, 0, 0],             // down to the village
];
export const PLACES = [[0, 'হ্রদের ঘাট', 'LAKESIDE'], [1970, 'সবুজ বন', 'GREENWOOD'], [3850, 'ঈগল গিরিপথ', 'EAGLE PASS'], [6500, 'লাল ছাদের গ্রাম', 'RED ROOFS']];
export function makeRoad() {
  const turn = [], climb = []; for (const [m, d, y] of PLAN) { const n = Math.round(m / STEP); for (let i = 0; i < n; i++) { turn.push(d * PI / 180 / n); climb.push(y / n); } } const N = turn.length;
  const blur = (a, r) => { for (let k = 0; k < 3; k++) { const o = a.slice(), c = [0]; for (let i = 0; i < N; i++) c.push(c[i] + o[i]); for (let i = 0; i < N; i++) { const p = max(0, i - r), q = min(N, i + r + 1); a[i] = (c[q] - c[p]) / (q - p); } } return a; }; blur(turn, 9); blur(climb, 26);
  const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), H = new Float32Array(N), K = new Float32Array(N), B = new Float32Array(N); let x = 0, z = 0, y = 7, h = 0; for (let i = 0; i < N; i++) { X[i] = x; Y[i] = y; Z[i] = z; H[i] = h; K[i] = turn[i] / STEP; h += turn[i]; x += sin(h) * STEP; z += cos(h) * STEP; y += climb[i]; } for (let i = 0; i < N; i++) B[i] = clamp(K[i] * 3.2, -.075, .075); blur(B, 8);
  const L = N * STEP, lerp = (a, f) => { f = clamp(f, 0, N - 1.001); const i = floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); };
  // how much a place belongs to lake, woods, pass, village
  const part = i => { const m = i * STEP, a = soft(1880, 2120, m), b = soft(3740, 3960, m), c = soft(6250, 6800, m); return [1 - a, a * (1 - b), b * (1 - c), c]; };
  // which side falls away on the pass: it changes at every switchback; + = the land falls on the left
  const fall = new Float32Array(N); { const f = m => m < 3890 ? 1 : m < 4052 ? -1 : m < 4390 ? 1 : m < 4740 ? -1 : 1; for (let i = 0; i < N; i++) fall[i] = f(i * STEP); blur(fall, 14); }
  const cells = new Map(), C = 48; for (let i = 0; i < N; i += 1) { const k = floor(X[i] / C) + ',' + floor(Z[i] / C); (cells.get(k) || cells.set(k, []).get(k)).push(i); }
  const locate = (px, pz, hint = -1) => { let best = 1e9, bi = 0; const chk = i => { const d = (X[i] - px) ** 2 + (Z[i] - pz) ** 2; if (d < best) { best = d; bi = i; } }; if (hint >= 0) { for (let i = max(0, floor(hint) - 40); i < min(N, hint + 40); i++) chk(i); } else { const cx = floor(px / C), cz = floor(pz / C); for (let r = 0; r < 14 && (best === 1e9 || r * C < Math.sqrt(best) + C); r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (max(abs(a), abs(b)) === r) { const l = cells.get(cx + a + ',' + (cz + b)); if (l) for (const i of l) chk(i); } if (best === 1e9) for (let i = 0; i < N; i += 6) chk(i); }
    const i = bi, dx = px - X[i], dz = pz - Z[i], sx = sin(H[i]), cz_ = cos(H[i]), f = clamp((dx * sx + dz * cz_) / STEP, -1, 1); return { i: clamp(i + f, 0, N - 1.001), d: dx * cz_ - dz * sx, r: Math.sqrt(best) }; };
  // the slope of the hill beside the road: r = metres from the edge of the shoulder, side +1 left, -1 right
  function hill(i, side, r) {
    const [lk, wd, ps, vl] = part(i), f = fall[i], dn = side * f; // > 0: falling side on the pass
    const go = (h1, w, k, cap) => { const e = max(0, r - w); return h1 * soft(0, 1, r / w) + k * e / (1 + abs(k) * e / cap); };
    let y = 0; if (lk) y += lk * (side > 0 ? go(-(Y[i] + 5), 24, -.012, 12) : go(10.5, 6.5, .52, 240)); if (wd) y += wd * (side > 0 ? go(-2.6, 9, -.20, 60) : go(4.2, 6, .34, 190)); if (ps) { const a = go(-13, 13, -.52, 150), b = go(13.5, 7, .56, 230); y += ps * mix(b, a, clamp(dn * .5 + .5)); } if (vl) y += vl * (side > 0 ? go(-1.6, 10, -.13, 60) : go(1.8, 9, .17, 120)); return y;
  }
  const SH = HALF + 1.5, noise = (x, z, r) => (fbm(x / 38 + 40, z / 38 + 40, 4) - .47) * min(15, max(0, r - 1) * .42) + (fbm(x / 160, z / 160, 3) - .45) * min(46, max(0, r - 14) * .3);
  const macro = (x, z) => { const a = ridge(x / 1500 + 7, z / 1500 + 3, 6); return 60 + a * 560 + fbm(x / 300, z / 300, 4) * 60; };
  // height anywhere: near the road its own slope, further out all nearby pieces of road agree with each other
  function land(px, pz, near) {
    const n = near || locate(px, pz), r0 = max(0, n.r - SH), i0 = n.i, side = n.d >= 0 ? 1 : -1; let y = lerp(Y, i0) + hill(floor(i0), side, r0) + noise(px, pz, r0);
    if (r0 > 16) { let s = 0, w = 0; const R = n.r + 150, lo = max(0, floor(i0) - 330), hi = min(N, floor(i0) + 330); for (let i = lo; i < hi; i += 11) { const dx = px - X[i], dz = pz - Z[i], d = hypot(dx, dz); if (d > R) continue; const sd = dx * cos(H[i]) - dz * sin(H[i]) >= 0 ? 1 : -1, k = 1 / (d * d * d * d + 1); s += k * (Y[i] + hill(i, sd, max(0, d - SH))); w += k; } if (w) y = mix(y, s / w + noise(px, pz, r0), soft(16, 46, r0)); }
    if (r0 > 200) { const [lk] = part(floor(i0)), lake = lk * (side > 0 ? 1 : 0) * soft(1700, 1250, r0), m = macro(px, pz); y = mix(y, mix(m, -14, clamp(lake * 1.6)), soft(230, 760, r0)); }
    return y;
  }
  const at = (i, d = 0, up = 0) => { i = clamp(i, 0, N - 1.001); const h = lerp(H, i), b = lerp(B, i); return { x: lerp(X, i) + cos(h) * d, y: lerp(Y, i) - d * b + up, z: lerp(Z, i) - sin(h) * d, h, b }; }; // d > 0 = left
  return { N, L, X, Y, Z, H, K, B, SH, fall, part, lerp, at, locate, land, hill };
}
