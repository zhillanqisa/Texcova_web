// Benda padat di tiap bab: bagian logo, kubus, alat tekan, rangka panel, dan benang.
import { BoxGeometry, Color, CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { acak, campur, jepit, persegi, rad, halus } from './alat.js';
import { bahan, geometri } from './bahan.js';
import { daun, komposit, muda, tekstil, tua } from './bentuk.js';
import { BAB, BOLA, KUBUS, SEL, SKALA_LOGO, UKURAN, jarakLapis, pecah, tekanan } from './formasi.js';

const r = acak(21);
const pasang = (m, tunda = 0, cara = 'skala') => { m.castShadow = m.receiveShadow = true; m.userData = { tunda, cara }; return m; };
const kotak = (x, y, z, w, h, d, m, tunda = 0, cara, bulat = .025) => { const o = pasang(new Mesh(bulat ? new RoundedBoxGeometry(w, h, d, 2, bulat) : new BoxGeometry(w, h, d), m), tunda, cara); o.position.set(x, y, z); return o; };
/** Balok kayu dari titik ke titik; tumbuh memanjang saat muncul. */
function balok(x0, y0, x1, y1, w = .24, d = .42, tunda = 0, z = 0) {
  const o = kotak((x0 + x1) / 2, (y0 + y1) / 2, z, Math.hypot(x1 - x0, y1 - y0), w, d, bahan.kayu, tunda, 'panjang'); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); return o;
}
function rangka(w, h, { b = .24, d = .42, kaki = 0, tunda = 0, z = 0 } = {}) {
  return [balok(-w / 2 + b / 2, -h / 2 - kaki, -w / 2 + b / 2, h / 2, b, d, tunda, z), balok(w / 2 - b / 2, -h / 2 - kaki, w / 2 - b / 2, h / 2, b, d, tunda + .1, z),
    balok(-w / 2 + b, -h / 2 + b / 2, w / 2 - b, -h / 2 + b / 2, b, d * .92, tunda + .2, z), balok(-w / 2 + b, h / 2 - b / 2, w / 2 - b, h / 2 - b / 2, b, d * .92, tunda + .25, z)];
}
function pipa(x0, y0, x1, y1, jari, m, tunda = 0, z = 0) {
  const o = pasang(new Mesh(new CylinderGeometry(jari, jari, Math.hypot(x1 - x0, y1 - y0), 18), m), tunda); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); o.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; return o;
}
const bidangInti = (w, h, d) => kotak(0, 0, 0, w, h, d, bahan.inti, .45, 'skala', 0);

function papan(P, tebal, bv, m) {
  const s = new Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
  const g = new ExtrudeGeometry(s, { depth: tebal - 2 * bv, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 4, curveSegments: 1 }); g.translate(0, 0, -tebal / 2 + bv); return pasang(new Mesh(g, m));
}
function gradasi(o, a, b) {
  const p = o.geometry.attributes.position, c = new Float32Array(p.count * 3), A = new Color(a), B = new Color(b), k = new Color(); o.geometry.computeBoundingBox(); const { min, max } = o.geometry.boundingBox;
  for (let i = 0; i < p.count; i++) k.copy(A).lerp(B, (p.getY(i) - min.y) / (max.y - min.y)).toArray(c, i * 3);
  o.geometry.setAttribute('color', new o.geometry.attributes.position.constructor(c, 3)); return o;
}

/** Skala muncul dari 0 sampai 1, dengan jeda tiap bagian. */
function munculkan(o, a) {
  const { tunda, cara } = o.userData, t = halus((a - tunda) / (1 - tunda)); o.visible = t > .002; if (!o.visible) return;
  if (cara === 'panjang') { const k = Math.min(1, t * 3); o.scale.set(t, k, k); } else o.scale.setScalar(t);
}

export function buatBenda() {
  const akar = new Group(), D = [];
  const tambah = (bab, anak, gerak) => { const g = new Group(); g.add(...anak); akar.add(g); const isi = []; g.traverse(o => o.isMesh && isi.push(o)); D.push({ bab: [].concat(bab), g, isi, gerak }); return g; };
  const ikut = (g, s) => { g.position.copy(s.p); g.quaternion.copy(s.q); };

  // Logo: empat bagian padat, panel kainnya dari potongan
  const L = [
    [gradasi(papan(tua, .8, .05, bahan.hijau), '#03200F', '#073019'), .02, [.1, -1.0, .5]],
    [gradasi(papan(muda, .8, .05, bahan.hijau), '#1F5201', '#3B7E03'), .6, [-.15, 1.0, 1.1]],
    [papan(komposit, .8, .06, bahan.krem(komposit)), -.22, [1.35, .25, -.2]],
    [gradasi(papan(daun, .16, .04, bahan.hijau), '#1F5201', '#3B7E03'), .95, [2.2, .7, .9]],
    [papan(tekstil, .7, .05, bahan.inti), 0, [-1.55 * .9 / SKALA_LOGO, -.25 * .9 / SKALA_LOGO, 0]]];
  const lambang = tambah([BAB.logo, BAB.ajak], L.map(l => l[0]), (l, t, a) => {
    const e = pecah(l), jauh = (1 - a) * 2.6;
    L.forEach(([o, z, d], i) => { const k = e + (i < 4 ? jauh : 0); o.position.set(d[0] * k, d[1] * k, z + d[2] * k); o.rotation.y = d[0] * e * .12; });
    L[3][0].rotation.z = Math.sin(t * .8) * .025;
  });
  lambang.scale.setScalar(SKALA_LOGO); L.forEach(([o], i) => { o.userData.tunda = i === 4 ? .5 : i * .06; });

  // Tumpukan limbah dan hasil pilahan: inti bulat supaya tidak berlubang
  const inti = (jari, m) => pasang(new Mesh(new SphereGeometry(jari, 40, 28), m), .5);
  tambah(BAB.limbah, [inti(2.72, bahan.inti)]);
  tambah(BAB.pilah, BOLA.map((b, i) => { const o = inti(b.r * .93, [bahan.denim, bahan.kertas, bahan.kain.clone()][i]); if (i === 2) o.material.color.set('#B93413'); o.position.set(b.x, b.y, 0); return o; }));

  // Satu kubus = 0,1 juta ton
  const gk = new RoundedBoxGeometry(.88, .88, .88, 3, .08);
  const kubus = KUBUS.map((k, i) => { const o = pasang(new Mesh(gk, k.hijau ? bahan.kubusHijau : bahan.denim), .15 + (i % 6 + (i / 6 | 0)) * .055); o.position.set(k.x, k.y, 0); return o; });
  tambah(BAB.kubus, kubus, l => kubus.forEach((o, i) => { o.rotation.set(rad(14), rad(-28) + l * 1.5, 0); o.position.z = KUBUS[i].hijau ? halus((l + .3) / .4) * .9 : 0; }));

  // Bahan pengikat
  const tetes = Array.from({ length: 15 }, (_, i) => { const o = pasang(new Mesh(new SphereGeometry(.12 + r() * .24, 28, 20), bahan.tetes), r() * .4); const a = i * 2.4, c = (r() - .5) * 1.5, R = 2.75 + r() * .55; o.position.set(Math.cos(a) * R * Math.sqrt(1 - c * c / 4), c * 1.7, Math.sin(a) * R); return o; });
  const gt = tambah(BAB.aduk, [...tetes, inti(1.55, bahan.inti)], () => gt.quaternion.copy(SEL[BAB.aduk][1].q));

  // Alat tekan
  const alas = [kotak(0, -1.05, 0, 6.8, .55, 3.8, bahan.baja, 0, 'skala', .06), ...[-2.8, 2.8].flatMap(x => [-1.3, 1.3].map(z => kotak(x, -1.5, z, .5, .4, .5, bahan.gelap, .2)))];
  const ram = new Group(); ram.add(kotak(0, .28, 0, 6.8, .55, 3.8, bahan.baja, 0, 'skala', .06), kotak(0, .68, 0, 1.9, .3, 1.9, bahan.gelap, .2, 'skala', .05), pipa(0, .8, 0, 2.6, .6, bahan.baja, .3));
  tambah(BAB.tekan, [...alas, kotak(0, 0, 0, 5.8, 1.3, 2.9, bahan.inti, .55), ram], (l, t, a) => { const k = SEL[BAB.tekan][0].s.y; ram.position.y = .76 * (2 * k - 1) + (1 - a) * 3 + (1 - tekanan(l)) * .5; });

  // MODUPANEL Fold dan Expo
  const engsel = (w, h, i, d) => [-h * .33, 0, h * .33].map(y => pipa(-w / 2, y - .2, -w / 2, y + .2, .07, bahan.hitam, .55, (i % 2 ? 1 : -1) * d));
  const lembar = (bab, n, isi) => { const [w, h] = UKURAN[bab], G = Array.from({ length: n }, (_, i) => { const g = new Group(); g.add(...rangka(w, h, { kaki: .25, tunda: i * .06 }), bidangInti(w - .44, h - .44, .03), ...(i ? engsel(w, h, i, .23) : []), ...(isi ? isi(w, h, i) : [])); return g; }); tambah(BAB[bab], G, () => G.forEach((g, i) => ikut(g, SEL[BAB[bab]][i]))); };
  lembar('fold', 4);
  lembar('expo', 3, (w, h, i) => {
    const T = .45 + i * .08, garis = (y, l, m, t) => kotak(-(.5 - l) * w / 2, y, .405, w * l, t, .012, m, T + .1, 'skala', 0), P = pasang(new Mesh(new CylinderGeometry(.1, .15, .26, 18), bahan.hitam), .6); P.position.set(0, h / 2 + .18, .7); P.rotation.x = .5;
    const lengan = pipa(0, h / 2 - .175, 0, h / 2 + .415, .035, bahan.hitam, .6, .36); lengan.rotation.x = 1.077;
    return [kotak(0, -h * .04, .37, w * .66, h * .62, .05, bahan.kertas, T, 'skala', .01), garis(h * .19, .5, bahan.hijauTua, .24), garis(h * .12, .34, bahan.hijauDaun, .1), ...[.03, -.02, -.07, -.18, -.23].map((y, j) => garis(h * y, [.5, .46, .4, .5, .36][j], bahan.abu, .07)), lengan, P];
  });

  // Hanging Panel
  const lajur = [0, 1, 2].map(() => { const g = new Group(); for (const y of [-1.75, -4.75]) { const o = kotak(0, y, 0, 2.05, 2.5, .24, bahan.inti, .45, 'skala', 0); g.add(o, ...[-.7, .7].map(x => pipa(x, y + 1.25, x, y + 1.75, .035, bahan.hitam, .4))); } return g; });
  tambah(BAB.hanging, [...[-3.9, 3.9].flatMap(x => [pipa(x, -3.55, x, 3.4, .1, bahan.hitam, .1), pipa(x, -3.62, x, -3.48, .5, bahan.hitam, .3)]), pipa(-4.05, 3.4, 4.05, 3.4, .1, bahan.hitam, 0), ...lajur], () => lajur.forEach((g, i) => ikut(g, SEL[BAB.hanging][i])));

  // Geometric Panel
  { const [w, h] = UKURAN.geometric, X = w / 2 - .24, Y = h / 2 - .24;
    const garis = [[.15, -Y, .15, Y], [-X, .95, .15, Y], [-X, .95, .15, -.75], [-X, -.75, .15, -.75], [.15, -.75, -X, -Y + .3], [-X, -1.6, .15, -Y], [.15, .55, X, Y - .8], [.15, .05, X, .05], [.15, .05, X, -1.5], [X, -1.5, .15, -Y]];
    tambah(BAB.geometric, [...rangka(w, h, { kaki: .25 }), bidangInti(w - .44, h - .44, .03), ...garis.map((g, i) => balok(...g, .17, .3, .2 + i * .05, .07 + i * .001))]); }

  // Lapisan: rangka depan, panel, rangka belakang
  { const [w, h] = UKURAN.lapis, P = persegi(w - .4, h - .4), depan = new Group(), belakang = new Group(), alas = papan(P, .1, .01, bahan.kremPolos(P));
    alas.userData.tunda = .2; depan.add(...rangka(w, h, { d: .3 })); belakang.add(...rangka(w, h, { d: .3, tunda: .1 }), alas);
    tambah(BAB.lapis, [depan, belakang, bidangInti(w - .6, h - .6, .4)], l => { const j = jarakLapis(l); depan.position.z = j; belakang.position.z = -j; }); }

  /** M = bab setelah diperhalus, lokal(k) = jarak gulir dari bab k. */
  akar.userData.perbarui = (M, lokal, t) => {
    for (const d of D) {
      let a = 0, k = d.bab[0]; for (const b of d.bab) { const n = M <= b ? jepit((M - b + .55) / .55) : 1 - jepit((M - b) / .42); if (n > a) { a = n; k = b; } }
      d.g.visible = a > .001; if (!d.g.visible) continue;
      for (const o of d.isi) munculkan(o, a);
      d.gerak?.(jepit(lokal(k), -.6, .6), t, a);
    }
  };
  return akar;
}

/** Satu benang yang menyambung semua bab: tiga untai dipilin, warnanya dari hijau, biru, lalu hijau lagi. */
export function buatBenang(panjangBab, jumlah, tepi = 26) {
  const x0 = -tepi, x1 = panjangBab * (jumlah - 1) + tepi, n = Math.round((x1 - x0) / .055), J = .125, K = 7, v = [], f = [], w = [], c = new Color();
  const titikWarna = [[-9, '#377A03'], [.2, '#377A03'], [.9, '#1F7D93'], [1.6, '#2F6DB5'], [5, '#2F6DB5'], [5.7, '#1F7D93'], [6.6, '#377A03'], [99, '#377A03']].map(([a, b]) => [a, new Color(b)]);
  const jalur = x => new Vector3(x, .34 * Math.sin(x * .62) + .16 * Math.sin(x * 1.37 + 1), .25 * Math.sin(x * .45 + 2));
  for (let u = 0; u < 3; u++) {
    const awal = v.length / 3;
    for (let i = 0; i <= n; i++) {
      const x = campur(x0, x1, i / n), p = jalur(x), T = jalur(x + .01).sub(p).normalize(), U = new Vector3(0, 0, 1).cross(T).normalize(), V = T.clone().cross(U), a = x * 5.2 + u * 2.0944; p.addScaledVector(U, Math.cos(a) * J * .56).addScaledVector(V, Math.sin(a) * J * .56);
      const b = x / panjangBab; let j = 0; while (titikWarna[j + 1][0] < b) j++; c.copy(titikWarna[j][1]).lerp(titikWarna[j + 1][1], (b - titikWarna[j][0]) / (titikWarna[j + 1][0] - titikWarna[j][0]));
      for (let k = 0; k < K; k++) { const g = k / K * 6.2832, e = J * .6; v.push(p.x + (U.x * Math.cos(g) + V.x * Math.sin(g)) * e, p.y + (U.y * Math.cos(g) + V.y * Math.sin(g)) * e, p.z + (U.z * Math.cos(g) + V.z * Math.sin(g)) * e); w.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const a = awal + i * K + k, b = awal + i * K + (k + 1) % K; f.push(a, b, b + K, a, b + K, a + K); }
  }
  const o = new Mesh(geometri(v, f, w), bahan.benang); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
