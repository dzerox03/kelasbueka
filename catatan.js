/* Buku catatan konseling dan anekdot siswa, bagian paling akhir di Perangkat Ajar.
   Dimuat dari perangkat.js (bukaCatatan_) dan memakai blok dokumennya: paWord_, paHtml_, paKepala_.
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_CATATAN (perangkat.js) dan di sw.js.
   Bentuk data (satu baris = satu catatan, { id, idSiswa, jenis, tanggal, data }), hanya terlihat oleh guru yang menulisnya:
   - anekdot: { bidang, nada: positif|netral|perlu, tempat, peristiwa, tafsir, tindak, selesai }
   - konseling: { bidang, asal, masalah, proses, hasil, tindak, selesai }
   - instrumen: { oleh: guru|siswa, jwb: { kode butir: 1..4 }, bakat, ket }; butir tanpa jawaban tidak dihitung */

document.head.insertAdjacentHTML('beforeend', `<style id="gaya-catatan">
.ct-butir{border:0;border-top:1px solid var(--line);margin:0;padding:12px 0;min-width:0}
.ct-butir legend{float:left;width:100%;padding:0 0 8px;font-weight:600}
.ct-skala{clear:both;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.ct-skala label{margin:0;position:relative;cursor:pointer}
.ct-skala input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.ct-skala span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:46px;height:100%;padding:3px 2px;border:1.5px solid var(--line);border-radius:10px;font-size:12px;line-height:1.2;color:var(--ink);background:var(--card)}
.ct-skala input:checked+span{border-color:var(--pri);background:var(--pri-soft);color:var(--pri);font-weight:700}
.ct-skala .ct-kosong input:checked+span{border-color:var(--line);background:var(--mute-soft);color:var(--muted)}
.ct-skala input:focus-visible+span{outline:2px solid var(--pri);outline-offset:2px}
.ct-hasil{display:grid;gap:12px}
.ct-hasil .item-head{align-items:center}
.ct-bar{height:8px;border-radius:9px;background:var(--mute-soft);overflow:hidden;margin-top:5px}
.ct-bar i{display:block;height:100%;border-radius:9px;background:var(--ok)}
.ct-bar i.warn{background:var(--warn)}.ct-bar i.bad{background:var(--bad)}
.ct-uraian{white-space:pre-line;overflow-wrap:anywhere;margin:4px 0 0}
.ct-uraian b{font-size:inherit}
.ct-tombol{display:grid;gap:10px}.ct-tombol .row{margin:0}
.ct-saran{margin:0;padding-left:20px;display:grid;gap:8px}
.ct-cek{display:flex!important;gap:10px;align-items:center;color:var(--ink)!important}
.ct-cek input{width:auto;flex:none}
</style>`);

/* ================= Instrumen ================= */
/* Butir: [kode, indikator, pernyataan di lembar observasi guru, pernyataan di angket siswa, saran bila kendala sering muncul].
   Kode tersimpan bersama jawaban, jadi jangan dipakai ulang untuk pernyataan lain. */
const CT_ASPEK = [
  { id: 'sikap', nama: 'Sikap', kategori: ['Perlu pembinaan', 'Cukup', 'Baik', 'Sangat baik'], butir: [
    ['s1', 'Religius', 'Berdoa dengan tertib sebelum dan sesudah belajar', 'Saya berdoa dengan tertib sebelum dan sesudah belajar'],
    ['s2', 'Kejujuran', 'Mengerjakan ulangan tanpa menyontek', 'Saya mengerjakan ulangan tanpa menyontek'],
    ['s3', 'Kedisiplinan', 'Masuk kelas tepat waktu', 'Saya masuk kelas tepat waktu'],
    ['s4', 'Tanggung jawab', 'Mengumpulkan tugas sesuai batas waktu', 'Saya mengumpulkan tugas sesuai batas waktu'],
    ['s5', 'Sopan santun', 'Berbicara dengan sopan kepada guru dan teman', 'Saya berbicara dengan sopan kepada guru dan teman'],
    ['s6', 'Kerja sama', 'Mengerjakan bagiannya dalam kerja kelompok', 'Saya mengerjakan bagian saya dalam kerja kelompok'],
    ['s7', 'Kepedulian', 'Membantu teman yang mengalami kesulitan', 'Saya membantu teman yang mengalami kesulitan'],
    ['s8', 'Percaya diri', 'Berani menyampaikan pendapat di kelas', 'Saya berani menyampaikan pendapat di kelas']],
    saran: ['Sepakati satu atau dua kebiasaan yang akan diperbaiki, lalu pantau setiap pekan bersama wali kelas.', 'Beri contoh dan pengingat yang jelas, serta hargai setiap kemajuan kecil.', 'Pertahankan dengan pujian yang menyebut perilakunya secara khusus.', 'Beri kepercayaan sebagai teladan, misalnya memimpin kelompok atau membantu teman.'] },
  { id: 'perilaku', nama: 'Perilaku belajar', kategori: ['Perlu pembinaan', 'Cukup', 'Baik', 'Sangat baik'], butir: [
    ['p1', 'Perhatian', 'Memperhatikan penjelasan guru', 'Saya memperhatikan penjelasan guru'],
    ['p2', 'Keaktifan', 'Bertanya atau menjawab pertanyaan saat pelajaran', 'Saya bertanya atau menjawab pertanyaan saat pelajaran'],
    ['p3', 'Kemandirian', 'Mengerjakan tugas individu dengan usaha sendiri', 'Saya mengerjakan tugas individu dengan usaha sendiri'],
    ['p4', 'Kepatuhan', 'Mematuhi aturan penggunaan HP di kelas', 'Saya mematuhi aturan penggunaan HP di kelas'],
    ['p5', 'Pengendalian diri', 'Tetap tenang saat berbeda pendapat dengan teman', 'Saya tetap tenang saat berbeda pendapat dengan teman'],
    ['p6', 'Ketertiban', 'Mengikuti pelajaran tanpa mengganggu teman', 'Saya mengikuti pelajaran tanpa mengganggu teman']],
    saran: ['Bicarakan penyebabnya secara pribadi, lalu buat kesepakatan perilaku di kelas yang tertulis dan mudah dipantau.', 'Atur tempat duduk dan beri tugas singkat bertahap supaya siswa tetap terlibat.', 'Pertahankan dengan memberi kesempatan bertanya dan memimpin diskusi.', 'Libatkan sebagai tutor sebaya atau penanggung jawab kegiatan kelas.'] },
  { id: 'minat', nama: 'Minat belajar', kategori: ['Rendah', 'Cukup', 'Tinggi', 'Sangat tinggi'], butir: [
    ['m1', 'Perasaan senang', 'Terlihat senang mengikuti pelajaran', 'Saya senang mengikuti pelajaran ini'],
    ['m2', 'Ketertarikan', 'Menunjukkan rasa ingin tahu pada materi baru', 'Saya ingin tahu lebih banyak tentang materi baru'],
    ['m3', 'Perhatian', 'Mencatat hal penting tanpa disuruh', 'Saya mencatat hal penting tanpa disuruh'],
    ['m4', 'Keterlibatan', 'Bersemangat mengikuti praktikum atau kegiatan kelas', 'Saya bersemangat mengikuti praktikum atau kegiatan kelas'],
    ['m5', 'Inisiatif', 'Mencari bahan belajar tambahan dari buku atau internet', 'Saya mencari bahan belajar tambahan dari buku atau internet'],
    ['m6', 'Ketekunan', 'Tetap berusaha saat menemui soal yang sulit', 'Saya tetap berusaha saat menemui soal yang sulit']],
    saran: ['Cari tahu kegiatan yang disukai siswa, lalu hubungkan materi dengan kegiatan itu.', 'Beri pilihan cara belajar atau bentuk tugas, misalnya praktik, gambar, atau video.', 'Beri tantangan tambahan sesuai topik yang disukai siswa.', 'Arahkan ke pengayaan, lomba, atau proyek sesuai minatnya.'] },
  { id: 'kendala', nama: 'Kendala belajar', kendala: true, kategori: ['Sangat ringan', 'Ringan', 'Sedang', 'Berat'], butir: [
    ['k1', 'Pemahaman materi', 'Kesulitan memahami materi yang dijelaskan', 'Saya kesulitan memahami materi yang dijelaskan', 'Beri penjelasan ulang dengan contoh yang lebih sederhana, dan sediakan remedial atau tutor sebaya.'],
    ['k2', 'Konsentrasi', 'Sulit berkonsentrasi saat belajar', 'Saya sulit berkonsentrasi saat belajar', 'Dudukkan di tempat yang minim gangguan, dan bagi tugas menjadi bagian-bagian pendek.'],
    ['k3', 'Kondisi fisik', 'Tampak sakit, lelah, atau mengantuk saat pelajaran', 'Saya merasa sakit, lelah, atau mengantuk saat pelajaran', 'Tanyakan pola tidur dan kesehatannya, lalu hubungi orang tua atau UKS bila berlanjut.'],
    ['k4', 'Emosi', 'Tampak cemas, murung, atau mudah marah', 'Saya merasa cemas, sedih, atau mudah marah', 'Ajak berbicara di tempat yang tenang, dengarkan tanpa menghakimi, dan libatkan guru BK.'],
    ['k5', 'Pertemanan', 'Tampak menyendiri atau dijauhi teman', 'Saya merasa sendirian atau dijauhi teman', 'Perhatikan kemungkinan perundungan, atur kelompok yang mendukung, dan libatkan guru BK serta wali kelas.'],
    ['k6', 'Keluarga', 'Menceritakan masalah keluarga yang mengganggu belajarnya', 'Ada masalah keluarga yang mengganggu belajar saya', 'Jaga kerahasiaannya, lalu koordinasikan dengan guru BK sebelum menghubungi keluarga.'],
    ['k7', 'Sarana belajar', 'Terhambat belajar karena tidak punya buku, HP, atau internet', 'Saya terhambat belajar karena tidak punya buku, HP, atau internet', 'Pinjamkan buku atau beri bahan cetak, dan beri pilihan tugas tanpa internet.'],
    ['k8', 'Kehadiran', 'Tidak masuk sekolah tanpa keterangan', 'Saya tidak masuk sekolah tanpa memberi keterangan', 'Hubungi orang tua bersama wali kelas untuk mengetahui penyebab ketidakhadirannya.']] }
];
const CT_SKALA = ['Tidak pernah', 'Kadang-kadang', 'Sering', 'Selalu'];
const CT_BATAS = ['1,00 sampai 1,75', '1,76 sampai 2,50', '2,51 sampai 3,25', '3,26 sampai 4,00'];
const CT_OLEH = { guru: 'Observasi guru', siswa: 'Angket siswa' };
const CT_NADA = { positif: ['Positif', 'ok'], netral: ['Netral', 'mute'], perlu: ['Perlu perhatian', 'bad'] };
const CT_BIDANG = ['Sikap', 'Perilaku', 'Minat', 'Kendala khusus'];
const CT_LAYANAN = ['Belajar', 'Pribadi', 'Sosial', 'Karier'];
const CT_ASAL = ['Siswa datang sendiri', 'Dipanggil guru', 'Permintaan wali kelas', 'Permintaan orang tua'];
const CT_BAHAYA = 'Bila ada tanda kekerasan, perundungan, atau keinginan menyakiti diri, jangan menunggu hasil instrumen. Segera libatkan guru BK dan pimpinan madrasah.';
const CT_ALAT = 'Instrumen ini alat bantu pengamatan guru, bukan tes psikologi. Hasilnya tidak dipakai untuk menyimpulkan gangguan atau penyakit, dan butirnya belum diuji validitas dan reliabilitasnya secara statistik.';

/** Skor satu aspek = rata-rata butir yang terisi, 1 sampai 4. Kurang dari separuh butir terisi: null. */
function ctSkor_(x, a){
  const n = a.butir.map(b => x.data.jwb[b[0]]).filter(Boolean);
  if (n.length * 2 < a.butir.length) return null;
  const skor = Math.round(n.reduce((p, q) => p + q, 0) / n.length * 100) / 100, k = skor <= 1.75 ? 0 : skor <= 2.5 ? 1 : skor <= 3.25 ? 2 : 3;
  return { skor: skor, k: k, kategori: a.kategori[k], warna: (a.kendala ? ['ok', 'ok', 'warn', 'bad'] : ['bad', 'warn', 'ok', 'ok'])[k] };
}
const ctAngka_ = n => n.toFixed(2).replace('.', ',');
const ctTeksSkor_ = h => h ? `${ctAngka_(h.skor)} (${h.kategori})` : '-';

/* ================= Data ================= */
const ctPeriode_ = () => SEMESTER_AKTIF ? namaSemester_(SEMESTER_AKTIF) : 'Semua semester';
/** Catatan semester yang sedang dilihat, yang terbaru di atas. */
const ctMilik_ = (id, jenis) => S.ct.list.filter(x => x.idSiswa === id && (!jenis || x.jenis === jenis));
const ctUkur_ = (id, oleh) => ctMilik_(id, 'instrumen').filter(x => x.data.oleh === oleh);
const ctTerbuka_ = x => x.jenis !== 'instrumen' && x.data.tindak && !x.data.selesai;
const ctSiswa_ = id => S.ct.siswa.find(s => s.id === id);
const ctBelum_ = () => new Error('Database belum diperbarui. Jalankan file catatan-siswa.sql di Supabase, lalu muat ulang aplikasi.');
async function ctMuat_(){
  const t = S.user.token, id = pilihKelas('ctKelas', kelasUtama_());
  if (!id) return false;
  const [list, sikap] = await Promise.all([call('dataCatatan', t, id).catch(e => { if (tanpaFungsi_(e)) return null; throw e; }), call('dataSikap', t, id)]);
  S.ct = { idKelas: id, kelas: kelasUtama_().find(k => k.id === id), siswa: sikap.siswa, belum: !list,
    list: (list || []).filter(x => !SEMESTER_AKTIF || semesterDari_(x.tanggal) === SEMESTER_AKTIF).sort((a, b) => b.tanggal.localeCompare(a.tanggal)) };
  return true;
}
async function ctSimpan_(x){
  if (S.ct.belum) throw ctBelum_();
  if (!x.tanggal) throw new Error('Tanggal wajib diisi.');
  if (x.tanggal > hariIni()) throw new Error('Tanggal tidak boleh sesudah hari ini.');
  await call('simpanCatatan', S.user.token, x);
  S.paUbah = false; await ctMuat_();
  toast(!SEMESTER_AKTIF || semesterDari_(x.tanggal) === SEMESTER_AKTIF ? 'Tersimpan' : `Tersimpan di semester ${namaSemester_(semesterDari_(x.tanggal))}`);
}

/** Kesimpulan otomatis untuk satu siswa: dari pengukuran terbaru dan catatan yang belum selesai. */
function ctSimpul_(id){
  const g = ctUkur_(id, 'guru')[0], a = ctUkur_(id, 'siswa')[0], h = [], beda = [];
  if (!g && !a) return h;
  CT_ASPEK.forEach(p => {
    const sg = g && ctSkor_(g, p), sa = a && ctSkor_(a, p), u = sg || sa;
    if (!u) return;
    if (!p.kendala) h.push(`${p.nama} ${u.kategori.toLowerCase()} (${ctAngka_(u.skor)}). ${p.saran[u.k]}`);
    if (sg && sa && Math.abs(sg.skor - sa.skor) >= 1) beda.push(`${p.nama.toLowerCase()} (${ctAngka_(sg.skor)} dan ${ctAngka_(sa.skor)})`);
  });
  if (beda.length) h.push(`Penilaian guru dan siswa cukup jauh berbeda pada ${rangkai_(beda)}. Bicarakan perbedaannya saat konseling.`);
  // satu kendala yang sering muncul tetap disebut walaupun rata-ratanya ringan
  CT_ASPEK.find(p => p.kendala).butir.forEach(b => {
    const s = [g && g.data.jwb[b[0]] >= 3 && 'guru', a && a.data.jwb[b[0]] >= 3 && 'siswa'].filter(Boolean);
    if (s.length) h.push(`Kendala ${b[1].toLowerCase()} sering muncul menurut ${rangkai_(s)}. ${b[4]}`);
  });
  return h;
}
/** Siswa yang perlu didahulukan, beserta alasannya. */
function ctAlasan_(id){
  const h = [], u = ctUkur_(id, 'guru')[0] || ctUkur_(id, 'siswa')[0], n = ctMilik_(id).filter(ctTerbuka_).length;
  if (u) CT_ASPEK.forEach(p => { const s = ctSkor_(u, p); if (s && s.warna === 'bad') h.push(`${p.nama.toLowerCase()} ${s.kategori.toLowerCase()}`); });
  const k = [...new Set(['guru', 'siswa'].flatMap(o => { const x = ctUkur_(id, o)[0]; return x ? CT_ASPEK.find(p => p.kendala).butir.filter(b => x.data.jwb[b[0]] >= 3).map(b => b[1].toLowerCase()) : []; }))];
  if (k.length) h.push('kendala ' + rangkai_(k));
  if (n) h.push(`${n} tindak lanjut belum selesai`);
  return h;
}

/* ================= Halaman ================= */
async function ctTampil_(){
  const ada = await ctMuat_(), el = $('#ctIsi');
  if (!el) return;
  if (!ada) { el.innerHTML = '<div class="card"><p class="muted">Belum ada kelas. Tambahkan dulu di Kelas &amp; Siswa.</p></div>'; return; }
  const c = S.ct, n = j => c.list.filter(x => x.jenis === j).length, buka = c.list.filter(ctTerbuka_).length;
  el.innerHTML = `${chipsKelas(c.idKelas, 'aksiCt.kelas', kelasUtama_())}
    <div class="card"><h2>Buku catatan konseling dan anekdot</h2>
      <p class="muted small">Perkembangan sikap, perilaku, minat, dan kendala khusus siswa ${esc(c.kelas.nama)}, ${esc(ctPeriode_())}. Hanya Anda yang bisa membacanya. Siswa tidak melihatnya.</p>
      ${c.belum ? `<p class="small" style="color:var(--warn)">${esc(ctBelum_().message)} Sebelum itu, catatan belum bisa disimpan.</p>` : ''}
      <div class="stats"><div class="s-ok"><b>${n('anekdot')}</b><span>Anekdot</span></div><div class="s-pri"><b>${n('konseling')}</b><span>Konseling</span></div><div class="${buka ? 's-bad' : 's-ok'}"><b>${buka}</b><span>Belum selesai</span></div></div>
      <div class="row" style="margin-top:12px"><button class="btn" onclick="aksiCt.unduhKelas()" ${c.siswa.length ? '' : 'disabled'}>Unduh laporan kelas</button><button class="btn sec" onclick="aksiCt.unduhExcel()" ${c.siswa.length ? '' : 'disabled'}>Unduh Excel</button>
        <button class="btn sec" onclick="aksiCt.unduhInstrumen()">Unduh kuesioner kosong</button><button class="btn sec" onclick="aksiPa.ttd()">NIP dan tanda tangan</button></div></div>
    <div class="card"><label for="ctCari" style="margin-top:0">Cari siswa</label><input id="ctCari" type="search" autocomplete="off" oninput="aksiCt.cari(this.value)">
      <ul class="slist" style="margin-top:8px">${c.siswa.map((s, i) => {
        const m = ctMilik_(s.id), hit = [['anekdot', 'anekdot'], ['konseling', 'konseling'], ['instrumen', 'pengukuran']].map(([j, t]) => [m.filter(x => x.jenis === j).length, t]).filter(x => x[0]).map(x => x.join(' ')), al = ctAlasan_(s.id);
        return `<li data-nama="${esc(s.nama.toLowerCase())}"><span class="no">${i + 1}</span><div class="grow"><b>${esc(s.nama)}</b><div class="small muted">${hit.join(' · ') || 'Belum ada catatan'}</div>${al.length ? `<div class="small" style="color:var(--bad)">Perlu perhatian: ${esc(al.join('; '))}</div>` : ''}</div>
          <button class="btn sec sm" aria-label="Buka catatan ${esc(s.nama)}" onclick="aksiCt.buka('${s.id}')">Buka</button></li>`; }).join('') || '<li class="muted">Belum ada siswa.</li>'}</ul></div>`;
}
function ctKartu_(x){
  const d = x.data, u = (j, t) => t ? `<p class="ct-uraian small"><b>${j}:</b> ${esc(t)}</p>` : '', an = x.jenis === 'anekdot';
  return `<div class="card item"><div class="badges"><span class="badge ${an ? 'pri' : 'info'}">${an ? 'Anekdot' : 'Konseling'} · ${esc(d.bidang)}</span>${an ? `<span class="badge ${CT_NADA[d.nada][1]}">${CT_NADA[d.nada][0]}</span>` : ''}${d.tindak ? `<span class="badge ${d.selesai ? 'ok' : 'warn'}">${d.selesai ? 'Selesai' : 'Masih proses'}</span>` : ''}</div>
    <div class="small muted" style="margin-top:6px">${esc(tglHari(x.tanggal))}${d.tempat ? ' · ' + esc(d.tempat) : ''}${d.asal ? ' · ' + esc(d.asal) : ''}</div>
    ${an ? `<p class="ct-uraian">${esc(d.peristiwa)}</p>${u('Tafsiran guru', d.tafsir)}` : `<p class="ct-uraian">${esc(d.masalah)}</p>${u('Proses konseling', d.proses)}${u('Hasil atau kesepakatan', d.hasil)}`}${u('Tindak lanjut', d.tindak)}
    <div class="row">${ctTerbuka_(x) ? `<button class="btn ok sm" onclick="aksiCt.selesai('${x.id}')">Tandai selesai</button>` : ''}<button class="btn sec sm" onclick="aksiCt.catat('${x.jenis}','${x.id}')">Ubah</button><button class="btn danger sm" onclick="aksiCt.hapus('${x.id}')">Hapus</button></div></div>`;
}
function ctGambarSiswa_(id){
  const s = ctSiswa_(id); S.ct.buka = id; S.paEdit = null;
  paHalaman_(s.nama);
  const g = ctUkur_(id, 'guru')[0], a = ctUkur_(id, 'siswa')[0], ukur = ctMilik_(id, 'instrumen'), catatan = ctMilik_(id).filter(x => x.jenis !== 'instrumen'), simpul = ctSimpul_(id);
  main.innerHTML = `<div class="card"><p class="muted small" style="margin-top:0">${esc(S.ct.kelas.nama)} · NISN ${esc(s.nis)} · ${esc(ctPeriode_())}</p>
      <div class="ct-tombol"><div class="row"><button class="btn" onclick="aksiCt.catat('anekdot')">+ Anekdot</button><button class="btn" onclick="aksiCt.catat('konseling')">+ Konseling</button><button class="btn" onclick="aksiCt.ukur('guru')">Isi instrumen</button></div>
      <div class="row"><button class="btn sec" onclick="aksiCt.unduhSiswa()">Unduh laporan</button><button class="btn sec" onclick="aksiCt.lihatSiswa()">Lihat laporan</button></div></div></div>
    <div class="card"><h2>Hasil pengukuran</h2>${g || a ? `<div class="ct-hasil">${[g, a].filter(Boolean).map(x => `<div><b class="small">${CT_OLEH[x.data.oleh]}, ${esc(tglPendekPa_(x.tanggal))}</b>${CT_ASPEK.map(p => { const h = ctSkor_(x, p);
        return `<div style="margin-top:10px"><div class="item-head"><span>${p.nama}</span>${h ? `<span class="badge ${h.warna}">${ctAngka_(h.skor)} · ${h.kategori}</span>` : '<span class="badge mute">Isian belum cukup</span>'}</div><div class="ct-bar"><i class="${h ? h.warna : ''}" style="width:${h ? (h.skor / 4 * 100).toFixed(0) : 0}%"></i></div></div>`; }).join('')}</div>`).join('')}</div>
        <p class="small muted" style="margin-top:14px">Skor 1 sampai 4. Pada kendala belajar, skor tinggi berarti kendalanya lebih berat.</p>` : '<p class="muted">Belum pernah diukur. Tekan Isi instrumen untuk menilai lewat pengamatan Anda, atau untuk memasukkan jawaban angket siswa.</p>'}
      ${ukur.map(x => `<div class="baris"><div class="grow"><b class="small">${CT_OLEH[x.data.oleh]}</b><div class="small muted">${esc(tglPendekPa_(x.tanggal))}</div></div><button class="btn sec sm" onclick="aksiCt.ukur('${x.data.oleh}','${x.id}')">Ubah</button><button class="btn danger sm" onclick="aksiCt.hapus('${x.id}')">Hapus</button></div>`).join('')}</div>
    ${simpul.length ? `<div class="card"><h2>Kesimpulan dan saran</h2><ul class="ct-saran">${simpul.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    <h2 style="margin:18px 0 10px">Catatan (${catatan.length})</h2>
    ${catatan.map(ctKartu_).join('') || '<p class="muted">Belum ada catatan anekdot atau konseling di semester ini.</p>'}
    ${s.catatan.length ? `<div class="card"><h3 style="margin-top:0">Dari menu Catatan Sikap</h3>${s.catatan.map(c => `<div class="riwayat ${c.jenis === 'positif' ? 'pos' : 'neg'}"><b class="small">${esc(tglPendek(c.tanggal))}${c.aspek ? ' · ' + esc(c.aspek) : ''}</b><div>${esc(c.catatan)}</div></div>`).join('')}</div>` : ''}`;
}
/* ---------- Isian instrumen ---------- */
function ctGambarForm_(){
  const f = S.ct.form, s = ctSiswa_(f.idSiswa), siswa = f.data.oleh === 'siswa', lanjut = !f.id && S.ct.siswa[S.ct.siswa.indexOf(s) + 1];
  paHalaman_('Instrumen ' + s.nama);
  main.innerHTML = `<div id="ctForm" oninput="S.paUbah=true"><div class="card"><h2>${CT_OLEH[f.data.oleh]}</h2>
      ${f.id ? '' : `<div class="seg">${Object.keys(CT_OLEH).map(o => `<button type="button" class="${o === f.data.oleh ? 'on' : ''}" aria-pressed="${o === f.data.oleh}" onclick="aksiCt.oleh('${o}')">${CT_OLEH[o]}</button>`).join('')}</div>`}
      <p class="small muted">${siswa ? 'Salin jawaban angket kertas yang diisi siswa. Butir yang dikosongkan siswa biarkan Kosong.' : 'Pilih seberapa sering perilaku itu Anda lihat semester ini. Yang belum pernah Anda amati biarkan Belum teramati, supaya tidak ikut dihitung.'}</p>
      <p class="small muted">${CT_BAHAYA}</p>
      <label>Tanggal<input id="ctTgl" type="date" max="${hariIni()}" value="${esc(f.tanggal)}"></label></div>
    ${CT_ASPEK.map(p => `<div class="card"><h2>${p.nama}</h2>${p.butir.map((b, i) => `<fieldset class="ct-butir"><legend>${i + 1}. ${b[siswa ? 3 : 2]}</legend><div class="ct-skala">${CT_SKALA.map((t, n) => `<label><input type="radio" name="ct_${b[0]}" value="${n + 1}" ${f.data.jwb[b[0]] === n + 1 ? 'checked' : ''}><span>${t}</span></label>`).join('')}<label class="ct-kosong"><input type="radio" name="ct_${b[0]}" value="" ${f.data.jwb[b[0]] ? '' : 'checked'}><span>${siswa ? 'Kosong' : 'Belum teramati'}</span></label></div></fieldset>`).join('')}</div>`).join('')}
    <div class="card"><div class="form"><label>Minat atau bakat yang menonjol (opsional)<textarea id="ctBakat" rows="2" maxlength="500">${esc(f.data.bakat)}</textarea></label><label>Keterangan lain (opsional)<textarea id="ctKet" rows="3" maxlength="2000">${esc(f.data.ket)}</textarea></label></div></div>
    <div class="savebar">${lanjut ? '' : '<span class="small muted">Belum tersimpan sampai tombol ditekan.</span>'}<button class="btn" onclick="aksiCt.simpanUkur()">Simpan</button>${lanjut ? '<button class="btn sec" style="flex:1" onclick="aksiCt.simpanUkur(true)">Simpan dan lanjut</button>' : ''}</div></div>`;
}
function ctBaca_(){
  const f = S.ct.form; f.tanggal = $('#ctTgl').value; f.data.bakat = $('#ctBakat').value.trim(); f.data.ket = $('#ctKet').value.trim(); f.data.jwb = {};
  $$('#ctForm input[type=radio]:checked').forEach(i => { if (i.value) f.data.jwb[i.name.slice(3)] = +i.value; });
  return f;
}
const ctFormBaru_ = (id, oleh) => { S.ct.form = { id: '', idSiswa: id, jenis: 'instrumen', tanggal: hariIni(), data: { oleh: oleh, jwb: {}, bakat: '', ket: '' } }; S.paUbah = false; ctGambarForm_(); };

/* ================= Dokumen ================= */
const ctIdent_ = lain => ['ident', [['Satuan pendidikan', KONFIG.NAMA_SEKOLAH || ''], ['Kelas', S.ct.kelas.nama], ['Guru', S.user.nama], ['Periode', ctPeriode_()]].concat(lain || [])];
const ctTengah_ = (t, o) => Object.assign({ t: t, rata: 'center' }, o);
const ctIsiKonseling_ = d => [d.masalah, d.proses && 'Proses: ' + d.proses, d.hasil && 'Hasil: ' + d.hasil].filter(Boolean).join('\n');
const ctTindak_ = d => d.tindak ? `${d.tindak}\n(${d.selesai ? 'Selesai' : 'Masih proses'})` : '-';
const ctHuruf_ = isi => { let n = 0; return t => isi.push(['h', `${String.fromCharCode(65 + n++)}. ${t}`]); };
const ctUrut_ = a => a.slice().sort((x, y) => x.tanggal.localeCompare(y.tanggal));

function ctDokSiswa_(id, o = { konseling: true }){
  const s = ctSiswa_(id), g = ctUkur_(id, 'guru'), a = ctUkur_(id, 'siswa'), isi = [['judul', 'LAPORAN CATATAN KONSELING DAN ANEKDOT SISWA', 'RAHASIA'], ctIdent_([['Nama siswa', s.nama], ['NISN', s.nis]])], H = ctHuruf_(isi);
  const an = ctUrut_(ctMilik_(id, 'anekdot')), kon = ctUrut_(ctMilik_(id, 'konseling')), sikap = ctUrut_(s.catatan), ukur = [g[0], a[0]].filter(Boolean);
  H('Hasil pengukuran');
  if (!ukur.length) isi.push(['p', 'Belum dilakukan pengukuran pada periode ini.']);
  else {
    isi.push(['p', ukur.map(x => `${CT_OLEH[x.data.oleh]}: ${tglPendekPa_(x.tanggal)}`).join('. ') + '. Skor 1 sampai 4; pada kendala belajar, skor tinggi berarti kendalanya lebih berat.'],
      ['tabel', [3038, 3300, 3300], [paKepala_(['Aspek', CT_OLEH.guru, CT_OLEH.siswa])].concat(CT_ASPEK.map(p => [p.nama].concat([g[0], a[0]].map(x => ctTengah_(ctTeksSkor_(x && ctSkor_(x, p))))))), { kepala: 1 }]);
    [['guru', g], ['siswa', a]].forEach(([k, l]) => { if (l.length > 1) isi.push(['p', `Perkembangan menurut ${CT_OLEH[k].toLowerCase()}:`], ['tabel', [3038, 3300, 3300], [paKepala_(['Aspek', tglPendekPa_(l[l.length - 1].tanggal), tglPendekPa_(l[0].tanggal)])].concat(CT_ASPEK.map(p => [p.nama, ctTengah_(ctTeksSkor_(ctSkor_(l[l.length - 1], p))), ctTengah_(ctTeksSkor_(ctSkor_(l[0], p)))])), { kepala: 1 }]); });
    const lain = ukur.flatMap(x => [x.data.bakat && `Minat atau bakat menonjol (${CT_OLEH[x.data.oleh].toLowerCase()}): ${x.data.bakat}`, x.data.ket && `Keterangan (${CT_OLEH[x.data.oleh].toLowerCase()}): ${x.data.ket}`]).filter(Boolean);
    if (lain.length) isi.push(['p', lain.join('\n')]);
  }
  H('Catatan anekdot');
  isi.push(an.length ? ['tabel', [500, 1900, 3138, 2000, 2100], [paKepala_(['No', 'Tanggal dan tempat', 'Peristiwa', 'Tafsiran guru', 'Tindak lanjut'])].concat(an.map((x, i) => [ctTengah_(i + 1), [tglPendekPa_(x.tanggal), x.data.tempat, `${x.data.bidang}, ${CT_NADA[x.data.nada][0].toLowerCase()}`].filter(Boolean).join('\n'), x.data.peristiwa, x.data.tafsir || '-', ctTindak_(x.data)])), { kepala: 1 }] : ['p', 'Tidak ada catatan anekdot.']);
  H('Catatan konseling');
  isi.push(!kon.length ? ['p', 'Tidak ada catatan konseling.'] : ['tabel', [500, 2100, 4638, 2400], [paKepala_(['No', 'Tanggal dan bidang', 'Uraian', 'Tindak lanjut'])].concat(kon.map((x, i) => [ctTengah_(i + 1), `${tglPendekPa_(x.tanggal)}\nBidang ${x.data.bidang.toLowerCase()}\n${x.data.asal}`, o.konseling ? ctIsiKonseling_(x.data) : 'Uraian disimpan guru.', o.konseling ? ctTindak_(x.data) : x.data.tindak ? (x.data.selesai ? 'Selesai' : 'Masih proses') : '-'])), { kepala: 1 }]);
  if (sikap.length) { H('Catatan sikap harian'); isi.push(['tabel', [500, 2300, 2338, 4500], [paKepala_(['No', 'Tanggal', 'Jenis dan aspek', 'Catatan'])].concat(sikap.map((c, i) => [ctTengah_(i + 1), tglPendekPa_(c.tanggal), [c.jenis === 'positif' ? 'Positif' : 'Perlu perhatian', c.aspek].filter(Boolean).join(', '), c.catatan])), { kepala: 1 }]); }
  const simpul = ctSimpul_(id);
  if (simpul.length) { H('Kesimpulan dan saran'); isi.push(['no', simpul], ['p', CT_ALAT]); }
  if (ukur.length) { H('Rincian jawaban instrumen'); isi.push(['tabel', [600, 2000, 4238, 1400, 1400], [paKepala_(['No', 'Indikator', 'Pernyataan', 'Guru', 'Siswa'])].concat(CT_ASPEK.flatMap(p => [[{ t: p.nama, n: 5, tebal: 1, warna: 'F2F2F2' }]].concat(p.butir.map((b, i) => [ctTengah_(i + 1), b[1], b[2]].concat([g[0], a[0]].map(x => ctTengah_(x ? CT_SKALA[x.data.jwb[b[0]] - 1] || '-' : '-'))))))), { kepala: 1 }]); }
  isi.push(['ttd', '']);
  return [{ isi: isi }];
}
function ctDokKelas_(o){
  const c = S.ct, nama = id => (ctSiswa_(id) || {}).nama || '-', isi = [['judul', 'BUKU CATATAN KONSELING DAN ANEKDOT SISWA', 'RAHASIA'], ctIdent_([['Jumlah siswa', c.siswa.length]])], H = ctHuruf_(isi);
  const ukur = c.siswa.map(s => { const g = ctUkur_(s.id, 'guru')[0]; return { s: s, x: g || ctUkur_(s.id, 'siswa')[0], dari: g ? '' : ' *' }; }), terukur = ukur.filter(u => u.x);
  H('Rekap perkembangan siswa');
  isi.push(['tabel', [600, 3270, 1800, 1800, 1800, 1800, 1100, 1300, 1100], [paKepala_(['No', 'Nama siswa'].concat(CT_ASPEK.map(p => p.nama), ['Anekdot', 'Konseling', 'Belum selesai']))].concat(ukur.map((u, i) => [ctTengah_(i + 1), u.s.nama + (u.x ? u.dari : '')].concat(CT_ASPEK.map(p => ctTengah_(u.x ? ctTeksSkor_(ctSkor_(u.x, p)) : '-')), [ctMilik_(u.s.id, 'anekdot').length, ctMilik_(u.s.id, 'konseling').length, ctMilik_(u.s.id).filter(ctTerbuka_).length].map(n => ctTengah_(n || '-'))))), { kepala: 1 }],
    ['p', 'Skor 1 sampai 4 dari observasi guru yang terbaru; pada kendala belajar, skor tinggi berarti kendalanya lebih berat.' + (terukur.some(u => u.dari) ? ' Tanda * berarti skor dari angket siswa karena belum ada observasi guru.' : '')]);
  if (terukur.length) {
    H('Rangkuman kelas');
    isi.push(['p', `${terukur.length} dari ${c.siswa.length} siswa sudah diukur.`], ['tabel', [3570, 2750, 2750, 2750, 2750], [paKepala_(['Aspek', ...CT_BATAS])].concat(CT_ASPEK.map(p => { const h = terukur.map(u => ctSkor_(u.x, p)); return [p.nama].concat(p.kategori.map((k, n) => ctTengah_(`${k}: ${h.filter(v => v && v.k === n).length} siswa`))); })), { kepala: 1 }]);
  }
  const perlu = c.siswa.map(s => [s.nama, ctAlasan_(s.id)]).filter(x => x[1].length);
  if (perlu.length) { H('Siswa yang perlu didahulukan'); isi.push(['tabel', [600, 4470, 9500], [paKepala_(['No', 'Nama siswa', 'Alasan'])].concat(perlu.map((x, i) => [ctTengah_(i + 1), x[0], x[1].join('; ')])), { kepala: 1 }]); }
  const an = ctUrut_(c.list.filter(x => x.jenis === 'anekdot')), kon = ctUrut_(c.list.filter(x => x.jenis === 'konseling'));
  H('Catatan anekdot');
  isi.push(an.length ? ['tabel', [600, 2000, 2470, 1700, 3400, 2200, 2200], [paKepala_(['No', 'Tanggal dan tempat', 'Nama siswa', 'Bidang', 'Peristiwa', 'Tafsiran guru', 'Tindak lanjut'])].concat(an.map((x, i) => [ctTengah_(i + 1), [tglPendekPa_(x.tanggal), x.data.tempat].filter(Boolean).join('\n'), nama(x.idSiswa), `${x.data.bidang}\n${CT_NADA[x.data.nada][0]}`, x.data.peristiwa, x.data.tafsir || '-', ctTindak_(x.data)])), { kepala: 1 }] : ['p', 'Tidak ada catatan anekdot.']);
  H('Catatan konseling');
  isi.push(kon.length ? ['tabel', [600, 2000, 2470, 2000, 4700, 2800], [paKepala_(['No', 'Tanggal', 'Nama siswa', 'Bidang', 'Uraian', 'Tindak lanjut'])].concat(kon.map((x, i) => [ctTengah_(i + 1), tglPendekPa_(x.tanggal), nama(x.idSiswa), `${x.data.bidang}\n${x.data.asal}`, o.konseling ? ctIsiKonseling_(x.data) : 'Uraian disimpan guru.', o.konseling ? ctTindak_(x.data) : x.data.tindak ? (x.data.selesai ? 'Selesai' : 'Masih proses') : '-'])), { kepala: 1 }] : ['p', 'Tidak ada catatan konseling.']);
  isi.push(['ttd', '']);
  return [{ mendatar: true, isi: isi }];
}
/** Berkas untuk dicetak: kisi-kisi dan pedoman skor, lembar observasi guru, angket siswa, dan format catatan. */
function ctDokInstrumen_(){
  const ident = lain => ['ident', [['Nama siswa', '........................................'], ['Kelas', '........................................'], ['Tanggal', '........................................']].concat(lain || [])];
  const lembar = (kol, kosong) => ['tabel', [600, 5538, 700, 700, 700, 700, 700], [paKepala_(['No', 'Pernyataan', '1', '2', '3', '4', kosong])].concat(CT_ASPEK.flatMap((p, a) => [[{ t: kol === 3 ? `Bagian ${a + 1}` : p.nama, n: 7, tebal: 1, warna: 'F2F2F2' }]].concat(p.butir.map((b, i) => [ctTengah_(i + 1), b[kol], '', '', '', '', ''])))), { kepala: 1, tipis: 1 }];
  const sah = ['ident', [['Guru', S.user.nama], ['Tanda tangan', '........................................']]];
  const skala = CT_SKALA.map((t, i) => `${i + 1} = ${t.toLowerCase()}`).join(', ');
  return [
    { isi: [['judul', 'INSTRUMEN PERKEMBANGAN SISWA', 'SIKAP, PERILAKU, MINAT, DAN KENDALA BELAJAR'], ['h', 'A. Kisi-kisi instrumen'],
      ['tabel', [2400, 5638, 1600], [paKepala_(['Aspek', 'Indikator', 'Jumlah butir'])].concat(CT_ASPEK.map(p => [p.nama, p.butir.map(b => b[1]).join(', '), ctTengah_(p.butir.length)]), [[{ t: 'Jumlah', n: 2, tebal: 1, rata: 'right' }, ctTengah_(CT_ASPEK.reduce((n, p) => n + p.butir.length, 0), { tebal: 1 })]]), { kepala: 1 }],
      ['h', 'B. Cara memakai'], ['no', ['Guru mengisi lembar observasi berdasarkan pengamatan selama pembelajaran, bukan dari satu kejadian.', 'Siswa mengisi angket sendiri. Jelaskan bahwa tidak ada jawaban benar atau salah, dan jawabannya tidak memengaruhi nilai.', 'Ukur di awal dan di akhir semester supaya perkembangannya terlihat.', 'Masukkan jawabannya di Perangkat Ajar, bagian Konseling & Anekdot. Skor, kategori, dan laporannya dihitung otomatis.', 'Simpan lembar yang sudah diisi di tempat yang aman, karena isinya bersifat pribadi.']],
      ['h', 'C. Pedoman penskoran'], ['p', `Setiap butir bernilai 1 sampai 4 (${skala}). Skor aspek = jumlah nilai butir dibagi banyaknya butir yang terisi. Aspek yang terisi kurang dari separuh tidak diberi skor.`],
      ['tabel', [2038, 1900, 1900, 1900, 1900], [paKepala_(['Skor rata-rata', ...CT_BATAS])].concat(CT_ASPEK.map(p => [p.nama].concat(p.kategori.map(k => ctTengah_(k))))), { kepala: 1 }],
      ['p', 'Pada kendala belajar, skor tinggi berarti kendalanya lebih berat. Satu kendala yang bernilai 3 atau 4 perlu ditindaklanjuti walaupun rata-ratanya ringan.'], ['p', CT_ALAT], ['p', CT_BAHAYA]] },
    { isi: [['judul', 'LEMBAR OBSERVASI GURU'], ident([['Nama guru', S.user.nama]]), ['p', `Beri tanda centang sesuai yang Anda amati: ${skala}, BT = belum teramati.`], lembar(2, 'BT'), ['p', 'Minat atau bakat yang menonjol dan keterangan lain:'], ['garis', 2]] },
    { isi: [['judul', 'ANGKET SISWA'], ident(), ['p', `Beri tanda centang sesuai keadaanmu yang sebenarnya: ${skala}. Kosongkan bila tidak ingin menjawab. Tidak ada jawaban benar atau salah, dan jawabanmu tidak memengaruhi nilai. Jawaban ini dibaca oleh gurumu.`], (t => { t[1] = [600, 6238, 700, 700, 700, 700]; t[2] = t[2].map(r => r.length === 1 ? [Object.assign({}, r[0], { n: 6 })] : r.slice(0, 6)); return t; })(lembar(3, '')), ['p', 'Hal yang paling kamu sukai atau kuasai:'], ['garis', 1], ['p', 'Hal yang ingin kamu ceritakan kepada guru:'], ['garis', 2]] },
    { isi: [['judul', 'FORMAT CATATAN ANEKDOT'], ident([['Tempat atau situasi', '........................................']]), ['p', 'Peristiwa (tulis yang dilihat dan didengar, tanpa penilaian):'], ['kotak', 6], ['p', 'Tafsiran guru:'], ['kotak', 4], ['p', 'Tindak lanjut:'], ['kotak', 4], sah] },
    { isi: [['judul', 'FORMAT CATATAN KONSELING'], ident([['Bidang', CT_LAYANAN.join(' / ')], ['Asal', CT_ASAL.join(' / ')]]), ['p', 'Masalah yang dibicarakan:'], ['kotak', 5], ['p', 'Proses konseling:'], ['kotak', 5], ['p', 'Hasil atau kesepakatan:'], ['kotak', 3], ['p', 'Tindak lanjut:'], ['kotak', 3], sah] }];
}

/* ================= Tombol ================= */
/** sampul: { judul, baris } untuk laporan; tanpa itu (kuesioner kosong) dokumennya tidak bersampul */
const ctUnduh_ = async (bagian, nama, sampul) => { const d = await dokumenGuru_(); unduhBlob_(paWord_(bagian, d, sampul && sampulWord_(Object.assign({ ket: 'RAHASIA', oleh: 'Guru Mata Pelajaran', nama: S.user.nama, nip: d.nip }, sampul), await logoSampul_())), nama + '.docx'); pesanUnduh_(d); };
/** Menanyakan apakah uraian konseling ikut dicetak, hanya bila memang ada. Hasil: null bila dibatalkan. */
async function ctPilihan_(list){
  if (!list.some(x => x.jenis === 'konseling')) return { konseling: true };
  let o = null;
  await dialogIsi_('Unduh laporan', '<p style="margin-top:0">Laporan ini berisi catatan pribadi siswa. Bagikan hanya kepada yang berkepentingan.</p><label class="ct-cek"><input type="checkbox" id="ctUraian" checked>Sertakan uraian konseling</label><p class="small muted">Tanpa uraian, hanya tanggal, bidang, dan statusnya yang tercantum.</p>', () => { o = { konseling: $('#ctUraian').checked }; }, 'Unduh');
  return o;
}
const aksiCt = {
  kelas: id => jalan(async () => { S.ctKelas = id; await ctTampil_(); }),
  cari: t => { t = t.trim().toLowerCase(); $$('#ctIsi li[data-nama]').forEach(l => { l.hidden = !l.dataset.nama.includes(t); l.style.display = l.hidden ? 'none' : ''; }); },
  buka: id => ctGambarSiswa_(id),
  kembali: () => pindah_(() => { S.paUbah = false; ctGambarSiswa_(S.ct.form.idSiswa); }),
  ukur: (oleh, id) => {
    if (!id) return ctFormBaru_(S.ct.buka, oleh);
    S.ct.form = JSON.parse(JSON.stringify(S.ct.list.find(x => x.id === id))); S.paUbah = false; ctGambarForm_();
  },
  oleh: o => { if (o !== S.ct.form.data.oleh) pindah_(() => ctFormBaru_(S.ct.form.idSiswa, o)); },
  simpanUkur: lanjut => jalan(async () => {
    const f = ctBaca_(); if (!CT_ASPEK.some(p => ctSkor_(f, p))) throw new Error('Isi minimal separuh pernyataan di salah satu aspek.');
    await ctSimpan_(f);
    const urut = S.ct.siswa.findIndex(s => s.id === f.idSiswa), b = lanjut && S.ct.siswa[urut + 1];
    if (b) { S.ct.buka = b.id; ctFormBaru_(b.id, f.data.oleh); } else ctGambarSiswa_(f.idSiswa);
  }),
  catat: (jenis, id) => jalan(async () => {
    const an = jenis === 'anekdot', x = id ? S.ct.list.find(y => y.id === id) : { id: '', idSiswa: S.ct.buka, jenis: jenis, tanggal: hariIni(), data: an ? { nada: 'netral', bidang: CT_BIDANG[0] } : { bidang: CT_LAYANAN[0], asal: CT_ASAL[0] } }, d = x.data;
    const area = (k, label, baris, contoh) => `<label>${label}<textarea data-ct="${k}" rows="${baris}" maxlength="3000" placeholder="${contoh || ''}">${esc(d[k] || '')}</textarea></label>`;
    const pilih = (k, label, isi) => `<label>${label}<select data-ct="${k}">${isi.map(o => `<option value="${o[0]}" ${o[0] === d[k] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`, sama = a => a.map(t => [t, t]);
    if (!await dialogIsi_(`${id ? 'Ubah catatan' : 'Catatan'} ${an ? 'anekdot' : 'konseling'}`, `<div class="form">
        <div class="dua-kol"><label>Tanggal<input id="ctTglC" type="date" max="${hariIni()}" value="${esc(x.tanggal)}"></label>${pilih('bidang', 'Bidang', sama(an ? CT_BIDANG : CT_LAYANAN))}</div>
        ${an ? pilih('nada', 'Sifat catatan', Object.keys(CT_NADA).map(k => [k, CT_NADA[k][0]])) + `<label>Tempat atau situasi (opsional)<input data-ct="tempat" maxlength="150" value="${esc(d.tempat || '')}" placeholder="mis. Praktikum di laboratorium"></label>`
          + area('peristiwa', 'Peristiwa', 4, 'Tulis yang Anda lihat dan dengar, tanpa penilaian.') + area('tafsir', 'Tafsiran guru (opsional)', 2, 'Apa kemungkinan arti atau penyebabnya?')
        : pilih('asal', 'Asal konseling', sama(CT_ASAL)) + area('masalah', 'Masalah yang dibicarakan', 3) + area('proses', 'Proses konseling (opsional)', 3, 'Apa yang dibahas dan saran yang diberikan?') + area('hasil', 'Hasil atau kesepakatan (opsional)', 2) + `<p class="small muted" style="margin:0">${CT_BAHAYA}</p>`}
        ${area('tindak', 'Tindak lanjut (opsional)', 2)}<label class="ct-cek"><input type="checkbox" id="ctSelesai" ${d.selesai ? 'checked' : ''}>Tindak lanjut sudah selesai</label></div>`, async () => {
      const b = { selesai: $('#ctSelesai').checked }; $$('#mIsi [data-ct]').forEach(i => { b[i.dataset.ct] = i.value.trim(); });
      if (!b[an ? 'peristiwa' : 'masalah']) throw new Error((an ? 'Peristiwa' : 'Masalah yang dibicarakan') + ' wajib diisi.');
      await ctSimpan_({ id: x.id, idSiswa: x.idSiswa, jenis: jenis, tanggal: $('#ctTglC').value, data: b });
    })) return;
    ctGambarSiswa_(x.idSiswa);
  }),
  selesai: id => jalan(async () => { const x = S.ct.list.find(y => y.id === id); await ctSimpan_(Object.assign({}, x, { data: Object.assign({}, x.data, { selesai: true }) })); ctGambarSiswa_(x.idSiswa); }),
  hapus: id => jalan(async () => {
    const x = S.ct.list.find(y => y.id === id);
    if (!await tanya(`Hapus ${x.jenis === 'instrumen' ? 'hasil ' + CT_OLEH[x.data.oleh].toLowerCase() : 'catatan ' + x.jenis} tanggal ${tglPendekPa_(x.tanggal)}?`)) return;
    await call('hapusCatatan', S.user.token, id); await ctMuat_(); toast('Dihapus'); ctGambarSiswa_(x.idSiswa);
  }),
  lihatSiswa: () => jalan(async () => {
    const d = await dokumenGuru_(), s = ctSiswa_(S.ct.buka); paHalaman_('Laporan ' + s.nama);
    main.innerHTML = `<div class="card" id="ctLihat"><p class="small muted" style="margin-top:0">Geser untuk melihat seluruh halaman.</p><div class="row"><button class="btn" onclick="aksiCt.unduhSiswa()">Unduh Word</button><button class="btn sec" onclick="aksiCt.buka('${s.id}')">Kembali ke catatan</button></div></div><div class="pa-layar" tabindex="0" aria-label="Pratinjau dokumen">${paHtml_(ctDokSiswa_(s.id), d)}</div>`;
  }),
  unduhSiswa: () => jalan(async () => { const s = ctSiswa_(S.ct.buka), o = await ctPilihan_(ctMilik_(s.id)); if (o) await ctUnduh_(ctDokSiswa_(s.id, o), `Catatan Konseling dan Anekdot ${s.nama}`, { judul: 'LAPORAN CATATAN KONSELING DAN ANEKDOT SISWA', baris: [s.nama, 'Kelas ' + S.ct.kelas.nama, ctPeriode_()] }); }),
  unduhKelas: () => jalan(async () => { const o = await ctPilihan_(S.ct.list); if (o) await ctUnduh_(ctDokKelas_(o), `Buku Catatan Konseling dan Anekdot ${S.ct.kelas.nama} ${ctPeriode_()}`, { judul: 'BUKU CATATAN KONSELING DAN ANEKDOT SISWA', baris: ['Kelas ' + S.ct.kelas.nama, ctPeriode_()] }); }),
  unduhInstrumen: () => jalan(() => ctUnduh_(ctDokInstrumen_(), 'Instrumen Sikap, Perilaku, Minat, dan Kendala')),
  unduhExcel: () => jalan(async () => {
    const c = S.ct, o = await ctPilihan_(c.list); if (!o) return;
    const s_ = x => ctSiswa_(x.idSiswa) || {}, baris = (j, f) => ctUrut_(c.list.filter(x => x.jenis === j)).map((x, i) => [i + 1, x.tanggal, s_(x).nis, s_(x).nama].concat(f(x.data, x))), status = d => d.tindak ? (d.selesai ? 'Selesai' : 'Masih proses') : '', butir = CT_ASPEK.flatMap(p => p.butir);
    await unduhXlsx(`Catatan Konseling dan Anekdot ${c.kelas.nama} ${ctPeriode_()}`, [
      { nama: 'Rekap', rows: [['No', 'NISN', 'Nama', 'Sumber skor'].concat(CT_ASPEK.flatMap(p => [p.nama, 'Kategori ' + p.nama.toLowerCase()]), ['Anekdot', 'Konseling', 'Belum selesai', 'Perlu perhatian'])].concat(c.siswa.map((s, i) => { const u = ctUkur_(s.id, 'guru')[0] || ctUkur_(s.id, 'siswa')[0], m = j => ctMilik_(s.id, j).length;
        return [i + 1, s.nis, s.nama, u ? CT_OLEH[u.data.oleh] : ''].concat(CT_ASPEK.flatMap(p => { const h = u && ctSkor_(u, p); return h ? [h.skor, h.kategori] : ['', '']; }), [m('anekdot'), m('konseling'), ctMilik_(s.id).filter(ctTerbuka_).length, ctAlasan_(s.id).join('; ')]); })) },
      { nama: 'Anekdot', rows: [['No', 'Tanggal', 'NISN', 'Nama', 'Bidang', 'Sifat', 'Tempat', 'Peristiwa', 'Tafsiran', 'Tindak lanjut', 'Status']].concat(baris('anekdot', d => [d.bidang, CT_NADA[d.nada][0], d.tempat, d.peristiwa, d.tafsir, d.tindak, status(d)])) },
      { nama: 'Konseling', rows: [['No', 'Tanggal', 'NISN', 'Nama', 'Bidang', 'Asal', 'Masalah', 'Proses', 'Hasil', 'Tindak lanjut', 'Status']].concat(baris('konseling', d => [d.bidang, d.asal].concat(o.konseling ? [d.masalah, d.proses, d.hasil, d.tindak] : ['', '', '', ''], status(d)))) },
      { nama: 'Jawaban instrumen', rows: [['No', 'Tanggal', 'NISN', 'Nama', 'Sumber'].concat(butir.map(b => b[2]), ['Minat atau bakat', 'Keterangan'])].concat(baris('instrumen', d => [CT_OLEH[d.oleh]].concat(butir.map(b => d.jwb[b[0]] || ''), [d.bakat, d.ket]))) }]);
  })
};
