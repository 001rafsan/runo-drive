// Opens a drive. The mountain is built behind the menu while the player still looks at it; one click, and the car stands
// on the road. A film of the same road stands in until it is ready.
import { WORLDS } from './meta.js';
import { GARAGE, chosen } from './garage.js';
const KEY = { 5: 'wet', 6: 'gold', 7: 'dusk' }, menu = import.meta.glob('./menu/*', { query: '?url', import: 'default', eager: true }), pic = f => menu['./menu/' + f];
export const modes = WORLDS.map(w => w.n);
export const show = { home: 'ড্রাইভ', label: 'পথ:', level: 'ধরন', list: Object.fromEntries(WORLDS.map(({ n, ride: name }) => [n, { name, img: pic(KEY[n] + '.webp'), film: pic(KEY[n] + '.mp4') }])), cars: Object.keys(GARAGE).map(k => pic(`car_${k}.webp`)) };
let code = null; const load = () => code ??= import('./vdrive.js').catch(e => { code = null; throw e; });
export const early = m => { load().then(g => g.warm(KEY[m])).catch(() => {}); };
const small = matchMedia('(hover: none), (pointer: coarse)').matches && (navigator.deviceMemory || 4) < 6 || navigator.deviceMemory < 4;
let slot = null, inside = false;
function drop() { const s = slot; slot = null; if (s) { s.live = false; s.game?.stop(); s.game = null; } }
function build(o) {
  const k = String(o.mode); if (slot?.k === k) return slot; drop(); const s = slot = { k, live: true, hurry: false, v: 0, on: null, game: null };
  s.job = load().then(g => s.live ? g.game({ ...o, car: chosen() }, { key: KEY[o.mode] || 'wet', park: true, alive: () => s.live, hurry: () => s.hurry, progress: v => { s.v = v; s.on?.(v); } }) : null).then(g => { if (!s.live) { g?.stop(); return null; } s.game = g; return g; }); s.job.catch(() => { if (slot === s) slot = null; }); return s;
}
if (import.meta.env.DEV) globalThis.slot_ = () => slot;
export const car = c => { if (!inside) slot?.game?.car?.(c); };
export const preload = (m, o) => { if (inside) return; if (!small && o) build(o).job.catch(() => {}); load().then(q => q.warm(KEY[m])).catch(() => {}).then(() => o?.show?.free(m)); }; // the menu's film comes after the game's own files
export function open(o) { const s = build(o); inside = s.hurry = true; if (s.game) { s.in = true; s.game.enter({ ...o, car: chosen() }); } }
export function start(o) {
  let live = true; const s = build(o), S = o.show; inside = s.hurry = true; const go = g => { if (!live || !g) return; if (!s.in) { s.in = true; g.enter({ ...o, car: chosen() }); } g.begin(); S?.leave(); };
  if (s.game) go(s.game); else { s.on = v => { if (live) S?.wait(v); }; S?.wait(Math.max(.02, s.v)); s.job.then(go).catch(e => { console.error(e); if (live) { o.note?.('রাস্তাটা খোলা গেল না। পাতাটা আবার খুলে দেখো।'); setTimeout(() => { if (live) o.back(); }, 1800); } }); }
  return { stop() { live = inside = false; s.on = null; s.in = false; s.hurry = false; if (s.game && !small && !s.game.stale()) s.game.leave(); else { drop(); if (!small) setTimeout(() => { if (!inside && !slot) build(o); }, 900); } } };
}
