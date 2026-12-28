/* Kembalikan data dari cadangan (Pengaturan > Cadangan data). Dimuat saat tombolnya ditekan (lihat muatPulih_ di index.html).
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_PULIH (index.html) dan di sw.js.
   Yang dibaca hanya lembar "pemulihan": satu baris database per nomor, isinya "~" + potongan JSON (dibuat ekspor_semua dan
   API.cadanganPulih). Database hanya menambah baris yang hilang dan milik guru yang masuk (fungsi pulihkan_tabel). */

/* Urutan memasukkan data: induk lebih dulu. acuan = kolom yang menunjuk ke tabel lain. */
const PULIH_TABEL = {
  kelas: { acuan: {} },
  siswa: { acuan: { id_kelas: 'kelas' } },
  materi: { acuan: {} },
  tugas: { acuan: { id_kelas: 'kelas' } },
  pertemuan: { acuan: { id_kelas: 'kelas' } },
  jadwal: { acuan: { id_kelas: 'kelas' } },
  pengumuman: { acuan: { id_kelas: 'kelas' } },
  sikap: { acuan: { id_kelas: 'kelas', id_siswa: 'siswa' } },
  wali_catatan: { acuan: { id_kelas: 'kelas', id_siswa: 'siswa' } },
  catatan_siswa: { acuan: { id_siswa: 'siswa' } },
  tanya: { acuan: { id_kelas: 'kelas', id_siswa: 'siswa', id_tugas: 'tugas', id_materi: 'materi' } },
  kisi: { acuan: {} }, bank_soal: { acuan: {} }, paket_game: { acuan: {} }, perangkat_ajar: { acuan: {} },
  soal: { anak: true, acuan: { id_tugas: 'tugas' } },
  kumpul: { anak: true, acuan: { id_tugas: 'tugas', id_siswa: 'siswa' } },
  kuis_susulan: { anak: true, acuan: { id_tugas: 'tugas', id_siswa: 'siswa' } },
  kuis_mulai: { anak: true, acuan: { id_tugas: 'tugas', id_siswa: 'siswa' } },
  kirim_ulang: { anak: true, acuan: { id_tugas: 'tugas', id_siswa: 'siswa' } },
  absen: { anak: true, acuan: { id_kelas: 'kelas', id_siswa: 'siswa' } },
  riwayat_kelas: { anak: true, acuan: { id_kelas: 'kelas', id_siswa: 'siswa' } },
  deskripsi_rapor: { anak: true, acuan: { id_siswa: 'siswa', id_mapel: 'kelas' } },
  rekap_manual: { anak: true, acuan: { id_kelas: 'kelas' } },
  soal_game: { anak: true, acuan: { id_kelas: 'kelas' } },
  skor_game: { anak: true, acuan: { id_siswa: 'siswa' } },
  lab_kerja: { anak: true, acuan: { id_siswa: 'siswa' } },
  wali_kelas: { anak: true, acuan: { id_kelas: 'kelas' } },
  wali_biodata: { anak: true, acuan: { id_siswa: 'siswa' } },
  wali_harian: { anak: true, acuan: { id_kelas: 'kelas' } },
  tanya_balas: { anak: true, acuan: { id_tanya: 'tanya' } },
  materi_isi: { anak: true, acuan: { id_materi: 'materi' } },
  gambar_soal: { gambar: true, acuan: {} }, materi_gambar: { gambar: true, acuan: {} },
  tukin: { anak: true, acuan: {} }
};
/* Pengelompokan di layar pilihan. nama(r, d) = tulisan satu baris; tanpa nama = satu centang untuk semuanya. */
const PULIH_KELOMPOK = [
  ['kelas', 'Kelas', (r, d) => [r.nama + (r.mapel ? ' · ' + r.mapel : ''), d.siswa.filter(x => x.id_kelas === r.id).length + ' siswa, ' + d.tugas.filter(x => x.id_kelas === r.id).length + ' tugas']],
  ['siswa', 'Siswa', (r, d) => [r.nama, 'NISN ' + r.nis + ' · ' + pulihKelas_(r, d)]],
  ['tugas', 'Tugas', (r, d) => [r.judul, pulihKelas_(r, d) + ' · ' + d.kumpul.filter(x => x.id_tugas === r.id).length + ' pengumpulan']],
  ['materi', 'Materi', r => [r.judul, tgl(r.dibuat)]],
  ['pertemuan', 'Jurnal dan presensi', (r, d) => [tglHari(r.tanggal), pulihKelas_(r, d) + (r.materi ? ' · ' + r.materi : '')]],
  ['pengumuman', 'Pengumuman', (r, d) => [r.judul, pulihKelas_(r, d)]],
  ['perangkat_ajar', 'Perangkat Ajar', r => [(r.data && (r.data.judul || r.data.mapel)) || r.jenis, r.jenis]],
  ['kisi', 'Kisi-kisi', r => [r.judul, 'Bab ' + r.bab]],
  ['jadwal', 'Jadwal mengajar'], ['sikap', 'Catatan sikap'], ['wali_catatan', 'Pembinaan dan prestasi di Wali Kelas'],
  ['catatan_siswa', 'Catatan konseling dan anekdot'], ['tanya', 'Pertanyaan siswa'], ['bank_soal', 'Bank soal'],
  ['paket_game', 'Paket game', r => [r.nama, r.soal.length + ' soal']]
];
const pulihKelas_ = (r, d) => (d.kelas.find(k => k.id === r.id_kelas) || {}).nama || 'Kelas tidak dikenal';

/** Lembar "pemulihan" menjadi { tabel: [baris] } milik guru yang sedang masuk. baris = [[tabel, nomor, bagian, isi]] */
function pulihBaca_(baris, u){
  const bagian = new Map();
  baris.forEach(([tabel, nomor, urut, isi]) => {
    const k = tabel + '|' + nomor; if (!bagian.has(k)) bagian.set(k, { tabel: tabel, isi: [] });
    bagian.get(k).isi.push([Number(urut), String(isi).replace(/^'?~/, '')]);
  });
  const d = { guru: [] }; Object.keys(PULIH_TABEL).forEach(t => { d[t] = []; });
  bagian.forEach(b => {
    if (!d[b.tabel]) return;
    try { d[b.tabel].push(JSON.parse(b.isi.sort((x, y) => x[0] - y[0]).map(x => x[1]).join(''))); }
    catch (e) { throw new Error('File cadangan ini rusak atau terpotong. Unduh lagi, lalu coba kembali.'); }
  });
  const lama = d.guru.find(g => g.id === u.id) || d.guru.find(g => String(g.username).toLowerCase() === String(u.username).toLowerCase());
  if (!lama) throw new Error('Cadangan ini tidak memuat data akunmu.');
  Object.keys(PULIH_TABEL).forEach(t => {
    const punya = {}; Object.entries(PULIH_TABEL[t].acuan).forEach(([k, t2]) => { punya[k] = d['_' + t2]; });
    d[t] = d[t].filter(r => ('id_guru' in r ? r.id_guru === lama.id : Object.keys(punya).every(k => r[k] == null || punya[k].has(r[k]))));
    d[t].forEach(r => { if ('id_guru' in r) r.id_guru = u.id; });
    d['_' + t] = new Set(d[t].map(r => r.id));
  });
  return d;
}
/** Baris yang ikut dikembalikan untuk pilihan guru. hilang dan pilih = { tabel: Set(id) } */
function pulihSusun_(d, hilang, pilih){
  const ambil = {}, hasil = {}, ada = (t, id) => ambil[t] && ambil[t].has(id);
  Object.keys(PULIH_TABEL).forEach(t => { ambil[t] = new Set(pilih[t] || []); });
  // kelas mapel kedua dan tugas remedial butuh induknya
  [['kelas', 'induk'], ['tugas', 'remedial_dari']].forEach(([t, k]) => d[t].forEach(r => { if (ada(t, r.id) && r[k] && hilang[t].has(r[k])) ambil[t].add(r[k]); }));
  const tgl_ = new Set(d.pertemuan.filter(r => ada('pertemuan', r.id)).map(r => r.id_kelas + r.tanggal));
  Object.entries(PULIH_TABEL).forEach(([t, x]) => {
    if (x.gambar) return;
    hasil[t] = d[t].filter(r => {
      const ikut = Object.entries(x.acuan).some(([k, t2]) => r[k] && ada(t2, r[k]));
      if (x.anak) return ikut || (t === 'absen' && tgl_.has(r.id_kelas + r.tanggal)) || (t === 'tukin' && !S.g.kelas.length);
      if (!hilang[t].has(r.id)) return false;
      if (ikut) ambil[t].add(r.id);
      return ada(t, r.id);
    });
  });
  const kode = n => new Set(n.flatMap(t => hasil[t].flatMap(r => JSON.stringify(r).match(/\b[0-9a-f]{32}\b/g) || [])));
  const soal = kode(['soal', 'bank_soal']), materi = kode(['materi_isi']);
  hasil.gambar_soal = d.gambar_soal.filter(r => soal.has(r.id)); hasil.materi_gambar = d.materi_gambar.filter(r => materi.has(r.id));
  return hasil;
}
/** Dikirim sedikit demi sedikit. Kelas dan tugas diulang karena bisa menunjuk ke baris lain di tabel yang sama. */
async function pulihKirim_(hasil, kabar){
  const urut = ['gambar_soal', 'materi_gambar'].concat(Object.keys(PULIH_TABEL).filter(t => !PULIH_TABEL[t].gambar)), total = urut.reduce((a, t) => a + hasil[t].length, 0);
  let sudah = 0, peta = {}; const masuk = {};
  for (const t of urut) {
    let rows = hasil[t];
    if (Object.keys(peta).length) rows = JSON.parse(JSON.stringify(rows).replace(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g, id => peta[id] || id));
    masuk[t] = 0;
    for (let ulang = 0; ulang < (t === 'kelas' || t === 'tugas' ? 2 : 1); ulang++) {
      for (let i = 0; i < rows.length;) {
        const kirim = []; let berat = 0;
        while (i < rows.length && kirim.length < (t === 'siswa' ? 15 : 300) && (!kirim.length || berat < 4e5)) { berat += JSON.stringify(rows[i]).length; kirim.push(rows[i++]); }
        const r = await rpc('pulihkan_tabel', { p_token: S.user.token, p_tabel: t, p_baris: kirim });
        masuk[t] += r.masuk; Object.assign(peta, r.peta);
        if (!ulang) { sudah += kirim.length; kabar(Math.round(sudah / total * 100)); }
      }
    }
  }
  return masuk;
}

async function pulihMulai_(file){
  busy(true);
  let d, hilang, kelompok;
  try {
    await muatXlsx_();
    let wb; try { wb = XLSX.read(await file.arrayBuffer(), { type: 'array', raw: true, sheets: ['pemulihan'] }); } catch (e) { throw new Error('File ini bukan file Excel (.xlsx).'); }
    const ws = wb.Sheets.pemulihan;
    if (!ws) throw new Error('File ini tidak memuat lembar "pemulihan". Yang bisa dipakai hanya cadangan yang dibuat setelah fitur ini dipasang.');
    const baris = XLSX.utils.sheet_to_json(ws, { header: 1 }), kol = ['tabel', 'nomor', 'bagian', 'isi'].map(k => (baris[0] || []).indexOf(k));
    if (kol.includes(-1)) throw new Error('Lembar "pemulihan" di file ini tidak dikenali.');
    d = pulihBaca_(baris.slice(1).filter(r => r.length).map(r => kol.map(i => r[i])), { id: S.user.id, username: S.g.profil.username });
    const tanya_ = {}; PULIH_KELOMPOK.forEach(([t]) => { if (d[t].length) tanya_[t] = d[t].map(r => r.id); });
    const x = await rpc('cek_pulih', { p_token: S.user.token, p_id: tanya_ }).catch(e => { throw tanpaFungsi_(e) ? new Error('Database perlu diperbarui dulu. Jalankan file cadangan-pulih.sql di Supabase, lalu coba lagi.') : e; });
    hilang = {}; PULIH_KELOMPOK.forEach(([t]) => { hilang[t] = new Set(x[t] || []); });
  } finally { busy(false); }
  // yang induknya juga hilang ikut kelas, siswa, tugas, atau materinya, jadi tidak ditawarkan sendiri
  const sendiri = (t, r) => Object.entries(PULIH_TABEL[t].acuan).every(([k, t2]) => !r[k] || !hilang[t2] || !hilang[t2].has(r[k]));
  kelompok = PULIH_KELOMPOK.map(([t, judul, nama]) => ({ t: t, judul: judul, nama: nama, rows: d[t].filter(r => hilang[t].has(r.id) && sendiri(t, r)) })).filter(k => k.rows.length);
  if (!kelompok.length) return info('Tidak ada yang hilang', 'Semua data di cadangan ini masih ada di aplikasi. Tidak ada yang perlu dikembalikan.');
  const baris = (t, id, a, b) => `<label><input type="checkbox" data-t="${t}" value="${esc(id)}"><span class="grow">${esc(a)}${b ? `<span class="small muted" style="display:block;font-weight:400">${esc(b)}</span>` : ''}</span></label>`;
  let masuk;
  const ok = await dialogIsi_('Kembalikan dari cadangan', `<p style="margin-top:0">Ini data yang ada di cadangan tetapi sudah tidak ada di aplikasi. Centang yang ingin dikembalikan. Data yang masih ada tidak akan diubah.</p>
    ${kelompok.map(k => `<h3 class="sec-s">${k.judul} (${k.rows.length})</h3><div class="apr-daftar">${k.nama ? k.rows.map(r => baris(k.t, r.id, ...k.nama(r, d))).join('') : baris(k.t, '*', 'Kembalikan ' + k.rows.length + ' data')}</div>`).join('')}
    <p class="small muted">Tugas, nilai, dan presensi milik kelas atau siswa yang dicentang ikut kembali. Siswa yang kata sandinya tidak ada di cadangan masuk lagi dengan NISN.</p>
    <p class="small" id="puKabar" role="status"></p>`, async () => {
    const pilih = {};
    $$('#mIsi input[data-t]:checked').forEach(i => { const t = i.dataset.t; pilih[t] = (pilih[t] || []).concat(i.value === '*' ? kelompok.find(k => k.t === t).rows.map(r => r.id) : i.value); });
    if (!Object.keys(pilih).length) throw new Error('Centang dulu yang ingin dikembalikan.');
    try { masuk = await pulihKirim_(pulihSusun_(d, hilang, pilih), p => { $('#puKabar').textContent = 'Mengembalikan data, ' + p + '%. Jangan tutup halaman ini.'; }); }
    catch (e) { $('#puKabar').textContent = 'Terhenti sebelum selesai. Tekan Kembalikan lagi untuk melanjutkan; yang sudah masuk tidak akan dobel.'; throw e; }
  }, 'Kembalikan');
  if (!ok) return;
  await segarkan_(); await go('akun');
  const teks = [['kelas', 'kelas'], ['siswa', 'siswa'], ['tugas', 'tugas'], ['kumpul', 'pengumpulan dan nilai'], ['pertemuan', 'jurnal'], ['absen', 'presensi siswa'], ['materi', 'materi']].filter(x => masuk[x[0]]).map(x => masuk[x[0]] + ' ' + x[1]);
  const semua = Object.values(masuk).reduce((a, b) => a + b, 0);
  await info(semua ? 'Data sudah kembali' : 'Tidak ada yang ditambahkan', semua ? (teks.length ? 'Yang masuk: ' + teks.join(', ') + '.' : semua + ' data masuk.') : 'Data yang dipilih sudah ada, atau NISN siswanya dipakai di kelas guru lain.');
}
