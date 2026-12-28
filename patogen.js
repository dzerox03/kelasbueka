/* Game Detektif Patogen: 4-12 siswa bermain bersama di dalam sebuah sel dengan kode ruang. Sel tubuh mengerjakan kuis di organel,
   patogen menyamar dan menginfeksi, lalu semua berdiskusi di rapat darurat dan memilih tersangka.
   Dimuat saat game dibuka, bersama imun-soal.js, patogen-soal.js, dan patogen-robot.js (latihan sendiri tanpa server).
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_PATOGEN (index.html) dan di sw.js.
   Aturannya dijalankan database (pato_buat, pato_gabung, pato_sinkron, pato_aksi); peran pemain lain tidak pernah dikirim ke HP.
   Bila aturan di database berubah, samakan patogen-robot.js. */
const PETA_L = 2000, PETA_T = 1500, LAJU_PATO = 235, DEKAT_PATO = 135, PANDANG_PATO = { sel: 340, patogen: 430, toksin: 165 };
const ORGANEL = [
  { nama: 'Nukleus', x: 1000, y: 740, rx: 215, ry: 170, w: '#8b5cf6', tugas: 'Salin pesan DNA' },
  { nama: 'Mitokondria', x: 420, y: 420, rx: 200, ry: 130, w: '#ea580c', tugas: 'Hasilkan ATP' },
  { nama: 'Ribosom', x: 980, y: 265, rx: 175, ry: 115, w: '#2563eb', tugas: 'Rakit protein' },
  { nama: 'Retikulum Endoplasma', x: 1560, y: 440, rx: 205, ry: 135, w: '#0d9488', tugas: 'Angkut protein' },
  { nama: 'Badan Golgi', x: 1660, y: 860, rx: 175, ry: 130, w: '#ca8a04', tugas: 'Kemas vesikel' },
  { nama: 'Lisosom', x: 1330, y: 1195, rx: 155, ry: 125, w: '#dc2626', tugas: 'Cerna zat asing' },
  { nama: 'Vakuola', x: 850, y: 1230, rx: 190, ry: 125, w: '#0284c7', tugas: 'Atur kadar air' },
  { nama: 'Sentrosom', x: 420, y: 1070, rx: 165, ry: 120, w: '#db2777', tugas: 'Bentuk benang spindel' },
  { nama: 'Peroksisom', x: 235, y: 745, rx: 135, ry: 115, w: '#65a30d', tugas: 'Netralkan racun' }
];
const WARNA_PATO = ['#f87171', '#60a5fa', '#4ade80', '#fbbf24', '#c084fc', '#22d3ee', '#fb923c', '#f472b6', '#a3e635', '#94a3b8', '#2dd4bf', '#d6a77a'];
const PERAN_PATO = {
  sel: { nama: 'Sel Tubuh', w: '#2563eb', ket: 'Kerjakan kuis di organel yang ditandai. Temukan patogen sebelum semua sel terinfeksi.' },
  detektif: { nama: 'Detektif', w: '#7c3aed', ket: 'Kamu sel dendritik. Sekali setiap ronde, dekati satu pemain dan periksa antigennya: milik tubuh atau asing.' },
  patogen: { nama: 'Patogen', w: '#dc2626', ket: 'Kamu menyamar. Infeksi sel saat tidak ada yang melihat, dan pura-pura mengerjakan kuis supaya tidak dicurigai.' }
};
const namaTempat_ = t => t < 0 ? 'Sitoplasma' : ORGANEL[t].nama;
const tempatPato_ = (x, y) => ORGANEL.findIndex(o => ((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2 < .86);
const jarakPato_ = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** titik tetap di dalam membran sel */
function dalamSel_(p){ const dx = (p.x - PETA_L / 2) / 945, dy = (p.y - PETA_T / 2) / 695, d = Math.hypot(dx, dy); if (d > 1) { p.x = PETA_L / 2 + dx / d * 945; p.y = PETA_T / 2 + dy / d * 695; } }

/* ---------- Ruang dan server ---------- */
const kunciRuang_ = () => 'pato_ruang_' + S.user.id;
const batasPato_ = p => Promise.race([p, new Promise((_, x) => setTimeout(() => x(Object.assign(new Error('Tidak bisa terhubung ke server. Periksa koneksi internet.'), { luring: true })), 10000))]);
const rpcPato_ = (fn, d) => batasPato_(rpc(fn, Object.assign({ p_token: S.user.token }, d)));
const srvPato_ = kode => ({
  // ruang tunggu dan rapat (isi chat): hanya bagian yang berubah yang dikirim server, G.dasar = keadaan lengkap dari sinkron sebelumnya.
  // saat bermain hampir semuanya selalu berubah, jadi sidiknya hanya menambah ukuran
  sinkron: async G => {
    if (!S.tanpaHemat && G.st.fase !== 'main') try {
      const minta = bedaMinta_(S.user.token, 'pato', { kode: kode, ronde: G.st.ronde, x: Math.round(G.p.x), y: Math.round(G.p.y), t: tempatPato_(G.p.x, G.p.y) }, G.dasar);
      G.dasar = await batasPato_(minta); return Object.assign({}, G.dasar.data);
    } catch (e) { if (!tanpaFungsi_(e)) throw e; S.tanpaHemat = true; }
    return rpcPato_('pato_sinkron', { p_kode: kode, p_ronde: G.st.ronde, p_x: G.p.x, p_y: G.p.y, p_t: tempatPato_(G.p.x, G.p.y) });
  },
  aksi: (a, d) => rpcPato_('pato_aksi', { p_kode: kode, p_aksi: a, p_data: d || {} })
});
function galatPato_(e){
  if (/SESI_HABIS/.test(e.message)) { S.game = null; keluar(true); return 'Sesi berakhir, silakan masuk lagi.'; }
  if (/PATO_KELUAR/.test(e.message)) { S.game = null; store(kunciRuang_(), null); pilihPato(); return 'Kamu sudah tidak ada di ruang itu.'; }
  if (DEMO || tanpaFungsi_(e)) return 'Main bersama belum diaktifkan. Kamu tetap bisa berlatih dengan robot.';
  return e.message;
}
async function masukRuang_(fn, d){
  if (S.patoSibuk) return; S.patoSibuk = true; const langkah = LANGKAH;
  try {
    if (DEMO) throw new Error('');
    const st = await rpcPato_(fn, d); if (langkah !== LANGKAH || document.body.dataset.game !== 'patogen') return;
    store(kunciRuang_(), st.kode); S.undangPato = ''; mulaiPato_(srvPato_(st.kode), st);
  } catch (e) { toast(galatPato_(e), true); }
  finally { S.patoSibuk = false; }
}
function mulaiPato_(srv, st, lokal){
  const G = S.game = { jenis: 'patogen', srv: srv, lokal: !!lokal, t: 0, w: 0, p: { x: 1000, y: 990, arah: 1 }, rupa: {}, tombol: {}, layar: '', gagal: [], soal: {}, st: { jam: 0, ronde: -1 }, waktu: performance.now() };
  terimaPato_(G, st); detakPato_(G); return G;
}
async function detakPato_(G){
  if (S.game !== G) return;
  try { const st = await G.srv.sinkron(G); if (S.game !== G) return; G.putus = 0; terimaPato_(G, st); }
  catch (e) { if (S.game !== G) return; if (e.luring) { G.putus = (G.putus || 0) + 1; sinyalPato_(G); } else { toast(galatPato_(e), true); if (S.game !== G) return; } }
  setTimeout(() => detakPato_(G), G.lokal ? 200 : document.hidden ? 3000 : G.st.fase === 'main' ? 1000 : 2000);
}
async function aksiPato_(a, d){
  const G = S.game; if (!G || G.jenis !== 'patogen') return false;
  try {
    const st = await G.srv.aksi(a, Object.assign({ ronde: G.st.ronde, x: Math.round(G.p.x), y: Math.round(G.p.y), di: tempatPato_(G.p.x, G.p.y) }, d));
    if (S.game === G && st.kode) terimaPato_(G, st); return true;
  } catch (e) { if (S.game === G) toast(galatPato_(e), true); return false; }
}
const sisaPato_ = (G, ms) => Math.max(0, (ms || 0) - (performance.now() - G.waktu));
const detikPato_ = (G, ms) => Math.ceil(sisaPato_(G, ms) / 1000);
const akuPato_ = G => G.st.pemain.find(p => p.n === G.st.n);
const pemainPato_ = (G, n) => G.st.pemain.find(p => p.n === n) || { n: n, nama: 'Pemain' };
/** nama depan; bila sama dengan pemain lain, ditambah huruf awal nama berikutnya */
function panggilPato_(G, n){
  const p = pemainPato_(G, n), k = p.nama.split(' '), kembar = G.st.pemain.some(x => x.n !== n && x.nama.split(' ')[0] === k[0]);
  return k[0] + (kembar ? ' ' + (k[1] ? k[1][0] + '.' : n) : '');
}
/** keadaan terbaru dari server; jawaban yang datang terlambat diabaikan */
function terimaPato_(G, st){
  if (st.jam < G.st.jam) return;
  const lama = G.st, ganti = lama.fase !== st.fase || lama.ronde !== st.ronde || lama.ke !== st.ke;
  G.st = st; G.waktu = performance.now();
  if (st.fase === 'main' && (lama.ronde !== st.ronde || lama.ke !== st.ke)) { const a = akuPato_(G); G.p.x = a.x === undefined ? 1000 : a.x; G.p.y = a.y === undefined ? 990 : a.y; G.rupa = {}; G.kuis = null; }
  st.pemain.forEach(p => {
    if (p.x === undefined || p.x === null || p.k) { delete G.rupa[p.n]; return; }
    const r = G.rupa[p.n], jauh = r && Math.hypot(p.x - r.x, p.y - r.y);
    if (!r || jauh > 700) G.rupa[p.n] = { x: p.x, y: p.y, tx: p.x, ty: p.y, v: 0, arah: 1 }; else { r.tx = p.x; r.ty = p.y; r.v = jauh / (G.lokal ? .22 : 1.2); }
  });
  if (ganti) return layarPato_(G, lama);
  if (st.fase === 'lobi') lobiPato_(G); else if (st.fase === 'rapat') segarRapat_(G); else if (st.fase === 'selesai') { if (lama.tuan !== st.tuan) layarPato_(G, lama); }
  else if (st.fase === 'main' && lama.saya && lama.saya.hidup && !st.saya.hidup) gugurPato_(G);
  sinyalPato_(G);
}
function sinyalPato_(G){ const el = $('#ptSinyal'); if (el) el.hidden = !(G.putus > 1); }

/* ---------- Halaman awal ---------- */
function pilihPato(){
  S.game = null;
  const kode = load(kunciRuang_()), undang = S.undangPato || '';
  main.innerHTML = `<div class="g-tebak g-pato">${kepalaGame_('Detektif Patogen', 'Main bersama teman', '#6d28d9')}
    <div class="card pt-awal"><canvas id="ptHias" width="640" height="220" aria-hidden="true"></canvas>
      <p>Di antara kalian ada <b>patogen</b> yang menyamar. Kerjakan kuis, kumpulkan bukti, lalu temukan pelakunya!</p>
      ${kode && !undang ? `<button class="btn pt-lebar" onclick="act.patoGabung('${esc(kode)}')">Kembali ke ruang ${esc(kode)}</button>` : ''}
      <form class="pt-kode" onsubmit="event.preventDefault();act.patoGabung($('#ptKode').value)"><label for="ptKode">Punya kode dari teman?</label><div><input id="ptKode" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KODE" value="${esc(undang)}"><button class="btn">Gabung</button></div></form>
      <button class="btn ${undang ? 'sec' : ''} pt-lebar" onclick="act.patoBuat()">Buat ruang baru</button></div>
    <div class="card"><h2>Latihan sendiri</h2><p class="small muted">Bermain dengan enam robot untuk mengenal aturannya. Tidak menambah skor.</p>
      <div class="pt-peran">${Object.keys(PERAN_PATO).map(k => `<button class="btn sec" onclick="act.patoLatihan('${k}')">Jadi ${PERAN_PATO[k].nama}</button>`).join('')}</div></div>
    <div class="card"><h2>Cara bermain</h2><ul class="pt-cara">
      <li><b>Sel Tubuh</b> menang bila semua kuis selesai atau semua patogen dikeluarkan.</li>
      <li><b>Patogen</b> menang bila jumlahnya sama dengan sel yang tersisa.</li>
      <li><b>Detektif</b> ada mulai 5 pemain, dan bisa memeriksa antigen satu pemain setiap ronde.</li>
      <li>Menemukan sel terinfeksi? Tekan <b>Lapor</b>. Curiga? Panggil <b>rapat darurat</b> dari Nukleus.</li>
      <li>Di rapat, tebak patogen dari hasil laboratorium. Jawaban yang benar memberimu <b>temuan</b> untuk dibagikan dalam diskusi.</li>
      <li>Perlu 4 sampai 12 pemain. Mulai 8 pemain ada dua patogen.</li></ul></div></div>`;
  const c = $('#ptHias').getContext('2d'), g = c.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#312e81'); g.addColorStop(1, '#6d28d9'); c.fillStyle = g; c.fillRect(0, 0, 640, 220);
  [[90, 60, 34], [560, 50, 26], [330, 40, 18], [470, 185, 22], [200, 195, 16]].forEach(([x, y, r]) => { c.globalAlpha = .3; bola_(c, x, y, r, '#a78bfa'); }); c.globalAlpha = 1;
  [[1, 110, 128], [2, 215, 118], [4, 425, 118], [3, 530, 128]].forEach(([n, x, y]) => gambarPemain_(c, n, x, y, 46, 1, {}));
  gambarPemain_(c, 5, 320, 112, 56, 1, { patogen: true });
}

/* ---------- Pergantian layar ---------- */
function layarPato_(G, lama){
  const st = G.st; G.layar = st.fase; G.kunci = ''; setCrumb('Game'); window.scrollTo(0, 0);
  if (st.fase === 'lobi') return lobiPato_(G, true);
  if (st.fase === 'main') return arenaPato_(G, lama.ke !== st.ke || lama.fase === 'lobi');
  if (st.fase === 'rapat') { bunyi('serangan'); return rapatPato_(G); }
  if (st.fase === 'hasil') return hasilPato_(G);
  selesaiPato_(G);
}
const potretPato_ = (n, u, kelas) => `<canvas class="pt-potret ${kelas || ''}" data-pt="${n}" width="${u}" height="${u}" aria-hidden="true"></canvas>`;
function isiPotret_(akar){
  $$('canvas[data-pt]').forEach(cv => { if (cv.dataset.ok) return; cv.dataset.ok = 1; const u = cv.width; gambarPemain_(cv.getContext('2d'), +cv.dataset.pt, u / 2, u * .55, u * .32, 1, { patogen: cv.classList.contains('kuman') }); });
}
const tautPato_ = kode => location.origin + location.pathname + '#patogen=' + kode;
const undangan_ = kode => `Ayo main Detektif Patogen di Kelas Bu Eka!\nKode ruang: ${kode}\n${tautPato_(kode)}`;
function lobiPato_(G, baru){
  const st = G.st, tuan = st.tuan === st.n, hadir = st.pemain.filter(p => !p.k).length;
  if (baru || !$('#ptLobi')) {
    main.innerHTML = `<div class="g-tebak g-pato" id="ptLobi">${kepalaGame_('Ruang tunggu', 'Detektif Patogen', '#6d28d9', '', "act.mainGame('patogen')")}<div class="pt-sinyal" id="ptSinyal" hidden>Sinyal terputus, mencoba lagi…</div>
      <div class="card pt-undang"><small>Kode ruang</small><b class="pt-kodebesar">${esc(st.kode)}</b><div class="row"><button class="btn sec" onclick="act.patoSalin()">Salin undangan</button><button class="btn sec" onclick="act.patoBagi()">Kirim undangan</button></div></div>
      <div class="card"><h2>Pemain</h2><div class="pt-pemain" id="ptPemain"></div></div><div id="ptMulai"></div>
      <button class="btn sec pt-lebar" onclick="act.patoPergi()">Tinggalkan ruang</button></div>`;
    G.kunci = '';
  }
  const kunci = JSON.stringify([st.pemain.map(p => [p.n, p.nama, p.k]), st.tuan, st.topik]); if (G.kunci === kunci) return;
  if (G.kunci && st.pemain.length > (G.jumlah || 0)) bunyi('pop'); G.kunci = kunci; G.jumlah = st.pemain.length;
  $('#ptPemain').innerHTML = st.pemain.map(p => `<div class="${p.k ? 'putus' : ''}">${potretPato_(p.n, 104)}<b>${esc(p.nama)}</b><small>${p.k ? 'Belum terhubung' : p.n === st.tuan ? 'Pembuat ruang' : p.n === st.n ? 'Kamu' : 'Siap'}</small>${tuan && p.n !== st.n ? `<button aria-label="Keluarkan ${esc(p.nama)}" onclick="act.patoUsir(${p.n})">✕</button>` : ''}</div>`).join('');
  isiPotret_();
  const topik = TOPIK_GAME.concat(soalGuru_().length >= 3 ? [['guru', 'Dari guru']] : []), nama = (topik.find(t => t[0] === st.topik) || TOPIK_GAME[0])[1];
  $('#ptMulai').innerHTML = tuan ? `<div class="card"><label for="ptTopik" style="margin-top:0">Topik kuis</label><select id="ptTopik" onchange="act.patoTopik(this.value)">${topik.map(t => `<option value="${t[0]}" ${t[0] === st.topik ? 'selected' : ''}>${esc(t[1])}</option>`).join('')}</select></div>
      <button class="btn pt-lebar" ${hadir < 4 ? 'disabled' : ''} onclick="act.patoMulai()">${hadir < 4 ? `Tunggu ${4 - hadir} pemain lagi` : 'Mulai permainan'}</button>`
    : `<div class="card" style="text-align:center"><b>Menunggu ${esc(panggilPato_(G, st.tuan))} memulai permainan</b><div class="small muted">Topik kuis: ${esc(nama)}</div></div>`;
}

/* ---------- Arena ---------- */
function arenaPato_(G, awal){
  main.innerHTML = `<div class="g-tebak g-pato bermain">${kepalaGame_(PERAN_PATO[G.st.saya.peran].nama, '<span id="ptMaju" class="pt-maju" role="progressbar" aria-label="Kuis semua sel" aria-valuemin="0" aria-valuemax="100"><i></i></span>', PERAN_PATO[G.st.saya.peran].w, '<button aria-label="Cara bermain" onclick="act.patoBantu()">?</button>', "act.mainGame('patogen')")}
    <div class="lr-wadah pt-arena" id="ptArena"><canvas id="ptKanvas" aria-label="Peta sel. Geser jari atau tekan tombol panah untuk bergerak."></canvas><div class="pt-sinyal" id="ptSinyal" hidden>Sinyal terputus, mencoba lagi…</div>
      <div class="pt-tugas" id="ptTugas"></div><div class="pt-aksi">${[['toksin', 'Toksin'], ['periksa', 'Periksa'], ['darurat', 'Rapat darurat'], ['tugas', 'Kerjakan'], ['infeksi', 'Infeksi'], ['lapor', 'Lapor']].map(([a, t]) => `<button class="pt-btn ${a}" data-a="${a}" hidden onclick="act.patoTekan('${a}')"><b>${t}</b><small></small></button>`).join('')}</div>
      <div class="lr-tutup im pt" id="ptTutup" hidden></div></div></div>`;
  const cv = $('#ptKanvas'), wadah = $('#ptArena');
  G.ukur = () => { if (!cv.isConnected || !wadah.clientWidth) return; G.W = wadah.clientWidth; G.H = wadah.clientHeight; G.c = siapKanvas_(cv, G.W, G.H); G.u = Math.min(1.25, Math.sqrt(G.W * G.H) / 720); siapPeta_(G); gambarPato_(G); };
  kendaliPato_(G, cv); G.kunciTugas = ''; G.ukur();
  if (awal) { G.gagal = []; perkenalanPato_(G); }
  const id = G.putar = (G.putar || 0) + 1; G.w = 0; requestAnimationFrame(w => putarPato_(G, w, id));
}
function perkenalanPato_(G){
  const P = PERAN_PATO[G.st.saya.peran], kawan = G.st.pemain.filter(p => p.p === 'patogen' && p.n !== G.st.n);
  tutupPato_(`${potretPato_(G.st.n, 200, G.st.saya.peran === 'patogen' ? 'kuman' : '')}<b>Kamu ${P.nama}</b><p>${P.ket}</p>${kawan.length && G.st.saya.peran === 'patogen' ? `<p>Temanmu sesama patogen: <b>${kawan.map(p => esc(p.nama)).join(', ')}</b></p>` : ''}
    <p>${matchMedia('(pointer:coarse)').matches ? 'Geser jari di peta untuk bergerak.' : 'Tahan tetikus atau tekan tombol panah untuk bergerak.'} Pemain di dalam organel tidak terlihat dari luar.</p><button class="btn im-mulai" onclick="act.patoTutup()">Mulai</button>`);
  isiPotret_(); bunyi('soal');
}
function tutupPato_(isi){ const t = $('#ptTutup'); if (!t) return; t.hidden = false; t.innerHTML = `<div>${isi}</div>`; t.scrollTop = 0; }
function gugurPato_(G){ G.kuis = null; bunyi('kalah'); tutupPato_('<b>Kamu terinfeksi!</b><p>Sekarang kamu menjadi <b>sel memori</b>. Kamu melihat semua pemain dan tetap bisa menyelesaikan kuis untuk membantu tim, tetapi tidak ikut berdiskusi.</p><button class="btn" onclick="act.patoTutup()">Lanjut membantu</button>'); }
function kendaliPato_(G, cv){
  const letak = e => { const k = cv.getBoundingClientRect(); return [(e.clientX - k.left) / k.width * G.W, (e.clientY - k.top) / k.height * G.H]; };
  let jari = null; G.tuas = null; G.tombol = {};
  cv.onpointerdown = e => { e.preventDefault(); if (jari !== null) return; jari = e.pointerId; try { cv.setPointerCapture(jari); } catch (x) { /* jari sudah terangkat */ } const a = letak(e); G.tuas = [a[0], a[1], a[0], a[1]]; };
  cv.onpointermove = e => {
    if (e.pointerId !== jari || !G.tuas) return;
    const t = G.tuas; [t[2], t[3]] = letak(e); const dx = t[2] - t[0], dy = t[3] - t[1], d = Math.hypot(dx, dy); if (d > 56) { t[0] = t[2] - dx / d * 56; t[1] = t[3] - dy / d * 56; }
  };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === jari) { jari = null; G.tuas = null; } };
}
function arahPato_(G){
  const k = G.tombol, x = (k.kanan ? 1 : 0) - (k.kiri ? 1 : 0), y = (k.bawah ? 1 : 0) - (k.atas ? 1 : 0);
  if (x || y) { const d = Math.hypot(x, y); return [x / d, y / d]; }
  if (!G.tuas) return [0, 0];
  const dx = G.tuas[2] - G.tuas[0], dy = G.tuas[3] - G.tuas[1], d = Math.hypot(dx, dy); return d < 6 ? [0, 0] : [dx / d * Math.min(1, d / 34), dy / d * Math.min(1, d / 34)];
}
const pandangPato_ = G => sisaPato_(G, G.st.toksin) > 0 && G.st.saya.peran !== 'patogen' ? PANDANG_PATO.toksin : G.st.saya.peran === 'patogen' ? PANDANG_PATO.patogen : PANDANG_PATO.sel;
/** terlihat: sesama di organel yang sama, atau sesama di sitoplasma dalam jarak pandang; yang sudah gugur melihat semuanya */
const terlihat_ = (G, b) => !G.st.saya.hidup || (tempatPato_(b.x, b.y) === G.di && (G.di >= 0 || jarakPato_(b, G.p) < pandangPato_(G)));
/** pemain hidup terdekat yang bisa disentuh; saring = syarat tambahan */
function dekatPato_(G, saring){
  let hasil = null, j = DEKAT_PATO;
  G.st.pemain.forEach(p => { const r = G.rupa[p.n]; if (!r || p.n === G.st.n || !p.h || p.k || (saring && !saring(p)) || !terlihat_(G, r)) return; const d = jarakPato_(r, G.p); if (d < j) { j = d; hasil = p; } });
  return hasil;
}
const korbanPato_ = G => G.st.mayat.filter(m => terlihat_(G, m) && jarakPato_(m, G.p) < DEKAT_PATO + 25)[0];
function segarAksi_(G){
  const y = G.st.saya, di = G.di, buka = !$('#ptTutup').hidden, a = {};
  const tugas = di >= 0 && (y.peran === 'patogen' ? y.hidup : y.tugas.some(t => t.t === di && !t.ok)); if (tugas) a.tugas = ORGANEL[di].tugas;
  if (y.hidup) {
    if (korbanPato_(G)) a.lapor = 'Sel terinfeksi';
    if (di === 0 && !y.darurat && G.st.lewat + performance.now() - G.waktu > 15500) a.darurat = 'Kumpulkan semua';
    if (y.peran === 'patogen') { const s = detikPato_(G, y.siap), q = !s && dekatPato_(G, p => p.p !== 'patogen'), x = detikPato_(G, y.siapToksin); a.infeksi = s ? '#' + s + ' detik' : q ? panggilPato_(G, q.n) : '#Dekati sel'; a.toksin = x ? '#' + x + ' detik' : 'Gelapkan sel'; }
    if (y.peran === 'detektif' && !y.periksa) { const q = dekatPato_(G); a.periksa = q ? panggilPato_(G, q.n) : '#Dekati pemain'; }
  }
  $$('.pt-btn').forEach(b => {
    const v = buka ? undefined : a[b.dataset.a], ket = (v || '').replace('#', ''); if (b.hidden !== !v) b.hidden = !v; if (!v) return;
    if (b.disabled !== (v[0] === '#')) b.disabled = v[0] === '#'; if (b.lastChild.textContent !== ket) b.lastChild.textContent = ket;
  });
  const k = JSON.stringify([y.tugas, y.hidup, G.st.maju]); if (k === G.kunciTugas) return; G.kunciTugas = k;
  $('#ptMaju i').style.width = G.st.maju + '%'; $('#ptMaju').setAttribute('aria-valuenow', G.st.maju);
  $('#ptTugas').innerHTML = `<b>${y.peran === 'patogen' ? 'Pura-pura kerjakan' : y.hidup ? 'Tugasmu' : 'Bantu tim'}</b>${y.tugas.map(t => `<span class="${t.ok ? 'ok' : ''}">${t.ok ? '✓ ' : ''}${ORGANEL[t.t].nama}</span>`).join('')}`;
}
function putarPato_(G, w, id){
  if (S.game !== G || G.layar !== 'main' || id !== G.putar || !$('#ptKanvas')) return;
  const dt = Math.min(.05, (w - (G.w || w)) / 1000); G.w = w; G.t += dt; awasLaju_(G, dt);
  const [ax, ay] = $('#ptTutup').hidden && $('#dlg').hidden ? arahPato_(G) : [0, 0]; G.gerak = Math.hypot(ax, ay);
  if (G.gerak) {
    G.p.x += ax * LAJU_PATO * dt; G.p.y += ay * LAJU_PATO * dt; dalamSel_(G.p); if (Math.abs(ax) > .1) G.p.arah = Math.sign(ax);
    if ((G.langkah = (G.langkah || 0) - dt) <= 0) { G.langkah = .32; G.kaki = !G.kaki; bunyi('langkah', { kiri: G.kaki }); }
  }
  G.di = tempatPato_(G.p.x, G.p.y);
  for (const n in G.rupa) { const r = G.rupa[n], dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy), l = r.v * dt; r.jalan = d > 3; if (d <= l || d < 1) { r.x = r.tx; r.y = r.ty; } else { r.x += dx / d * l; r.y += dy / d * l; if (Math.abs(dx) > 3) r.arah = Math.sign(dx); } }
  gambarPato_(G); segarAksi_(G);
  requestAnimationFrame(x => putarPato_(G, x, id));
}

/* ---------- Kuis di organel ---------- */
function soalPato_(G, kunci, bank){ if (!(G.soal[kunci] || []).length) G.soal[kunci] = acak_(bank); const q = G.soal[kunci].pop(), p = acak_(q.slice(1)); return { t: q[0], p: p, b: p.indexOf(q[1]) }; }
function tanyaPato_(G){
  const K = G.kuis, topik = G.st.topik, bank = topik === 'guru' && soalGuru_().length >= 3 ? soalGuru_() : SOAL_IMUN[topik] || soalGuru_().concat(...Object.values(SOAL_IMUN));
  K.q = K.benar ? soalPato_(G, 'topik', bank) : soalPato_(G, 'o' + K.t, SOAL_ORGANEL[K.t]);
  tutupPato_(`<small>${ORGANEL[K.t].nama}: ${ORGANEL[K.t].tugas}</small><span class="pt-maju"><i style="width:${K.benar * 50}%"></i></span><b class="im-tanya">${esc(K.q.t)}</b>${K.q.p.map((x, i) => `<button class="btn im-jawab" onclick="act.patoJawab(${i})">${esc(x)}</button>`).join('')}<button class="btn pt-batal" onclick="act.patoTutup()">Tinggalkan</button>`);
}

/* ---------- Rapat darurat ---------- */
function rapatPato_(G){
  const st = G.st, R = st.rapat, ciri = R.ciri || (R.kasus !== undefined ? KASUS_PATOGEN[R.kasus][2] : []), korban = R.korban.map(n => esc(panggilPato_(G, n))); G.tab = 'bukti'; G.pilih = null; G.chatKe = 0; G.belumBaca = 0;
  main.innerHTML = `<div class="g-tebak g-pato pt-rapat" data-tab="bukti">${kepalaGame_('Rapat darurat', '<span id="ptWaktu"></span>', '#b91c1c', '', "act.mainGame('patogen')")}<div class="pt-sinyal" id="ptSinyal" hidden>Sinyal terputus, mencoba lagi…</div>
    <div class="card pt-laporan"><b>${R.jenis === 'lapor' ? `${esc(panggilPato_(G, R.oleh))} menemukan sel terinfeksi di ${namaTempat_(R.t)}` : `${esc(panggilPato_(G, R.oleh))} memanggil rapat darurat`}</b><div class="small">${korban.length ? 'Terinfeksi: <b>' + korban.join(', ') + '</b>' : 'Belum ada korban baru di ronde ini.'}</div></div>
    <div class="pt-tab" role="tablist">${[['bukti', 'Bukti'], ['diskusi', 'Diskusi'], ['pilih', 'Pilih']].map(([k, t]) => `<button role="tab" data-t="${k}" onclick="act.patoTab('${k}')">${t}<i hidden></i></button>`).join('')}</div>
    <div class="pt-kolom"><section class="card" data-k="bukti"><h2>Hasil laboratorium</h2><ul class="pt-cara">${ciri.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div id="ptDiagnosis"></div><div id="ptTemuan"></div></section>
      <section class="card" data-k="diskusi"><h2>Diskusi</h2><div class="pt-chat" id="ptChat" aria-live="polite"></div><div id="ptTulis"></div></section>
      <section class="card" data-k="pilih"><h2>Siapa patogennya?</h2><div id="ptPilih"></div></section></div></div>`;
  $('#ptTulis').innerHTML = st.saya.hidup ? `<div class="pt-kilat">${['Kamu di mana saat infeksi terjadi?', 'Apa buktinya?', 'Aku mencurigai … karena …', 'Aku tadi mengerjakan kuis di …'].map(t => `<button type="button" onclick="act.patoIsi(this.textContent)">${t}</button>`).join('')}</div>
    <form class="pt-kirim" onsubmit="event.preventDefault();act.patoPesan()"><input id="ptPesan" maxlength="160" autocomplete="off" aria-label="Tulis pesan" placeholder="Tulis pendapat dan buktimu"><button class="btn">Kirim</button></form><p class="small muted" style="margin:6px 0 0">Diskusi ini bisa dibaca guru.</p>` : '<p class="small muted">Kamu sudah gugur, jadi hanya bisa membaca diskusi.</p>';
  G.kunci = ''; segarRapat_(G);
  const id = G.putar = (G.putar || 0) + 1, jam = () => { if (S.game !== G || G.layar !== 'rapat' || id !== G.putar) return; const el = $('#ptWaktu'); if (!el) return; const s = detikPato_(G, G.st.sisa), t = `Sisa waktu ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (el.textContent !== t) { el.textContent = t; if (s && s <= 5) bunyi('detik'); } pilihanPato_(G); setTimeout(jam, 250); }; jam();
}
function teksTemuan_(G, x){
  const n = panggilPato_(G, x.n);
  return x.j === 'antigen' ? `Hasil periksa antigen ${n}: ${x.asing ? 'antigen asing!' : 'antigen tubuh sendiri.'}` : `Saat infeksi terjadi, ${n} ada di ${namaTempat_(x.a)} atau ${namaTempat_(x.b)}.`;
}
function segarRapat_(G){
  const st = G.st, y = st.saya, R = st.rapat; if (!$('#ptChat')) return;
  const kunci = JSON.stringify([y.diagnosis, y.temuan, R.kasus]);
  if (kunci !== G.kunci) {
    G.kunci = kunci; const sudah = y.diagnosis !== undefined && y.diagnosis !== null, K = R.kasus !== undefined ? KASUS_PATOGEN[R.kasus] : null, benar = !!K && y.diagnosis === R.kasus;
    $('#ptDiagnosis').innerHTML = `<b>Patogen apa ini?</b><div class="pt-opsi">${R.pilihan.map(k => `<button class="btn sec ${sudah && K && k === R.kasus ? 'ok' : sudah && k === y.diagnosis ? 'no' : ''}" ${sudah || !y.hidup ? 'disabled' : ''} onclick="act.patoDiagnosis(${k})">${KASUS_PATOGEN[k][0]}</button>`).join('')}</div>
      ${sudah && K ? `<p class="small"><b>${benar ? 'Benar!' : 'Belum tepat.'}</b> ${K[0]} termasuk ${K[1].toLowerCase()}. ${y.peran === 'patogen' ? 'Kamu patogen, jadi karanglah alibi yang masuk akal.' : benar && !y.temuan.some(x => x.r === st.ronde && x.j === 'jejak') ? 'Belum ada jejak infeksi yang bisa dilacak di ronde ini.' : ''}</p>` : !sudah && y.hidup ? '<p class="small muted">Jawaban yang benar membuka satu jejak pemain.</p>' : ''}`;
    $('#ptTemuan').innerHTML = y.temuan.length ? `<h3>Temuanmu</h3>${y.temuan.slice().reverse().map((x, i) => `<div class="pt-temuan"><span><small>Ronde ${x.r}</small>${esc(teksTemuan_(G, x))}</span>${y.hidup ? `<button class="btn sec sm" onclick="act.patoBagikan(${y.temuan.length - 1 - i})">Bagikan</button>` : ''}</div>`).join('')}` : '';
  }
  const baru = (st.chat || []).filter(c => c.id > G.chatKe), el = $('#ptChat');
  if (!G.chatKe && !baru.length && !el.innerHTML) el.innerHTML = '<p class="small muted" id="ptSepi">Belum ada pesan. Mulai dengan menanyakan alibi.</p>';
  if (baru.length) {
    const s = $('#ptSepi'); if (s) s.remove(); const bawah = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    el.insertAdjacentHTML('beforeend', baru.map(c => `<div class="${c.n === st.n ? 'aku' : ''}" style="--w:${WARNA_PATO[c.n - 1]}"><b>${esc(panggilPato_(G, c.n))}</b>${esc(c.isi)}</div>`).join('')); G.chatKe = baru[baru.length - 1].id;
    if (bawah || baru.some(c => c.n === st.n)) el.scrollTop = el.scrollHeight;
    if (G.tab !== 'diskusi' && baru.some(c => c.n !== st.n)) { G.belumBaca = 1; if (el.offsetParent === null) bunyi('pop'); }
  }
  $$('.pt-tab button').forEach(b => { const on = b.dataset.t === G.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.querySelector('i').hidden = !(b.dataset.t === 'diskusi' && G.belumBaca); });
  G.kunciPilih = ''; pilihanPato_(G);
}
function pilihanPato_(G){
  const st = G.st, y = st.saya, el = $('#ptPilih'), tunggu = Math.ceil((15000 - st.lewat - (performance.now() - G.waktu)) / 1000); if (!el) return;
  const suara = y.suara !== undefined && y.suara !== null, k = JSON.stringify([st.pemain.map(p => [p.h, p.k, p.s]), G.pilih, y.suara, Math.max(0, tunggu)]); if (G.kunciPilih === k) return; G.kunciPilih = k;
  const bisa = y.hidup && !suara && tunggu <= 0;
  if (!el.firstChild) el.innerHTML = `<div class="pt-calon">${st.pemain.map(p => `<button data-n="${p.n}" onclick="act.patoCalon(${p.n})">${potretPato_(p.n, 88)}<b>${esc(panggilPato_(G, p.n))}</b><small></small></button>`).join('')}<button data-n="0" onclick="act.patoCalon(0)"><b>Lewati</b><small>Bukti belum cukup</small></button></div><button class="btn pt-lebar" id="ptKirimSuara" onclick="act.patoSuara()"></button>`;
  isiPotret_();
  $$('#ptPilih [data-n]').forEach(b => {
    const n = +b.dataset.n, p = n ? pemainPato_(G, n) : null, gugur = p && (!p.h || p.k), kini = suara ? y.suara : G.pilih; b.disabled = !bisa || !!gugur; b.classList.toggle('on', kini === n); b.classList.toggle('gugur', !!gugur);
    if (p) b.querySelector('small').textContent = p.k ? 'Keluar' : !p.h ? 'Gugur' : p.s ? 'Sudah memilih' : n === st.n ? 'Kamu' : 'Masih berpikir';
  });
  const t = $('#ptKirimSuara'); t.disabled = !bisa || G.pilih === null;
  t.textContent = !y.hidup ? 'Kamu tidak ikut memilih' : suara ? 'Pilihanmu terkirim' : tunggu > 0 ? `Diskusi dulu, ${tunggu} detik lagi` : G.pilih === null ? 'Ketuk satu nama' : G.pilih ? 'Keluarkan ' + panggilPato_(G, G.pilih) : 'Lewati ronde ini';
}
function hasilPato_(G){
  const H = G.st.hasil, n = H.n, nama = k => esc(panggilPato_(G, k)); bunyi(n ? H.pato ? 'menang' : 'kalah' : 'selesai');
  const peta = {}; H.suara.forEach(([a, b]) => (peta[b] = peta[b] || []).push(a));
  main.innerHTML = `<div class="g-tebak g-pato"><div class="card pt-hasil">${n ? potretPato_(n, 240, H.pato ? 'kuman' : '') : ''}<h2>${n ? `${nama(n)} dikeluarkan` : H.seri ? 'Suara tidak cukup' : 'Tidak ada yang dikeluarkan'}</h2>
    <p>${n ? H.pato ? `<b>${nama(n)} adalah patogen!</b> Antibodi berhasil mengenalinya.` : `<b>${nama(n)} bukan patogen.</b> Sistem imun salah sasaran, seperti pada penyakit autoimun.` : 'Patogen masih bersembunyi di antara kalian.'}</p>
    <div class="pt-suara">${Object.keys(peta).sort((a, b) => peta[b].length - peta[a].length).map(k => `<div><b>${+k ? nama(+k) : 'Lewati'}</b><span>${peta[k].map(nama).join(', ')}</span></div>`).join('')}</div></div></div>`;
  isiPotret_();
}
function selesaiPato_(G){
  const st = G.st, A = st.akhir, y = st.saya, pato = y.peran === 'patogen', menang = pato === (A.menang === 'patogen'), kunci = 'pato_catat_' + S.user.id, tanda = st.kode + '-' + st.ke; let total = null;
  if (!G.lokal && load(kunci) !== tanda) {
    store(kunci, tanda); const lok = (load(kunciGame_()) || {}).patogen, srv = ((S.dgame && S.dgame.siswa.find(x => x.id === S.user.id)) || { skor: {} }).skor.patogen;
    total = Math.min(99999, Math.max(lok ? lok.terbaik : 0, srv ? srv.terbaik : 0) + y.skor); catatGame_('patogen', total);
  }
  bunyi(menang ? 'menang' : 'kalah'); if (menang) rayakan_();
  const sebab = { sel: 'Semua patogen sudah ditemukan.', tugas: 'Semua kuis selesai, sel pulih sepenuhnya.', patogen: 'Patogen menguasai sel.' }[A.sebab];
  main.innerHTML = `<div class="g-tebak g-pato selesai"><div class="card"><h2 style="font-size:26px">${menang ? 'Timmu menang!' : 'Timmu kalah'}</h2><div>${sebab}</div><div class="angka-besar">+${y.skor}</div><div class="small muted">${G.lokal ? 'Latihan tidak menambah skor' : total === null ? 'Skor sudah tercatat' : 'Skor totalmu ' + total}</div></div>
    <div class="card"><h2>Peran sebenarnya</h2><div class="pt-pemain">${st.pemain.filter(p => p.p).map(p => `<div class="${p.p === 'patogen' ? 'pato' : ''}">${potretPato_(p.n, 104, p.p === 'patogen' ? 'kuman' : '')}<b>${esc(p.nama)}</b><small>${PERAN_PATO[p.p].nama}${p.h ? '' : ', gugur'}</small></div>`).join('')}</div></div>
    ${daftarIstilah_('Pelajari lagi', G.gagal.slice(-12))}
    ${G.lokal ? `<button class="btn pt-lebar" onclick="act.patoLatihan('${y.peran}')">Latihan lagi</button>` : st.tuan === st.n ? '<button class="btn pt-lebar" onclick="act.patoUlang()">Main lagi dengan ruang ini</button>' : `<div class="card" style="text-align:center"><b>Menunggu ${esc(panggilPato_(G, st.tuan))} membuka permainan baru</b></div>`}
    <button class="btn sec pt-lebar" onclick="act.patoPergi()">${G.lokal ? 'Selesai' : 'Tinggalkan ruang'}</button></div>`;
  isiPotret_();
}

/* ---------- Gambar ---------- */
/** pemain: sel bulat bermembran, dengan inti dan penutup kepala yang berbeda supaya tidak hanya dibedakan oleh warna */
function gambarPemain_(c, n, x, y, r, t, o){
  const w = WARNA_PATO[n - 1], topi = (n - 1) % 4, jalan = o.jalan ? Math.sin(t * 13 + n) : 0;
  c.save(); if (o.hantu) c.globalAlpha *= .5;
  if (!o.hantu) { bayang_(c, x, y + r * 1.12, r * .8); c.fillStyle = gelap_(w, .35); [-1, 1].forEach(k => { c.beginPath(); c.ellipse(x + k * r * .42, y + r * (.98 - Math.max(0, k * jalan) * .22), r * .27, r * .2, 0, 0, 7); c.fill(); }); }
  y -= Math.abs(jalan) * r * .07 + (o.hantu ? Math.sin(t * 2 + n) * r * .12 : 0);
  cap_(c, 'pato' + n, x, y, r, (q, X, Y, R) => {
    q.lineCap = 'round'; q.strokeStyle = gelap_(w, .3); q.fillStyle = terang_(w, .25);
    if (topi === 0) [-1, 1].forEach(k => { q.lineWidth = R * .1; q.beginPath(); q.moveTo(X + k * R * .3, Y - R * .8); q.lineTo(X + k * R * .48, Y - R * 1.28); q.stroke(); bola_(q, X + k * R * .48, Y - R * 1.32, R * .15, terang_(w, .3)); });
    else if (topi === 1) for (let i = -2; i <= 2; i++) { q.lineWidth = R * .13; q.beginPath(); q.moveTo(X + i * R * .26, Y - R * (.9 - Math.abs(i) * .1)); q.lineTo(X + i * R * .34, Y - R * (1.36 - Math.abs(i) * .12)); q.stroke(); }
    else if (topi === 2) { q.lineWidth = R * .1; q.beginPath(); q.moveTo(X, Y - R * .9); q.bezierCurveTo(X - R * .5, Y - R * 1.3, X + R * .5, Y - R * 1.35, X + R * .1, Y - R * 1.62); q.stroke(); }
    else bentuk_(q, p => { p.moveTo(X - R * .62, Y - R * .68); p.quadraticCurveTo(X, Y - R * 1.7, X + R * .62, Y - R * .68); p.closePath(); }, X, Y - R, R * .6, gelap_(w, .15));
    bentuk_(q, p => { for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, z = R * (1 + .035 * Math.sin(a * 6)); p.lineTo(X + Math.cos(a) * z, Y + Math.sin(a) * z); } p.closePath(); }, X, Y, R, w);
    q.globalAlpha = .55; bola_(q, X, Y + R * .52, R * .3, gelap_(w, .35)); q.globalAlpha = 1;
  });
  if (o.patogen) { c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i * .628 + t * .4, X = x + Math.cos(a) * r * 1.34, Y = y + Math.sin(a) * r * 1.34; c.strokeStyle = '#7f1d1d'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .98, y + Math.sin(a) * r * .98); c.lineTo(X, Y); c.stroke(); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(X, Y, r * .13, 0, 7); c.fill(); } }
  wajah_(c, x + (o.arah || 0) * r * .1, y - r * .22, r * .84, { t: t, f: n, lihat: o.arah ? [o.arah, 0] : null, marah: o.patogen, senang: o.senang }); c.restore();
}
function gambarKorban_(c, n, x, y, r, t){
  const w = WARNA_PATO[n - 1]; c.save(); pijar_(c, x, y, r * 2, '#ef4444', .35 + Math.sin(t * 4) * .15);
  cap_(c, 'korban' + n, x, y, r, (q, X, Y, R) => {
    bentuk_(q, p => { for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2, z = 1 + .16 * Math.sin(a * 5) + .07 * Math.sin(a * 9); p.lineTo(X + Math.cos(a) * R * 1.2 * z, Y + R * .3 + Math.sin(a) * R * .55 * z); } p.closePath(); }, X, Y + R * .3, R, campur_(w, '#6b7280', .35));
    [[-.6, .3], [.1, .05], [.6, .4], [-.1, .6]].forEach(p => { for (let i = 0; i < 6; i++) { const a = i * 1.05; q.strokeStyle = '#581c87'; q.lineWidth = R * .05; q.beginPath(); q.moveTo(X + p[0] * R, Y + p[1] * R); q.lineTo(X + p[0] * R + Math.cos(a) * R * .24, Y + p[1] * R + Math.sin(a) * R * .24); q.stroke(); } bola_(q, X + p[0] * R, Y + p[1] * R, R * .15, '#a855f7'); });
  }); c.restore();
}
/** isi organel yang tampak saat pemain masuk */
function isiOrganel_(c, o, i){
  const { x, y, rx, ry, w } = o, garis = (g, l) => { c.strokeStyle = g; c.lineWidth = l; }; c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip();
  const g = c.createRadialGradient(x, y - ry * .3, 10, x, y, rx); g.addColorStop(0, terang_(w, .72)); g.addColorStop(1, terang_(w, .4)); c.fillStyle = g; c.fillRect(x - rx, y - ry, rx * 2, ry * 2); c.lineCap = 'round'; const gl = bening_(gelap_(w, .15), .38);
  if (i === 0) { bola_(c, x + 70, y - 45, 46, terang_(w, .1)); garis(gl, 9); for (let k = 0; k < 7; k++) { c.beginPath(); for (let a = 0; a < 40; a += 2) c.lineTo(x - 180 + k * 52 + Math.sin(a * .5 + k) * 16, y - 90 + a * 4.6); c.stroke(); } }
  else if (i === 1) { garis(gl, 15); for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + k * 52, y + (k % 2 ? -ry : ry)); c.lineTo(x + k * 52, y + (k % 2 ? ry * .35 : -ry * .35)); c.stroke(); } }
  else if (i === 2) { garis(gl, 6); for (let k = 0; k < 3; k++) { c.beginPath(); for (let a = -rx; a < rx; a += 10) c.lineTo(x + a, y - 55 + k * 55 + Math.sin(a * .04 + k) * 12); c.stroke(); for (let a = -2; a <= 2; a++) { bola_(c, x + a * 62 + k * 14, y - 55 + k * 55, 15, w); } } }
  else if (i === 3) { garis(gl, 13); for (let k = -3; k <= 3; k++) { c.beginPath(); for (let a = -rx; a <= rx; a += 12) c.lineTo(x + a, y + k * 36 + Math.sin(a * .025 + k * .4) * 15); c.stroke(); } c.fillStyle = gelap_(w, .25); for (let k = 0; k < 34; k++) { c.beginPath(); c.arc(x - rx + (k * 71) % (rx * 2), y - ry + (k * 47) % (ry * 2), 5, 0, 7); c.fill(); } }
  else if (i === 4) { garis(gl, 19); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x - 10, y - 190 + k * 8, 125 + k * 34, .75, 2.4); c.stroke(); } [[-110, 60], [118, 40], [90, 84], [-60, 92]].forEach(p => bola_(c, x + p[0], y + p[1], 15, w)); }
  else if (i === 5) { [[-80, -40, 26], [70, -55, 20], [95, 40, 28], [-30, 70, 22], [-105, 45, 16], [10, -85, 15]].forEach(p => { c.globalAlpha = .6; bola_(c, x + p[0], y + p[1], p[2], w); }); }
  else if (i === 6) { c.fillStyle = 'rgba(255,255,255,.42)'; [[-110, -30, 34], [60, -60, 24], [120, 30, 38], [-40, 65, 28], [10, -10, 16]].forEach(p => { c.beginPath(); c.arc(x + p[0], y + p[1], p[2], 0, 7); c.fill(); }); garis('rgba(255,255,255,.5)', 5); [-50, 0, 50].forEach(d => { c.beginPath(); for (let a = -rx; a < rx; a += 10) c.lineTo(x + a, y + d + Math.sin(a * .05) * 8); c.stroke(); }); }
  else if (i === 7) { for (let k = 0; k < 22; k++) { const a = k * .2856; garis(gl, 5); c.beginPath(); c.moveTo(x + Math.cos(a) * 60, y + Math.sin(a) * 45); c.lineTo(x + Math.cos(a) * 200, y + Math.sin(a) * 150); c.stroke(); } [0, 1].forEach(s => { c.save(); c.translate(x - 34 + s * 68, y); c.rotate(s ? .3 : 1.6); c.fillStyle = w; [-16, 0, 16].forEach(d => { kotakBulat_(c, -34, d - 7, 68, 13, 6); c.fill(); }); c.restore(); }); }
  else { garis(gl, 4); for (let a = -5; a <= 5; a++) { c.beginPath(); c.moveTo(x + a * 30 - 60, y - ry); c.lineTo(x + a * 30 + 60, y + ry); c.moveTo(x + a * 30 + 60, y - ry); c.lineTo(x + a * 30 - 60, y + ry); c.stroke(); } c.globalAlpha = .7; bola_(c, x, y, 40, w); }
  c.restore(); c.strokeStyle = w; c.lineWidth = 16; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke(); c.strokeStyle = terang_(w, .55); c.lineWidth = 5; c.stroke();
}
function siapPeta_(G){
  const q = Math.min(1.15, G.u * dprGame_()); if (G.peta && G.petaQ === q) return; G.petaQ = q;
  const kanvas = (l, t, f) => { const k = document.createElement('canvas'); k.width = Math.ceil(l * q); k.height = Math.ceil(t * q); const c = k.getContext('2d'); c.scale(q, q); f(c); return k; };
  G.peta = kanvas(PETA_L, PETA_T, c => {
    c.fillStyle = '#1e1b4b'; c.fillRect(0, 0, PETA_L, PETA_T);
    c.save(); c.beginPath(); c.ellipse(1000, 750, 985, 735, 0, 0, 7); c.clip(); const g = c.createRadialGradient(1000, 700, 100, 1000, 750, 1000); g.addColorStop(0, '#fde4ec'); g.addColorStop(.7, '#f7bcd0'); g.addColorStop(1, '#e58fb0'); c.fillStyle = g; c.fillRect(0, 0, PETA_L, PETA_T);
    c.lineCap = 'round'; c.strokeStyle = 'rgba(190,60,110,.13)'; c.lineWidth = 7; for (let i = 0; i < 26; i++) { const x = (i * 389) % 2000, y = (i * 271) % 1500; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 90, y - 60, x + 150, y + 90, x + 260, y + 10); c.stroke(); }
    for (let i = 0; i < 90; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,.45)' : 'rgba(180,50,110,.2)'; c.beginPath(); c.arc((i * 577) % 2000, (i * 353) % 1500, 5 + i * 7 % 15, 0, 7); c.fill(); }
    c.restore(); [['#9d174d', 26], ['#f472b6', 14], ['#fce7f3', 4]].forEach(([w, l]) => { c.strokeStyle = w; c.lineWidth = l; c.beginPath(); c.ellipse(1000, 750, 980, 730, 0, 0, 7); c.stroke(); });
    ORGANEL.forEach((o, i) => isiOrganel_(c, o, i));
  });
  // membran penutup: dari luar, isi organel tidak kelihatan
  G.tutup = ORGANEL.map(o => kanvas(o.rx * 2 + 40, o.ry * 2 + 40, c => {
    const x = o.rx + 20, y = o.ry + 20, g = c.createRadialGradient(x - o.rx * .35, y - o.ry * .5, 10, x, y, o.rx * 1.1); g.addColorStop(0, terang_(o.w, .45)); g.addColorStop(.6, o.w); g.addColorStop(1, gelap_(o.w, .4));
    c.beginPath(); c.ellipse(x, y, o.rx + 6, o.ry + 6, 0, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = gelap_(o.w, .5); c.lineWidth = 8; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - o.rx * .35, y - o.ry * .6, o.rx * .34, o.ry * .13, -.25, 0, 7); c.fill();
  }));
}
function gambarPato_(G){
  const c = G.c, u = G.u, st = G.st, y = st.saya, W = G.W / u, H = G.H / u, P = G.p; if (!c || !y) return; G.di = tempatPato_(P.x, P.y);
  const jepit = (v, l, m) => l >= m + 200 ? (m - l) / 2 : Math.max(-100, Math.min(m + 100 - l, v)), kx = jepit(P.x - W / 2, W, PETA_L), ky = jepit(P.y - H / 2, H, PETA_T), di = G.di, hantu = !y.hidup;
  c.save(); c.scale(u, u); c.fillStyle = '#1e1b4b'; c.fillRect(0, 0, W, H); c.translate(-kx, -ky); c.drawImage(G.peta, 0, 0, PETA_L, PETA_T);
  if (st.lewat !== undefined && di === 0 && y.hidup && !y.darurat) pijar_(c, 1000, 740, 120, '#ef4444', .4 + Math.sin(G.t * 3) * .2);
  st.mayat.forEach(m => { if (terlihat_(G, m)) gambarKorban_(c, m.n, m.x, m.y, 40, G.t); });
  const daftar = st.pemain.filter(p => p.n !== st.n && G.rupa[p.n] && terlihat_(G, G.rupa[p.n])).map(p => ({ p: p, r: G.rupa[p.n] })).concat({ p: akuPato_(G), r: P }).sort((a, b) => a.r.y - b.r.y);
  daftar.forEach(({ p, r }) => gambarPemain_(c, p.n, r.x, r.y, 40, G.t, { hantu: r === P ? hantu : !p.h, arah: r.arah, jalan: r === P ? G.gerak > .1 : r.jalan }));
  const butuh = y.tugas.filter(t => !t.ok).map(t => t.t);
  if (!hantu) ORGANEL.forEach((o, i) => { if (i !== di && o.x + o.rx > kx && o.x - o.rx < kx + W && o.y + o.ry > ky && o.y - o.ry < ky + H) c.drawImage(G.tutup[i], o.x - o.rx - 20, o.y - o.ry - 20, o.rx * 2 + 40, o.ry * 2 + 40); });
  // gelap di luar jarak pandang
  if (!hantu) {
    if (di >= 0) { const o = ORGANEL[di]; c.fillStyle = 'rgba(15,10,45,.8)'; c.beginPath(); c.rect(kx - 5, ky - 5, W + 10, H + 10); c.moveTo(o.x + o.rx + 8, o.y); c.ellipse(o.x, o.y, o.rx + 8, o.ry + 8, 0, 0, 7, true); c.fill('evenodd'); }
    else { const R = pandangPato_(G) + 30, g = c.createRadialGradient(P.x, P.y, R * .72, P.x, P.y, R); g.addColorStop(0, 'rgba(15,10,45,0)'); g.addColorStop(1, 'rgba(15,10,45,.74)'); c.fillStyle = g; c.fillRect(kx - 5, ky - 5, W + 10, H + 10); }
  }
  c.restore();
  const layar = o => [(o.x - kx) * u, (o.y - ky) * u];
  ORGANEL.forEach((o, i) => { const [x, z] = layar(o); if (x < -80 || x > G.W + 80 || z < -60 || z > G.H + 60) return; if (i === di) return tulisan_(c, o.nama, x, z - (o.ry + 24) * u, 15, '#ffffff'); tulisan_(c, o.nama, x, z, 15, '#ffffff'); if (butuh.includes(i) && y.peran !== 'patogen') { bola_(c, x, z - 24 - Math.sin(G.t * 4) * 3, 11, '#facc15'); tulisan_(c, '!', x, z - 24 - Math.sin(G.t * 4) * 3, 14, '#ffffff'); } });
  daftar.forEach(({ p, r }) => { const [x, z] = layar(r); tulisan_(c, r === P ? 'Kamu' : panggilPato_(G, p.n), x, z - 66 * u - 5, 13, y.peran === 'patogen' && p.p === 'patogen' ? '#fca5a5' : r === P ? '#fef08a' : '#ffffff'); });
  gambarPetunjuk_(G, c, layar, butuh);
  if (sisaPato_(G, st.toksin) > 0) tulisan_(c, y.peran === 'patogen' ? 'Toksin bekerja' : 'Toksin! Penglihatan menyempit', G.W / 2, G.H * .24, 16, '#fca5a5', G.W);
  if (G.tuas) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(G.tuas[0], G.tuas[1], 44, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(G.tuas[2], G.tuas[3], 20, 0, 7); c.fill(); }
}
/** peta kecil di sudut kanan atas dan panah ke tugas terdekat yang belum kelihatan */
function gambarPetunjuk_(G, c, layar, butuh){
  const l = Math.min(120, G.W * .3), s = l / PETA_L, x0 = G.W - l - 8, y0 = 8, y = G.st.saya; c.save(); c.globalAlpha = .88; c.fillStyle = '#1e1b4b'; kotakBulat_(c, x0 - 3, y0 - 3, l + 6, PETA_T * s + 6, 9); c.fill();
  c.fillStyle = '#f9c6d8'; c.beginPath(); c.ellipse(x0 + l / 2, y0 + PETA_T * s / 2, l * .49, PETA_T * s * .49, 0, 0, 7); c.fill();
  ORGANEL.forEach((o, i) => { c.fillStyle = o.w; c.beginPath(); c.ellipse(x0 + o.x * s, y0 + o.y * s, o.rx * s, o.ry * s, 0, 0, 7); c.fill(); if (butuh.includes(i) && y.peran !== 'patogen') { c.fillStyle = '#facc15'; c.strokeStyle = '#1e1b4b'; c.lineWidth = 1; c.beginPath(); c.arc(x0 + o.x * s, y0 + o.y * s, 4, 0, 7); c.fill(); c.stroke(); } });
  c.globalAlpha = 1; c.fillStyle = '#fff'; c.strokeStyle = '#1e1b4b'; c.lineWidth = 2; c.beginPath(); c.arc(x0 + G.p.x * s, y0 + G.p.y * s, 4.5, 0, 7); c.fill(); c.stroke();
  const o = y.peran === 'patogen' ? null : butuh.map(i => ORGANEL[i]).sort((a, b) => jarakPato_(a, G.p) - jarakPato_(b, G.p))[0];
  if (o) { const [x, z] = layar(o); if (x < 20 || x > G.W - 20 || z < 20 || z > G.H - 20) { const [px, pz] = layar(G.p), a = Math.atan2(z - pz, x - px), r = 74 * Math.max(.8, G.u); c.translate(px + Math.cos(a) * r, pz + Math.sin(a) * r); c.rotate(a); c.fillStyle = '#facc15'; c.strokeStyle = '#422006'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(15, 0); c.lineTo(-7, -10); c.lineTo(-3, 0); c.lineTo(-7, 10); c.closePath(); c.fill(); c.stroke(); } }
  c.restore();
}

/* ---------- Kendali ---------- */
const gamePato_ = () => S.game && S.game.jenis === 'patogen' ? S.game : null;
Object.assign(act, {
  patoBuat(){ return masukRuang_('pato_buat', { p_topik: S.topikGame || 'semua' }); },
  patoGabung(kode){ kode = String(kode).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (kode.length !== 5) return toast('Kode ruang terdiri dari 5 huruf atau angka.', true); return masukRuang_('pato_gabung', { p_kode: kode }); },
  patoLatihan(peran){ mulaiRobot_(peran); },
  patoSalin(){ const G = gamePato_(); if (G) salin(undangan_(G.st.kode), 'Undangan tersalin'); },
  patoBagi(){
    const G = gamePato_(), teks = G && undangan_(G.st.kode); if (!G) return;
    if (navigator.share) navigator.share({ text: teks }).catch(() => {}); else window.open('https://wa.me/?text=' + encodeURIComponent(teks), '_blank', 'noopener');
  },
  patoTopik: t => aksiPato_('topik', { topik: t }),
  patoMulai: () => aksiPato_('mulai'),
  patoUlang: () => aksiPato_('ulang'),
  async patoUsir(n){ const G = gamePato_(); if (G && await tanya(`Keluarkan ${pemainPato_(G, n).nama} dari ruang ini? Pemain ini tidak bisa masuk lagi.`)) aksiPato_('usir', { n: n }); },
  async patoPergi(){
    const G = gamePato_(); if (!G) return pilihPato(); if (G.st.fase !== 'selesai' && G.st.fase !== 'lobi' && !await tanya('Tinggalkan permainan ini?')) return;
    S.game = null; store(kunciRuang_(), null); G.srv.aksi('keluar').catch(() => {}); pilihPato();
  },
  patoTutup(){ const G = gamePato_(), t = $('#ptTutup'); if (!G || !t) return; G.kuis = null; t.hidden = true; t.innerHTML = ''; },
  patoBantu(){ const G = gamePato_(); if (!G || !$('#ptTutup')) return; G.kuis = null; tutupPato_(`<b>${PERAN_PATO[G.st.saya.peran].nama}</b><p>${PERAN_PATO[G.st.saya.peran].ket}</p><p>Rapat darurat dipanggil dari Nukleus, satu kali untuk tiap pemain. Yang berada di dalam organel tidak terlihat dari luar.</p><button class="btn" onclick="act.patoTutup()">Lanjut bermain</button><button class="btn" onclick="act.patoPergi()">Tinggalkan ruang</button>`); },
  async patoTekan(a){
    const G = gamePato_(); if (!G || G.sibuk) return;
    if (a === 'tugas') { if (G.di < 0) return; G.kuis = { t: G.di, benar: 0 }; bunyi('soal'); return tanyaPato_(G); }
    const q = a === 'lapor' ? korbanPato_(G) : a === 'infeksi' ? dekatPato_(G, p => p.p !== 'patogen') : a === 'periksa' ? dekatPato_(G) : null; if (/lapor|infeksi|periksa/.test(a) && !q) return;
    G.sibuk = true; const ok = await aksiPato_(a, q ? { n: q.n } : {}); G.sibuk = false; if (!ok || S.game !== G) return;
    if (a === 'infeksi') bunyi('gugur'); if (a === 'toksin') bunyi('ledak');
    if (a === 'periksa') { const x = G.st.saya.temuan[G.st.saya.temuan.length - 1]; bunyi(x.asing ? 'lolos' : 'benar'); tutupPato_(`<b>${x.asing ? 'Antigen asing!' : 'Antigen tubuh sendiri'}</b><p>${esc(teksTemuan_(G, x))} ${x.asing ? 'Yakinkan temanmu di rapat darurat.' : 'Pemain ini bukan patogen.'}</p><button class="btn" onclick="act.patoTutup()">Lanjut</button>`); }
  },
  patoJawab(i){
    const G = gamePato_(), K = G && G.kuis; if (!K || !K.q) return; const q = K.q, ok = i === q.b; K.q = null; bunyi(ok ? 'benar' : 'salah');
    if (!ok) { G.gagal.push([q.p[q.b], q.t]); tutupPato_(`<b>Belum tepat</b><p>${esc(q.t)}</p><p>Jawabannya: <b>${esc(q.p[q.b])}</b></p>`); }
    else if (++K.benar >= 2) { G.kuis = null; tutupPato_(`<b>Tugas selesai!</b><p>${ORGANEL[K.t].nama} bekerja lagi.</p>`); aksiPato_('tugas', { t: K.t }); setTimeout(() => { if (S.game === G && !G.kuis && G.st.saya.hidup) act.patoTutup(); }, 900); return; }
    setTimeout(() => { if (S.game === G && G.kuis === K && $('#ptTutup')) tanyaPato_(G); }, ok ? 250 : 2300);
  },
  patoTab(t){ const G = gamePato_(); if (!G) return; G.tab = t; if (t === 'diskusi') G.belumBaca = 0; $('.pt-rapat').dataset.tab = t; segarRapat_(G); if (t === 'diskusi') $('#ptChat').scrollTop = 1e6; },
  patoDiagnosis: k => aksiPato_('diagnosis', { n: k }).then(ok => { const G = gamePato_(); if (ok && G && G.st.rapat && G.st.rapat.kasus !== undefined) bunyi(k === G.st.rapat.kasus ? 'benar' : 'salah'); }),
  patoIsi(t){ const i = $('#ptPesan'), p = t.indexOf('…'); i.value = t; i.focus(); if (p >= 0) i.setSelectionRange(p, p + 1); },
  async patoPesan(){ const i = $('#ptPesan'), v = i.value.trim(); if (!v || i.dataset.kirim) return; i.dataset.kirim = 1; if (await aksiPato_('pesan', { isi: v }) && i.value.trim() === v) i.value = ''; delete i.dataset.kirim; },
  async patoBagikan(i){ const G = gamePato_(), x = G && G.st.saya.temuan[i]; if (x && await aksiPato_('pesan', { isi: teksTemuan_(G, x) }) && G.layar === 'rapat') act.patoTab('diskusi'); },
  patoCalon(n){ const G = gamePato_(); if (!G) return; G.pilih = n; bunyi('kecil'); pilihanPato_(G); },
  patoSuara(){ const G = gamePato_(); if (G && G.pilih !== null) aksiPato_('suara', { n: G.pilih }); }
});
[['keydown', true], ['keyup', false]].forEach(([jenis, turun]) => document.addEventListener(jenis, e => {
  const G = gamePato_(); if (!G || G.layar !== 'main' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const a = { ArrowLeft: 'kiri', ArrowRight: 'kanan', ArrowUp: 'atas', ArrowDown: 'bawah', a: 'kiri', d: 'kanan', w: 'atas', s: 'bawah' }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (a) { e.preventDefault(); G.tombol[a] = turun; }
}));
window.addEventListener('blur', () => { const G = gamePato_(); if (G) { G.tombol = {}; G.tuas = null; } });
