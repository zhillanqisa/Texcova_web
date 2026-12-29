"""Ambil bentuk logo, huruf, logo, dan foto tim dari folder Instagram TEXCOVA. Jalankan: python siapkan_aset.py"""
import json, os
import numpy as np
from PIL import Image
SINI = os.path.dirname(os.path.abspath(__file__)); IG = os.path.join(SINI, '..', '..', 'Instagram TEXCOVA', 'sumber'); ASET = os.path.join(SINI, '..', 'aset')

# ---------- garis luar logo, rumus sama dengan alat3d.py ----------
def bez(p0, p1, p2, p3, n=14): return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3)) for t in np.linspace(0, 1, n)]
def sudut(P, r=13, n=8):
    o = []; P = [np.array(p, float) for p in P]
    for i, p in enumerate(P):
        a = P[i - 1] - p; b = P[(i + 1) % len(P)] - p; q0 = p + a / np.linalg.norm(a) * r; q1 = p + b / np.linalg.norm(b) * r
        for t in np.linspace(0, 1, n): x = q0 + (p - q0) * t; y = p + (q1 - p) * t; o.append(tuple(x + (y - x) * t))
    return o
def halus(P, sg=5, n=170):
    P = np.array(P); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[P, P[:1]], axis=0), axis=1))]; t = np.linspace(0, d[-1], 420, endpoint=False); Q = np.r_[P, P[:1]]
    q = np.c_[np.interp(t, d, Q[:, 0]), np.interp(t, d, Q[:, 1])]; k = np.exp(-.5 * (np.arange(-20, 21) / (sg * 420 / d[-1])) ** 2); k /= k.sum()
    q = np.c_[[np.convolve(np.r_[q[-20:, i], q[:, i], q[:20, i]], k, 'valid') for i in (0, 1)]].T
    return [tuple(q[int(i)]) for i in np.linspace(0, 420, n, endpoint=False)]
J = json.load(open(os.path.join(IG, 'bentuk.json')))
B = dict(
    tekstil=sudut([(396, 341), (571, 443), (571, 770), (396, 665)]),
    muda=sudut([(511, 214), (709, 368), (709, 517), (511, 360)], 14)[:16] + bez((709, 382), (709, 420), (709, 480), (709, 517), 6)[1:] + bez((709, 517), (686, 452), (645, 428), (590, 404))[1:] + bez((590, 404), (548, 386), (511, 372), (511, 338))[1:],
    tua=[(569, 437)] + bez((569, 437), (640, 470), (706, 520), (706, 612))[1:] + sudut([(706, 612), (706, 787), (581, 712), (581, 520)], 10)[8:24] + bez((581, 520), (581, 480), (580, 455), (569, 437))[1:-1],
    komposit=halus(J[2], 4), daun=halus(J[3], 1.6))
C = (625, 502)
os.makedirs(ASET, exist_ok=True)
with open(os.path.join(SINI, 'src', 'bentuk.js'), 'w') as f:
    f.write('// Dibuat oleh siapkan_aset.py dari garis luar logo. Satuan: 100 piksel logo, pusat di tengah lambang.\n')
    for k, P in B.items(): f.write(f'export const {k} = {json.dumps([[round((x - C[0]) / 100, 3), round((C[1] - y) / 100, 3)] for x, y in P])};\n')

# ---------- huruf ----------
from fontTools.ttLib import TTFont
for n in ('regular', 'semibold'): t = TTFont(os.path.join(IG, 'font', f'archivo-{n}.ttf')); t.flavor = 'woff'; t.save(os.path.join(ASET, f'archivo-{n}.woff'))

# ---------- logo dan foto ----------
def simpan(a, b, h):
    i = Image.open(os.path.join(IG, a)).convert('RGBA'); i = i.crop(i.getchannel('A').getbbox()); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS); i.save(os.path.join(ASET, b), quality=88, method=6); print(b, i.size, os.path.getsize(os.path.join(ASET, b)) // 1024, 'KB')
simpan('logo/texcova.png', 'texcova.webp', 220); simpan('logo/danantara.png', 'danantara.webp', 96); simpan('logo/bumi-berseru-fest.png', 'bumi-berseru-fest.webp', 120); simpan('logo/telkom-sustainability.png', 'telkom-sustainability.webp', 130)
for n in ('ketua', 'anggota1', 'anggota2', 'anggota3'): Image.open(os.path.join(SINI, 'foto', f'{n}.png')).save(os.path.join(ASET, f'tim-{n}.webp'), quality=88, method=6)   # foto baru, latar sudah dihapus
i = Image.open(os.path.join(IG, 'logo/texcova-lambang.png')).convert('RGBA'); s = max(i.size); k = Image.new('RGBA', (s, s)); k.paste(i, ((s - i.width) // 2, (s - i.height) // 2)); k.resize((128, 128), Image.LANCZOS).save(os.path.join(ASET, 'ikon.png'))
