// Fungsi kecil yang dipakai bersama.
export const jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const halus = v => { v = jepit(v); return v * v * (3 - 2 * v); };
export const campur = (a, b, t) => a + (b - a) * t;
export const rentang = (v, a, b) => halus((v - a) / (b - a));
export const rad = d => d * Math.PI / 180;
export function acak(benih) {
  let s = benih >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function dalam(P, x, y) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i], [d, e] = P[j];
    if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c;
  }
  return c;
}
export const persegi = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
