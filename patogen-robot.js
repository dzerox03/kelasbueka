/* Latihan Detektif Patogen dengan robot: pengganti server di perangkat, dengan aturan yang sama seperti pato_aksi di database.
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_PATOGEN (index.html) dan di sw.js. */
function mulaiRobot_(peran){
  const nama = ['Nila', 'Daun', 'Kunyit', 'Anggur', 'Laut', 'Jingga'].map(x => x + ' (robot)'), acakan = acak_([1, 2, 3, 4, 5, 6, 7].filter(n => n !== 1)), lain = ['patogen', 'detektif', 'sel'].filter(p => p !== peran || p === 'sel');
  const D = { t: 0, fase: 'main', ronde: 0, mulai: 0, sampai: 0, toksin: 0, sudah: [], chat: [], id: 0, acara: [], jam: 1, pemain: [1, 2, 3, 4, 5, 6, 7].map(n => ({ n: n, nama: n === 1 ? S.user.nama || 'Kamu' : nama[n - 2], peran: 'sel', hidup: true, temuan: [], curiga: {}, skor: 0, periksa: 0, siap: 0, siapToksin: 0, tunggu: 0,
    tugas: acak_([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4).map(t => ({ t: t, ok: false })) })) };
  D.aku = D.pemain[0]; D.aku.peran = peran; lain.filter(p => p !== 'sel').forEach((p, i) => { D.pemain[acakan[i] - 1].peran = p; });
  rondeRobot_(D);
  const srv = { sinkron: G => { D.aku.x = G.p.x; D.aku.y = G.p.y; langkahRobot_(D); return Promise.resolve(lihatRobot_(D)); }, aksi: (a, d) => { if (d) { D.aku.x = d.x; D.aku.y = d.y; } try { aksiRobot_(D, D.aku, a, d || {}); return Promise.resolve(lihatRobot_(D)); } catch (e) { return Promise.reject(e); } } };
  D.kini = performance.now(); mulaiPato_(srv, lihatRobot_(D), true);
}
const hidupRobot_ = D => D.pemain.filter(p => p.hidup);
function rondeRobot_(D){
  D.fase = 'main'; D.ronde++; D.mulai = D.t; D.rapat = D.hasil = null; D.toksin = 0;
  D.pemain.forEach(p => { p.x = 1000 + 330 * Math.cos(p.n * .5236); p.y = 740 + 270 * Math.sin(p.n * .5236); p.mayat = null; p.suara = p.diagnosis = null; p.siap = D.t + 20; p.siapToksin = D.t + 25; p.tuju = null; p.lapor = 0; p.tunggu = Math.random() * 2; });
}
function lihatRobot_(D){
  const a = D.aku, awas = !a.hidup || D.fase === 'selesai', ms = t => Math.max(0, (t - D.t) * 1000), kuis = D.pemain.filter(p => p.peran !== 'patogen').flatMap(p => p.tugas);
  return JSON.parse(JSON.stringify({ kode: 'LATIHAN', fase: D.fase, ronde: D.ronde, ke: 1, topik: S.topikGame || 'semua', n: 1, tuan: 1, jam: ++D.jam, sisa: ms(D.sampai), lewat: (D.t - D.mulai) * 1000,
    pemain: D.pemain.map(p => ({ n: p.n, nama: p.nama, k: false, h: p.hidup || (!!p.mayat && !awas), s: p.suara !== null, x: p.hidup || awas ? p.x : undefined, y: p.hidup || awas ? p.y : undefined, p: p === a || p.buka || D.fase === 'selesai' ? p.peran : undefined, skor: p.skor })),
    mayat: D.pemain.filter(p => p.mayat).map(p => ({ n: p.n, x: p.mayat.x, y: p.mayat.y, t: p.mayat.t })), maju: Math.round(kuis.filter(t => t.ok).length / kuis.length * 100), toksin: ms(D.toksin),
    saya: { peran: a.peran, hidup: a.hidup, tugas: a.tugas, siap: ms(a.siap), siapToksin: ms(a.siapToksin), darurat: !!a.darurat, periksa: a.periksa === D.ronde, temuan: a.temuan, suara: a.suara, diagnosis: a.diagnosis, skor: a.skor }, rapat: D.rapat, hasil: D.hasil, akhir: D.akhir, chat: D.chat }));
}
function pemenangRobot_(D){
  const h = hidupRobot_(D), pato = h.filter(p => p.peran === 'patogen').length;
  return !pato ? 'sel' : pato >= h.length - pato ? 'patogen' : D.pemain.every(p => p.peran === 'patogen' || p.tugas.every(t => t.ok)) ? 'tugas' : null;
}
function cekRobot_(D){ const s = pemenangRobot_(D); if (!s) return false; D.fase = 'selesai'; D.akhir = { menang: s === 'patogen' ? s : 'sel', sebab: s }; D.pemain.forEach(p => { if ((p.peran === 'patogen') === (s === 'patogen')) p.skor += 50; }); return true; }
function aksiRobot_(D, m, a, d){
  const q = D.pemain[d.n - 1], gagal = t => { throw new Error(t); }, jauh = o => Math.hypot(o.x - m.x, o.y - m.y) > 340;
  if (a === 'keluar') return;
  if (a === 'tugas') { const t = m.tugas.find(x => x.t === d.t && !x.ok); if (m.peran === 'patogen') m.siap -= 5; else if (t) { t.ok = true; m.skor += 10; } cekRobot_(D); }
  if (a === 'infeksi') {
    if (m.siap > D.t + .5) gagal('Belum siap menginfeksi.'); if (!q.hidup || jauh(q)) gagal('Sasaran sudah menjauh.');
    const p = {}; q.hidup = false; hidupRobot_(D).forEach(x => p[x.n] = tempatPato_(x.x, x.y)); q.mayat = { x: q.x, y: q.y, t: tempatPato_(q.x, q.y), p: p, w: D.t }; m.siap = D.t + 30; m.skor += 15;
    // robot yang melihat langsung kejadiannya mengingat pelakunya
    hidupRobot_(D).forEach(x => { if (x !== m && p[x.n] === q.mayat.t && (q.mayat.t >= 0 || Math.hypot(x.x - q.x, x.y - q.y) < 300)) x.curiga[m.n] = (x.curiga[m.n] || 0) + 5; }); cekRobot_(D);
  }
  if (a === 'toksin') { if (m.siapToksin > D.t + .5) gagal('Toksin belum siap.'); m.siapToksin = D.t + 70; D.toksin = D.t + 20; }
  if (a === 'periksa') { if (!q.hidup || jauh(q)) gagal('Sasaran sudah menjauh.'); m.periksa = D.ronde; const asing = q.peran === 'patogen'; m.temuan.push({ r: D.ronde, j: 'antigen', n: q.n, asing: asing }); m.curiga[q.n] = asing ? 20 : -20; }
  if (a === 'lapor' || a === 'darurat') {
    if (a === 'darurat') { if (m.darurat) gagal('Kamu sudah memakai rapat daruratmu.'); m.darurat = true; }
    const korban = D.pemain.filter(p => p.mayat), j = a === 'lapor' ? q.mayat : korban.length ? korban.map(p => p.mayat).sort((x, y) => y.w - x.w)[0] : null, sisa = KASUS_PATOGEN.map((_, i) => i).filter(i => !D.sudah.includes(i)), kasus = acak_(sisa)[0]; D.sudah.push(kasus); if (D.sudah.length > 15) D.sudah = [];
    D.jejak = j; D.fase = 'rapat'; D.mulai = D.t; D.sampai = D.t + 120; D.toksin = 0; D.chat = []; D.rapat = { jenis: a, oleh: m.n, t: j ? j.t : null, kasus: kasus, korban: korban.map(p => p.n), pilihan: acak_([kasus].concat(acak_(KASUS_PATOGEN.map((_, i) => i).filter(i => i !== kasus)).slice(0, 3))) };
    D.pemain.forEach(p => { p.mayat = null; p.suara = p.diagnosis = null; }); rapatRobot_(D);
  }
  if (a === 'diagnosis' && m.hidup && m.diagnosis === null) {
    m.diagnosis = d.n; if (d.n !== D.rapat.kasus) return; m.skor += 10; const calon = D.jejak && m.peran !== 'patogen' ? acak_(hidupRobot_(D).filter(p => p !== m && D.jejak.p[p.n] !== undefined))[0] : null;
    if (calon) { const s = D.jejak.p[calon.n], b = acak_([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== s))[0]; m.temuan.push({ r: D.ronde, j: 'jejak', n: calon.n, a: Math.min(s, b), b: Math.max(s, b) }); }
  }
  if (a === 'pesan') {
    if (!m.hidup) gagal('Pemain yang sudah gugur tidak bisa ikut berdiskusi.'); D.chat.push({ id: ++D.id, n: m.n, isi: String(d.isi).slice(0, 160) }); if (D.chat.length > 80) D.chat.shift();
    if (m === D.aku) D.pemain.forEach(p => { if (p !== m && d.isi.toLowerCase().includes(p.nama.split(' ')[0].toLowerCase())) { const asing = /asing|curiga|patogen/i.test(d.isi), bukan = /tubuh sendiri|bukan/i.test(d.isi); D.pemain.forEach(x => { if (x !== m) x.curiga[p.n] = (x.curiga[p.n] || 0) + (bukan ? -2 : asing ? 2.5 : 0); }); } });
  }
  if (a === 'suara') { if (!m.hidup || m.suara !== null) return; if (D.t - D.mulai < 14) gagal('Diskusikan dulu buktinya.'); m.suara = d.n; if (hidupRobot_(D).every(p => p.suara !== null)) hitungRobot_(D); }
}
/** pendapat robot saat rapat: yang jujur membagikan jejak yang benar, patogen mengarang */
function rapatRobot_(D){
  let t = 4; const ucap = (p, isi) => { D.acara.push({ t: D.t + t, f: () => { if (D.fase === 'rapat' && p.hidup) aksiRobot_(D, p, 'pesan', { isi: isi() }); } }); t += 2.5 + Math.random() * 2; }; D.acara = [];
  const nm = n => D.pemain[n - 1].nama.split(' ')[0], tk = D.jejak ? D.jejak.t : null;
  acak_(hidupRobot_(D).filter(p => p !== D.aku)).forEach(p => {
    if (p.peran === 'patogen') { const s = acak_(hidupRobot_(D).filter(x => x !== p))[0]; if (Math.random() < .75) ucap(p, () => tk === null ? 'Aku dari tadi mengerjakan kuis.' : `Saat infeksi terjadi, ${nm(s.n)} ada di ${namaTempat_(tk)}. Mencurigakan!`); return; }
    const benar = Math.random() < .6; aksiRobot_(D, p, 'diagnosis', { n: benar ? D.rapat.kasus : D.rapat.pilihan.find(k => k !== D.rapat.kasus) });
    const x = p.temuan[p.temuan.length - 1];
    if (x && x.j === 'antigen' && x.asing) { ucap(p, () => `Aku sudah memeriksa ${nm(x.n)}: antigennya asing!`); D.pemain.forEach(o => { if (o !== p) o.curiga[x.n] = (o.curiga[x.n] || 0) + 3; }); return; }
    if (x && x.r === D.ronde && x.j === 'jejak') { const cocok = x.a === tk || x.b === tk; D.pemain.forEach(o => { o.curiga[x.n] = (o.curiga[x.n] || 0) + (cocok ? 1.6 : -.8); }); ucap(p, () => `Saat infeksi terjadi, ${nm(x.n)} ada di ${namaTempat_(x.a)} atau ${namaTempat_(x.b)}.${cocok ? ' Itu dekat tempat kejadian!' : ''}`); return; }
    const c = Object.keys(p.curiga).filter(n => p.curiga[n] >= 5 && D.pemain[n - 1].hidup)[0];
    if (c) ucap(p, () => `Aku melihat ${nm(+c)} di dekat korban!`); else if (Math.random() < .4) ucap(p, () => acak_(['Aku belum punya bukti kuat.', 'Siapa yang dekat dengan korban?', 'Coba sebutkan alibimu masing-masing.'])[0]);
  });
  acak_(hidupRobot_(D).filter(p => p !== D.aku)).forEach((p, i) => D.acara.push({ t: D.t + Math.max(20, t + 4) + i * 2.5, f: () => {
    if (D.fase !== 'rapat') return; const calon = hidupRobot_(D).filter(x => x !== p).map(x => [x.n, (p.curiga[x.n] || 0) + Math.random() * (p.peran === 'patogen' ? 3 : 1.2)]).sort((x, y) => y[1] - x[1])[0]; aksiRobot_(D, p, 'suara', { n: calon && calon[1] > 1.5 ? calon[0] : 0 });
  } }));
}
function hitungRobot_(D){
  const h = {}; let lewati = 0; const suara = D.pemain.filter(p => p.suara !== null).map(p => [p.n, p.suara]); suara.forEach(([, b]) => { if (b) h[b] = (h[b] || 0) + 1; else lewati++; });
  const top = Math.max(0, ...Object.values(h)), calon = Object.keys(h).filter(k => h[k] === top), n = top && calon.length === 1 && top > lewati ? +calon[0] : null; let pato = null;
  if (n) { const p = D.pemain[n - 1]; p.hidup = false; p.buka = true; pato = p.peran === 'patogen'; } D.pemain.forEach(p => { if (p.suara && p.peran !== 'patogen' && D.pemain[p.suara - 1].peran === 'patogen') p.skor += 20; });
  D.hasil = { n: n, pato: pato, seri: top > 0 && !n, suara: suara }; D.fase = 'hasil'; D.mulai = D.t; D.sampai = D.t + 9;
}
function langkahRobot_(D){
  const w = performance.now(), dt = Math.min(.5, (w - D.kini) / 1000); D.kini = w; D.t += dt;
  if (D.fase === 'rapat') { D.acara.filter(a => a.t <= D.t).forEach(a => { D.acara.splice(D.acara.indexOf(a), 1); a.f(); }); if (D.fase === 'rapat' && D.t >= D.sampai) hitungRobot_(D); return; }
  if (D.fase === 'hasil') { if (D.t >= D.sampai && !cekRobot_(D)) rondeRobot_(D); return; }
  if (D.fase !== 'main') return;
  const lihat = (a, b) => { const t = tempatPato_(a.x, a.y); return t === tempatPato_(b.x, b.y) && (t >= 0 || Math.hypot(a.x - b.x, a.y - b.y) < 320); };
  D.pemain.forEach(p => {
    if (p === D.aku || !p.hidup || D.fase !== 'main') return;
    const korban = D.pemain.find(x => x.mayat && lihat(p, x.mayat));
    if (korban && p.peran !== 'patogen') { if ((p.lapor += dt) > 1.2) { p.x = korban.mayat.x; p.y = korban.mayat.y; return aksiRobot_(D, p, 'lapor', { n: korban.n }); } } else p.lapor = 0;
    if (p.peran === 'patogen' && p.siap <= D.t) { const dekat = hidupRobot_(D).filter(x => x !== p && lihat(p, x)), s = dekat[0]; if (dekat.length === 1 && Math.hypot(s.x - p.x, s.y - p.y) < 130) { aksiRobot_(D, p, 'infeksi', { n: s.n }); p.tuju = null; p.tunggu = 0; return; } if (dekat.length === 1) { p.tuju = { x: s.x, y: s.y, t: -2 }; } }
    if (p.peran === 'patogen' && p.siapToksin <= D.t && Math.random() < dt * .03) aksiRobot_(D, p, 'toksin', {});
    if (p.peran === 'detektif' && p.periksa !== D.ronde) { const s = hidupRobot_(D).find(x => x !== p && p.curiga[x.n] === undefined && lihat(p, x) && Math.hypot(x.x - p.x, x.y - p.y) < 130); if (s) aksiRobot_(D, p, 'periksa', { n: s.n }); }
    if (p.tunggu > 0) { p.tunggu -= dt; if (p.tunggu <= 0 && p.tuju && p.tuju.kerja) { aksiRobot_(D, p, 'tugas', { t: p.tuju.t }); p.tuju = null; } return; }
    if (!p.tuju) { const sisa = p.tugas.filter(t => !t.ok), t = p.peran !== 'patogen' && sisa.length ? acak_(sisa)[0].t : Math.floor(Math.random() * 9), o = ORGANEL[t], a = Math.random() * 6.28, r = Math.random() * .55; p.tuju = { x: o.x + Math.cos(a) * o.rx * r, y: o.y + Math.sin(a) * o.ry * r, t: t, tugas: p.peran !== 'patogen' && sisa.length > 0 }; }
    const dx = p.tuju.x - p.x, dy = p.tuju.y - p.y, d = Math.hypot(dx, dy), l = 190 * dt;
    if (d <= l) { p.x = p.tuju.x; p.y = p.tuju.y; if (p.tuju.t < 0) { p.tuju = null; return; } p.tuju.kerja = p.tuju.tugas; p.tunggu = 9 + Math.random() * 9; if (!p.tuju.kerja) p.tuju = null; } else { p.x += dx / d * l; p.y += dy / d * l; dalamSel_(p); }
  });
}
