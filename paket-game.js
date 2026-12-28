/* Menu Game Siswa guru: game yang tampil di tiap kelas, dan paket game (satu kumpulan soal untuk beberapa game sekaligus).
   Dimuat saat tab "Atur per kelas" atau "Paket game" dibuka. Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_PAKET (index.html) dan di sw.js.
   Soal paket: [pertanyaan, jawaban], [pernyataan, 'Benar'/'Salah', lawannya], atau [pertanyaan, benar, salah, salah].
   Game mana yang bisa memakai satu soal ditentukan GAME_PAKET dan soalUntuk_ (index.html), dipakai juga di layar siswa. */

const PAKET_MAKS = { soal: 100, tanya: 250, jawab: 80 }; // sama dengan simpan_paket di database
const gameIsi_ = () => PETAK_GAME.map(x => x[0]).filter(g => !GAME_PAKET[g]); // isinya sendiri, tidak memakai soal paket
const potretGame_ = g => { const x = PETAK_GAME.find(y => y[0] === g); return `<span class="gp-potret" style="background:${x[1]}" aria-hidden="true">${sampul_(g)}</span>`; };
const barisGame_ = (g, ya, ket, awas) => `<label class="gp-game"><input type="checkbox" value="${g}" ${ya ? 'checked' : ''} onchange="act.gpHitung()">${potretGame_(g)}<span class="grow"><b>${NAMA_GAME[g]}</b><small class="${awas ? 'gp-awas' : ''}">${ket}</small></span></label>`;
const cipKelas_ = (kelas, pilih) => kelas.map(k => { const ya = pilih.includes(k.id); return `<label class="${ya ? 'on' : ''}"><input type="checkbox" value="${k.id}" ${ya ? 'checked' : ''} onchange="this.parentNode.classList.toggle('on', this.checked)">${esc(k.nama)}</label>`; }).join('');

async function muatPaket_(){
  try { S.paketG = await call('dataPaket', S.user.token); return ''; }
  catch (e) { if (!S.user || !/atur-game\.sql/.test(e.message)) throw e; return `<div class="card"><p style="margin:0">${esc(e.message)}</p></div>`; }
}

/* ---------- Game yang tampil di tiap kelas ---------- */
const ringkasGame_ = l => !l ? 'Semua game tampil' : !l.length ? 'Hanya paket game' : l.length + ' dari ' + PETAK_GAME.length + ' game tampil';
async function gAturGame_(tab){
  const gagal = await muatPaket_(), kelas = kelasUtama_();
  main.innerHTML = `${tab}<div class="card"><h2>Game yang tampil</h2><p class="small muted" style="margin:0">Pilih kelas, lalu tentukan game yang boleh dimainkan siswanya. Kelas yang belum diatur menampilkan semua game.</p></div>
    ${gagal || (!kelas.length ? '<div class="card"><p class="muted" style="margin:0">Belum ada kelas.</p></div>'
      : kelas.map(k => { const l = S.paketG.kelas[k.id]; return `<button class="card gp-kelas" onclick="act.gpAtur('${k.id}')"><span class="grow"><b>${esc(k.nama)}</b><span class="small muted">${ringkasGame_(l)}</span>
        ${l && l.length ? `<span class="small">${l.filter(g => NAMA_GAME[g]).map(g => NAMA_GAME[g]).join(', ')}</span>` : ''}</span><span class="gp-ubah">Atur</span></button>`; }).join(''))}`;
}
function formAturGame_(id){
  const kelas = kelasUtama_(), k = kelas.find(x => x.id === id), l = S.paketG.kelas[id], lain = kelas.filter(x => x.id !== id);
  setCrumb(S.label.game + ' / ' + k.nama.replace(/ \/ /g, '/'));
  main.innerHTML = `<div data-jaga="semua" id="gpAturForm">
    <div class="card"><label class="gp-saklar"><input type="checkbox" id="gpBebas" ${!l || l.length ? 'checked' : ''} onchange="act.gpHitung()"><span><b>Tampilkan daftar game di kelas ini</b><span class="small muted">Jika dimatikan, siswa ${esc(k.nama)} hanya melihat paket game yang Anda buat untuk kelasnya.</span></span></label></div>
    <div class="card" id="gpPilih"><div class="item-head"><h2>Game yang tampil</h2><button class="btn sec sm" id="gpSemua" onclick="act.gpSemua()"></button></div>
      ${PETAK_GAME.map(([g, , ket]) => barisGame_(g, !l || !l.length || l.includes(g), ket)).join('')}</div>
    ${lain.length ? `<div class="card"><h2>Samakan di kelas lain</h2><p class="small muted">Pilih kelas lain yang ikut memakai pengaturan ini.</p><div class="pilih-kelas" id="gpLain">${cipKelas_(lain, [])}</div></div>` : ''}
    <button class="btn full" style="min-height:52px" onclick="act.gpSimpanAtur(this)">Simpan</button></div>`;
  S.gpKelas = id; act.gpHitung(); window.scrollTo(0, 0);
}

/* ---------- Daftar paket ---------- */
async function gPaket_(tab){
  const gagal = await muatPaket_(), baru = S.pgBaru; S.pgBaru = null;
  if (baru && !gagal) return bukaPaketForm_(null, baru);
  const kelas = kelasUtama_(), nama = p => kelas.filter(k => p.kelas.includes(k.id)).map(k => esc(k.nama)).join(', ') || 'Belum dibagikan ke kelas mana pun';
  main.innerHTML = `${tab}<div class="card"><h2>Paket game</h2><p class="small muted">Siapkan satu kumpulan soal, lalu pilih beberapa game sekaligus. Semua game dalam paket memakai soal yang sama. Siswa melihatnya paling atas di menu Game.</p>
      ${gagal ? '' : '<button class="btn" onclick="act.pgBaru()">+ Buat paket game</button>'}</div>
    ${gagal || S.paketG.paket.map(p => `<div class="card gp-paket"><div class="item-head"><b style="font-size:17px">${esc(p.nama)}</b><span class="badge ${p.aktif ? 'ok' : 'mute'}">${p.aktif ? 'Tampil' : 'Disembunyikan'}</span></div>
      <p class="small muted" style="margin:4px 0 8px">${nama(p)} · ${p.soal.length} soal</p>
      <div class="gp-deret">${p.game.filter(g => NAMA_GAME[g]).map(g => `<span>${potretGame_(g)}<small>${NAMA_GAME[g]}</small></span>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn sec sm" onclick="act.pgUbah('${p.id}')">Ubah</button><button class="btn sec sm" onclick="act.pgAktif('${p.id}')">${p.aktif ? 'Sembunyikan' : 'Tampilkan'}</button><button class="btn sec sm" onclick="act.pgSalin('${p.id}')">Salin</button><button class="btn danger sm" onclick="act.pgHapus('${p.id}')">Hapus</button></div></div>`).join('')}`;
}

/* ---------- Soal dari bank menjadi soal game ---------- */
const rapiPaket_ = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
/** pilihan yang menunjuk pilihan lain tidak ada artinya di game, karena pilihannya hanya tiga dan diacak */
const RUJUK_PILIHAN = /\b(di ?atas|semua (jawaban|pilihan)?\s*(benar|salah)|(jawaban|pilihan) [a-e]\b)|^[a-e]\s*(,|dan|&)\s*[a-e]\b/i;
/** Satu soal bank menjadi daftar soal paket; kosong bila tidak bisa dipakai di game. */
function pgDariBank_(q){
  const t = rapiPaket_(q.pertanyaan); if (!t || q.gambar) return [];
  const susun = (tanya, benar, salah) => {
    const ada = { [benar.toLowerCase()]: 1 }, s = salah.filter(x => x && !RUJUK_PILIHAN.test(x) && !ada[x.toLowerCase()] && (ada[x.toLowerCase()] = 1));
    return !tanya || !benar || RUJUK_PILIHAN.test(benar) ? [] : [s.length > 1 ? [tanya, benar, s[0], s[1]] : [tanya, benar]];
  };
  if (q.jenis === 'pg') { const p = q.pilihan.map(rapiPaket_); return susun(t, p[q.kunci] || '', p.filter((_, i) => i !== q.kunci)); }
  if (q.jenis === 'bs') return [[t].concat(+q.kunci ? ['Salah', 'Benar'] : ['Benar', 'Salah'])];
  if (q.jenis === 'isian') return susun(t, rapiPaket_(q.jawab[0]), []);
  if (q.jenis === 'jodoh') { const j = q.jawab.map(rapiPaket_); return [].concat(...q.pilihan.map((p, i) => susun(rapiPaket_(p), j[i] || '', acak_(j.filter((_, k) => k !== i))))); }
  return [];
}
/** Soal ketikan guru: pertanyaan = benar / salah / salah, pertanyaan = jawaban, atau pernyataan = Benar */
function uraiPaket_(teks){
  return String(teks).split(/\r?\n/).map(b => b.trim()).filter(Boolean).map((b, i) => {
    const p = b.lastIndexOf('='), t = p < 0 ? '' : rapiPaket_(b.slice(0, p)), j = p < 0 ? [] : b.slice(p + 1).split(/\s+\/\s+|\/(?=\S)|;/).map(rapiPaket_).filter(Boolean);
    if (!t || (j.length !== 1 && j.length !== 3)) throw new Error(`Baris ${i + 1} belum sesuai. Contoh: Organ pemompa darah? = Jantung / Ginjal / Hati`);
    const q = j.length === 1 && /^(benar|salah)$/i.test(j[0]) ? [t].concat(/^b/i.test(j[0]) ? ['Benar', 'Salah'] : ['Salah', 'Benar']) : [t].concat(j), g = galatSoal_(q);
    if (g) throw new Error(`Baris ${i + 1}: ${g}`);
    return q;
  });
}
function galatSoal_(q){
  if (q[0].length > PAKET_MAKS.tanya) return `pertanyaan terlalu panjang (${q[0].length} dari ${PAKET_MAKS.tanya} huruf).`;
  if (q.slice(1).some(x => x.length > PAKET_MAKS.jawab)) return `jawaban terlalu panjang, paling banyak ${PAKET_MAKS.jawab} huruf.`;
  if (new Set(q.slice(1).map(x => x.toLowerCase())).size !== q.length - 1) return 'jawaban benar dan salah tidak boleh sama.';
  return '';
}

/* ---------- Formulir paket ----------
   S.pg = { id, nama, kelas, game, soal, aktif, awal }; awal = isi saat dibuka, untuk mengenali perubahan yang belum disimpan */
const isiPg_ = () => { const { id, awal, ...d } = S.pg; return d; };
function bacaPg_(){
  if (!$('#pgForm')) return;
  S.pg.nama = $('#pgNama').value; S.pg.aktif = $('#pgTampil').checked;
  S.pg.kelas = $$('#pgKelas input:checked').map(i => i.value); S.pg.game = $$('#pgGame input:checked').map(i => i.value);
}
function paketUbah_(){ if (!S.pg || !($('#pgForm') || ($('#bankSoal') && S.bank && S.bank.paket))) return false; bacaPg_(); return JSON.stringify(isiPg_()) !== S.pg.awal; }
function bukaPaketForm_(p, soal, salin){
  const kelas = kelasUtama_().map(k => k.id);
  S.pg = p ? { id: salin ? null : p.id, nama: salin ? ('Salinan ' + p.nama).slice(0, 80) : p.nama, kelas: kelas.filter(k => p.kelas.includes(k)), game: PETAK_GAME.map(x => x[0]).filter(g => p.game.includes(g)), soal: p.soal.map(q => q.slice()), aktif: p.aktif }
    : { id: null, nama: '', kelas: kelas.length === 1 ? kelas.slice() : [], game: [], soal: [], aktif: true };
  S.pg.awal = JSON.stringify(isiPg_());
  if (soal) S.pg.soal = soal;
  if (salin) S.pg.awal = '';
  renderPaket_(); window.scrollTo(0, 0);
}
function renderPaket_(){
  const P = S.pg, kelas = kelasUtama_();
  setCrumb(S.label.game + ' / ' + (P.id ? 'Ubah paket' : 'Paket baru'));
  main.innerHTML = `<div id="pgForm">
    <div class="card"><label for="pgNama" style="margin-top:0">Nama paket</label><input id="pgNama" maxlength="80" value="${esc(P.nama)}" placeholder="mis. Bab 2: Struktur sel">
      <label>Untuk kelas</label><div class="pilih-kelas" id="pgKelas">${cipKelas_(kelas, P.kelas) || '<span class="small muted">Belum ada kelas</span>'}</div></div>
    <div class="card"><div class="item-head"><h2>Soal</h2><b id="pgJumlah" style="white-space:nowrap"></b></div>
      <div class="row" style="margin:8px 0 4px"><button class="btn sm" onclick="act.pgBank()">Ambil dari bank soal</button><button class="btn sec sm" onclick="act.pgKetik()">Ketik soal</button></div>
      <div id="pgSoal"></div></div>
    <div class="card" id="pgGame"></div>
    <div class="card"><label class="gp-saklar"><input type="checkbox" id="pgTampil" ${P.aktif ? 'checked' : ''}><span><b>Tampilkan ke siswa</b><span class="small muted">Matikan bila paket masih disiapkan.</span></span></label></div>
    <div class="savebar"><span class="small muted" id="pgInfo"></span><button class="btn" onclick="act.pgSimpan(this)">Simpan paket</button></div></div>`;
  isiSoalPaket_();
}
function isiSoalPaket_(){
  const S_ = S.pg.soal, batas = S.pgSemua ? S_.length : 10;
  $('#pgJumlah').textContent = S_.length + ' soal';
  $('#pgSoal').innerHTML = S_.length ? S_.slice(0, batas).map((q, i) => { const g = galatSoal_(q); return `<div class="gp-soal"><b>${i + 1}</b><div class="grow"><div>${esc(q[0])}</div>
      <div class="small"><span style="color:var(--ok);font-weight:700">${esc(q[1])}</span>${q.length === 4 ? ` <span class="muted">/ ${esc(q[2])} / ${esc(q[3])}</span>` : ''}</div>
      ${g ? `<div class="small gp-awas">Perlu diringkas: ${esc(g)}</div>` : ''}</div>
      <div class="gp-aksi"><button class="btn sec sm" aria-label="Ubah soal ${i + 1}" onclick="act.pgEdit(${i})">Ubah</button><button class="btn sec sm" aria-label="Hapus soal ${i + 1}" onclick="act.pgBuang(${i})">✕</button></div></div>`; }).join('')
      + (S_.length > batas ? `<button class="btn sec" style="width:100%" onclick="act.pgSemua()">Tampilkan ${S_.length - batas} soal lagi</button>` : '')
    : '<p class="small muted" style="margin:10px 0 0">Belum ada soal. Ambil dari bank soal, atau ketik sendiri.</p>';
  isiGamePaket_();
}
/** Daftar game beserta jumlah soal yang cocok; dihitung ulang setiap kali soalnya berubah. */
function isiGamePaket_(){
  const P = S.pg, pakai = Object.keys(GAME_PAKET), n = {}; pakai.forEach(g => { n[g] = soalUntuk_(g, P.soal).length; });
  $('#pgGame').innerHTML = `<div class="item-head"><h2>Game</h2>${pakai.some(g => n[g] >= GAME_PAKET[g].min) ? '<button class="btn sec sm" onclick="act.pgCocok()">Pilih yang cocok</button>' : ''}</div>
    <h3 class="sec-s">Memakai soal paket ini</h3>
    ${pakai.map(g => { const A = GAME_PAKET[g], kurang = n[g] < A.min; return barisGame_(g, P.game.includes(g), `${n[g]} soal cocok${kurang ? `, perlu minimal ${A.min}` : ''}${n[g] < P.soal.length || kurang ? `. ${A.ket}` : ''}`, kurang && P.game.includes(g)); }).join('')}
    <h3 class="sec-s" style="margin-top:16px">Memakai isi bawaan</h3><p class="small muted">Game ini punya isi sendiri, jadi soal paket tidak muncul di dalamnya.</p>
    ${gameIsi_().map(g => barisGame_(g, P.game.includes(g), PETAK_GAME.find(x => x[0] === g)[2])).join('')}`;
  infoPaket_();
}
const infoPaket_ = () => { const n = $$('#pgGame input:checked').length; $('#pgInfo').textContent = n ? n + ' game dipilih' : 'Belum ada game dipilih'; };
/** Menambahkan soal tanpa mengulang pertanyaan yang sudah ada. Hasilnya jumlah yang masuk. */
function tambahSoalPaket_(baru){
  const ada = new Set(S.pg.soal.map(q => q[0].toLowerCase())), masuk = baru.filter(q => !ada.has(q[0].toLowerCase()) && ada.add(q[0].toLowerCase()));
  if (S.pg.soal.length + masuk.length > PAKET_MAKS.soal) throw new Error(`Satu paket paling banyak ${PAKET_MAKS.soal} soal. Kurangi dulu pilihannya.`);
  S.pg.soal = S.pg.soal.concat(masuk); return masuk.length;
}

const aksiPaket = {
  /* --- game yang tampil --- */
  gpAtur(id){ formAturGame_(id); },
  gpHitung(){
    if ($('#pgForm')) { bacaPg_(); $$('#pgGame .gp-game').forEach(l => { const i = l.querySelector('input'); l.querySelector('small').classList.toggle('gp-awas', i.checked && !bisaPaket_(i.value, S.pg.soal)); }); return infoPaket_(); }
    $('#gpPilih').hidden = !$('#gpBebas').checked;
    $('#gpSemua').textContent = $$('#gpPilih input').every(i => i.checked) ? 'Kosongkan' : 'Pilih semua';
  },
  gpSemua(){ const l = $$('#gpPilih input'), ya = !l.every(i => i.checked); l.forEach(i => { i.checked = ya; }); act.gpHitung(); },
  gpSimpanAtur: btn => jalan(async () => {
    const semua = $$('#gpPilih input'), pilih = semua.filter(i => i.checked).map(i => i.value), bebas = $('#gpBebas').checked;
    if (bebas && !pilih.length) throw new Error('Pilih minimal satu game, atau matikan daftar game di kelas ini.');
    const kelas = [S.gpKelas, ...$$('#gpLain input:checked').map(i => i.value)];
    btn.disabled = true;
    try { await call('aturGame', S.user.token, kelas, !bebas ? [] : pilih.length === semua.length ? null : pilih); } finally { btn.disabled = false; }
    toast('Pengaturan tersimpan' + (kelas.length > 1 ? ' di ' + kelas.length + ' kelas' : '')); go('game', true);
  }),
  /* --- paket --- */
  pgBaru(){ S.pgSemua = false; bukaPaketForm_(null); },
  pgUbah(id){ S.pgSemua = false; bukaPaketForm_(S.paketG.paket.find(p => p.id === id)); },
  pgSalin(id){ S.pgSemua = false; bukaPaketForm_(S.paketG.paket.find(p => p.id === id), null, true); },
  pgAktif: id => jalan(async () => {
    const p = S.paketG.paket.find(x => x.id === id), ada = S.g.kelas.map(k => k.id);
    await call('simpanPaket', S.user.token, id, { nama: p.nama, kelas: p.kelas.filter(k => ada.includes(k)), game: p.game, soal: p.soal, aktif: !p.aktif });
    toast(p.aktif ? 'Paket disembunyikan dari siswa' : 'Paket ditampilkan ke siswa'); gGame();
  }),
  pgHapus: id => jalan(async () => {
    if (!await tanya(`Hapus paket "${S.paketG.paket.find(p => p.id === id).nama}"? Skor siswa tidak berubah.`)) return;
    await call('hapusPaket', S.user.token, id); toast('Paket dihapus'); gGame();
  }),
  pgSemua(){ S.pgSemua = true; isiSoalPaket_(); },
  pgCocok(){ bacaPg_(); S.pg.game = [...new Set(S.pg.game.concat(Object.keys(GAME_PAKET).filter(g => soalUntuk_(g, S.pg.soal).length >= GAME_PAKET[g].min)))]; isiGamePaket_(); },
  pgBuang(i){ bacaPg_(); S.pg.soal.splice(i, 1); isiSoalPaket_(); },
  pgKetik: () => jalan(async () => {
    bacaPg_(); let n = 0;
    if (!await dialogIsi_('Ketik soal', `<p class="small muted" style="margin-top:0">Satu soal per baris. Tulis jawaban benar dulu, lalu dua jawaban salah.</p>
      <textarea id="pgTeks" rows="8" aria-label="Soal" placeholder="Organ pemompa darah? = Jantung / Ginjal / Hati&#10;Sel hewan punya dinding sel = Salah&#10;Zat hijau daun? = Klorofil"></textarea>
      <p class="small muted">Boleh juga pernyataan dengan jawaban Benar atau Salah, atau satu jawaban saja tanpa pengecoh.</p>`,
      () => { const l = uraiPaket_($('#pgTeks').value); if (!l.length) throw new Error('Tulis dulu soalnya.'); n = tambahSoalPaket_(l); }, 'Tambahkan')) return;
    isiSoalPaket_(); toast(n + ' soal ditambahkan');
  }),
  pgEdit: i => jalan(async () => {
    bacaPg_(); const q = S.pg.soal[i], bs = q.length === 3;
    if (!await dialogIsi_('Ubah soal ' + (i + 1), `<label style="margin-top:0">Pertanyaan<textarea id="peTanya" rows="4">${esc(q[0])}</textarea></label>
      ${bs ? `<label>Jawaban<select id="peBenar"><option ${q[1] === 'Benar' ? 'selected' : ''}>Benar</option><option ${q[1] === 'Salah' ? 'selected' : ''}>Salah</option></select></label>`
        : `<label>Jawaban benar<input id="peBenar" value="${esc(q[1])}"></label><label>Jawaban salah 1<input id="peS1" value="${esc(q[2] || '')}"></label><label>Jawaban salah 2<input id="peS2" value="${esc(q[3] || '')}"></label>
        <p class="small muted">Jawaban pendek lebih enak dimainkan. Lari Sel hanya memakai jawaban sampai ${GAME_PAKET.lari.j} huruf.</p>`}`, () => {
      const t = rapiPaket_($('#peTanya').value), b = rapiPaket_($('#peBenar').value), s = bs ? [b === 'Benar' ? 'Salah' : 'Benar'] : [rapiPaket_($('#peS1').value), rapiPaket_($('#peS2').value)].filter(Boolean);
      if (!t || !b) throw new Error('Pertanyaan dan jawaban benar wajib diisi.');
      if (!bs && s.length === 1) throw new Error('Isi dua jawaban salah, atau kosongkan keduanya.');
      const baru = [t, b].concat(s), g = galatSoal_(baru); if (g) throw new Error(g[0].toUpperCase() + g.slice(1));
      if (S.pg.soal.some((x, k) => k !== i && x[0].toLowerCase() === t.toLowerCase())) throw new Error('Pertanyaan ini sudah ada di paket.');
      S.pg.soal[i] = baru;
    })) return;
    isiSoalPaket_();
  }),
  pgBank: () => jalan(async () => {
    bacaPg_(); const list = await call('dataBank', S.user.token);
    if (!$('#pgForm')) return;
    bacaPg_(); const cocok = list.filter(q => pgDariBank_(q).length);
    S.bank = { list: cocok, pilih: new Set(), editor: true, paket: true, lewat: list.length - cocok.length };
    window.scrollTo(0, 0); renderBank();
  }),
  pgPakaiBank: () => jalan(async () => {
    const baru = [].concat(...S.bank.list.filter(q => S.bank.pilih.has(q.id)).map(pgDariBank_)); if (!baru.length) throw new Error('Pilih soalnya dulu.');
    const n = tambahSoalPaket_(baru); renderPaket_(); window.scrollTo(0, 0);
    toast(n + ' soal ditambahkan' + (n < baru.length ? `, ${baru.length - n} sudah ada` : ''));
  }),
  pgSimpan: btn => jalan(async () => {
    bacaPg_(); const P = S.pg, d = Object.assign(isiPg_(), { nama: P.nama.trim() });
    if (!d.nama) throw new Error('Isi dulu nama paketnya.');
    if (!d.kelas.length) throw new Error('Pilih minimal satu kelas.');
    if (!d.game.length) throw new Error('Pilih minimal satu game.');
    d.soal.forEach((q, i) => { const g = galatSoal_(q); if (g) throw new Error(`Soal nomor ${i + 1}: ${g}`); });
    const kurang = d.game.find(g => !bisaPaket_(g, d.soal)); if (kurang) throw new Error(`${NAMA_GAME[kurang]} perlu minimal ${GAME_PAKET[kurang].min} soal yang cocok. Tambah soal, atau hapus centangnya.`);
    btn.disabled = true;
    try { await call('simpanPaket', S.user.token, P.id, d); } finally { btn.disabled = false; }
    S.pg = null; toast('Paket game tersimpan'); S.tabGame = 'paket'; go('game', true);
  })
};
Object.assign(act, aksiPaket);
