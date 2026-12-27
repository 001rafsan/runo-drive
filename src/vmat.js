// Photographed surfaces and leaves: many pictures in one stack, so a whole hillside is one material.
import * as THREE from 'three';
const URL_ = import.meta.glob('./photo/*', { query: '?url', import: 'default', eager: true }); export const asset = f => URL_['./photo/' + f];
// all of them into the browser's store, ahead of time; of the three skies only the one that is asked for
export const fetchAll = sky => Promise.all(Object.entries(URL_).filter(([f]) => /webp$/.test(f) && (!/sky_/.test(f) || f.includes('sky_' + sky))).sort(([a], [b]) => /\/r_/.test(a) - /\/r_/.test(b)).map(([, q]) => fetch(q).then(r => r.blob()).catch(() => {})));
export const rand = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const bin = async f => (await fetch(asset(f))).arrayBuffer(); export const json = async f => (await fetch(asset(f))).json();
// files: one per layer, or one tall strip with `strip` layers. Each picture goes straight to the graphics card and is let go, so little memory is needed.
export const card = { R: null };
export async function stack(files, size, { srgb = true, strip = 0, wrap = true, aniso = 8, tell } = {}) {
  const n = strip || files.length, R = card.R, gl = R.getContext(), t = new THREE.DataArrayTexture(null, size, size, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.flipY = false; t.source.dataReady = false; t.needsUpdate = true; R.initTexture(t);
  const T2 = gl.TEXTURE_2D_ARRAY, id = R.properties.get(t).__webglTexture, S = R.state, put = (b, k) => { S.activeTexture(gl.TEXTURE0); S.bindTexture(T2, id); S.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); S.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); S.pixelStorei(gl.UNPACK_ALIGNMENT, 4); S.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texSubImage3D(T2, 0, 0, 0, k, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); };
  const how = { colorSpaceConversion: 'none', premultiplyAlpha: 'none', resizeWidth: size, resizeHeight: size, resizeQuality: 'high' };
  if (strip) { const f = await (await fetch(asset(files))).blob(), b = await createImageBitmap(f, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), h = b.height / strip; for (let i = 0; i < strip; i++) put(await createImageBitmap(b, 0, i * h, b.width, h, how), i); b.close(); tell?.(); }
  else { const names = files.map((f, i) => [f, i]), run = async () => { for (let e; (e = names.shift());) { put(await createImageBitmap(await (await fetch(asset(e[0]))).blob(), how), e[1]); tell?.(); } }; await Promise.all([run(), run(), run(), run()]); }
  S.bindTexture(T2, id); gl.generateMipmap(T2); return t;
}
// a packed picture: red, green = slope across and up, blue = roughness
export const UNPACK = `vec3 nrm(vec4 t,float k){ vec2 n=(t.rg*2.-1.)*k; return vec3(n,sqrt(max(.05,1.-dot(n,n)))); }`;
export const value = (() => { const L = new Float32Array(65536), r = rand(9); for (let i = 0; i < 65536; i++) L[i] = r(); return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i & 255, b = i + 1 & 255, c = (j & 255) << 8, d = (j + 1 & 255) << 8; return (L[a + c] * (1 - u) + L[b + c] * u) * (1 - v) + (L[a + d] * (1 - u) + L[b + d] * u) * v; }; })();
export const fbm = (x, y, n = 5) => { let s = 0, a = .5; for (let k = 0; k < n; k++) { s += a * value(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= .5; } return s; };
export const ridge = (x, y, n = 6) => { let s = 0, a = .5, w = 1; for (let k = 0; k < n; k++) { let q = 1 - Math.abs(2 * value(x, y) - 1); q *= q * w; w = Math.min(1, q * 1.7); s += a * q; x = x * 2.05 + 13.7; y = y * 2.05 + 5.1; a *= .5; } return s; };
