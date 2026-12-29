// Formasi: posisi setiap potong kain di tiap bab. Potongannya sama dari awal sampai akhir, hanya tempatnya yang berpindah.
import { Euler, Quaternion, Vector3 } from 'three';
import { acak, campur, dalam, jepit, persegi, rad, rentang } from './alat.js';
import { KAIN, pilihWarna } from './bahan.js';
import { tekstil } from './bentuk.js';

export const BAB = { sebar: 0, logo: 1, limbah: 2, kubus: 3, pilah: 4, aduk: 5, tekan: 6, fold: 7, hanging: 8, geometric: 9, expo: 10, lapis: 11, tim: 12, ajak: 13 };
export const JUMLAH_BAB = 14;
export const SKALA_LOGO = 1.2;
export const KUBUS = Array.from({ length: 23 }, (_, i) => ({ x: (i % 6 - 2.5) * 1.3, y: (1.5 - (i / 6 | 0)) * 1.3, hijau: i >= 20 }));
export const BOLA = [{ x: -2.3, y: 1.0, r: 1.8, w: [0, 1, 1, 2, 2] }, { x: 1.75, y: 1.75, r: 1.5, w: [5, 6, 6] }, { x: 1.1, y: -1.75, r: 1.3, w: [7] }];
export const UKURAN = { fold: [1.9, 6.3], hanging: [2.15, 2.6], geometric: [5, 6.5], expo: [2.75, 5.9], lapis: [4.3, 5.9] };

const Z = new Vector3(0, 0, 1), v = new Vector3(), q = new Quaternion(), q2 = new Quaternion(), e = new Euler();

export function buatFormasi(N, ringan) {
  const r = acak(7), acakAntara = (a, b) => a + r() * (b - a), normal = () => (r() + r() + r() - 1.5) * .8;
  const padat = Math.sqrt(5200 / N);                          // potongan dibesarkan kalau jumlahnya dikurangi
  const titik = (T, x, y, z, nx, ny, nz, s, w, c = 0, miring = .3) => {
    q.setFromUnitVectors(Z, v.set(nx, ny, nz).normalize()).multiply(q2.setFromEuler(e.set(normal() * miring, normal() * miring, r() * 6.283)));
    T.push({ x, y, z, qx: q.x, qy: q.y, qz: q.z, qw: q.w, s, w, c, k: acakAntara(.74, 1.26) });
  };
  /** Muka depan sebuah bidang, ditambah sisi tebalnya kalau diminta. */
  const bidang = (T, n, P, { tebal = .06, u = 1, sel = 0, geser = [0, 0, 0], gelap = .14, sisi = 0, dx = 0, dy = 0 }) => {
    const X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), ns = Math.round(n * sisi);
    const luas = Math.abs(P.reduce((a, p, i) => { const b = P[(i + 1) % P.length]; return a + p[0] * b[1] - b[0] * p[1]; }, 0)) / 2, s0 = jepit(Math.sqrt(luas * 11 / (n - ns)) / 2, .07, .3) * u;
    const warna = (x, y, z) => pilihWarna(x + geser[0], y + geser[1], z + geser[2], r, gelap);
    for (let i = 0; i < n - ns;) {
      const x = acakAntara(x0, x1), y = acakAntara(y0, y1); if (!dalam(P, x, y)) continue;
      const z = tebal / 2 + acakAntara(-.02, .07); titik(T, x + dx, y + dy, z, 0, 0, 1, s0 * acakAntara(.72, 1.28), warna(x, y, z), sel); if (!sisi) T[T.length - 1].tepi = Math.min(x - x0, x1 - x, y - y0, y1 - y); i++;
    }
    const L = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), total = L.reduce((a, b) => a + b, 0);
    const arah = P.reduce((a, p, i) => { const b = P[(i + 1) % P.length]; return a + p[0] * b[1] - b[0] * p[1]; }, 0) > 0 ? 1 : -1;
    for (let j = 0; j < ns; j++) {
      let d = r() * total, i = 0; while (d > L[i] && i < P.length - 1) d -= L[i++];
      const a = P[i], b = P[(i + 1) % P.length], t = d / L[i], x = campur(a[0], b[0], t), y = campur(a[1], b[1], t), z = acakAntara(-tebal / 2, tebal / 2);
      titik(T, x + dx, y + dy, z, (b[1] - a[1]) * arah, (a[0] - b[0]) * arah, 0, s0 * acakAntara(.7, 1.1), warna(x, y, z), sel, .2);
    }
  };
  const bola = (T, n, R, { x = 0, y = 0, z = 0, u = 1, sel = 0, w, geser = 0, miring = .4, tebal = .1 }) => {
    const s0 = Math.sqrt(4 * Math.PI * R * R * 6.5 / n) / 2 * u;
    for (let i = 0; i < n; i++) {
      const c = 1 - 2 * (i + .5) / n, a = i * 2.39996, m = Math.sqrt(1 - c * c), nx = m * Math.cos(a), ny = c, nz = m * Math.sin(a), R1 = R * (1 + acakAntara(-tebal, tebal));
      titik(T, x + nx * R1, y + ny * R1, z + nz * R1, nx, ny, nz, s0 * acakAntara(.72, 1.28), w ? w[r() * w.length | 0] : pilihWarna(nx * R + geser, ny * R, nz * R, r, .05), sel, miring);
    }
  };
  const bagi = (n, k) => Array.from({ length: k }, (_, i) => Math.floor(n * (i + 1) / k) - Math.floor(n * i / k));

  const F = [];
  const baru = isi => { const T = []; isi(T); T.length = N; F.push(T); };

  baru(T => { for (let i = 0; i < N; i++) titik(T, acakAntara(-13, 9), acakAntara(-7, 7), acakAntara(-2, 9), normal(), normal(), 1, i % 5 ? 0 : acakAntara(.1, .26), r() * 8 | 0, 0, 1); });
  const logo = T => bidang(T, N, tekstil.map(p => [p[0] * SKALA_LOGO, p[1] * SKALA_LOGO]), { tebal: .95, sisi: .3, gelap: .1, geser: [3, 1, 0], u: 1.05 });
  baru(logo);
  baru(T => bola(T, N, 3.0, { geser: 4, miring: .55 }));
  baru(T => { for (let i = 0; i < N; i++) { const k = KUBUS[i % 23]; titik(T, k.x + acakAntara(-.2, .2), k.y + acakAntara(-.2, .2), acakAntara(-.2, .2), normal(), normal(), 1, .03, r() * 3 | 0, 0, 1); } });
  baru(T => { const a = BOLA.map(b => b.r ** 2), t = a[0] + a[1] + a[2], n0 = Math.round(N * a[0] / t), n1 = Math.round(N * a[1] / t); [n0, n1, N - n0 - n1].forEach((n, i) => bola(T, n, BOLA[i].r, { sel: i, w: BOLA[i].w, tebal: .06 })); });
  baru(T => { const n = [.52, .3].map(k => Math.round(N * k)); n.push(N - n[0] - n[1]); [1.9, 2.55, 3.15].forEach((R, i) => bola(T, n[i], R, { sel: i, u: [1.05, .62, .42][i], geser: i * 3, miring: 1.3, tebal: [.16, .12, .1][i] })); });
  baru(T => bidang(T, N, persegi(6, 1.5), { tebal: 3.1, sisi: .42, geser: [8, 1, 3], gelap: .08, u: 1.1 }));
  baru(T => bagi(N, 4).forEach((n, i) => bidang(T, n, persegi(UKURAN.fold[0] - .44, UKURAN.fold[1] - .44), { sel: i, geser: [i * 3, i, 2] })));
  baru(T => bagi(N, 6).forEach((n, i) => bidang(T, n, persegi(...UKURAN.hanging), { sel: i / 2 | 0, dy: i % 2 ? -4.75 : -1.75, geser: [(i / 2 | 0) * 4, i * 5, 0], tebal: .3, sisi: .16 })));
  baru(T => bidang(T, N, persegi(UKURAN.geometric[0] - .44, UKURAN.geometric[1] - .44), { geser: [3, 9, 4] }));
  baru(T => bagi(N, 3).forEach((n, i) => bidang(T, n, persegi(UKURAN.expo[0] - .44, UKURAN.expo[1] - .44), { sel: i, geser: [i * 3, i, 7] })));
  baru(T => bidang(T, N, persegi(UKURAN.lapis[0] - .5, UKURAN.lapis[1] - .5), { tebal: .5, sisi: .2, geser: [4, 4, 4], gelap: .1 }));
  baru(T => { for (let i = 0; i < N; i++) { const lihat = !ringan && i % (N / 14 | 0) === 0; titik(T, acakAntara(-4.6, 5.4), acakAntara(2.7, 3.9), acakAntara(-2.6, -.6), normal(), normal(), 1, lihat ? acakAntara(.14, .3) : 0, r() * 8 | 0, 0, .8); } });
  baru(logo);

  // Potongan ke-i selalu berwarna mirip di semua formasi, supaya pilahannya masuk akal.
  return F.map(T => {
    for (let i = T.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [T[i], T[j]] = [T[j], T[i]]; }
    T.sort((a, b) => a.w - b.w);
    const o = { p: new Float32Array(N * 3), q: new Float32Array(N * 4), s: new Float32Array(N), w: new Float32Array(N * 3), c: new Uint8Array(N) };
    T.forEach((t, i) => { o.p.set([t.x, t.y, t.z], i * 3); o.q.set([t.qx, t.qy, t.qz, t.qw], i * 4); o.s[i] = t.s * padat ** .15;
      if (i % 4 === 3 && t.tepi !== undefined) o.s[i] *= jepit(t.tepi / (1.9 * o.s[i]), .2, 1);   // helai panjang tidak boleh keluar dari rangka
      o.c[i] = t.c; const k = KAIN[t.w]; o.w.set([k.r * t.k, k.g * t.k, k.b * t.k], i * 3); });
    return o;
  });
}

// ---------- pegangan tiap bagian yang bisa bergerak ----------
const Y = new Vector3(0, 1, 0), sel = () => ({ p: new Vector3(), q: new Quaternion(), s: new Vector3(1, 1, 1) });
export const SEL = Array.from({ length: JUMLAH_BAB }, () => [sel(), sel(), sel(), sel()]);
export const pecah = lokal => rentang(Math.abs(lokal), .02, .5);    // logo mulai terurai begitu digulir
export const tekanan = lokal => rentang(lokal, -.32, .2);
export const jarakLapis = lokal => campur(2.7, .75, rentang(lokal, -.3, .34));

function lipat(S, n, w, sudut) {
  let x = 0, z = 0; const T = [];
  for (let i = 0; i < n; i++) { const a = i % 2 ? sudut : -sudut, c = Math.cos(a) * w, s = -Math.sin(a) * w; T.push([x + c / 2, z + s / 2, a]); x += c; z += s; }
  T.forEach(([p, d, a], i) => { S[i].p.set(p - x / 2, 0, d - Math.sin(sudut) * w / 2); S[i].q.setFromAxisAngle(Y, a); });
}
/** Hitung pegangan bab k. lokal = jarak gulir dari titik diam bab itu, t = detik. */
export function gerakSel(k, lokal, t) {
  const S = SEL[k], l = jepit(lokal, -.6, .6);
  if (k === BAB.logo || k === BAB.ajak) S[0].p.set(-1.55, -.25, 0).multiplyScalar(pecah(l) * .9);
  else if (k === BAB.limbah) S[0].q.setFromEuler(e.set(l * .5, l * 1.6 + t * .05, 0));
  else if (k === BAB.pilah) BOLA.forEach((b, i) => { S[i].p.set(b.x, b.y, 0); S[i].q.setFromEuler(e.set(l * .8 * (i - 1), l * 2 * (i % 2 ? -1 : 1) + t * .06, 0)); });
  else if (k === BAB.aduk) [1.5, -2.6, 3.8].forEach((c, i) => S[i].q.setFromEuler(e.set(.22, l * c + t * [.16, -.24, .34][i], .1 * (i - 1))));
  else if (k === BAB.tekan) S[0].s.set(1 + .03 * tekanan(l), 1 - .45 * tekanan(l), 1 + .03 * tekanan(l));
  else if (k === BAB.fold) lipat(S, 4, UKURAN.fold[0], rad(campur(68, 24, rentang(l, -.38, .3))));
  else if (k === BAB.hanging) [-2.5, 0, 2.5].forEach((x, i) => { S[i].p.set(x, 3.4, 0); S[i].q.setFromEuler(e.set(rad(1.4) * Math.sin(t * .9 + i), rad((l * 46 + 4 * Math.sin(t * .7 + i * 1.7)) * (i % 2 ? -1 : 1)), 0)); });
  else if (k === BAB.expo) lipat(S, 3, UKURAN.expo[0], rad(campur(40, 13, rentang(l, -.38, .34))));
  return S;
}
