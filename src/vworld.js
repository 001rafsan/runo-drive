// Opens the whole pass in one of three lights and keeps only what is near alive.
import * as THREE from 'three';
import { AIR, lite } from './vgfx.js';
import { bin, card, json } from './vmat.js';
import { NOI, land, loadLand, noisePic, photos, road, sky } from './vland.js';
import { flora, rocks } from './vplants.js';
import { furniture, growth, moving, village } from './vset.js';
import { STEP, makeRoad } from './vroad.js';
let kept = null; export const files = tell => kept ??= Promise.all([loadLand(), json('rocks.json'), bin('rocks.bin')]).catch(e => { kept = null; throw e; });
export async function pass(X, mood, { progress = () => {}, step = async () => {} } = {}) {
  let n = 0; const tell = () => progress(min(.6, ++n / 28 * .6)), { min } = Math; NOI.value ??= noisePic(); card.R = X.R; const [[L, info, rb], ph, SK] = await Promise.all([files(), photos(tell), sky(X, mood)]); await step(.62);
  const T = makeRoad(), LD = land(T, ph, L.head, L.raw); X.scene.add(LD.g); LD.farU.snowY.value = SK.M.snow; await step(.68);
  const RD = road(T, ph); X.scene.add(RD.g); const G = growth(T, LD); await step(.74); const RK = await rocks(X, ph, G.stones, info, rb); X.scene.add(RK.g); await step(.82); const FL = flora(X, ph, G.spots); X.scene.add(FL.g); await step(.88);
  const FU = furniture(X, T, ph, LD, SK.M); X.scene.add(FU.g); const VG = village(X, T, ph, LD, SK.M); X.scene.add(VG.g); const MV = moving(X, T, LD, FU); X.scene.add(MV.g); await step(.92); SK.light([LD.peaks]);
  for (const q of [LD.g, RD.g, RK.g, FL.g, FU.g, VG.g]) q.traverse(m => { m.updateMatrix(); m.updateMatrixWorld(); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; });
  const parts = [...LD.near.map(m => [m, 420]), ...RD.parts.map(m => [m, 520]), ...RK.parts.map(m => [m, 260]), ...FU.far.map(m => [m, 240])], V = new THREE.Vector3(); let last = -1e9; const seen = i => { if (Math.abs(i - last) < 12) return; last = i; const p = T.at(i); for (const [m, r] of parts) { const s = m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere); const c = m.isInstancedMesh ? m.boundingSphere.center : V.copy(s.center).add(m.position), k = (m.isInstancedMesh ? m.boundingSphere : s).radius; m.visible = Math.hypot(c.x - p.x, c.z - p.z) - k < r; } };
  return { T, LD, RD, RK, FL, FU, VG, MV, SK, ph, tick(dt, i) { seen(i); FL.update(X.cam); MV.tick(dt, AIR.aT.value); }, dispose() { FL.dispose(); } };
}
