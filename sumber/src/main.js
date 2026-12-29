// TEXCOVA: panggung diam, gulir hanya menggerakkan adegan 3D dan mengganti teks.
import { Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Mesh, NeutralToneMapping, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShadowMaterial, VSMShadowMap, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { acak, campur, halus, jepit, rad } from './alat.js';
import { bahan, helai, potongKain } from './bahan.js';
import { buatBenang, buatBenda } from './benda.js';
import { BAB, SEL, buatFormasi, gerakSel } from './formasi.js';

const akarHtml = document.documentElement, cerita = document.getElementById('cerita'), bagian = [...document.querySelectorAll('.bab')], K = bagian.length;
const tenang = matchMedia('(prefers-reduced-motion: reduce)'), kecil = matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)');
akarHtml.classList.add('jalan');
// Nama bab dipindah dari id supaya browser tidak ikut menggulir sendiri saat alamat memakai #bab
bagian.forEach(b => { b.dataset.nama = b.id; b.id = `bab-${b.id}`; });
const cariBab = hash => bagian.findIndex(b => b.dataset.nama === hash.slice(1));

// ---------- gulir ----------
let langkah = 1, aktif = -1;
const sasaran = () => jepit(scrollY / langkah, 0, K - 1);
function ukurCerita() { langkah = innerHeight * (kecil.matches ? .8 : .9); cerita.style.height = `${langkah * (K - 1) + innerHeight}px`; }
// Gulir berbasis waktu: selalu sampai dalam 1 sampai 2 detik, juga di perangkat lambat. Berhenti kalau pengguna menggulir sendiri.
let jalanKe = 0;
const berhenti = () => { cancelAnimationFrame(jalanKe); jalanKe = 0; };
for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, berhenti, { passive: true });
function ke(i, langsung) {
  berhenti(); const dari = scrollY, tuju = Math.round(i * langkah), lompat = y => scrollTo({ top: y, behavior: 'instant' });
  if (langsung || tenang.matches) return lompat(tuju);
  const mulai = performance.now(), lama = Math.min(2000, 850 + Math.abs(tuju - dari) / langkah * 110);
  const maju = kini => { const t = jepit((kini - mulai) / lama); lompat(campur(dari, tuju, halus(t))); jalanKe = t < 1 ? requestAnimationFrame(maju) : 0; };
  jalanKe = requestAnimationFrame(maju);
}
function gantiTeks(i) {
  if (i === aktif) return; aktif = i;
  bagian.forEach((b, j) => { b.classList.toggle('aktif', j === i); b.classList.toggle('lewat', j < i); });
  const g = bagian[i].dataset.grup; akarHtml.dataset.grup = g;
  document.querySelectorAll('[data-ke]').forEach(a => { const s = a.dataset.ke === g || a.getAttribute('href') === `#${bagian[i].dataset.nama}`; s ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const i = cariBab(a.hash); if (i < 0) return;
  e.preventDefault(); history.replaceState(null, '', a.hash); ke(i); if (a.classList.contains('lewati')) bagian[i].focus({ preventScroll: true });
});
bagian.forEach((b, i) => b.addEventListener('focusin', () => { if (i !== aktif) ke(i, true); }));

// ---------- adegan ----------
function adegan() {
  const kanvas = document.getElementById('kanvas'), ringan = kecil.matches || (navigator.hardwareConcurrency || 8) < 6;
  const R = new WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = VSMShadowMap; let rasio = Math.min(devicePixelRatio, ringan ? 1.75 : 2); R.setPixelRatio(rasio);
  const S = new Scene(), P = new PMREMGenerator(R); S.environment = P.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .3; P.dispose();
  const kamera = new PerspectiveCamera(24, 1, 1, 80), TINGGI = 10, JARAK = TINGGI / 2 / Math.tan(rad(12)); kamera.position.z = JARAK;
  S.add(new HemisphereLight('#FFFFFF', '#CFDAC6', .95));
  const matahari = new DirectionalLight('#FFF6E8', 2.35), C = matahari.shadow.camera; matahari.castShadow = true; matahari.shadow.mapSize.set(ringan ? 640 : 1536, ringan ? 640 : 1024); matahari.shadow.radius = ringan ? 9 : 17; matahari.shadow.blurSamples = ringan ? 12 : 22; matahari.shadow.bias = -.0006; matahari.shadow.normalBias = .03;
  C.bottom = -8; C.top = 8; C.near = 1; C.far = 44; S.add(matahari, matahari.target);
  const dinding = new Mesh(new PlaneGeometry(80, 50), new ShadowMaterial({ color: '#0B2A17', opacity: .17 })); dinding.receiveShadow = true; S.add(dinding);

  const panggung = new Group(), putar = new Group(), benda = buatBenda(); putar.add(benda); panggung.add(putar); S.add(panggung);
  const JARAK_BENANG = 5, benang = buatBenang(JARAK_BENANG, K), wadahBenang = new Group(); wadahBenang.add(benang); S.add(wadahBenang);

  // Potongan kain: tiga bentuk kain dan satu bentuk helai benang
  const N = ringan ? 2800 : 5200, F = buatFormasi(N, ringan), JENIS = 4, G = [0, 1, 2].map(i => potongKain(i, ringan ? 3 : 4)).concat(helai(ringan ? 2 : 3));
  const M = G.map((g, j) => { const m = new InstancedMesh(g, bahan.kain, Math.ceil((N - j) / JENIS)); m.instanceMatrix.setUsage(DynamicDrawUsage); m.instanceColor = new InstancedBufferAttribute(new Float32Array(m.count * 3), 3).setUsage(DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; putar.add(m); return m; });
  const r = acak(3), tunda = new Float32Array(N), lengkung = new Float32Array(N * 3), sumbu = new Float32Array(N * 3), LAMA = .55;
  for (let i = 0; i < N; i++) { tunda[i] = r() * (1 - LAMA); const a = r() * 6.283, d = .5 + r() * 2.1; lengkung.set([Math.cos(a) * d, Math.sin(a) * d, .4 + r() * 2.4], i * 3); const b = r() * 6.283, c = r() * 2 - 1, s = Math.sqrt(1 - c * c); sumbu.set([Math.cos(b) * s, Math.sin(b) * s, c], i * 3); }

  const o1 = new Float32Array(8), o2 = new Float32Array(8);
  function tempat(f, S, i, o) {
    const h = S[f.c[i]], a = f.p[i * 3] * h.s.x, b = f.p[i * 3 + 1] * h.s.y, c = f.p[i * 3 + 2] * h.s.z, { x, y, z, w } = h.q, tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
    o[0] = a + w * tx + y * tz - z * ty + h.p.x; o[1] = b + w * ty + z * tx - x * tz + h.p.y; o[2] = c + w * tz + x * ty - y * tx + h.p.z;
    const p = f.q[i * 4], q = f.q[i * 4 + 1], s = f.q[i * 4 + 2], u = f.q[i * 4 + 3];
    o[3] = w * p + x * u + y * s - z * q; o[4] = w * q - x * s + y * u + z * p; o[5] = w * s + x * q - y * p + z * u; o[6] = w * u - x * p - y * q - z * s; o[7] = f.s[i];
  }
  let warnaTerakhir = -1;
  function susunKain(m) {
    const a = Math.min(Math.floor(m), F.length - 2), t0 = m - a, A = F[a], B = F[a + 1], SA = SEL[a], SB = SEL[a + 1], ubahWarna = m !== warnaTerakhir; warnaTerakhir = m;
    for (let i = 0; i < N; i++) {
      const t = halus((t0 - tunda[i]) / LAMA), e = M[i % JENIS].instanceMatrix.array, j = (i / JENIS | 0) * 16; let o = o1;
      if (t <= 0) tempat(A, SA, i, o1); else if (t >= 1) tempat(B, SB, i, o1);
      else {
        tempat(A, SA, i, o1); tempat(B, SB, i, o2); const d = o1[3] * o2[3] + o1[4] * o2[4] + o1[5] * o2[5] + o1[6] * o2[6] < 0 ? -1 : 1, l = Math.sin(Math.PI * t);
        for (let k = 0; k < 3; k++) o1[k] += (o2[k] - o1[k]) * t + lengkung[i * 3 + k] * l;
        let x = o1[3] + (o2[3] * d - o1[3]) * t, y = o1[4] + (o2[4] * d - o1[4]) * t, z = o1[5] + (o2[5] * d - o1[5]) * t, w = o1[6] + (o2[6] * d - o1[6]) * t; const n = 1 / Math.hypot(x, y, z, w) || 1; x *= n; y *= n; z *= n; w *= n;
        const g = Math.PI * t, s = Math.sin(g), c = Math.cos(g), p = sumbu[i * 3] * s, q = sumbu[i * 3 + 1] * s, u = sumbu[i * 3 + 2] * s;   // satu putaran penuh selama terbang
        o1[3] = c * x + p * w + q * z - u * y; o1[4] = c * y - p * z + q * w + u * x; o1[5] = c * z + p * y - q * x + u * w; o1[6] = c * w - p * x - q * y - u * z; o1[7] += (o2[7] - o1[7]) * t; o1[7] = o1[7] * (1 - l) + Math.max(o1[7], .13) * l;
      }
      const x = o[3], y = o[4], z = o[5], w = o[6], s = o[7];
      e[j] = (1 - 2 * (y * y + z * z)) * s; e[j + 1] = 2 * (x * y + z * w) * s; e[j + 2] = 2 * (x * z - y * w) * s; e[j + 4] = 2 * (x * y - z * w) * s; e[j + 5] = (1 - 2 * (x * x + z * z)) * s; e[j + 6] = 2 * (y * z + x * w) * s; e[j + 8] = 2 * (x * z + y * w) * s; e[j + 9] = 2 * (y * z - x * w) * s; e[j + 10] = (1 - 2 * (x * x + y * y)) * s; e[j + 12] = o[0]; e[j + 13] = o[1]; e[j + 14] = o[2]; e[j + 15] = 1;
      if (ubahWarna) { const c = M[i % JENIS].instanceColor.array, q = (i / JENIS | 0) * 3; for (let k = 0; k < 3; k++) c[q + k] = A.w[i * 3 + k] + (B.w[i * 3 + k] - A.w[i * 3 + k]) * t; }
    }
    for (const m of M) { m.instanceMatrix.needsUpdate = true; if (ubahWarna) m.instanceColor.needsUpdate = true; }
  }

  // Arah pandang, ayunan saat digulir, dan ukuran tiap bab: [miring, putar, ayun, lebar, tinggi]
  const POSE = []; const pose = (k, ...a) => { POSE[BAB[k]] = a; };
  pose('sebar', 0, -.5, 0, 6.4, 7.2); pose('logo', .04, -.16, .75, 6.4, 7.2); pose('limbah', 0, 0, .3, 6.8, 6.8); pose('kubus', 0, 0, .16, 7.8, 5.6); pose('pilah', 0, 0, .3, 7.8, 6.6); pose('aduk', .1, 0, .3, 7.2, 6.6); pose('tekan', .22, -.38, .5, 8, 6.4);
  pose('fold', .09, -.14, .5, 7.6, 7); pose('hanging', .07, -.26, .5, 8.8, 7.6); pose('geometric', .07, -.34, .9, 5.8, 7); pose('expo', .08, .12, .45, 8.6, 6.8); pose('lapis', .1, -.86, .7, 7.6, 7); pose('tim', 0, 0, .1, 9, 9); pose('ajak', .04, -.16, .75, 6.4, 7.2);

  let W = 10, bidang;
  function ukur() {
    const w = kanvas.clientWidth, h = kanvas.clientHeight; R.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); W = TINGGI * w / h;
    bidang = kecil.matches ? { x: 0, y: -1.75, w: W * .9, h: 4.9, benang: .62, yb: -4.05 } : { x: W * .235, y: -.25, w: W * .5, h: 7.4, benang: 1, yb: -3.7 };
    // Kamera bayangan menutup lebar layar supaya bayangan benang tidak terpotong
    C.right = W / 2 - bidang.x + 3; C.left = -W / 2 - bidang.x - 2; C.updateProjectionMatrix();
  }
  const penunjuk = { x: 0, y: 0, hx: 0, hy: 0 }; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { penunjuk.x = e.clientX / innerWidth - .5; penunjuk.y = e.clientY / innerHeight - .5; } }, { passive: true });

  let s = sasaran(), pembuka = s > .05 || tenang.matches ? 1 : 0, lama = performance.now(), jam = 0, rata = 16, cek = 0, hemat = false, bingkai = 0;
  // Datar di sekitar tiap bab, jadi adegan seperti berhenti sebentar sebelum berubah
  const datar = v => { const i = Math.floor(v); return i + jepit((v - i - .2) / .6); };
  let antre = 0;
  function gambar(kini) {
    const mulai = UJI ? performance.now() : 0; cancelAnimationFrame(antre); antre = requestAnimationFrame(gambar); const dt = Math.min(.05, (kini - lama) / 1000), asli = kini - lama; lama = kini; if (document.hidden) return;
    const diam = tenang.matches; if (!diam) jam += dt;
    s = diam ? Math.round(sasaran()) : s + (sasaran() - s) * (1 - Math.exp(-dt * 6.5)); if (pembuka < 1) pembuka = Math.min(1, pembuka + dt / 2.1);
    const m = Math.max(0, datar(s) + pembuka), lokal = k => k === 0 ? 0 : s + 1 - k; gantiTeks(Math.round(s));
    const a = Math.min(Math.floor(m), F.length - 2), t = halus(m - a), p = POSE[a], q = POSE[a + 1], la = jepit(lokal(a), -1, 1), lb = jepit(lokal(a + 1), -1, 1);
    penunjuk.hx += (penunjuk.x - penunjuk.hx) * .05; penunjuk.hy += (penunjuk.y - penunjuk.hy) * .05;
    putar.rotation.set(campur(p[0], q[0], t) + (diam ? 0 : penunjuk.hy * .1), campur(p[1] + p[2] * la, q[1] + q[2] * lb, t) + (diam ? 0 : penunjuk.hx * .16 + Math.sin(jam * .5) * .025), 0);
    const besar = k => Math.min(1, bidang.w / k[3], bidang.h * (kecil.matches && k === POSE[BAB.ajak] ? .74 : kecil.matches && k === POSE[BAB.lapis] ? .84 : 1) / k[4]), turun = k => kecil.matches ? k === POSE[BAB.ajak] ? .75 : k === POSE[BAB.lapis] ? -.35 : 0 : 0, z = campur(besar(p), besar(q), t); panggung.scale.setScalar(z); panggung.position.set(bidang.x, bidang.y + campur(turun(p), turun(q), t) + (diam ? 0 : Math.sin(jam * .8) * .05), 0);
    dinding.position.z = -3.3 * z; matahari.target.position.copy(panggung.position); matahari.position.copy(panggung.position); matahari.position.x -= 5; matahari.position.y += 7.4; matahari.position.z += 15.5;
    benang.position.x = -s * JARAK_BENANG; wadahBenang.scale.setScalar(bidang.benang); const rendah = k => kecil.matches ? k === POSE[BAB.ajak] ? 1.1 : k === POSE[BAB.tim] ? -.5 : 0 : k === POSE[BAB.lapis] || k === POSE[BAB.tim] ? -.72 : 0; wadahBenang.position.set(bidang.x, bidang.yb + campur(rendah(p), rendah(q), t), -1.6 * z);
    gerakSel(a, lokal(a), jam); gerakSel(a + 1, lokal(a + 1), jam); benda.userData.perbarui(m, lokal, jam); susunKain(m);
    // Di perangkat lambat bayangan dihitung selang satu bingkai
    R.shadowMap.autoUpdate = !hemat; if (hemat) R.shadowMap.needsUpdate = bingkai++ % 2 === 0; R.render(S, kamera);
    if (UJI) window.js = (window.js || 0) * .9 + (performance.now() - mulai) * .1;
    if (asli < 200) rata += (asli - rata) * .04; if (++cek > 90 && rata > 19 && !hemat) { hemat = true; cek = 0; } else if (cek > 90 && rata > 25 && rasio > 1) { rasio = Math.max(1, rasio * .75); R.setPixelRatio(rasio); ukur(); cek = 0; }
  }
  if (UJI) window.uji = v => { scrollTo({ top: v * langkah, behavior: 'instant' }); s = v; pembuka = 1; lama = performance.now(); gambar(lama + 16); return new Promise(ok => setTimeout(() => ok({ v, s, js: +window.js.toFixed(1), hemat, rasio, rata: Math.round(rata), segitiga: R.info.render.triangles }), 900)); };
  ukur(); new ResizeObserver(ukur).observe(kanvas); requestAnimationFrame(t => { lama = t; gambar(t); akarHtml.classList.add('siap'); });
}

// Bilah alamat ponsel mengubah tinggi layar saat digulir; hanya perubahan lebar atau tinggi yang besar yang dihitung ulang.
let lebarLama = innerWidth, tinggiLama = innerHeight;
ukurCerita(); addEventListener('resize', () => { if (innerWidth === lebarLama && Math.abs(innerHeight - tinggiLama) < 160) return; lebarLama = innerWidth; tinggiLama = innerHeight; const i = sasaran(); ukurCerita(); scrollTo({ top: i * langkah, behavior: 'instant' }); });
const awal = cariBab(location.hash); if (awal > 0) { history.scrollRestoration = 'manual'; ke(awal, true); }
addEventListener('hashchange', () => { const i = cariBab(location.hash); if (i >= 0) ke(i); });
gantiTeks(Math.round(sasaran()));
try { adegan(); } catch (e) {
  // Tanpa WebGL halaman tetap terbaca: teks berganti mengikuti gulir, logo diam menggantikan adegan 3D.
  console.warn('3D tidak tersedia', e); akarHtml.classList.add('siap', 'tanpa-3d'); addEventListener('scroll', () => gantiTeks(Math.round(sasaran())), { passive: true });
}
