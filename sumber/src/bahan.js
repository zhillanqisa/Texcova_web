// Bahan dan tekstur. Semua tekstur digambar di kanvas, jadi halaman tetap jalan saat dibuka langsung dari folder.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { SimplexNoise } from 'three/examples/jsm/math/SimplexNoise.js';
import { acak, dalam } from './alat.js';

const A = acak(11);
const bising = new SimplexNoise({ random: A });

function tekstur(w, h, gambar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; gambar(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

const seratKayu = tekstur(1024, 128, (g, w, h) => {
  g.fillStyle = '#CB9759'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = A() * h, f = A() * 9, t = .6 + A() * 2.2;
    g.strokeStyle = A() < .55 ? `rgba(150,96,44,${.05 + A() * .16})` : `rgba(235,192,132,${.05 + A() * .2})`; g.lineWidth = t; g.beginPath();
    for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .006 + f) * 4 + Math.sin(x * .017 + f * 2) * 1.6);
    g.stroke();
  }
});

/** Butir serat krem dengan bintik hitam, mengikuti panel kanan di logo. */
function seratKrem(garis, bintik) {
  const X = garis.map(p => p[0]), Y = garis.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const s = 190, w = Math.ceil((x1 - x0) * s), h = Math.ceil((y1 - y0) * s), warna = ['#B8987A', '#C9AC8B', '#D6BEA0', '#DDC7A9', '#E6D4BA', '#F0E5D3'];
  const t = tekstur(w, h, g => {
    g.fillStyle = '#D6BEA0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 34; i++) {
      const x = A() * w, y = A() * h, r = 3 + A() * 6, m = 5 + (A() * 3 | 0), p = A() * 6;
      g.fillStyle = warna[A() * warna.length | 0]; g.beginPath();
      for (let k = 0; k < m; k++) { const a = p + k / m * 6.283, q = r * (.7 + A() * .5); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.fill();
    }
    if (!bintik) return;
    const T = []; let coba = 0;
    while (T.length < 80 && coba++ < 9000) {
      const x = x0 + A() * (x1 - x0), y = y0 + A() * (y1 - y0), r = [.022, .028, .034, .045, .065, .09][A() * 6 | 0];
      if (T.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + r + .035)) continue;
      let masuk = true; for (let a = 0; a < 6.28 && masuk; a += .7) masuk = dalam(garis, x + Math.cos(a) * (r + .07), y + Math.sin(a) * (r + .07));
      if (!masuk) continue;
      T.push([x, y, r]); g.fillStyle = '#211E1C'; g.beginPath(); const f = A() * 9;
      for (let a = 0; a < 6.283; a += .35) { const q = r * s * (.92 + .16 * Math.sin(a * 2 + f) + .08 * Math.sin(a * 3 + f)); g.lineTo((x - x0) * s + Math.cos(a) * q, (y1 - y) * s + Math.sin(a) * q); }
      g.fill();
    }
  });
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / (x1 - x0), 1 / (y1 - y0)); t.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0)); return t;
}

const polos = (warna, roughness, lain = {}) => new MeshStandardMaterial({ color: warna, roughness, ...lain });
export const bahan = {
  kain: new MeshStandardMaterial({ roughness: .94, side: DoubleSide }),
  inti: polos('#0E1B30', .95),
  kayu: new MeshStandardMaterial({ map: seratKayu, roughness: .58 }),
  hitam: polos('#1A1D1B', .42, { metalness: .3 }),
  baja: polos('#B9C0C4', .3, { metalness: .85 }),
  gelap: polos('#1D2A22', .45),
  kertas: polos('#F7F3EA', .85),
  hijauTua: polos('#063D1E', .8), hijauDaun: polos('#408203', .8), abu: polos('#C9CFC4', .85),
  denim: polos('#1C4470', .72), kubusHijau: polos('#35750A', .7),
  tetes: new MeshPhysicalMaterial({ color: '#FBFAF5', roughness: .14, clearcoat: .8 }),
  benang: new MeshStandardMaterial({ vertexColors: true, roughness: .85 }),
  hijau: new MeshStandardMaterial({ vertexColors: true, roughness: .62, envMapIntensity: .7 }),
  krem: g => new MeshStandardMaterial({ map: seratKrem(g, true), roughness: .88 }),
  kremPolos: g => new MeshStandardMaterial({ map: seratKrem(g, false), roughness: .9 }),
};

// ---------- warna kain, mengelompok seperti di logo ----------
export const KAIN = ['#10233F', '#1C4470', '#2F6DB5', '#1F7D93', '#8FB3CF', '#D8CDBA', '#EFEBE1', '#E4481F'].map(h => new Color(h));
export function pilihWarna(x, y, z, r, gelap = .1) {
  const n = .5 * bising.noise3d(x * .5, y * .5, z * .5) + .28 * bising.noise3d(x * 1.4, y * 1.4, z * 1.4) + (r() - .5) * .46 - gelap;
  const q = .6 * bising.noise3d(x * .7 + 9, y * .7 + 4, z * .7 + 2) + (r() - .5) * .22;
  if (q > .43) return 7;
  return n < -.32 ? 0 : n < -.18 ? 1 : n < -.05 ? 2 : n < .01 ? 3 : n < .08 ? 4 : n < .24 ? 5 : 6;
}

// ---------- bentuk potongan ----------
/** Satu potong kain kusut, sisi kira-kira 2 satuan. */
export function potongKain(i, g) {
  const v = [], f = [], o = i * 7.3, sk = [0, 0, 0, 0].map(() => .72 + A() * .38), n = (x, y, z) => .6 * bising.noise3d(x, y, z);
  for (let a = 0; a <= g; a++) for (let b = 0; b <= g; b++) {
    const x = a / g * 2 - 1, y = b / g * 2 - 1, s = sk[(x > 0) * 2 + (y > 0)], p = x * s, q = y * s * .85;
    v.push(p + .12 * n(p * 1.6 + o, q * 1.6, 0), q + .12 * n(p * 1.6 - o, q * 1.6, 5), .42 * n(p * 1.2 + o, q * 1.2, 2) + .12 * n(p * 2.6 + o, q * 2.6, 8));
  }
  for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) { const k = a * (g + 1) + b, l = k + g + 1; f.push(k, l, l + 1, k, l + 1, k + 1); }
  return geometri(v, f);
}
/** Beberapa helai benang tipis yang melengkung. */
export function helai(jumlah = 3) {
  const v = [], f = [], N = 7, r = .028;
  for (let h = 0; h < jumlah; h++) {
    const a = A() * 6.28, l = .9 + A() * .9, k = (A() - .5) * 1.5, ox = (A() - .5) * 1.2, oy = (A() - .5) * 1.2, c = Math.cos(a), s = Math.sin(a), awal = v.length / 3;
    for (let i = 0; i <= N; i++) {
      const t = i / N * 2 - 1, b = k * (1 - t * t), x = ox + c * t * l - s * b, y = oy + s * t * l + c * b, z = .35 + .3 * (1 - t * t);
      for (let j = 0; j < 3; j++) { const w = j / 3 * 6.283; v.push(x - s * Math.cos(w) * r, y + c * Math.cos(w) * r, z + Math.sin(w) * r); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const p = awal + i * 3 + j, q = awal + i * 3 + (j + 1) % 3; f.push(p, q, q + 3, p, q + 3, p + 3); }
  }
  return geometri(v, f);
}
export function geometri(v, f, warna) {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); if (warna) g.setAttribute('color', new BufferAttribute(new Float32Array(warna), 3));
  g.setIndex(f); g.computeVertexNormals(); return g;
}
