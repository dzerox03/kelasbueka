/* Perangkat Ajar guru: jam mengajar efektif, program tahunan, program semester, silabus, modul ajar, dan LKPD.
   Dimuat saat menunya dibuka (lihat gPerangkat di index.html). Semua isi disusun dari isian guru dan kalimat baku di berkas ini, tanpa AI.
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_PERANGKAT (index.html) dan di sw.js.
   Bentuk data (satu baris = satu dokumen, { id, jenis, data }):
   - program: { mapel, tingkat, tahun, jp, menit, cp, model, penilaian, sumber, ttd, minggu: { senin: keterangan }, bab: [{ sem, judul, tujuan, materi, jp, model }] }
   - atp: satu untuk tiap fase, lihat bagian Capaian Pembelajaran
   - kalender: satu untuk tiap tahun ajaran, lihat bagian Kalender akademik
   - modul dan lkpd: isian guru; ubah = bagian yang disunting guru sehingga tidak lagi mengikuti susunan otomatis. */

document.head.insertAdjacentHTML('beforeend', `<style id="gaya-perangkat">
.pa-langkah{display:grid;gap:6px;margin:0;padding-left:20px}
.pa-bab{border:1px solid var(--line);border-radius:14px;padding:12px;display:grid;gap:10px}
.pa-bab .dua-kol{grid-template-columns:1fr 110px}
.pa-bulan{padding:10px 0;border-top:1px solid var(--line)}
.pa-minggu{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.pa-mg{font:inherit;font-size:13px;text-align:left;cursor:pointer;border:1px solid var(--line);border-radius:10px;padding:7px 10px;min-height:44px;background:var(--ok-soft);color:var(--ink)}
.pa-mg.tutup{background:var(--mute-soft);color:var(--muted);border-style:dashed}
.pa-mg small{display:block;font-size:12px}
.pa-layar{overflow:auto;background:#8a93a6;border-radius:14px;padding:12px;max-height:75vh}
.pa-kertas{background:#fff;color:#000;color-scheme:light;font:14px/1.45 "Times New Roman",Times,serif;padding:32px;margin:0 auto 12px;width:760px}
.pa-kertas.lebar{width:1120px}
.pa-kertas p{margin:0 0 6px}
.pa-kertas h4{font:inherit;font-weight:700;margin:14px 0 6px}
.pa-kertas ol{margin:0 0 6px;padding-left:24px}
.pa-kertas table{width:100%;table-layout:fixed;font:inherit;border-collapse:collapse;margin:0 0 10px;background:#fff;box-shadow:none}
.pa-kertas td{border:1px solid #777;padding:4px 6px;text-align:left;vertical-align:top;white-space:pre-line;overflow-wrap:anywhere;color:#000;background:none}
.pa-kertas .polos td{border:0;padding:1px 4px}
.pa-kertas .rapat td{padding:3px 1px;font-size:12px}
.pa-item .badges{margin-bottom:12px}
@media(max-width:700px){.pa-kertas{zoom:.62}}
.pa-kal{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));align-items:start}
.pa-kal .card{margin:0}
.pa-tgl{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;margin-bottom:8px}
.pa-tgl b{font-size:12px;color:var(--muted)}
.pa-tgl button{font:inherit;font-size:14px;min-height:40px;padding:0;border:0;border-radius:8px;background:none;color:var(--ink);cursor:pointer}
.pa-tgl .warna{color:#1d1d1d}
.pa-tgl .mg{color:var(--muted)}
.pa-tgl .kini{outline:2px solid var(--ink);outline-offset:-2px;font-weight:700}
.pa-warna{display:grid;gap:6px;font-size:13px}
.pa-warna span{display:flex;gap:8px;align-items:center}
.pa-warna i{width:18px;height:18px;border-radius:5px;flex:none}
.pa-garis i{display:block;height:28px;border-bottom:1px solid #777}
.pa-kertas .pa-garis{margin-bottom:12px}
</style>`);

/* ================= Kalimat baku ================= */
const PA_TINGKAT = { X: 'E', XI: 'F', XII: 'F' };
/* langkah: [tahap pembelajaran mendalam (m memahami, a mengaplikasi, r merefleksi), nama sintaks, kegiatan]. {j} = judul materi. */
const PA_MODEL = {
  pbl: { nama: 'Problem Based Learning (PBL)', langkah: [
    ['m', 'Orientasi pada masalah', 'Guru menyajikan masalah nyata yang berkaitan dengan {j}. Murid mengamati, lalu menuliskan apa yang sudah dan belum diketahui.'],
    ['m', 'Mengorganisasi murid untuk belajar', 'Murid membentuk kelompok berisi 4 sampai 5 orang, merumuskan pertanyaan, dan membagi tugas penyelidikan.'],
    ['a', 'Membimbing penyelidikan', 'Murid mengumpulkan informasi tentang {j} dari berbagai sumber. Guru berkeliling, memberi pertanyaan pemandu, dan membantu kelompok yang kesulitan.'],
    ['a', 'Mengembangkan dan menyajikan hasil', 'Kelompok menyusun pemecahan masalah, menyajikannya, dan menjawab tanggapan kelompok lain.'],
    ['r', 'Menganalisis dan mengevaluasi pemecahan masalah', 'Murid bersama guru menilai kelebihan dan kekurangan tiap pemecahan masalah, lalu meluruskan konsep {j} yang belum tepat.']],
    lkpd: [['Mengenali masalah', 'Baca atau amati masalah tentang {j} yang disampaikan guru.\nTuliskan apa yang terjadi, apa yang sudah kalian ketahui, dan apa yang belum kalian ketahui.', 'tabel', 3, 'Yang terjadi, Yang sudah diketahui, Yang belum diketahui'],
      ['Merumuskan pertanyaan', 'Tuliskan pertanyaan yang harus dijawab untuk memecahkan masalah itu.', 'garis', 3],
      ['Menyelidiki', 'Kumpulkan informasi dari buku, pengamatan, atau sumber lain. Catat sumbernya.', 'tabel', 4, 'Informasi yang ditemukan, Sumber, Hubungannya dengan masalah'],
      ['Memecahkan masalah', 'Tuliskan pemecahan masalah menurut kelompok kalian. Sertakan alasan berdasarkan informasi yang ditemukan.', 'garis', 6],
      ['Menilai pemecahan masalah', 'Bandingkan dengan hasil kelompok lain. Apa kelebihan dan kekurangan pemecahan masalah kalian?', 'garis', 4]] },
  pjbl: { nama: 'Project Based Learning (PjBL)', langkah: [
    ['m', 'Menentukan pertanyaan mendasar', 'Guru mengajukan pertanyaan mendasar tentang {j} yang jawabannya berupa sebuah proyek. Murid menanggapi dan mengusulkan gagasan.'],
    ['m', 'Merancang proyek', 'Kelompok menentukan produk, alat dan bahan, serta pembagian tugas. Guru menjelaskan kriteria penilaiannya.'],
    ['a', 'Menyusun jadwal', 'Kelompok menyusun jadwal pengerjaan dan batas waktunya, lalu menyepakatinya dengan guru.'],
    ['a', 'Memantau kemajuan proyek', 'Murid mengerjakan proyek dan mencatat kemajuannya. Guru memeriksa kemajuan serta memberi umpan balik.'],
    ['a', 'Menguji hasil', 'Kelompok menampilkan produknya dan menjelaskan hubungannya dengan {j}. Kelompok lain memberi masukan.'],
    ['r', 'Mengevaluasi pengalaman', 'Murid menuliskan hal yang berhasil, kendala, dan perbaikan untuk proyek berikutnya. Guru menguatkan konsep {j}.']],
    lkpd: [['Pertanyaan mendasar', 'Tuliskan pertanyaan tentang {j} yang ingin kalian jawab melalui proyek ini.', 'garis', 3],
      ['Rancangan proyek', 'Lengkapi rancangan proyek kelompok kalian.\nGambarkan rancangan produknya pada kotak.', 'kotak', 8],
      ['Jadwal dan pembagian tugas', 'Susun jadwal pengerjaan proyek.', 'tabel', 5, 'Kegiatan, Penanggung jawab, Tanggal selesai'],
      ['Catatan kemajuan', 'Catat kemajuan, kendala, dan cara mengatasinya.', 'tabel', 4, 'Tanggal, Kemajuan, Kendala, Cara mengatasi'],
      ['Hasil proyek', 'Jelaskan produk yang dihasilkan dan hubungannya dengan {j}.', 'garis', 5]] },
  discovery: { nama: 'Discovery Learning', langkah: [
    ['m', 'Pemberian rangsangan', 'Guru menampilkan gambar, video, atau peristiwa yang berkaitan dengan {j}. Murid mengamati dan menyampaikan hal yang menarik perhatiannya.'],
    ['m', 'Identifikasi masalah', 'Murid menuliskan pertanyaan dari hasil pengamatan, lalu memilih satu pertanyaan dan membuat dugaan jawabannya.'],
    ['a', 'Pengumpulan data', 'Murid mencari data tentang {j} melalui pengamatan, percobaan, atau bacaan, lalu mencatatnya.'],
    ['a', 'Pengolahan data', 'Kelompok mengolah data dan mendiskusikan artinya. Guru membimbing kelompok yang memerlukan bantuan.'],
    ['a', 'Pembuktian', 'Murid memeriksa dugaan awalnya dengan data yang diperoleh dan membandingkannya dengan hasil kelompok lain.'],
    ['r', 'Menarik kesimpulan', 'Murid merumuskan kesimpulan tentang {j} dengan kalimat sendiri. Guru memberi penguatan.']],
    lkpd: [['Mengamati', 'Amati gambar, video, atau peristiwa tentang {j} yang ditampilkan guru.\nTuliskan hal yang kalian temukan.', 'garis', 4],
      ['Bertanya dan menduga', 'Tuliskan satu pertanyaan dari hasil pengamatan dan dugaan jawabannya.', 'tabel', 1, 'Pertanyaan, Dugaan jawaban'],
      ['Mengumpulkan data', 'Cari data untuk menjawab pertanyaan itu, lalu catat hasilnya.', 'tabel', 5, 'Yang diamati, Hasil, Keterangan'],
      ['Mengolah data', 'Apa arti data yang kalian peroleh? Hubungkan dengan konsep {j}.', 'garis', 5],
      ['Membuktikan', 'Apakah dugaan awal kalian benar? Jelaskan dengan data.', 'garis', 4]] },
  inkuiri: { nama: 'Inkuiri Terbimbing (praktikum)', langkah: [
    ['m', 'Orientasi', 'Guru menunjukkan peristiwa yang berkaitan dengan {j} dan menjelaskan tujuan serta keselamatan kerja.'],
    ['m', 'Merumuskan masalah dan hipotesis', 'Kelompok merumuskan masalah yang dapat diuji dan menuliskan hipotesisnya dengan bimbingan guru.'],
    ['a', 'Mengumpulkan data', 'Murid melakukan percobaan atau pengamatan tentang {j} sesuai langkah kerja dan mencatat hasilnya dengan jujur.'],
    ['a', 'Menguji hipotesis', 'Kelompok mengolah data, membandingkannya dengan hipotesis, dan mencari penjelasan dari sumber belajar.'],
    ['r', 'Merumuskan kesimpulan', 'Kelompok menyampaikan kesimpulan dan sumber kesalahan percobaan. Guru menguatkan konsep {j}.']],
    lkpd: [['Rumusan masalah', 'Tuliskan masalah tentang {j} yang akan kalian selidiki.', 'garis', 2],
      ['Hipotesis', 'Tuliskan dugaan sementara kalian.', 'garis', 2],
      ['Langkah kerja', 'Siapkan alat dan bahan.\nLakukan percobaan sesuai petunjuk guru.\nCatat semua hasil pada tabel pengamatan.\nBersihkan alat dan tempat kerja setelah selesai.', 'tanpa', 0],
      ['Hasil pengamatan', 'Tuliskan hasil pengamatan kalian.', 'tabel', 5, 'Perlakuan atau objek, Hasil pengamatan, Keterangan'],
      ['Gambar hasil pengamatan', 'Gambarkan yang kalian amati dan beri keterangan bagian-bagiannya.', 'kotak', 8],
      ['Pembahasan', 'Mengapa hasilnya demikian? Jelaskan dengan konsep {j}.\nApakah hipotesis kalian diterima?', 'garis', 6]] },
  jigsaw: { nama: 'Kooperatif tipe Jigsaw', langkah: [
    ['m', 'Menyampaikan tujuan dan membentuk kelompok asal', 'Guru menyampaikan tujuan dan membagi {j} menjadi beberapa subtopik. Tiap anggota kelompok asal menerima satu subtopik.'],
    ['a', 'Diskusi kelompok ahli', 'Murid dengan subtopik yang sama berkumpul, mendalami subtopiknya, dan menyiapkan penjelasan untuk temannya.'],
    ['a', 'Kembali ke kelompok asal', 'Setiap ahli menjelaskan subtopiknya bergantian. Anggota lain mencatat dan bertanya.'],
    ['a', 'Presentasi dan kuis', 'Beberapa kelompok mempresentasikan keseluruhan {j}, lalu murid mengerjakan kuis singkat secara mandiri.'],
    ['r', 'Penghargaan dan penguatan', 'Guru memberi penghargaan kepada kelompok dan meluruskan konsep {j}. Murid menilai kerja samanya sendiri.']],
    lkpd: [['Pembagian subtopik', 'Tuliskan pembagian subtopik {j} di kelompok asal kalian.', 'tabel', 5, 'Nama anggota, Subtopik'],
      ['Diskusi kelompok ahli', 'Pelajari subtopikmu bersama kelompok ahli, lalu tuliskan pokok-pokok pentingnya.', 'garis', 6],
      ['Berbagi di kelompok asal', 'Catat penjelasan dari temanmu.', 'tabel', 4, 'Subtopik, Penjelasan, Pertanyaan saya'],
      ['Rangkuman kelompok', 'Buat peta konsep {j} dari semua subtopik.', 'kotak', 9]] },
  langsung: { nama: 'Pembelajaran Langsung (Direct Instruction)', langkah: [
    ['m', 'Menyampaikan tujuan', 'Guru menyampaikan tujuan dan mengaitkan {j} dengan pengetahuan awal murid.'],
    ['m', 'Mendemonstrasikan pengetahuan atau keterampilan', 'Guru menjelaskan {j} selangkah demi selangkah disertai contoh. Murid menyimak dan bertanya.'],
    ['a', 'Latihan terbimbing', 'Murid mengerjakan latihan tentang {j} dengan bimbingan guru.'],
    ['a', 'Memeriksa pemahaman dan memberi umpan balik', 'Guru membahas jawaban murid dan menjelaskan kembali bagian yang masih keliru.'],
    ['r', 'Latihan mandiri', 'Murid mengerjakan latihan lanjutan secara mandiri dan menuliskan bagian yang masih perlu dipelajari.']],
    lkpd: [['Memahami konsep', 'Simak penjelasan guru tentang {j}, lalu tuliskan pokok-pokok pentingnya.', 'garis', 5],
      ['Latihan terbimbing', 'Jelaskan pengertian {j} dengan kalimatmu sendiri.\nBerikan contohnya dalam kehidupan sehari-hari.', 'garis', 6],
      ['Latihan mandiri', 'Lengkapi tabel berikut.', 'tabel', 4, 'Istilah atau bagian, Penjelasan atau fungsi']] }
};
const PA_METODE = [['Ceramah interaktif', 'm', 'Guru menjelaskan pokok materi {j} secara singkat sambil mengajukan pertanyaan kepada murid.'],
  ['Tanya jawab', 'm', 'Guru dan murid bertanya jawab untuk memeriksa pemahaman awal tentang {j}.'],
  ['Demonstrasi', 'm', 'Guru memperagakan contoh atau proses yang berkaitan dengan {j}, murid mengamati dan mencatat.'],
  ['Diskusi kelompok', 'a', 'Murid berdiskusi dalam kelompok dan mencatat hasil diskusinya.'],
  ['Praktikum', 'a', 'Murid melakukan praktikum sesuai LKPD dan mencatat data pengamatan.'],
  ['Pengamatan lingkungan', 'a', 'Murid mengamati contoh {j} di lingkungan sekitar madrasah.'],
  ['Studi kasus', 'a', 'Murid menganalisis satu kasus yang berkaitan dengan {j}.'],
  ['Penugasan', 'a', 'Murid mengerjakan tugas pada LKPD.'],
  ['Presentasi', 'a', 'Perwakilan kelompok mempresentasikan hasil, kelompok lain menanggapi.'],
  ['Permainan edukatif', 'a', 'Murid menguatkan pemahaman melalui permainan edukatif tentang {j}.']];
const PA_MEDIA = ['LKPD', 'Presentasi (PPT)', 'Video pembelajaran', 'Gambar atau poster', 'Buku paket', 'Mikroskop dan preparat', 'Alat dan bahan praktikum', 'Torso atau model', 'Lab Virtual', 'Kuis di aplikasi Kelas Bu Eka', 'Lingkungan sekitar'];
const PA_DIGITAL = /presentasi|ppt|video|virtual|aplikasi|kuis|internet|digital|canva|youtube/i;
const PA_DPL = ['Keimanan dan Ketakwaan', 'Kewargaan', 'Penalaran Kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'];
const PA_CINTA = ['Cinta Allah dan Rasul-Nya', 'Cinta Ilmu', 'Cinta Lingkungan', 'Cinta Diri dan Sesama Manusia', 'Cinta Tanah Air'];
/* Kurikulum Berbasis Cinta, sesuai Panduan Pembelajaran dan Asesmen Madrasah (Kemenag, 2025): materi integrasi dan kegiatan tiap topik pada tahap m, a, r. */
const PA_KBC = {
  'Cinta Allah dan Rasul-Nya': { materi: 'Menyadari kebesaran dan kasih sayang Allah Swt. melalui pelajaran tentang {j}, serta meneladani akhlak Rasulullah saw. dalam belajar.',
    m: 'Guru mengajak murid merenungkan kebesaran dan kasih sayang Allah Swt. melalui pelajaran tentang {j}.', r: 'Murid menuliskan satu bentuk syukur kepada Allah Swt. setelah mempelajari {j}.' },
  'Cinta Ilmu': { materi: 'Menumbuhkan rasa ingin tahu, ketekunan, dan kejujuran ilmiah saat mempelajari {j}.',
    m: 'Guru menghargai setiap pertanyaan murid tentang {j} dan menguatkan bahwa kesalahan adalah bagian dari belajar.', a: 'Murid memeriksa kebenaran informasi tentang {j} dan menyebutkan sumbernya dengan jujur.' },
  'Cinta Lingkungan': { materi: 'Menghubungkan pelajaran tentang {j} dengan tanggung jawab manusia menjaga alam dan tidak merusaknya.',
    a: 'Murid mengusulkan satu tindakan menjaga lingkungan yang berkaitan dengan {j}, serta menggunakan air, listrik, dan bahan belajar secara hemat.', r: 'Murid menuliskan satu kebiasaan ramah lingkungan yang akan dilakukannya.' },
  'Cinta Diri dan Sesama Manusia': { materi: 'Memakai pengetahuan tentang {j} untuk merawat diri, menghargai perbedaan, dan membantu sesama.',
    a: 'Murid saling membantu dalam kelompok, mendengarkan pendapat teman, dan memastikan semua anggota berperan.', r: 'Murid menyampaikan apresiasi kepada teman yang telah membantunya belajar.' },
  'Cinta Tanah Air': { materi: 'Mengenal contoh yang berkaitan dengan {j} di Indonesia dan memanfaatkan ilmu untuk kemajuan bangsa.',
    m: 'Guru menampilkan contoh yang berkaitan dengan {j} di Indonesia, terutama di daerah murid.', a: 'Murid mengusulkan satu cara memakai pengetahuan tentang {j} untuk membantu masyarakat Indonesia.' }
};
/** Prinsip pembelajaran mendalam yang ditonjolkan pada tiap tahap (pilihan bawaan, bisa disunting guru). */
const PA_PRINSIP = 'Kegiatan awal: berkesadaran dan menggembirakan\nMemahami: berkesadaran dan bermakna\nMengaplikasi: bermakna dan menggembirakan\nMerefleksi: berkesadaran dan bermakna\nKegiatan penutup: menggembirakan dan bermakna';
const PA_PENILAIAN = 'Formatif: tanya jawab, observasi, LKPD\nSumatif: tes tertulis';
const PA_JAWAB = [['garis', 'Garis jawaban'], ['tabel', 'Tabel'], ['kotak', 'Kotak gambar'], ['tanpa', 'Tanpa tempat jawaban']];
/** Bagian modul yang bisa disunting guru: [kunci, judul]. */
const PA_BAGIAN = [['kesiapan', 'Kesiapan peserta didik'], ['kbc', 'Materi integrasi KBC'], ['lintas', 'Lintas disiplin ilmu (opsional)'], ['pemantik', 'Pertanyaan pemantik'], ['lingkungan', 'Lingkungan pembelajaran'], ['kemitraan', 'Kemitraan pembelajaran'], ['digital', 'Pemanfaatan digital'],
  ['prinsip', 'Prinsip pembelajaran tiap tahap'], ['awal', 'Kegiatan awal'], ['m', 'Memahami'], ['a', 'Mengaplikasi'], ['r', 'Merefleksi'], ['penutup', 'Kegiatan penutup'], ['asesAwal', 'Asesmen awal'], ['asesProses', 'Asesmen proses'], ['asesAkhir', 'Asesmen akhir']];

/* ================= Perhitungan ================= */
const paBaris_ = t => String(t || '').split(/\r?\n/).map(b => b.trim().replace(/^(?:[-•*▪]|\d{1,2}[.)])\s+/, '')).filter(Boolean);
/** Judul di tengah kalimat: huruf awal dikecilkan, kecuali singkatan seperti DNA. */
const paJudul_ = t => { t = String(t || '').trim().replace(/[.]+$/, ''); return /^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; };
const paIsi_ = (teks, d) => teks.replace(/\{j\}/g, () => paJudul_(d.judul));
const paTgl_ = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const paGeser_ = (tgl, n) => { const [y, m, d] = tgl.split('-').map(Number); return paTgl_(new Date(y, m - 1, d + n)); };
const paTahun_ = y => `${y}/${+y + 1}`;
const paNamaBulan_ = b => new Date(+b.slice(0, 4), +b.slice(5) - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
/** Semua minggu satu semester (Senin sampai Sabtu); minggu masuk ke bulan hari Seninnya. Hasil: [{ senin, sabtu, bulan, ke }] */
function paMinggu_(tahun, sem){
  const y = +tahun + (sem === 1 ? 0 : 1), awal = sem === 1 ? 6 : 0, hasil = [], ke = {}, d = new Date(y, awal, 1);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  for (; d < new Date(y, awal + 6, 1); d.setDate(d.getDate() + 7)) {
    const senin = paTgl_(d), bulan = senin.slice(0, 7); ke[bulan] = (ke[bulan] || 0) + 1;
    hasil.push({ senin: senin, sabtu: paGeser_(senin, 5), bulan: bulan, ke: ke[bulan] });
  }
  return hasil;
}
/* ---------- Kalender akademik ----------
   data = { judul, tahun, acara: [{ mulai, selesai, nama, jenis }], ttd }. Libur nasional tidak disimpan, selalu dibaca dari libur_(). */
const PA_ACARA = { libur: ['Libur', 'F4B6B6'], asesmen: ['Asesmen, tidak ada pelajaran', 'B9D3F0'], khusus: ['Kegiatan tanpa pelajaran', 'FFE08A'], info: ['Kegiatan, pelajaran tetap berjalan', 'C5E3B5'] };
/** Tanggal dari Kepdirjen Pendis Nomor 4860 Tahun 2026. Dua butir bertanda * mengisi sela jadwal itu dan tidak tertulis di dalamnya. Tambahkan tahun berikutnya setelah keputusannya terbit. */
const PA_KALDIK = { 2026: [
  ['2026-07-01', '2026-07-11', 'Libur akhir tahun ajaran', 'libur'], // *
  ['2026-07-13', '2026-07-13', 'Awal masuk tahun ajaran', 'info'], ['2026-07-13', '2026-07-18', 'Pengenalan lingkungan madrasah', 'khusus'],
  ['2026-11-23', '2026-12-05', 'Asesmen sumatif akhir semester ganjil', 'asesmen'],
  ['2026-12-07', '2026-12-17', 'Remedial dan pengolahan nilai', 'khusus'], // *
  ['2026-12-18', '2026-12-19', 'Pembagian rapor semester ganjil', 'khusus'], ['2026-12-21', '2027-01-02', 'Libur semester ganjil', 'libur'],
  ['2027-01-03', '2027-01-03', 'Hari Amal Bakti Kementerian Agama', 'info'], ['2027-01-04', '2027-01-04', 'Awal masuk semester genap', 'info'],
  ['2027-03-06', '2027-03-13', 'Libur sekitar Idulfitri', 'libur'], ['2027-03-29', '2027-05-15', 'Rentang ujian madrasah', 'info'],
  ['2027-05-24', '2027-06-05', 'Asesmen sumatif akhir semester genap', 'asesmen'],
  ['2027-06-07', '2027-06-17', 'Remedial dan pengolahan nilai', 'khusus'], // *
  ['2027-06-18', '2027-06-19', 'Pembagian rapor semester genap', 'khusus'], ['2027-06-21', '2027-07-10', 'Libur akhir tahun ajaran', 'libur']] };
/** Kegiatan bawaan satu tahun ajaran: jadwal resmi bila ada, selain itu perkiraan dengan pola yang sama. */
function paAcaraBawaan_(tahun){
  const y = +tahun, buat = a => ({ mulai: a[0], selesai: a[1], nama: a[2], jenis: a[3] });
  if (PA_KALDIK[y]) return PA_KALDIK[y].map(buat);
  const h = [];
  [1, 2].forEach(sem => {
    const mg = paMinggu_(tahun, sem), nama = PA_SEM[sem].toLowerCase(), akhir = mg.findIndex(m => m.senin >= (sem === 1 ? y + '-12-20' : (y + 1) + '-06-20'));
    if (sem === 1) h.push([y + '-07-01', mg[0].sabtu, 'Libur akhir tahun ajaran', 'libur'], [mg[1].senin, mg[1].sabtu, 'Pengenalan lingkungan madrasah', 'khusus']);
    mg.slice(0, akhir - 4).forEach(m => { const l = [0, 1, 2, 3, 4, 5].map(n => libur_(paGeser_(m.senin, n))).filter(Boolean); if (l.length >= 3 && l.some(x => /idulfitri/i.test(x))) h.push([m.senin, m.sabtu, 'Libur sekitar Idulfitri', 'libur']); });
    h.push([mg[akhir - 4].senin, mg[akhir - 3].sabtu, `Asesmen sumatif akhir semester ${nama}`, 'asesmen'], [mg[akhir - 2].senin, mg[akhir - 2].sabtu, 'Remedial dan pengolahan nilai', 'khusus'],
      [mg[akhir - 1].senin, mg[akhir - 1].sabtu, `Pembagian rapor semester ${nama}`, 'khusus'], [mg[akhir].senin, sem === 1 ? mg[mg.length - 1].sabtu : (y + 1) + '-06-30', sem === 1 ? 'Libur semester ganjil' : 'Libur akhir tahun ajaran', 'libur']);
  });
  return h.map(buat);
}
/** Kalender yang disimpan guru untuk satu tahun ajaran; { id, data } (id kosong = masih bawaan). */
function paKalender_(tahun){
  const x = S.pa.list.find(k => k.jenis === 'kalender' && +k.data.tahun === +tahun);
  return x || { id: '', jenis: 'kalender', data: { judul: 'Kalender akademik ' + paTahun_(tahun), tahun: String(tahun), acara: paAcaraBawaan_(tahun), ttd: '' } };
}
/** Isi satu tanggal: { libur (nasional), acara: [kegiatan], jenis (yang diwarnai), tutup } */
function paHari_(kal, tgl){
  const libur = libur_(tgl), acara = kal.acara.filter(a => a.mulai <= tgl && tgl <= a.selesai), jenis = libur ? 'libur' : ['libur', 'asesmen', 'khusus', 'info'].find(j => acara.some(a => a.jenis === j)) || '';
  return { libur: libur, acara: acara, jenis: jenis, tutup: !!jenis && jenis !== 'info' };
}
/** Minggu tidak efektif { senin: keterangan }: lebih dari separuh hari Senin sampai Sabtu tanpa pelajaran. */
function paKaldik_(tahun){
  const kal = paKalender_(tahun).data, h = {};
  [1, 2].forEach(sem => paMinggu_(tahun, sem).forEach(m => {
    const hari = [0, 1, 2, 3, 4, 5].map(n => paHari_(kal, paGeser_(m.senin, n))).filter(x => x.tutup), hitung = {};
    if (hari.length < 4) return;
    hari.forEach(x => { const a = x.acara.find(q => q.jenis !== 'info'), nama = a ? a.nama : 'Libur nasional'; hitung[nama] = (hitung[nama] || 0) + 1; });
    h[m.senin] = Object.keys(hitung).sort((a, b) => hitung[b] - hitung[a])[0];
  }));
  return h;
}
/** Benar bila minggu tidak efektif di program berbeda dari kalender akademik. */
const paBeda_ = p => Object.keys(p.minggu).sort().join() !== Object.keys(paKaldik_(p.tahun)).sort().join();
const paRentang_ = a => { const f = t => tglPendekPa_(t); return a.mulai === a.selesai ? f(a.mulai) : a.mulai.slice(0, 7) === a.selesai.slice(0, 7) ? `${+a.mulai.slice(8)} sampai ${f(a.selesai)}` : `${f(a.mulai)} sampai ${f(a.selesai)}`; };
const paBulanSem_ = (tahun, sem) => Array.from({ length: 6 }, (_, i) => sem === 1 ? `${tahun}-${pad(7 + i)}` : `${+tahun + 1}-${pad(1 + i)}`);
/** Tanggal satu bulan dalam baris Senin sampai Minggu; '' = kotak kosong. */
function paKotak_(bulan){
  const [y, m] = bulan.split('-').map(Number), n = new Date(y, m, 0).getDate(), awal = (new Date(y, m - 1, 1).getDay() + 6) % 7, a = Array(awal).fill('').concat(Array.from({ length: n }, (_, i) => bulan + '-' + pad(i + 1)));
  while (a.length % 7) a.push('');
  return Array.from({ length: a.length / 7 }, (_, i) => a.slice(i * 7, i * 7 + 7));
}
/** Kegiatan dan libur nasional antara dua tanggal, berurutan. asal = nomor di kal.acara, kosong untuk libur nasional. */
function paAcara_(kal, dari, sampai){
  const h = kal.acara.map((a, i) => Object.assign({ asal: i }, a)).filter(a => a.selesai >= dari && a.mulai <= sampai);
  for (let t = dari; t <= sampai; t = paGeser_(t, 1)) {
    const nama = libur_(t), kemarin = h[h.length - 1]; if (!nama) continue;
    if (kemarin && kemarin.asal === undefined && kemarin.nama === nama && kemarin.selesai === paGeser_(t, -1)) kemarin.selesai = t; else h.push({ mulai: t, selesai: t, nama: nama, jenis: 'libur' });
  }
  return h.sort((a, b) => a.mulai < b.mulai ? -1 : a.mulai > b.mulai ? 1 : 0);
}
/** Ringkasan satu semester: { minggu, efektif: [minggu], jp (jam efektif), bab, terpakai, sisa } */
function paHitung_(p, sem){
  const minggu = paMinggu_(p.tahun, sem), efektif = minggu.filter(m => !p.minggu[m.senin]), bab = p.bab.filter(b => b.sem === sem), jp = efektif.length * p.jp, terpakai = bab.reduce((a, b) => a + b.jp, 0);
  return { minggu: minggu, efektif: efektif, jp: jp, bab: bab, terpakai: terpakai, sisa: jp - terpakai };
}
/** Sebaran JP tiap bab ke minggu efektif, berurutan. Hasil: [{ senin: jp }] sejajar dengan bab; sisa jam ada di butir terakhir. */
function paSebar_(p, sem){
  const h = paHitung_(p, sem); let i = 0, muat = p.jp;
  return h.bab.map(b => b.jp).concat(Math.max(0, h.sisa)).map(n => {
    const isi = {};
    while (n > 0 && i < h.efektif.length) {
      const x = Math.min(n, muat); isi[h.efektif[i].senin] = x; n -= x; muat -= x;
      if (!muat) { i++; muat = p.jp; }
    }
    return isi;
  });
}
/** Membagi jam efektif ke semua bab dalam satu semester, kelipatan satu pertemuan mingguan, dengan satu minggu cadangan bila cukup. */
function paBagiJp_(p, sem){
  const h = paHitung_(p, sem), n = h.bab.length; if (!n) return;
  const mg = Math.max(0, h.efektif.length - (h.efektif.length > n ? 1 : 0)), dasar = Math.floor(mg / n), lebih = mg % n;
  if (dasar) h.bab.forEach((b, i) => { b.jp = (dasar + (i < lebih ? 1 : 0)) * p.jp; });
  else h.bab.forEach((b, i) => { b.jp = Math.floor(h.jp / n) + (i < h.jp % n ? 1 : 0); }); // bab lebih banyak daripada minggu
}
const paProgram_ = d => S.pa.list.filter(x => x.jenis === 'program').map(x => x.data).find(p => p.mapel === d.mapel && p.tingkat === d.tingkat && p.tahun === d.tahun);
/* ---------- Capaian Pembelajaran (CP) dan Alur Tujuan Pembelajaran (ATP) ----------
   data = { judul, mapel, fase, tahun, elemen: [{ nama, isi }], tp: [{ tingkat, sem, materi, tujuan, jp }], ttd }. Satu dokumen untuk satu fase. */
const PA_FASE = { E: ['X'], F: ['XI', 'XII'] };
const PA_PROSES = 'Mengamati\nMempertanyakan dan memprediksi\nMerencanakan dan melakukan penyelidikan\nMemproses, menganalisis data dan informasi\nMengevaluasi dan refleksi\nMengomunikasikan hasil';
/** Bunyi CP Biologi menurut Keputusan Kepala BSKAP Nomor 046/H/KR/2025, dibaca dari salinan di internet, bukan dari naskah aslinya. Keterampilan proses hanya nama keterampilannya. */
const PA_CP_BIOLOGI = {
  E: [{ nama: 'Pemahaman Biologi', isi: 'Pada akhir Fase E, murid memiliki kemampuan untuk:\nMenerapkan prinsip klasifikasi dan strategi pelestarian keanekaragaman hayati;\nMendeskripsikan peranan virus, bakteri, dan jamur dalam kehidupan;\nMenganalisis interaksi antar komponen ekosistem dan pengaruhnya terhadap keseimbangan ekosistem.' }, { nama: 'Keterampilan Proses', isi: PA_PROSES }],
  F: [{ nama: 'Pemahaman Biologi', isi: 'Pada akhir Fase F, murid memiliki kemampuan untuk:\nMengaitkan hubungan antara struktur dan fungsi organel di dalam sel;\nMenerapkan prinsip-prinsip bioproses yang terjadi di dalam sel;\nMenganalisis keterkaitan antar sistem organ dalam tubuh untuk merespons stimulus internal dan eksternal;\nMenerapkan prinsip pewarisan sifat;\nMengaitkan mekanisme evolusi dengan proses terjadi keanekaragaman dan kelangsungan hidup organisme;\nMenerapkan prinsip pertumbuhan dan perkembangan;\nSerta menganalisis proses bioteknologi modern.' }, { nama: 'Keterampilan Proses', isi: PA_PROSES }]
};
/** Usulan materi dan tujuan Biologi, disusun dari CP di atas: [kelas, semester, materi, tujuan]. Guru mengubahnya sesuai kebutuhan. */
const PA_TP_BIOLOGI = {
  E: [['X', 1, 'Klasifikasi makhluk hidup', 'Murid mampu menjelaskan prinsip klasifikasi makhluk hidup.\nMurid mampu mengelompokkan makhluk hidup berdasarkan persamaan dan perbedaan cirinya.'],
    ['X', 1, 'Keanekaragaman hayati dan pelestariannya', 'Murid mampu membedakan keanekaragaman tingkat gen, jenis, dan ekosistem.\nMurid mampu mengusulkan strategi pelestarian keanekaragaman hayati di daerahnya.'],
    ['X', 1, 'Virus dan peranannya', 'Murid mampu menjelaskan struktur dan replikasi virus.\nMurid mampu mendeskripsikan peranan virus dalam kehidupan.'],
    ['X', 2, 'Bakteri dan peranannya', 'Murid mampu menjelaskan ciri bakteri.\nMurid mampu mendeskripsikan peranan bakteri yang menguntungkan dan merugikan.'],
    ['X', 2, 'Jamur dan peranannya', 'Murid mampu menjelaskan ciri dan pengelompokan jamur.\nMurid mampu mendeskripsikan peranan jamur dalam kehidupan.'],
    ['X', 2, 'Ekosistem', 'Murid mampu menganalisis interaksi antarkomponen ekosistem.\nMurid mampu menganalisis pengaruh perubahan komponen terhadap keseimbangan ekosistem.']],
  F: [['XI', 1, 'Struktur dan fungsi sel', 'Murid mampu mengaitkan struktur organel dengan fungsinya.\nMurid mampu membandingkan sel hewan dan sel tumbuhan.'],
    ['XI', 1, 'Transpor membran', 'Murid mampu membedakan transpor pasif dan transpor aktif.\nMurid mampu menerapkan prinsip transpor membran pada peristiwa sehari-hari.'],
    ['XI', 1, 'Pertumbuhan dan perkembangan', 'Murid mampu membedakan pertumbuhan dan perkembangan.\nMurid mampu menganalisis faktor yang memengaruhi pertumbuhan melalui percobaan.'],
    ['XI', 2, 'Sistem organ manusia', 'Murid mampu menjelaskan hubungan struktur dan fungsi organ pada sistem organ manusia.\nMurid mampu menganalisis gangguan pada sistem organ.'],
    ['XI', 2, 'Koordinasi dan keterkaitan antarsistem organ', 'Murid mampu menganalisis kerja sama antarsistem organ dalam menanggapi rangsang dari dalam dan luar tubuh.'],
    ['XII', 1, 'Enzim dan metabolisme', 'Murid mampu menjelaskan cara kerja enzim dan faktor yang memengaruhinya.\nMurid mampu membandingkan proses katabolisme dan anabolisme.'],
    ['XII', 1, 'Materi genetik dan pembelahan sel', 'Murid mampu menjelaskan hubungan DNA, RNA, dan sintesis protein.\nMurid mampu membandingkan mitosis dan meiosis.'],
    ['XII', 1, 'Pewarisan sifat', 'Murid mampu menerapkan hukum Mendel pada persilangan.\nMurid mampu menganalisis pola pewarisan sifat pada manusia.'],
    ['XII', 2, 'Evolusi', 'Murid mampu mengaitkan mekanisme evolusi dengan keanekaragaman dan kelangsungan hidup organisme.'],
    ['XII', 2, 'Bioteknologi modern', 'Murid mampu menganalisis proses dan penerapan bioteknologi modern.\nMurid mampu menilai manfaat dan dampak bioteknologi modern.']]
};
const paBiologi_ = m => /^biologi\b/i.test(String(m).trim());
const paCpBawaan_ = (mapel, fase) => paBiologi_(mapel) ? JSON.parse(JSON.stringify(PA_CP_BIOLOGI[fase])) : [{ nama: 'Pemahaman ' + (mapel || 'mata pelajaran'), isi: '' }, { nama: 'Keterampilan Proses', isi: '' }];
/** CP dan ATP yang berlaku untuk mapel dan kelas; tahun ajaran yang sama didahulukan. */
const paAtp_ = d => { const a = S.pa.list.filter(x => x.jenis === 'atp' && x.data.mapel === d.mapel && PA_FASE[x.data.fase].includes(d.tingkat)); return (a.find(x => String(x.data.tahun) === String(d.tahun)) || a[0] || {}).data; };
const paTeksCp_ = a => a ? a.elemen.filter(e => e.isi).map(e => `${e.nama}\n${e.isi}`).join('\n\n') : '';
const paBabDari_ = t => ({ sem: t.sem, judul: t.materi, tujuan: t.tujuan, materi: '', jp: t.jp || 0, model: '' });
const paCp_ = d => d.cp || (paProgram_(d) || {}).cp || paTeksCp_(paAtp_(d));
const paUsulTp_ = fase => PA_TP_BIOLOGI[fase].map(t => ({ tingkat: t[0], sem: t[1], materi: t[2], tujuan: t[3], jp: 0 }));

/** Bagian modul yang disusun otomatis dari isian guru. */
function paSusunModul_(d){
  const model = PA_MODEL[d.model], n = d.pertemuan, isi = t => paIsi_(t, d), digital = d.media.filter(m => PA_DIGITAL.test(m)), h = { m: [], a: [], r: [] };
  model.langkah.forEach(([tahap, nama, teks], i) => h[tahap].push((n > 1 ? `Pertemuan ${Math.floor(i * n / model.langkah.length) + 1}. ` : '') + `${nama}: ${isi(teks)}`));
  if (d.media.length) h.m.splice(1, 0, `Murid mempelajari ${paJudul_(d.judul)} dengan bantuan ${rangkai_(d.media.map(m => /^[A-Z][a-z]/.test(m) && !/^Lab Virtual/.test(m) ? m[0].toLowerCase() + m.slice(1) : m))}.`);
  d.metode.forEach(m => { const x = PA_METODE.find(y => y[0] === m); h[x ? x[1] : 'a'].push(x ? isi(x[2]) : `Murid mengikuti kegiatan ${paJudul_(m)}.`); });
  const cinta = d.cinta.filter(c => PA_KBC[c]);
  cinta.forEach(c => ['m', 'a', 'r'].forEach(t => { if (PA_KBC[c][t]) h[t].push(`${isi(PA_KBC[c][t])} (${c})`); }));
  h.r.push('Murid menuliskan hal yang sudah dipahami, yang masih membingungkan, dan manfaat materi ini bagi dirinya.');
  return {
    kesiapan: `Murid telah mengenal konsep dasar yang mendukung materi ${paJudul_(d.judul)}.\nKesiapan, minat, dan gaya belajar murid beragam, sehingga bantuan guru disesuaikan dengan kebutuhan.`,
    kbc: cinta.map(c => `${c}: ${isi(PA_KBC[c].materi)}`).join('\n'), lintas: '', prinsip: PA_PRINSIP,
    pemantik: isi('Apa yang sudah kalian ketahui tentang {j}?\nDi mana kalian menemukan contoh {j} dalam kehidupan sehari-hari?\nMengapa {j} penting untuk dipelajari?'),
    lingkungan: (d.metode.includes('Praktikum') || d.model === 'inkuiri' ? 'Ruang fisik: laboratorium atau ruang kelas yang ditata untuk kerja kelompok.' : 'Ruang fisik: ruang kelas yang ditata untuk diskusi kelompok.') + '\nBudaya belajar: saling menghargai, berani bertanya, dan bekerja sama.',
    kemitraan: 'Guru mata pelajaran lain, orang tua, atau lingkungan sekitar madrasah sesuai kebutuhan.',
    digital: digital.length ? digital.join('\n') : 'Pencarian informasi dari sumber digital yang tepercaya sesuai kebutuhan.',
    awal: [`Guru membuka pelajaran dengan salam, doa bersama, dan memeriksa kehadiran.`, `Guru menghubungkan ${paJudul_(d.judul)} dengan materi sebelumnya dan pengalaman murid.`, 'Guru mengajukan pertanyaan pemantik.', 'Guru menyampaikan tujuan, kegiatan, dan cara penilaian.'].join('\n'),
    m: h.m.join('\n'), a: h.a.join('\n'), r: h.r.join('\n'),
    penutup: [`Murid bersama guru menyimpulkan materi ${paJudul_(d.judul)}.`, 'Guru memberi umpan balik dan penghargaan atas usaha murid.', 'Guru menyampaikan tindak lanjut dan materi pertemuan berikutnya.', 'Pelajaran ditutup dengan doa dan salam.'].join('\n'),
    asesAwal: 'Tanya jawab atau kuis singkat tentang pengetahuan awal murid.',
    asesProses: ['Observasi keaktifan dan kerja sama', 'Penilaian LKPD'].concat(d.metode.includes('Presentasi') ? ['Penilaian presentasi'] : [], d.metode.includes('Praktikum') || d.model === 'inkuiri' ? ['Penilaian kinerja praktikum'] : [], cinta.length ? [`Observasi sikap: ${cinta.join(', ')}`] : [], ['Refleksi diri murid']).join('\n'),
    asesAkhir: (d.model === 'pjbl' ? 'Penilaian produk proyek\n' : '') + 'Tes tertulis sesuai tujuan pembelajaran'
  };
}
/** Kegiatan LKPD bawaan menurut model: [{ judul, perintah, jawab, baris, kolom }] */
const paSusunLkpd_ = d => PA_MODEL[d.model].lkpd.map(x => ({ judul: x[0], perintah: paIsi_(x[1], d), jawab: x[2], baris: x[3], kolom: x[4] || '' }))
  .concat(paBaris_(d.soal).length ? [{ judul: 'Pertanyaan diskusi', perintah: paBaris_(d.soal).join('\n'), jawab: 'soal', baris: 3, kolom: '' }] : []);

/* ================= Isi dokumen =================
   Satu susunan blok dipakai untuk pratinjau dan file Word, jadi keduanya selalu sama:
   ['judul', teks...] ['h', teks] ['p', teks] ['no', [teks]] ['ident', [[label, isi]]] ['garis', banyak] ['kotak', banyak] ['ttd', tanggal]
   ['tabel', lebar kolom, baris, { kepala, rapat (huruf kecil), tipis (baris rendah) }]; sel = teks atau { t, n (gabung kolom), v (1 awal gabungan baris, 2 lanjutannya), rata, tebal, warna, daftar } */
const paKepala_ = a => a.map(t => ({ t: t, tebal: 1, rata: 'center', warna: 'E2EFDA' }));
const paKelas_ = d => `${d.tingkat} / Fase ${PA_TINGKAT[d.tingkat]}`;
const paIdent_ = (d, lain) => ['ident', [['Satuan pendidikan', KONFIG.NAMA_SEKOLAH || ''], ['Nama guru', S.user.nama], ['Mata pelajaran', d.mapel], ['Kelas / Fase', paKelas_(d)], ['Tahun ajaran', paTahun_(d.tahun)]].concat(lain || [])];
const PA_SEM = { 1: 'Ganjil', 2: 'Genap' };
function paDokEfektif_(p){
  const isi = [['judul', 'ANALISIS JAM MENGAJAR EFEKTIF', `TAHUN AJARAN ${paTahun_(p.tahun)}`], paIdent_(p, [['Alokasi waktu', `${p.jp} JP per minggu (1 JP = ${p.menit} menit)`]])];
  const hit = [1, 2].map(s => paHitung_(p, s));
  hit.forEach((h, i) => {
    const bulan = [...new Set(h.minggu.map(m => m.bulan))], tengah = t => ({ t: t, rata: 'center' }), tutup = h.minggu.filter(m => p.minggu[m.senin]);
    isi.push(['h', `${i ? 'B' : 'A'}. Semester ${PA_SEM[i + 1]}`],
      ['tabel', [600, 2300, 1500, 1500, 1500, 2238], [paKepala_(['No', 'Bulan', 'Jumlah minggu', 'Minggu tidak efektif', 'Minggu efektif', 'Jam efektif (JP)'])].concat(bulan.map((b, n) => {
        const semua = h.minggu.filter(m => m.bulan === b).length, ef = h.efektif.filter(m => m.bulan === b).length;
        return [tengah(n + 1), paNamaBulan_(b), tengah(semua), tengah(semua - ef), tengah(ef), tengah(ef * p.jp)];
      })).concat([[{ t: 'Jumlah', n: 2, tebal: 1, rata: 'center' }].concat([h.minggu.length, tutup.length, h.efektif.length, h.jp].map(x => ({ t: x, tebal: 1, rata: 'center' })))]), { kepala: 1 }],
      ['p', 'Rincian minggu tidak efektif:'],
      tutup.length ? ['tabel', [600, 4300, 4738], [paKepala_(['No', 'Tanggal', 'Keterangan'])].concat(tutup.map((m, n) => [tengah(n + 1), `${tglPendekPa_(m.senin)} sampai ${tglPendekPa_(m.sabtu)}`, p.minggu[m.senin]])), { kepala: 1 }] : ['p', 'Tidak ada.'],
      ['p', `Jam mengajar efektif semester ${PA_SEM[i + 1].toLowerCase()} = ${h.efektif.length} minggu × ${p.jp} JP = ${h.jp} JP. Digunakan untuk materi ${h.terpakai} JP, cadangan ${Math.max(0, h.sisa)} JP.`]);
  });
  isi.push(['h', 'C. Rekapitulasi satu tahun'], ['tabel', [3638, 2000, 2000, 2000], [paKepala_(['Semester', 'Minggu efektif', 'JP per minggu', 'Jam efektif (JP)'])].concat(
    hit.map((h, i) => [PA_SEM[i + 1]].concat([h.efektif.length, p.jp, h.jp].map(x => ({ t: x, rata: 'center' })))),
    [[{ t: 'Jumlah', tebal: 1 }].concat([hit[0].efektif.length + hit[1].efektif.length, '', hit[0].jp + hit[1].jp].map(x => ({ t: x, tebal: 1, rata: 'center' })))]), { kepala: 1 }], ['ttd', p.ttd]);
  return [{ isi: isi }];
}
const tglPendekPa_ = t => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
function paDokProta_(p){
  const baris = [paKepala_(['No', 'Materi pokok', 'Tujuan pembelajaran', 'Alokasi waktu'])]; let no = 0, total = 0;
  [1, 2].forEach(s => {
    const h = paHitung_(p, s), sisa = Math.max(0, h.sisa); total += h.terpakai + sisa;
    baris.push([{ t: `Semester ${PA_SEM[s]}`, n: 4, tebal: 1, warna: 'F2F2F2' }]);
    h.bab.forEach(b => baris.push([{ t: ++no, rata: 'center' }, b.judul, { daftar: paBaris_(b.tujuan) }, { t: b.jp + ' JP', rata: 'center' }]));
    if (sisa) baris.push(['', 'Cadangan', 'Penguatan, sumatif, dan remedial', { t: sisa + ' JP', rata: 'center' }]);
    baris.push([{ t: `Jumlah semester ${PA_SEM[s].toLowerCase()}`, n: 3, tebal: 1, rata: 'right' }, { t: h.terpakai + sisa + ' JP', tebal: 1, rata: 'center' }]);
  });
  baris.push([{ t: 'Jumlah satu tahun', n: 3, tebal: 1, rata: 'right' }, { t: total + ' JP', tebal: 1, rata: 'center' }]);
  return [{ isi: [['judul', 'PROGRAM TAHUNAN', `TAHUN AJARAN ${paTahun_(p.tahun)}`], paIdent_(p, [['Alokasi waktu', `${p.jp} JP per minggu`]]), ['tabel', [600, 2900, 4738, 1400], baris, { kepala: 1 }], ['ttd', p.ttd]] }];
}
function paDokPromes_(p){
  return [1, 2].map(s => {
    const h = paHitung_(p, s), sebar = paSebar_(p, s), bulan = [...new Set(h.minggu.map(m => m.bulan))], L = 14570, w = Math.floor(9100 / h.minggu.length), kiri = [500, L - w * h.minggu.length - 1200, 700];
    const mati = { t: '', warna: 'BFBFBF' }, sel = isi => h.minggu.map(m => p.minggu[m.senin] ? mati : { t: isi[m.senin] || '', rata: 'center', warna: isi[m.senin] ? 'DDEBF7' : '' });
    const gabung = ['No', 'Materi pokok dan tujuan pembelajaran', 'JP'], jumlah = {}; sebar.forEach(x => Object.keys(x).forEach(k => { jumlah[k] = (jumlah[k] || 0) + x[k]; }));
    const baris = [gabung.map(t => ({ t: t, v: 1, tebal: 1, rata: 'center', warna: 'E2EFDA' })).concat(bulan.map(b => ({ t: paNamaBulan_(b).replace(/ \d+$/, ''), n: h.minggu.filter(m => m.bulan === b).length, tebal: 1, rata: 'center', warna: 'E2EFDA' }))),
      gabung.map(() => ({ t: '', v: 2, warna: 'E2EFDA' })).concat(h.minggu.map(m => ({ t: m.ke, tebal: 1, rata: 'center', warna: 'E2EFDA' })))]
      .concat(h.bab.map((b, i) => [{ t: i + 1, rata: 'center' }, b.judul + paBaris_(b.tujuan).map(t => '\n• ' + t).join(''), { t: b.jp, rata: 'center' }].concat(sel(sebar[i]))));
    if (h.sisa > 0) baris.push(['', 'Cadangan (penguatan, sumatif, remedial)', { t: h.sisa, rata: 'center' }].concat(sel(sebar[sebar.length - 1])));
    baris.push([{ t: 'Jumlah JP', n: 2, tebal: 1, rata: 'right' }, { t: h.terpakai + Math.max(0, h.sisa), tebal: 1, rata: 'center' }].concat(sel(jumlah)));
    const tutup = []; h.minggu.forEach(m => { const k = p.minggu[m.senin]; if (!k) return; const x = tutup[tutup.length - 1], sebut = `${paNamaBulan_(m.bulan).replace(/ \d+$/, '')} minggu ke-${m.ke}`; if (x && x[0] === k) x[1].push(sebut); else tutup.push([k, [sebut]]); });
    return { mendatar: true, isi: [['judul', 'PROGRAM SEMESTER', `SEMESTER ${PA_SEM[s].toUpperCase()} TAHUN AJARAN ${paTahun_(p.tahun)}`], paIdent_(p, [['Jam efektif', `${h.efektif.length} minggu × ${p.jp} JP = ${h.jp} JP`]]),
      ['tabel', kiri.concat(h.minggu.map(() => w)), baris, { kepala: 2, rapat: 1 }], ...(tutup.length ? [['p', `Kolom abu-abu adalah minggu tidak efektif. ${tutup.map(x => `${x[0]}: ${x[1].join(', ')}`).join('; ')}.`]] : []), ['ttd', p.ttd]] };
  });
}
function paDokSilabus_(p){
  const baris = [paKepala_(['No', 'Materi pokok', 'Tujuan pembelajaran', 'Kegiatan pembelajaran', 'Penilaian', 'Alokasi waktu', 'Sumber belajar'])]; let no = 0;
  [1, 2].forEach(s => {
    baris.push([{ t: `Semester ${PA_SEM[s]}`, n: 7, tebal: 1, warna: 'F2F2F2' }]);
    p.bab.filter(b => b.sem === s).forEach(b => {
      const m = PA_MODEL[b.model || p.model];
      baris.push([{ t: ++no, rata: 'center' }, b.judul + paBaris_(b.materi).map(t => '\n• ' + t).join(''), { daftar: paBaris_(b.tujuan) }, `Model: ${m.nama}` + m.langkah.map(x => '\n• ' + x[1]).join(''), p.penilaian, { t: b.jp + ' JP', rata: 'center' }, p.sumber]);
    });
  });
  return [{ mendatar: true, isi: [['judul', 'SILABUS', `TAHUN AJARAN ${paTahun_(p.tahun)}`], paIdent_(p, [['Alokasi waktu', `${p.jp} JP per minggu`]]), ...(paCp_(p) ? [['h', 'Capaian Pembelajaran'], ['p', paCp_(p)]] : []),
    ['tabel', [500, 2700, 3300, 3300, 1900, 970, 1900], baris, { kepala: 1 }], ['ttd', p.ttd]] }];
}
function paDokModul_(d){
  const s = Object.assign(paSusunModul_(d), d.ubah), total = d.jp * d.menit, tiap = total / d.pertemuan, tepi = tiap >= 80 ? 15 : tiap >= 40 ? 10 : 5, inti = total - 2 * tepi * d.pertemuan, setiap = d.pertemuan > 1 ? ' tiap pertemuan' : '', cp = paCp_(d);
  const daftar = t => ({ daftar: paBaris_(t) }), tebal = t => ({ t: t, tebal: 1 }), dua = (baris, w = 2700) => ['tabel', [w, 9638 - w], baris.map(b => [tebal(b[0]), b[1]])], tengah = t => ({ t: t, rata: 'center' });
  const pakai = PA_BAGIAN.reduce((a, b) => { a[b[0]] = paBaris_(s[b[0]]).length > 0; return a; }, {});
  const kriteria = [['Keaktifan', 'Bertanya, menjawab, dan memberi gagasan'], ['Kerja sama', 'Berbagi tugas dan menghargai teman'], ['Ketepatan konsep', `Menjelaskan ${paJudul_(d.judul)} dengan benar`], ['Tanggung jawab', 'Menyelesaikan tugas tepat waktu']];
  const isi = [['judul', 'MODUL AJAR', 'PEMBELAJARAN MENDALAM'], paIdent_(d, [['Semester', PA_SEM[d.sem]], ['Materi', d.judul], ['Alokasi waktu', `${d.jp} JP × ${d.menit} menit (${d.pertemuan} pertemuan)`]]),
    ['h', 'A. Identifikasi'], dua([['Kesiapan peserta didik', daftar(s.kesiapan)], ['Materi pelajaran', daftar(d.materi)], ['Dimensi profil lulusan', daftar(d.dpl.join('\n'))]].concat(d.cinta.length ? [['Topik Panca Cinta', daftar(d.cinta.join('\n'))]] : [], pakai.kbc ? [['Materi integrasi KBC', daftar(s.kbc)]] : [])),
    ['h', 'B. Desain Pembelajaran'], dua((cp ? [['Capaian pembelajaran', cp]] : []).concat([['Tujuan pembelajaran', daftar(d.tujuan)], ['Topik pembelajaran', d.judul], ['Praktik pedagogis', `Model: ${PA_MODEL[d.model].nama}\nMetode: ${d.metode.join(', ') || '-'}`], ['Media, alat, dan sumber', daftar(d.media.join('\n'))]],
      [['lintas', 'Lintas disiplin ilmu'], ['kemitraan', 'Kemitraan pembelajaran'], ['lingkungan', 'Lingkungan pembelajaran'], ['digital', 'Pemanfaatan digital'], ['pemantik', 'Pertanyaan pemantik']].filter(x => pakai[x[0]]).map(x => [x[1], daftar(s[x[0]])]))),
    ['h', 'C. Pengalaman Belajar'], ...(pakai.prinsip ? [['p', 'Prinsip pembelajaran yang ditonjolkan:'], ['no', paBaris_(s.prinsip)]] : []),
    ['tabel', [1900, 6338, 1400], [paKepala_(['Tahap', 'Kegiatan', 'Waktu']), [tebal('Kegiatan awal'), daftar(s.awal), tengah(`${tepi} menit${setiap}`)],
      [tebal('Kegiatan inti\nMemahami'), daftar(s.m), { t: `${inti} menit${d.pertemuan > 1 ? ' untuk semua pertemuan' : ''}`, rata: 'center', v: 1 }], [tebal('Mengaplikasi'), daftar(s.a), { t: '', v: 2 }], [tebal('Merefleksi'), daftar(s.r), { t: '', v: 2 }],
      [tebal('Kegiatan penutup'), daftar(s.penutup), tengah(`${tepi} menit${setiap}`)]], { kepala: 1 }],
    ['h', 'D. Asesmen Pembelajaran'], dua([['Asesmen awal', daftar(s.asesAwal)], ['Asesmen proses', daftar(s.asesProses)], ['Asesmen akhir', daftar(s.asesAkhir)]]), ['ttd', d.ttd]];
  const lampiran = [['judul', 'LAMPIRAN'], ['h', '1. Lembar observasi'], ['tabel', [600, 3438, 1400, 1400, 1400, 1400], [paKepala_(['No', 'Nama murid'].concat(kriteria.map(k => k[0])))].concat(Array.from({ length: 8 }, (_, i) => [tengah(i + 1), '', '', '', '', ''])), { kepala: 1 }],
    ['p', 'Skor: 4 = sangat baik, 3 = baik, 2 = cukup, 1 = perlu bimbingan. Nilai = jumlah skor : 16 × 100.'], ['tabel', [2700, 6938], [paKepala_(['Aspek', 'Yang diamati'])].concat(kriteria), { kepala: 1 }],
    ['h', '2. Refleksi murid'], ['no', ['Apa hal terpenting yang saya pelajari hari ini?', 'Bagian mana yang masih sulit bagi saya?', 'Apa yang akan saya lakukan supaya lebih paham?'].concat(d.cinta.map(c => `Bagaimana pelajaran ini menumbuhkan ${c} dalam diri saya?`))],
    ['h', '3. Refleksi guru'], ['no', ['Apakah semua murid mencapai tujuan pembelajaran?', 'Kegiatan mana yang paling membantu murid belajar?', 'Apa yang perlu diperbaiki pada pertemuan berikutnya?']]];
  return [{ isi: isi }, { isi: lampiran }];
}
function paDokLkpd_(d){
  const kegiatan = d.ubah && d.ubah.kegiatan || paSusunLkpd_(d), kelompok = d.kerja === 'Kelompok', alat = paBaris_(d.alat);
  const isi = [['judul', 'LEMBAR KERJA PESERTA DIDIK (LKPD)', d.judul.toUpperCase()], ['ident', [['Satuan pendidikan', KONFIG.NAMA_SEKOLAH || ''], ['Mata pelajaran', d.mapel], ['Kelas / Semester', `${d.tingkat} / ${PA_SEM[d.sem]}`], ['Alokasi waktu', d.menit + ' menit'], ['Model / Metode', PA_MODEL[d.model].nama + (d.metode.length ? ' / ' + d.metode.join(', ') : '')]]],
    ['tabel', [2700, 6938], (kelompok ? [['Nama kelompok', ''], ['Kelas', ''], ['Anggota', '1.\n2.\n3.\n4.\n5.']] : [['Nama', ''], ['Kelas / No. absen', '']]).map(b => [{ t: b[0], tebal: 1 }, b[1]])],
    ['h', 'A. Tujuan Pembelajaran'], ['no', paBaris_(d.tujuan)], ['h', 'B. Petunjuk'],
    ['no', ['Berdoalah sebelum mulai bekerja.', 'Baca setiap perintah dengan teliti.', kelompok ? 'Kerjakan bersama kelompok dan bagi tugas dengan adil.' : 'Kerjakan secara mandiri.', 'Tuliskan jawaban pada tempat yang tersedia.', 'Tanyakan kepada guru bila ada yang belum jelas.']],
    ['h', 'C. Ringkasan Materi'], ...paBaris_(d.materi).map(t => ['p', t])];
  let huruf = 'D'; const lanjut = () => { const h = huruf; huruf = String.fromCharCode(huruf.charCodeAt(0) + 1); return h; };
  const bahan = alat.concat(d.media.filter(m => m !== 'LKPD'));
  if (bahan.length) isi.push(['h', `${lanjut()}. ${alat.length ? 'Alat, Bahan, dan Media' : 'Media'}`], ['no', bahan]);
  isi.push(['h', `${lanjut()}. Kegiatan`]);
  kegiatan.forEach((k, i) => {
    const perintah = paBaris_(k.perintah); isi.push(['h', `Kegiatan ${i + 1}. ${k.judul}`]);
    if (k.jawab === 'soal') return perintah.forEach((t, n) => isi.push(['p', `${n + 1}. ${t}`], ['garis', k.baris]));
    if (perintah.length) isi.push(perintah.length > 1 ? ['no', perintah] : ['p', perintah[0]]);
    if (k.jawab === 'tabel') { const kol = k.kolom.split(',').map(t => t.trim()).filter(Boolean), w = Math.floor(9038 / kol.length); isi.push(['tabel', [600].concat(kol.map(() => w)), [paKepala_(['No'].concat(kol))].concat(Array.from({ length: k.baris }, (_, n) => [{ t: n + 1, rata: 'center' }].concat(kol.map(() => '\n')))), { kepala: 1 }]); }
    else if (k.jawab === 'garis' || k.jawab === 'kotak') isi.push([k.jawab, k.baris]);
  });
  isi.push(['h', `${lanjut()}. Kesimpulan`], ['p', `Tuliskan kesimpulan ${kelompok ? 'kalian' : 'kamu'} tentang ${paJudul_(d.judul)}.`], ['garis', 4], ['h', `${lanjut()}. Refleksi`], ['p', 'Bagian mana yang paling kamu pahami dan mana yang masih sulit?'], ['garis', 2],
    ['tabel', [4819, 4819], [paKepala_(['Nilai', 'Catatan guru']), ['\n\n', '']]], ['ttd', d.ttd]);
  return [{ isi: isi }];
}
function paDokKalender_(d){
  const hari = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'], sela = { t: '', sela: 1 }, tengah = (t, o) => Object.assign({ t: t, rata: 'center' }, o), lebar = [0, 1, 2].flatMap(i => Array(7).fill(640).concat(i < 2 ? [565] : []));
  return [1, 2].map(s => {
    const bulan = paBulanSem_(d.tahun, s), minggu = paMinggu_(d.tahun, s), tutup = paKaldik_(d.tahun), acara = paAcara_(d, bulan[0] + '-01', akhirBulan_(bulan[5])).reduce((h, a) => {
      // libur nasional yang berurutan digabung menjadi satu baris
      const k = h.filter(x => x.asal === undefined).pop();
      if (a.asal === undefined && k && k.selesai === paGeser_(a.mulai, -1)) { k.selesai = a.selesai; if (!k.nama.includes(a.nama)) k.nama += ', ' + a.nama; } else h.push(a);
      return h;
    }, []), gabung = f => [0, 1, 2].flatMap(i => f(i).concat(i < 2 ? [sela] : []));
    const blok = tiga => { const k = tiga.map(paKotak_), n = Math.max(...k.map(x => x.length));
      return ['tabel', lebar, [gabung(i => [tengah(paNamaBulan_(tiga[i]), { n: 7, tebal: 1, warna: 'E2EFDA' })]), gabung(() => hari.map(h => tengah(h, { tebal: 1 })))].concat(Array.from({ length: n }, (_, b) => gabung(i => (k[i][b] || Array(7).fill('')).map((t, h) => {
        if (!t) return ''; const x = paHari_(d, t); return tengah(+t.slice(8), { warna: x.jenis ? PA_ACARA[x.jenis][1] : h === 6 ? 'EDEDED' : '' }); })))), { rapat: 1 }]; };
    return { mendatar: true, isi: [['judul', 'KALENDER AKADEMIK', `SEMESTER ${PA_SEM[s].toUpperCase()} TAHUN AJARAN ${paTahun_(d.tahun)}`], ['ident', [['Satuan pendidikan', KONFIG.NAMA_SEKOLAH || ''], ['Minggu efektif', `${minggu.filter(m => !tutup[m.senin]).length} dari ${minggu.length} minggu`]]],
      blok(bulan.slice(0, 3)), blok(bulan.slice(3)), ['tabel', [2914, 2914, 2914, 2914, 2914], [Object.values(PA_ACARA).map(a => tengah(a[0], { warna: a[1] })).concat([tengah('Minggu', { warna: 'EDEDED' })])], { rapat: 1 }],
      ['tabel', [700, 4600, 5470, 3800], [paKepala_(['No', 'Tanggal', 'Kegiatan', 'Keterangan'])].concat(acara.map((a, i) => [tengah(i + 1), paRentang_(a), a.nama, a.asal === undefined ? 'Libur nasional atau cuti bersama' : PA_ACARA[a.jenis][0]])), { kepala: 1, rapat: 1 }], ['ttd', d.ttd]] };
  });
}
function paDokAtp_(d){
  const kelas = PA_FASE[d.fase], tengah = t => ({ t: t, rata: 'center' }), isi = [['judul', 'CAPAIAN PEMBELAJARAN DAN ALUR TUJUAN PEMBELAJARAN', `FASE ${d.fase} TAHUN AJARAN ${paTahun_(d.tahun)}`],
    ['ident', [['Satuan pendidikan', KONFIG.NAMA_SEKOLAH || ''], ['Nama guru', S.user.nama], ['Mata pelajaran', d.mapel], ['Fase / Kelas', `${d.fase} / ${kelas.join(' dan ')}`]]],
    ['h', 'A. Capaian Pembelajaran'], ['tabel', [3000, 11570], [paKepala_(['Elemen', 'Capaian pembelajaran'])].concat(d.elemen.filter(e => e.isi).map(e => [{ t: e.nama, tebal: 1 }, e.isi])), { kepala: 1 }], ['h', 'B. Alur Tujuan Pembelajaran']];
  kelas.forEach(k => {
    const tp = d.tp.filter(t => t.tingkat === k); if (!tp.length) return; let no = 0, kode = 0; const jumlah = tp.reduce((a, t) => a + (t.jp || 0), 0), baris = [paKepala_(['No', 'Materi pokok', 'Tujuan pembelajaran', 'Alokasi waktu'])];
    [1, 2].forEach(s => { const a = tp.filter(t => t.sem === s); if (!a.length) return;
      baris.push([{ t: `Kelas ${k}, semester ${PA_SEM[s].toLowerCase()}`, n: 4, tebal: 1, warna: 'F2F2F2' }]);
      a.forEach(t => baris.push([tengah(++no), t.materi, paBaris_(t.tujuan).map(x => `${k}.${++kode}  ${x}`).join('\n') || '-', tengah(t.jp ? t.jp + ' JP' : '-')])); });
    if (jumlah) baris.push([{ t: `Jumlah kelas ${k}`, n: 3, tebal: 1, rata: 'right' }, { t: jumlah + ' JP', tebal: 1, rata: 'center' }]);
    isi.push(['tabel', [700, 3900, 8470, 1500], baris, { kepala: 1 }]);
  });
  return [{ mendatar: true, isi: isi.concat([['ttd', d.ttd]]) }];
}
const PA_DOK = { efektif: ['Jam mengajar efektif', paDokEfektif_, 'Jam Efektif'], prota: ['Program tahunan (Prota)', paDokProta_, 'Prota'], promes: ['Program semester (Promes)', paDokPromes_, 'Promes'], silabus: ['Silabus', paDokSilabus_, 'Silabus'],
  atp: ['CP dan ATP', paDokAtp_, 'CP dan ATP'], kalender: ['Kalender akademik', paDokKalender_, 'Kalender Akademik'], modul: ['Modul ajar', paDokModul_, 'Modul Ajar'], lkpd: ['LKPD', paDokLkpd_, 'LKPD'] };

/* ---------- Blok menjadi Word ---------- */
const paSel_ = s => s && typeof s === 'object' ? s : { t: s };
const paDaftar_ = a => a.length > 1 ? a.map((t, i) => pWord_(t, { nomor: i + 1 + '.', kiri: 340 }).replace('w:hanging="480"', 'w:hanging="340"')).join('') : pWord_(a[0] || '-');
function paTabelWord_(lebar, baris, o = {}){
  const tepi = o.rapat ? 20 : 80;
  return `<w:tbl><w:tblPr><w:tblW w:w="${lebar.reduce((a, b) => a + b)}" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="777777"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/>` +
    `<w:tblCellMar><w:top w:w="${o.tipis ? 5 : 40}" w:type="dxa"/><w:left w:w="${tepi}" w:type="dxa"/><w:bottom w:w="${o.tipis ? 5 : 40}" w:type="dxa"/><w:right w:w="${tepi}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${lebar.map(l => `<w:gridCol w:w="${l}"/>`).join('')}</w:tblGrid>` +
    baris.map((b, i) => { let k = 0; const kepala = i < (o.kepala || 0);
      return `<w:tr><w:trPr><w:cantSplit/>${kepala ? '<w:tblHeader/>' : ''}</w:trPr>${b.map(x => {
        const s = paSel_(x), n = s.n || 1, w = lebar.slice(k, k + n).reduce((a, c) => a + c); k += n;
        return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${n > 1 ? `<w:gridSpan w:val="${n}"/>` : ''}${s.v ? `<w:vMerge${s.v === 1 ? ' w:val="restart"' : ''}/>` : ''}${s.sela ? '<w:tcBorders><w:top w:val="nil"/><w:bottom w:val="nil"/></w:tcBorders>' : ''}${s.warna ? `<w:shd w:val="clear" w:color="auto" w:fill="${s.warna}"/>` : ''}${kepala ? '<w:vAlign w:val="center"/>' : ''}</w:tcPr>` +
          (s.daftar ? paDaftar_(s.daftar) : pWord_(s.t, { tebal: s.tebal, rata: s.rata, ukuran: o.rapat ? 17 : 0 })) + '</w:tc>';
      }).join('')}</w:tr>`; }).join('') + '</w:tbl>';
}
const paTempat_ = (dok, tanggal) => (dok.kota || '....................') + ', ' + tglPendekPa_(tanggal || hariIni());
/** sampul: hasil sampulWord_, hanya untuk laporan */
function paWord_(bagian, dok, sampul){
  return dokumenWord_((sampul ? [sampul] : []).concat(bagian.map(b => { const L = b.mendatar ? 14570 : 9638;
    return { mendatar: b.mendatar, isi: b.isi.map(([jenis, x, y, z]) => ({
      judul: () => [x, y].filter(Boolean).map((t, i, a) => pWord_(t, { tebal: true, ukuran: i ? 24 : 28, rata: 'center', sesudah: i === a.length - 1 ? 200 : 0 })).join(''),
      h: () => pWord_('', { lengket: true }) + pWord_(x, { tebal: true, sesudah: 60, lengket: true }), p: () => pWord_(x, { sesudah: 80 }),
      no: () => x.map((t, i) => pWord_(t, { nomor: i + 1 + '.' })).join('') + pWord_(''),
      ident: () => tabelWord_([2700, L - 2700], x.map(([a, c]) => [pWord_(a), pWord_(': ' + c)])) + pWord_(''),
      tabel: () => paTabelWord_(x, y, z) + pWord_(''),
      garis: () => petakWord_([L], Array.from({ length: x }, () => ({ tinggi: 420, sel: [{ n: 1, garis: 'b' }] }))) + pWord_(''),
      kotak: () => petakWord_([L], [{ tinggi: x * 420, sel: [{ n: 1, garis: 'tblr' }] }]) + pWord_(''),
      ttd: () => pWord_('', { lengket: true }) + tabelWord_([Math.round(L * .58), L - Math.round(L * .58)], [[ttdWord_('Mengetahui,', jabatanKepala_(), dok.kepala, dok.nipKepala), ttdWord_(paTempat_(dok, x), 'Guru Mata Pelajaran', S.user.nama, dok.nip)]])
    })[jenis]()).join('') };
  })));
}
/* ---------- Blok menjadi pratinjau ---------- */
function paHtml_(bagian, dok){
  const daftar = a => a.length > 1 ? `<ol>${a.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : esc(a[0] || '-');
  return bagian.map(b => `<div class="pa-kertas ${b.mendatar ? 'lebar' : ''}">${b.isi.map(([jenis, x, y, z]) => ({
    judul: () => `<p style="text-align:center;font-size:17px"><b>${[x, y].filter(Boolean).map(esc).join('<br>')}</b></p>`, h: () => `<h4>${esc(x)}</h4>`, p: () => `<p style="white-space:pre-line">${esc(x)}</p>`, no: () => `<ol>${x.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`,
    ident: () => `<table class="polos"><colgroup><col style="width:180px"><col></colgroup>${x.map(([a, c]) => `<tr><td>${esc(a)}</td><td>: ${esc(c)}</td></tr>`).join('')}</table>`,
    tabel: () => `<table class="${z && z.rapat ? 'rapat' : ''}"><colgroup>${x.map(w => `<col style="width:${(w / x.reduce((a, c) => a + c) * 100).toFixed(2)}%">`).join('')}</colgroup>${y.map((r, i) => { let k = 0; return `<tr>${r.map(q => {
      const s = paSel_(q), kol = k; k += s.n || 1; if (s.v === 2) return '';
      let turun = 1; if (s.v === 1) while (y[i + turun] && paSel_(y[i + turun][kol]).v === 2) turun++;
      return `<td ${s.n > 1 ? `colspan="${s.n}"` : ''} ${turun > 1 ? `rowspan="${turun}"` : ''} style="${s.sela ? 'border-top:0;border-bottom:0;' : ''}${s.warna ? `background:#${s.warna};` : ''}${s.rata ? `text-align:${s.rata};` : ''}${s.tebal ? 'font-weight:700' : ''}">${s.daftar ? daftar(s.daftar) : esc(s.t)}</td>`; }).join('')}</tr>`; }).join('')}</table>`,
    garis: () => `<div class="pa-garis">${'<i></i>'.repeat(x)}</div>`, kotak: () => `<div style="border:1px solid #777;height:${x * 28}px;margin-bottom:12px"></div>`,
    ttd: () => `<table class="polos" style="margin-top:20px"><tr>${[['Mengetahui,', jabatanKepala_(), dok.kepala, dok.nipKepala], [paTempat_(dok, x), 'Guru Mata Pelajaran', S.user.nama, dok.nip]].map(t => `<td>${esc(t[0])}\n${esc(t[1])}\n\n\n\n<b>${esc(t[2] || '........................................')}</b>\nNIP. ${esc(t[3] || '........................................')}</td>`).join('')}</tr></table>`
  })[jenis]()).join('')}</div>`).join('');
}

/* ================= Penyimpanan ================= */
const paKunci_ = () => 'perangkat_' + S.user.id;
/** Sebelum SQL-nya dijalankan, dokumen disimpan di perangkat ini; sesudahnya dipindahkan sendiri ke akun. */
/** Jenis yang ditolak database lama ("Data tidak valid"); disimpan di perangkat dulu. */
const PA_BARU = ['kalender', 'atp', 'kisi'];
async function paMuat_(){
  const lokal = load(paKunci_()) || [];
  let list;
  try { list = await call('dataAjar', S.user.token); }
  catch(e){ if (!tanpaFungsi_(e)) throw e; return { list: lokal, lokal: true }; }
  while (lokal.length && !S.user.demo) {
    const x = lokal[0], id = await call('simpanAjar', S.user.token, { jenis: x.jenis, data: x.data });
    list.unshift({ id: id, jenis: x.jenis, data: x.data }); lokal.shift(); store(paKunci_(), lokal.length ? lokal : undefined);
  }
  // kalender dan ATP yang disimpan sebelum database mengenal jenisnya
  const kal = load(paKunci_() + '_kal') || [], sisa = [];
  for (const x of kal) {
    if (x.jenis === 'kalender' && list.some(k => k.jenis === 'kalender' && k.data.tahun === x.data.tahun)) continue; // yang di akun menang
    try { x.id = await call('simpanAjar', S.user.token, { jenis: x.jenis, data: x.data }); } catch(e){ sisa.push(x); }
    list.unshift(x);
  }
  if (kal.length) store(paKunci_() + '_kal', sisa.length ? sisa : undefined);
  return { list: list, lokal: false };
}
async function paSimpan_(x){
  if (S.pa.lokal) x.id = x.id || 'l' + Date.now();
  else if (PA_BARU.includes(x.jenis)) {
    const lokal = String(x.id).startsWith('l');
    try { x.id = await call('simpanAjar', S.user.token, { id: lokal ? '' : x.id || '', jenis: x.jenis, data: x.data }); }
    catch(e){ if (!/data tidak valid/i.test(e.message)) throw e; x.id = lokal ? x.id : 'l' + Date.now(); }
  }
  else x.id = await call('simpanAjar', S.user.token, { id: x.id || '', jenis: x.jenis, data: x.data });
  S.pa.list = [x].concat(S.pa.list.filter(y => y.id !== x.id));
  if (S.pa.lokal) store(paKunci_(), S.pa.list); else if (PA_BARU.includes(x.jenis)) paKalLokal_();
  S.paUbah = false;
}
const paKalLokal_ = () => { const a = S.pa.list.filter(k => String(k.id).startsWith('l')); store(paKunci_() + '_kal', a.length ? a : undefined); };
async function paHapus_(id){
  const lokal = S.pa.lokal || String(id).startsWith('l');
  if (!lokal) await call('hapusAjar', S.user.token, id);
  S.pa.list = S.pa.list.filter(y => y.id !== id);
  if (S.pa.lokal) store(paKunci_(), S.pa.list); else if (lokal) paKalLokal_();
}

/* ================= Halaman ================= */
const PA_TAB = [['atp', 'CP & ATP'], ['program', 'Program & Silabus'], ['modul', 'Modul Ajar'], ['lkpd', 'LKPD'], ['asesmen', 'Asesmen'], ['kalender', 'Kalender Akademik'], ['catatan', 'Konseling & Anekdot']];
/* Buku catatan konseling dan anekdot siswa ada di berkas sendiri. */
const BERKAS_CATATAN = 'catatan.js?v=2'; // naikkan nomornya (juga di sw.js) setiap kali berkasnya berubah
async function bukaCatatan_(){
  await muatSkrip_(BERKAS_CATATAN, 'Buku catatan belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.');
  if ($('#ctIsi')) await ctTampil_();
}
async function tampilPerangkat_(){
  const [g, pa] = await Promise.all([call('guruData', S.user.token), paMuat_()]);
  S.g = g; S.pa = Object.assign(S.pa || { tab: 'program' }, pa); S.paEdit = null; S.paUbah = false;
  paGambar_();
}
const paNama_ = x => x.jenis === 'program' ? `${x.data.mapel} kelas ${x.data.tingkat}` : x.jenis === 'atp' ? `${x.data.mapel} Fase ${x.data.fase}` : x.data.judul;
function paGambar_(){
  const t = S.pa.tab, list = S.pa.list.filter(x => x.jenis === t), chip = `<div class="chips kelas-bar">${PA_TAB.map(x => `<button class="chip ${x[0] === t ? 'on' : ''}" aria-pressed="${x[0] === t}" onclick="aksiPa.tab('${x[0]}')">${x[1].replace('&', '&amp;')}</button>`).join('')}</div>`;
  if (t === 'asesmen') return kgHalaman_(chip); // lihat kisi-guru.js
  if (t === 'kalender') { main.innerHTML = chip + paGambarKalender_(); return; }
  if (t === 'catatan') { main.innerHTML = chip + '<div id="ctIsi"><p class="muted">Memuat catatan…</p></div>'; jalan(bukaCatatan_); return; }
  const KET = {
    atp: ['Capaian dan Alur Tujuan Pembelajaran', 'Pilih fase, isi CP, lalu tentukan materi dan tujuan untuk tiap kelas. Hasilnya dipakai lagi di program tahunan, silabus, modul ajar, dan LKPD.', 'Buat CP dan ATP'],
    program: ['Program tahunan, semester, jam efektif, dan silabus', 'Isi daftar bab sekali untuk tiap tingkat kelas. Keempat dokumen langsung tersusun dan bisa diunduh.', 'Buat program baru'],
    modul: ['Modul ajar', 'Isi judul, tujuan, materi, metode, media, dan model. Langkah pembelajaran dan asesmennya disusun otomatis, dan masih bisa Anda ubah.', 'Buat modul ajar'],
    lkpd: ['Lembar kerja peserta didik', 'Isi judul, tujuan, materi, metode, media, dan model. Kegiatan dan tempat jawabannya disusun otomatis, dan masih bisa Anda ubah.', 'Buat LKPD'] }[t];
  main.innerHTML = `${chip}
    <div class="card"><h2>${KET[0]}</h2><p class="muted small">${KET[1]}</p>
      ${S.pa.lokal || list.some(x => PA_BARU.includes(t) && String(x.id).startsWith('l')) ? '<p class="small" style="color:var(--warn)">Dokumen baru tersimpan di perangkat ini saja, karena database belum diperbarui.</p>' : ''}
      <div class="row"><button class="btn" onclick="aksiPa.edit('')">+ ${KET[2]}</button><button class="btn sec" onclick="aksiPa.ttd()">NIP dan tanda tangan</button></div></div>
    ${list.map(x => { const d = x.data;
      if (t === 'program') { const h = [paHitung_(d, 1), paHitung_(d, 2)], lebih = h.some(y => y.sisa < 0);
        return `<div class="card item pa-item"><div class="item-head"><div><b class="mt-tebal">${esc(paNama_(x))}</b><div class="small muted">${paTahun_(d.tahun)} · ${d.jp} JP per minggu · ${d.bab.length} bab</div></div></div>
          <div class="badges"><span class="badge ok">Ganjil ${h[0].jp} JP efektif</span><span class="badge ok">Genap ${h[1].jp} JP efektif</span>${lebih ? '<span class="badge bad">Jam bab melebihi jam efektif</span>' : ''}</div>
          ${['efektif', 'prota', 'promes', 'silabus'].map(k => `<div class="baris"><div class="grow">${PA_DOK[k][0]}</div><button class="btn sec sm" onclick="aksiPa.lihat('${x.id}','${k}')">Lihat</button><button class="btn sm" onclick="aksiPa.unduh('${x.id}','${k}')">Unduh</button></div>`).join('')}
          <div class="row"><button class="btn sec sm" onclick="aksiPa.edit('${x.id}')">Ubah isian</button><button class="btn sec sm" onclick="aksiPa.salin('${x.id}')">Salin</button><button class="btn danger sm" onclick="aksiPa.hapus('${x.id}')">Hapus</button></div></div>`; }
      if (t === 'atp') return `<div class="card item"><b class="mt-tebal">${esc(d.mapel)} Fase ${d.fase}</b><div class="small muted">Kelas ${PA_FASE[d.fase].join(' dan ')} · ${paTahun_(d.tahun)} · ${d.tp.length} materi</div>
        <div class="row"><button class="btn sm" onclick="aksiPa.unduh('${x.id}')">Unduh Word</button><button class="btn sec sm" onclick="aksiPa.lihat('${x.id}')">Lihat</button><button class="btn sec sm" onclick="aksiPa.edit('${x.id}')">Ubah isian</button>
          ${PA_FASE[d.fase].filter(k => d.tp.some(q => q.tingkat === k)).map(k => `<button class="btn sec sm" onclick="aksiPa.programDari('${x.id}','${k}')">Buat program kelas ${k}</button>`).join('')}<button class="btn sec sm" onclick="aksiPa.salin('${x.id}')">Salin</button><button class="btn danger sm" onclick="aksiPa.hapus('${x.id}')">Hapus</button></div></div>`;
      return `<div class="card item"><b class="mt-tebal">${esc(d.judul)}</b><div class="small muted">${esc(d.mapel)} kelas ${d.tingkat} · ${PA_SEM[d.sem]} ${paTahun_(d.tahun)} · ${esc(PA_MODEL[d.model].nama)}</div>
        <div class="row"><button class="btn sm" onclick="aksiPa.unduh('${x.id}')">Unduh Word</button><button class="btn sec sm" onclick="aksiPa.lihat('${x.id}')">Lihat</button><button class="btn sec sm" onclick="aksiPa.edit('${x.id}')">Ubah isian</button>
          ${t === 'modul' ? `<button class="btn sec sm" onclick="aksiPa.lkpdDari('${x.id}')">Buat LKPD</button>` : ''}<button class="btn sec sm" onclick="aksiPa.salin('${x.id}')">Salin</button><button class="btn danger sm" onclick="aksiPa.hapus('${x.id}')">Hapus</button></div></div>`; }).join('')
      || `<p class="muted">Belum ada ${t === 'atp' ? 'CP dan ATP' : t === 'program' ? 'program' : t === 'modul' ? 'modul ajar' : 'LKPD'}.</p>`}`;
}
/* ---------- Kalender akademik ---------- */
function paGambarKalender_(){
  const t = S.pa, y = +semesterKini_().slice(0, 4); t.kalTahun = t.kalTahun || y; t.kalSem = t.kalSem || +semesterKini_().slice(5);
  const x = paKalender_(t.kalTahun), kal = x.data, tutup = paKaldik_(t.kalTahun), minggu = paMinggu_(t.kalTahun, t.kalSem), beda = t.list.filter(p => p.jenis === 'program' && +p.data.tahun === t.kalTahun && paBeda_(p.data)), resmi = PA_KALDIK[t.kalTahun];
  return `<div class="card"><h2>Kalender akademik</h2><p class="muted small">${resmi ? 'Tersusun otomatis dari kalender pendidikan madrasah Kemenag dan libur nasional.' : 'Tanggal kegiatan masih perkiraan, karena kalender resmi tahun ajaran ini belum ada di aplikasi.'} Ketuk tanggal untuk menambah kegiatan madrasah Anda.</p>
      ${t.lokal || String(x.id).startsWith('l') ? '<p class="small" style="color:var(--warn)">Perubahan kalender baru tersimpan di perangkat ini saja, karena database belum diperbarui.</p>' : ''}
      <div class="form"><div class="dua-kol">${paPilih_('kalTahun', 'Tahun ajaran', [y - 1, y, y + 1].map(n => [n, paTahun_(n)]), t.kalTahun, 'S.pa.kalTahun=+this.value;paGambar_()')}${paPilih_('kalSem', 'Semester', [[1, 'Ganjil'], [2, 'Genap']], t.kalSem, 'S.pa.kalSem=+this.value;paGambar_()')}</div></div>
      <div class="badges" style="margin:12px 0"><span class="badge ok">${minggu.filter(m => !tutup[m.senin]).length} minggu efektif</span><span class="badge mute">${minggu.filter(m => tutup[m.senin]).length} tidak efektif</span></div>
      <div class="row"><button class="btn" onclick="aksiPa.acara()">+ Tambah kegiatan</button><button class="btn sec" onclick="aksiPa.unduhKalender()">Unduh Word</button><button class="btn sec" onclick="aksiPa.lihatKalender()">Lihat dokumen</button>${x.id ? '<button class="btn sec" onclick="aksiPa.kalenderBawaan()">Kembalikan ke bawaan</button>' : ''}</div></div>
    ${beda.length ? `<div class="card"><b>${beda.length} program memakai minggu efektif yang berbeda</b><p class="small muted">${esc(rangkai_(beda.map(paNama_)))}. Samakan supaya jam efektif, Prota, dan Promes mengikuti kalender ini.</p><button class="btn sec" onclick="aksiPa.samakan()">Samakan dengan kalender</button></div>` : ''}
    <div class="card"><div class="pa-warna">${Object.values(PA_ACARA).map(a => `<span><i style="background:#${a[1]}"></i>${a[0]}</span>`).join('')}</div></div>
    <div class="pa-kal">${paBulanSem_(t.kalTahun, t.kalSem).map(b => `<div class="card"><h3 style="margin:0 0 8px">${paNamaBulan_(b)}</h3><div class="pa-tgl">${['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].map(h => `<b>${h}</b>`).join('')}${paKotak_(b).flat().map((g, i) => {
      if (!g) return '<span></span>'; const q = paHari_(kal, g), ket = [q.libur].concat(q.acara.map(a => a.nama)).filter(Boolean).join(', ');
      return `<button type="button" class="${q.jenis ? 'warna' : i % 7 === 6 ? 'mg' : ''} ${g === hariIni() ? 'kini' : ''}" ${q.jenis ? `style="background:#${PA_ACARA[q.jenis][1]}"` : ''} aria-label="${esc(tglPendekPa_(g) + (ket ? ': ' + ket : ''))}" onclick="aksiPa.acara(undefined,'${g}')">${+g.slice(8)}</button>`; }).join('')}</div>
      ${paAcara_(kal, b + '-01', akhirBulan_(b)).map(a => `<div class="baris"><div class="grow"><b class="small">${esc(a.nama)}</b><div class="small muted">${paRentang_(a)}</div></div>${a.asal === undefined ? '' : `<button class="btn sec sm" aria-label="Ubah ${esc(a.nama)}" onclick="aksiPa.acara(${a.asal})">Ubah</button>`}</div>`).join('')}</div>`).join('')}</div>`;
}
const paHalaman_ = judul => { setCrumb(S.label.ajar + ' / ' + judul); window.scrollTo(0, 0); };
const paTingkatKelas_ = nama => (String(nama).trim().toUpperCase().match(/^(XII|XI|X|12|11|10)(?![A-Z0-9])/) || [])[1];
const paTingkat_ = nama => ({ 10: 'X', 11: 'XI', 12: 'XII' })[paTingkatKelas_(nama)] || paTingkatKelas_(nama) || '';
/** JP per minggu dari jadwal salah satu kelas setingkat; tanpa jadwal: 2 JP di kelas X dan 5 JP di atasnya. */
function paJpJadwal_(mapel, tingkat){
  for (const k of S.g.kelas) if (k.mapel === mapel && paTingkat_(k.namaKelas || k.nama) === tingkat) {
    const n = Math.round(S.g.jadwal.filter(j => j.idKelas === k.id).reduce((a, j) => a + menit(j.selesai) - menit(j.mulai), 0) / 45);
    if (n > 0) return Math.min(n, 20);
  }
  return tingkat === 'X' ? 2 : 5;
}
const paPilih_ = (id, label, isi, nilai, ubah) => `<label>${label}<select id="${id}" ${ubah ? `onchange="${ubah}"` : ''}>${isi.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(nilai) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
const paModelPilih_ = Object.keys(PA_MODEL).map(k => [k, PA_MODEL[k].nama]);
/** Mapel, tingkat, dan tahun ajaran bawaan dari kelas pertama guru. */
function paAwal_(){
  const k = S.g.kelas[0] || {}, sem = semesterKini_();
  return { mapel: k.mapel || 'Biologi', tingkat: paTingkat_(k.namaKelas || k.nama || '') || 'X', tahun: sem.slice(0, 4), sem: +sem.slice(5), ttd: '' };
}
const paIsianIdent_ = d => { const y = +semesterKini_().slice(0, 4), tahun = [...new Set([+d.tahun, y - 1, y, y + 1])].sort();
  return `<label>Mata pelajaran<input id="paMapel" maxlength="60" list="paMapelList" value="${esc(d.mapel)}"></label><datalist id="paMapelList">${[...new Set(S.g.kelas.map(k => k.mapel).filter(Boolean))].map(m => `<option value="${esc(m)}">`).join('')}</datalist>
    <div class="dua-kol">${paPilih_('paTingkat', 'Kelas', Object.keys(PA_TINGKAT).map(k => [k, `${k} (Fase ${PA_TINGKAT[k]})`]), d.tingkat, 'aksiPa.ident()')}${paPilih_('paTahun', 'Tahun ajaran', tahun.map(t => [t, paTahun_(t)]), d.tahun, 'aksiPa.ident()')}</div>`; };
const paAngka_ = (id, min, maks, nama) => { const n = +$('#' + id).value; if (!(n >= min && n <= maks) || n % 1) throw new Error(`${nama} harus angka ${min} sampai ${maks}.`); return n; };
const paBilah_ = teks => `<div class="savebar"><span class="small muted">Belum tersimpan sampai tombol ditekan.</span><button class="btn" onclick="aksiPa.simpan(this)">${teks}</button></div>`;

/* ---------- Isian program ---------- */
function paFormProgram_(){
  const p = S.paEdit.data;
  paHalaman_(S.paEdit.id ? 'Ubah program' : 'Buat program');
  main.innerHTML = `<div oninput="S.paUbah=true" onchange="S.paUbah=true"><div class="card"><h2>1. Identitas</h2><div class="form">${paIsianIdent_(p)}
      <div class="dua-kol"><label>JP per minggu<input id="paJp" type="number" inputmode="numeric" min="1" max="20" value="${p.jp}" onchange="aksiPa.hitung()"></label><label>Menit per JP<input id="paMenit" type="number" inputmode="numeric" min="20" max="60" value="${p.menit}"></label></div></div></div>
    <div class="card"><h2>2. Minggu efektif</h2><div id="paEfektif">${paKartuMinggu_()}</div></div>
    <div class="card"><h2>3. Daftar bab</h2><p class="muted small">Tulis satu tujuan pembelajaran per baris. Jam tiap bab boleh dibagi otomatis, lalu diubah.</p><div id="paBab">${paKartuBab_()}</div></div>
    <div class="card"><h2>4. Untuk silabus</h2><div class="form">${paPilih_('paModel', 'Model pembelajaran bawaan', paModelPilih_, p.model)}
      <label>Penilaian<textarea id="paNilai" rows="3" maxlength="1000">${esc(p.penilaian)}</textarea></label><label>Sumber belajar<textarea id="paSumber" rows="3" maxlength="1000">${esc(p.sumber)}</textarea></label>
      <label>Capaian Pembelajaran (opsional)<textarea id="paCp" rows="4" maxlength="6000" placeholder="Kosongkan untuk memakai CP dari menu CP &amp; ATP.">${esc(p.cp)}</textarea></label>
      <label>Tanggal di tanda tangan (kosong = hari mengunduh)<input id="paTtd" type="date" value="${esc(p.ttd)}"></label></div></div>${paBilah_('Simpan program')}</div>`;
}
function paKartuMinggu_(){
  const p = S.paEdit.data;
  return `<p class="muted small">Diisi dari Kalender Akademik${PA_KALDIK[p.tahun] || paKalender_(p.tahun).id ? '' : ' yang masih perkiraan'}. Ketuk minggu yang berbeda khusus untuk program ini, misalnya ujian kelas XII.</p>${paBeda_(p) ? '<button type="button" class="btn sec sm" onclick="aksiPa.ikutKalender()">Ikuti kalender akademik</button>' : ''}
    ${[1, 2].map(s => { const h = paHitung_(p, s);
      return `<details ${S.paEdit.buka === s ? 'open' : ''} ontoggle="if (this.open) S.paEdit.buka=${s}; else if (S.paEdit.buka===${s}) S.paEdit.buka=0"><summary style="cursor:pointer;padding:8px 0"><b>Semester ${PA_SEM[s]}</b> · ${h.efektif.length} minggu efektif · ${h.jp} JP</summary>
        ${[...new Set(h.minggu.map(m => m.bulan))].map(b => `<div class="pa-bulan"><b class="small">${paNamaBulan_(b)}</b><div class="pa-minggu">${h.minggu.filter(m => m.bulan === b).map(m => { const k = p.minggu[m.senin];
          return `<button type="button" class="pa-mg ${k ? 'tutup' : ''}" onclick="aksiPa.minggu('${m.senin}')">${+m.senin.slice(8)}–${+m.sabtu.slice(8)}<small>${esc(k || 'Efektif')}</small></button>`; }).join('')}</div></div>`).join('')}</details>`; }).join('')}`;
}
function paKartuBab_(){
  const p = S.paEdit.data;
  return [1, 2].map(s => { const h = paHitung_(p, s);
    return `<div style="margin-top:14px"><div class="item-head"><h3 style="margin:0">Semester ${PA_SEM[s]}</h3><span class="badge ${h.sisa < 0 ? 'bad' : 'mute'}" data-jumlah="${s}">${paJumlah_(h)}</span></div>
      <div class="form" style="margin-top:10px">${p.bab.map((b, i) => b.sem !== s ? '' : `<div class="pa-bab" data-bab="${i}"><div class="dua-kol"><label>Materi atau bab<input data-b="judul" maxlength="150" value="${esc(b.judul)}" placeholder="mis. Struktur dan fungsi sel"></label>
          <label>JP<input data-b="jp" type="number" inputmode="numeric" min="0" max="200" value="${b.jp || ''}" onchange="aksiPa.hitung()"></label></div>
        <label>Tujuan pembelajaran<textarea data-b="tujuan" rows="3" maxlength="3000" placeholder="Murid mampu menjelaskan ...">${esc(b.tujuan)}</textarea></label>
        <details><summary class="small" style="cursor:pointer">Submateri dan model (opsional)</summary><div class="form" style="margin-top:8px"><label>Submateri, satu baris satu<textarea data-b="materi" rows="3" maxlength="2000">${esc(b.materi)}</textarea></label>
          <label>Model pembelajaran<select data-b="model"><option value="">Ikut bawaan</option>${paModelPilih_.map(m => `<option value="${m[0]}" ${b.model === m[0] ? 'selected' : ''}>${esc(m[1])}</option>`).join('')}</select></label></div></details>
        <div class="row"><button type="button" class="btn sec sm" aria-label="Naikkan bab" onclick="aksiPa.geserBab(${i},-1)">↑</button><button type="button" class="btn sec sm" aria-label="Turunkan bab" onclick="aksiPa.geserBab(${i},1)">↓</button><button type="button" class="btn sec sm" onclick="aksiPa.pindahBab(${i})">Pindah ke ${PA_SEM[3 - s].toLowerCase()}</button><button type="button" class="btn danger sm" onclick="aksiPa.hapusBab(${i})">Hapus</button></div></div>`).join('')}
        <div class="row"><button type="button" class="btn sec sm" onclick="aksiPa.tambahBab(${s})">+ Tambah bab</button><button type="button" class="btn sec sm" onclick="aksiPa.dariAtp(${s})">Ambil dari ATP</button><button type="button" class="btn sec sm" onclick="aksiPa.dariKisi(${s})">Ambil dari Kisi-kisi</button>${h.bab.length ? `<button type="button" class="btn sec sm" onclick="aksiPa.bagi(${s})">Bagi jam otomatis</button>` : ''}</div></div></div>`; }).join('');
}
const paJumlah_ = h => `${h.terpakai} dari ${h.jp} JP`;
/** Isian di layar masuk ke S.paEdit.data, tanpa pemeriksaan. */
function paBacaProgram_(){
  const p = S.paEdit.data;
  Object.assign(p, { mapel: $('#paMapel').value.trim(), tingkat: $('#paTingkat').value, tahun: $('#paTahun').value, jp: Math.max(1, Math.min(20, Math.round(+$('#paJp').value) || 1)), menit: +$('#paMenit').value, model: $('#paModel').value, penilaian: $('#paNilai').value.trim(), sumber: $('#paSumber').value.trim(), cp: $('#paCp').value.trim(), ttd: $('#paTtd').value });
  $$('[data-bab]').forEach(el => { const b = p.bab[el.dataset.bab]; el.querySelectorAll('[data-b]').forEach(i => { b[i.dataset.b] = i.dataset.b === 'jp' ? Math.max(0, Math.round(+i.value) || 0) : i.value.trim(); }); });
  return p;
}
const paGambarBab_ = () => { S.paUbah = true; $('#paBab').innerHTML = paKartuBab_(); };

/* ---------- Isian CP dan ATP ---------- */
function paFormAtp_(){
  const d = S.paEdit.data, y = +semesterKini_().slice(0, 4), bio = paBiologi_(d.mapel);
  paHalaman_(S.paEdit.id ? 'Ubah CP dan ATP' : 'Buat CP dan ATP');
  main.innerHTML = `<div oninput="S.paUbah=true" onchange="S.paUbah=true"><div class="card"><h2>1. Mapel dan fase</h2><div class="form"><label>Mata pelajaran<input id="atMapel" maxlength="60" list="atMapelList" value="${esc(d.mapel)}" onchange="aksiPa.fase()"></label><datalist id="atMapelList">${[...new Set(S.g.kelas.map(k => k.mapel).filter(Boolean))].map(m => `<option value="${esc(m)}">`).join('')}</datalist>
      <div class="dua-kol">${paPilih_('atFase', 'Fase', [['E', 'Fase E (kelas X)'], ['F', 'Fase F (kelas XI dan XII)']], d.fase, 'aksiPa.fase()')}${paPilih_('atTahun', 'Tahun ajaran', [...new Set([+d.tahun, y - 1, y, y + 1])].sort().map(t => [t, paTahun_(t)]), d.tahun)}</div></div></div>
    <div class="card"><h2>2. Capaian Pembelajaran</h2><p class="muted small">${bio ? 'Sudah diisi dengan CP Biologi (Keputusan BSKAP 046/2025) dari salinan di internet. Keterampilan proses baru berisi nama keterampilannya. Cocokkan dan lengkapi dengan naskah resminya.' : `Tempel teks CP ${esc(d.mapel)} Fase ${d.fase} dari naskah resmi, satu isian untuk tiap elemen.`}</p>
      <div class="form">${d.elemen.map((e, i) => `<div class="pa-bab" data-el="${i}"><label>Nama elemen<input data-e="nama" maxlength="100" value="${esc(e.nama)}"></label><label>Capaian<textarea data-e="isi" rows="${Math.min(10, Math.max(4, e.isi.split('\n').length + 2))}" maxlength="5000">${esc(e.isi)}</textarea></label>${d.elemen.length > 1 ? `<div class="row"><button type="button" class="btn danger sm" onclick="aksiPa.elemen(${i})">Hapus elemen</button></div>` : ''}</div>`).join('')}
        <div class="row"><button type="button" class="btn sec sm" onclick="aksiPa.elemen()">+ Tambah elemen</button></div></div></div>
    <div class="card"><h2>3. Alur Tujuan Pembelajaran</h2><p class="muted small">Tentukan materi untuk tiap kelas dan urutannya. Tulis satu tujuan per baris.</p>
      ${bio && !d.tp.length ? `<button type="button" class="btn sec sm" onclick="aksiPa.usulTp()">Isi dengan usulan materi Biologi Fase ${d.fase}</button>` : ''}
      ${PA_FASE[d.fase].map(k => [1, 2].map(s => `<div style="margin-top:14px"><h3 style="margin:0">Kelas ${k}, semester ${PA_SEM[s].toLowerCase()}</h3><div class="form" style="margin-top:10px">${d.tp.map((t, i) => t.tingkat !== k || t.sem !== s ? '' : `<div class="pa-bab" data-tp="${i}"><div class="dua-kol"><label>Materi<input data-t="materi" maxlength="150" value="${esc(t.materi)}"></label><label>JP (opsional)<input data-t="jp" type="number" inputmode="numeric" min="0" max="200" value="${t.jp || ''}"></label></div>
          <label>Tujuan pembelajaran<textarea data-t="tujuan" rows="3" maxlength="3000" placeholder="Murid mampu menjelaskan ...">${esc(t.tujuan)}</textarea></label>
          ${paPilih_('atPindah' + i, 'Diajarkan di', PA_FASE[d.fase].flatMap(q => [1, 2].map(z => [q + '|' + z, `Kelas ${q}, semester ${PA_SEM[z].toLowerCase()}`])), k + '|' + s, `aksiPa.tp('pindah',${i},this.value)`)}
          <div class="row"><button type="button" class="btn sec sm" aria-label="Naikkan materi" onclick="aksiPa.tp('geser',${i},-1)">↑</button><button type="button" class="btn sec sm" aria-label="Turunkan materi" onclick="aksiPa.tp('geser',${i},1)">↓</button><button type="button" class="btn danger sm" onclick="aksiPa.tp('hapus',${i})">Hapus</button></div></div>`).join('')}
          <div class="row"><button type="button" class="btn sec sm" onclick="aksiPa.tp('tambah','${k}',${s})">+ Tambah materi</button></div></div></div>`).join('')).join('')}
      <div class="form" style="margin-top:14px"><label>Tanggal di tanda tangan (kosong = hari mengunduh)<input id="atTtd" type="date" value="${esc(d.ttd || '')}"></label></div></div>${paBilah_('Simpan CP dan ATP')}</div>`;
}
/** Isian di layar masuk ke S.paEdit.data, tanpa pemeriksaan. Mapel dan fase dibaca oleh aksiPa.fase dan simpan. */
function paBacaAtp_(){
  const d = S.paEdit.data; d.tahun = $('#atTahun').value; d.ttd = $('#atTtd').value;
  $$('[data-el]').forEach(el => el.querySelectorAll('[data-e]').forEach(i => { d.elemen[el.dataset.el][i.dataset.e] = i.value.trim(); }));
  $$('[data-tp]').forEach(el => el.querySelectorAll('[data-t]').forEach(i => { d.tp[el.dataset.tp][i.dataset.t] = i.dataset.t === 'jp' ? Math.max(0, Math.min(200, Math.round(+i.value) || 0)) : i.value.trim(); }));
  return d;
}
/** Menggambar ulang isian tanpa memindahkan posisi layar. */
const paGambarAtp_ = () => { const y = window.scrollY; paFormAtp_(); window.scrollTo(0, y); S.paUbah = true; };

/* ---------- Isian modul dan LKPD ---------- */
const paCek_ = (id, isi, pilih) => `<div class="pilih-kelas" id="${id}" style="margin-top:6px">${isi.map(m => `<label class="${pilih.includes(m) ? 'on' : ''}"><input type="checkbox" value="${esc(m)}" ${pilih.includes(m) ? 'checked' : ''} onchange="this.parentNode.classList.toggle('on',this.checked)">${esc(m)}</label>`).join('')}</div>`;
function paFormIsian_(){
  const d = S.paEdit.data, modul = S.paEdit.jenis === 'modul', lain = (semua, pilih) => pilih.filter(m => !semua.includes(m)).join(', '), metode = PA_METODE.map(m => m[0]);
  const bab = S.pa.list.filter(x => x.jenis === 'program').flatMap(x => x.data.bab.map((b, i) => [x.id + '|' + i, `${x.data.mapel} ${x.data.tingkat}: ${b.judul}`]))
    .concat(S.pa.list.filter(x => x.jenis === 'atp').flatMap(x => x.data.tp.map((t, i) => [x.id + '|' + i, `ATP ${x.data.mapel} ${t.tingkat}: ${t.materi}`])));
  paHalaman_((S.paEdit.id ? 'Ubah ' : 'Buat ') + (modul ? 'modul ajar' : 'LKPD'));
  main.innerHTML = `<div oninput="S.paUbah=true" onchange="S.paUbah=true"><div class="card"><div class="form">
      ${bab.length ? paPilih_('paDari', 'Ambil dari program tahunan atau ATP (opsional)', [['', 'Pilih materi']].concat(bab), '', 'aksiPa.dariBab(this.value)') : ''}
      <label>Judul materi<input id="paJudul" maxlength="150" value="${esc(d.judul)}" placeholder="mis. Transpor membran"></label>
      <label>Tujuan pembelajaran, satu baris satu tujuan<textarea id="paTujuan" rows="4" maxlength="3000" placeholder="Murid mampu menjelaskan ...">${esc(d.tujuan)}</textarea></label>
      <label>${modul ? 'Materi, satu baris satu pokok materi' : 'Ringkasan materi untuk siswa'}<textarea id="paMateri" rows="5" maxlength="8000">${esc(d.materi)}</textarea></label>
      ${paPilih_('paModel', 'Model pembelajaran', paModelPilih_, d.model)}
      <div><b class="small">Metode</b>${paCek_('paMetode', metode, d.metode)}</div><label>Metode lain (pisahkan dengan koma)<input id="paMetodeLain" maxlength="300" value="${esc(lain(metode, d.metode))}"></label>
      <div><b class="small">Media dan sumber</b>${paCek_('paMedia', PA_MEDIA, d.media)}</div><label>Media lain (pisahkan dengan koma)<input id="paMediaLain" maxlength="300" value="${esc(lain(PA_MEDIA, d.media))}"></label></div></div>
    <div class="card"><h2>Kelas dan waktu</h2><div class="form">${paIsianIdent_(d)}${paPilih_('paSem', 'Semester', [[1, 'Ganjil'], [2, 'Genap']], d.sem)}
      ${modul ? `<div class="dua-kol"><label>Jumlah JP seluruhnya<input id="paJp" type="number" inputmode="numeric" min="1" max="200" value="${d.jp}"></label><label>Jumlah pertemuan<input id="paTemu" type="number" inputmode="numeric" min="1" max="50" value="${d.pertemuan}"></label></div>` : ''}
      <div class="dua-kol"><label>${modul ? 'Menit per JP' : 'Waktu mengerjakan (menit)'}<input id="paMenit" type="number" inputmode="numeric" min="${modul ? 20 : 5}" max="${modul ? 60 : 600}" value="${d.menit}"></label>${modul ? '<span></span>' : paPilih_('paKerja', 'Dikerjakan secara', [['Kelompok', 'Kelompok'], ['Individu', 'Individu']], d.kerja)}</div></div></div>
    ${modul ? `<div class="card"><h2>Profil lulusan dan Panca Cinta</h2><b class="small">Dimensi profil lulusan</b>${paCek_('paDpl', PA_DPL, d.dpl)}<div style="margin-top:14px"><b class="small">Topik Panca Cinta (Kurikulum Berbasis Cinta)</b>${paCek_('paCinta', PA_CINTA, d.cinta)}</div>
        <div class="form" style="margin-top:14px"><label>Tanggal di tanda tangan (kosong = hari mengunduh)<input id="paTtd" type="date" value="${esc(d.ttd)}"></label></div></div>`
      : `<div class="card"><h2>Tambahan (opsional)</h2><div class="form"><label>Alat dan bahan, satu baris satu<textarea id="paAlat" rows="3" maxlength="2000">${esc(d.alat)}</textarea></label><label>Pertanyaan diskusi, satu baris satu pertanyaan<textarea id="paSoal" rows="4" maxlength="4000">${esc(d.soal)}</textarea></label><label>Tanggal di tanda tangan (kosong = hari mengunduh)<input id="paTtd" type="date" value="${esc(d.ttd || '')}"></label></div></div>`}
    ${paBilah_(modul ? 'Susun modul' : 'Susun LKPD')}</div>`;
}
function paBacaIsian_(){
  const modul = S.paEdit.jenis === 'modul', cek = id => $$(`#${id} input:checked`).map(i => i.value), koma = id => $('#' + id).value.split(',').map(t => t.trim()).filter(Boolean), d = S.paEdit.data;
  Object.assign(d, { judul: $('#paJudul').value.trim(), tujuan: $('#paTujuan').value.trim(), materi: $('#paMateri').value.trim(), model: $('#paModel').value, metode: [...new Set(cek('paMetode').concat(koma('paMetodeLain')))], media: [...new Set(cek('paMedia').concat(koma('paMediaLain')))],
    mapel: $('#paMapel').value.trim(), tingkat: $('#paTingkat').value, tahun: $('#paTahun').value, sem: +$('#paSem').value, ttd: $('#paTtd').value });
  if (modul) Object.assign(d, { dpl: cek('paDpl'), cinta: cek('paCinta') }); else Object.assign(d, { alat: $('#paAlat').value.trim(), soal: $('#paSoal').value.trim(), kerja: $('#paKerja').value });
  return d;
}
const paBaru_ = jenis => jenis === 'atp'
  ? (a => ({ judul: '', mapel: a.mapel, fase: PA_TINGKAT[a.tingkat], tahun: a.tahun, elemen: paCpBawaan_(a.mapel, PA_TINGKAT[a.tingkat]), tp: [], ttd: '' }))(paAwal_())
  : jenis === 'program'
  ? (a => Object.assign(a, { jp: paJpJadwal_(a.mapel, a.tingkat), menit: 45, cp: '', model: 'discovery', penilaian: PA_PENILAIAN, sumber: `Buku paket ${a.mapel}\nLKPD\nInternet`, minggu: paKaldik_(a.tahun), bab: [] }))(paAwal_())
  : Object.assign(paAwal_(), { judul: '', tujuan: '', materi: '', model: 'discovery', metode: ['Diskusi kelompok', 'Tanya jawab'], media: ['LKPD', 'Buku paket'], ubah: null }, jenis === 'modul' ? { jp: 2, menit: 45, pertemuan: 1, dpl: ['Penalaran Kritis', 'Kolaborasi', 'Komunikasi'], cinta: ['Cinta Ilmu'] } : { menit: 45, kerja: 'Kelompok', alat: '', soal: '' });

/* ---------- Pratinjau dan ubah susunan ---------- */
async function paLihat_(x, jenis){
  const k = jenis || x.jenis, dok = await dokumenGuru_(), kosong = [['nip', 'NIP Anda'], ['kepala', 'nama ' + jabatanKepala_().toLowerCase()], ['nipKepala', 'NIP ' + jabatanKepala_().toLowerCase()]].filter(b => !dok[b[0]]).map(b => b[1]);
  paHalaman_(PA_DOK[k][0]);
  main.innerHTML = `<div class="card"><h2>${esc(PA_DOK[k][0])}</h2><p class="small muted">${esc(paNama_(x))}. Geser untuk melihat seluruh halaman.</p>${kosong.length && !dok.gagal ? `<p class="small" style="color:var(--warn)">Belum terisi di tanda tangan: ${esc(rangkai_(kosong))}.</p>` : ''}
      <div class="row"><button class="btn" onclick="aksiPa.unduh('${x.id}','${k}')">Unduh Word</button>${(jenis && jenis !== x.jenis) || k === 'atp' ? '' : `<button class="btn sec" onclick="aksiPa.ubahSusunan('${x.id}')">Ubah ${k === 'modul' ? 'langkah' : 'kegiatan'}</button>`}<button class="btn sec" onclick="aksiPa.edit('${x.id}')">Ubah isian</button>
        ${k === 'modul' ? `<button class="btn sec" onclick="aksiPa.lkpdDari('${x.id}')">Buat LKPD dari modul ini</button>` : ''}<button class="btn sec" onclick="aksiPa.ttd('${x.id}','${k}')">NIP dan tanda tangan</button></div></div>
    <div class="pa-layar" tabindex="0" aria-label="Pratinjau dokumen">${paHtml_(PA_DOK[k][1](x.data), dok)}</div>`;
}
const paKartuKegiatan_ = (k, i, n) => `<div class="card" data-kg="${i}"><div class="form"><b>Kegiatan ${i + 1}</b><label>Judul<input data-k="judul" maxlength="150" value="${esc(k.judul)}"></label><label>${k.jawab === 'soal' ? 'Pertanyaan, satu baris satu' : 'Perintah, satu baris satu'}<textarea data-k="perintah" rows="4" maxlength="4000">${esc(k.perintah)}</textarea></label>
  <div class="dua-kol"><label>Tempat jawaban<select data-k="jawab" onchange="this.closest('[data-kg]').querySelector('[data-kolom]').hidden=this.value!=='tabel'">${PA_JAWAB.concat([['soal', 'Garis di bawah tiap pertanyaan']]).map(j => `<option value="${j[0]}" ${j[0] === k.jawab ? 'selected' : ''}>${j[1]}</option>`).join('')}</select></label><label>Jumlah baris<input data-k="baris" type="number" inputmode="numeric" min="0" max="30" value="${k.baris}"></label></div>
  <label data-kolom ${k.jawab === 'tabel' ? '' : 'hidden'}>Judul kolom (pisahkan dengan koma)<input data-k="kolom" maxlength="300" value="${esc(k.kolom)}"></label>
  <div class="row"><button type="button" class="btn sec sm" aria-label="Naikkan kegiatan" ${i ? '' : 'disabled'} onclick="aksiPa.kegiatan('geser',${i},-1)">↑</button><button type="button" class="btn sec sm" aria-label="Turunkan kegiatan" ${i < n - 1 ? '' : 'disabled'} onclick="aksiPa.kegiatan('geser',${i},1)">↓</button><button type="button" class="btn danger sm" onclick="aksiPa.kegiatan('hapus',${i})">Hapus</button></div></div></div>`;
const paBacaKegiatan_ = () => $$('[data-kg]').map(el => { const k = {}; el.querySelectorAll('[data-k]').forEach(i => { k[i.dataset.k] = i.dataset.k === 'baris' ? Math.max(0, Math.min(30, Math.round(+i.value) || 0)) : i.value.trim(); }); return k; });
const paGambarKegiatan_ = list => { $('#paKegiatan').innerHTML = list.map((k, i) => paKartuKegiatan_(k, i, list.length)).join(''); };
function paFormSusunan_(x){
  const modul = x.jenis === 'modul', s = modul && Object.assign(paSusunModul_(x.data), x.data.ubah);
  S.paEdit = { id: x.id, jenis: x.jenis, data: JSON.parse(JSON.stringify(x.data)), susunan: true };
  paHalaman_(modul ? 'Ubah langkah' : 'Ubah kegiatan');
  main.innerHTML = `<div oninput="S.paUbah=true" onchange="S.paUbah=true"><div class="card"><p class="small muted" style="margin:0">Satu baris menjadi satu nomor di dokumen.${modul ? ' Bagian yang dikosongkan tidak dicetak atau diberi tanda "-".' : ''}</p>${x.data.ubah ? '<button type="button" class="lnk" onclick="aksiPa.kembaliOtomatis()">Kembalikan ke susunan otomatis</button>' : ''}</div>
    ${modul ? `<div class="card"><div class="form">${PA_BAGIAN.map(b => `<label>${b[1]}<textarea data-s="${b[0]}" rows="${Math.min(12, paBaris_(s[b[0]]).length * 2 + 1)}" maxlength="6000">${esc(s[b[0]])}</textarea></label>`).join('')}</div></div>`
      : '<div id="paKegiatan"></div><button type="button" class="btn sec" onclick="aksiPa.kegiatan(\'tambah\')">+ Tambah kegiatan</button>'}
    ${paBilah_('Simpan perubahan')}</div>`;
  if (!modul) paGambarKegiatan_(x.data.ubah ? x.data.ubah.kegiatan : paSusunLkpd_(x.data));
}

const paBukaForm_ = jenis => jenis === 'program' ? paFormProgram_() : jenis === 'atp' ? paFormAtp_() : paFormIsian_();
const paCari_ = id => S.pa.list.find(x => x.id === id);
const aksiPa = {
  tab: t => { S.pa.tab = t; paGambar_(); },
  ttd: (id, jenis) => act.ubahDokumen(id && (() => paLihat_(paCari_(id), jenis))),
  edit: id => pindah_(async () => {
    const x = id ? paCari_(id) : { id: '', jenis: S.pa.tab, data: paBaru_(S.pa.tab) };
    S.paEdit = { id: x.id, jenis: x.jenis, data: JSON.parse(JSON.stringify(x.data)), buka: 0 }; S.paUbah = false;
    paBukaForm_(x.jenis);
  }),
  lihat: (id, jenis) => jalan(() => paLihat_(paCari_(id), jenis)),
  unduh: (id, jenis) => jalan(async () => {
    const x = paCari_(id), k = jenis || x.jenis, d = await dokumenGuru_();
    if (x.jenis === 'program' && k !== 'efektif' && !x.data.bab.length) throw new Error('Isi daftar bab dulu lewat Ubah isian.');
    unduhBlob_(paWord_(PA_DOK[k][1](x.data), d), `${PA_DOK[k][2]} ${paNama_(x)}${x.jenis === 'program' ? ' ' + paTahun_(x.data.tahun) : ''}.docx`);
    pesanUnduh_(d);
  }),
  hapus: id => jalan(async () => {
    const x = paCari_(id);
    if (!await tanya(`Hapus "${paNama_(x)}"? Dokumen ini tidak bisa dikembalikan.`)) return;
    await paHapus_(id);
    toast('Dihapus'); paGambar_();
  }),
  /** Salinan dibuka sebagai isian baru, misalnya untuk tahun ajaran berikutnya. */
  salin: id => jalan(async () => {
    const x = paCari_(id); S.paEdit = { id: '', jenis: x.jenis, data: JSON.parse(JSON.stringify(x.data)), buka: 0 };
    paBukaForm_(x.jenis);
    S.paUbah = true; toast('Salinan siap diubah');
  }),
  lkpdDari: id => jalan(async () => {
    const m = paCari_(id).data, baru = paBaru_('lkpd');
    ['mapel', 'tingkat', 'tahun', 'sem', 'judul', 'tujuan', 'materi', 'model', 'metode', 'media'].forEach(k => { baru[k] = JSON.parse(JSON.stringify(m[k])); });
    S.pa.tab = 'lkpd'; S.paEdit = { id: '', jenis: 'lkpd', data: baru }; paFormIsian_(); S.paUbah = true;
  }),
  dariBab: v => {
    if (!v) return;
    const [id, i] = v.split('|'), x = paCari_(id), p = x.jenis === 'atp' ? Object.assign({}, x.data, { tingkat: x.data.tp[i].tingkat, model: $('#paModel').value, jp: 3, menit: 45 }) : x.data, b = x.jenis === 'atp' ? paBabDari_(x.data.tp[i]) : p.bab[i], isi = { paJudul: b.judul, paTujuan: b.tujuan, paMateri: b.materi || $('#paMateri').value, paModel: b.model || p.model, paMapel: p.mapel, paTingkat: p.tingkat, paTahun: p.tahun, paSem: b.sem };
    if ($('#paTemu') && b.jp) Object.assign(isi, { paJp: b.jp, paTemu: Math.max(1, Math.ceil(b.jp / Math.min(p.jp, 3))), paMenit: p.menit });
    Object.keys(isi).forEach(k => { $('#' + k).value = isi[k]; }); S.paUbah = true;
  },
  /* CP dan ATP */
  fase: () => {
    const d = paBacaAtp_(), bawaan = JSON.stringify(d.elemen) === JSON.stringify(paCpBawaan_(d.mapel, d.fase)) || !d.elemen.some(e => e.isi), usul = JSON.stringify(d.tp) === JSON.stringify(paUsulTp_(d.fase)), fase = d.fase;
    d.mapel = $('#atMapel').value.trim(); d.fase = $('#atFase').value;
    if (bawaan) d.elemen = paCpBawaan_(d.mapel, d.fase);
    if (d.fase !== fase) { if (usul) d.tp = []; d.tp.forEach(t => { if (!PA_FASE[d.fase].includes(t.tingkat)) t.tingkat = PA_FASE[d.fase][0]; }); }
    paGambarAtp_();
    if (d.fase !== fase && !bawaan) toast(`Teks CP masih yang tadi. Sesuaikan dengan Fase ${d.fase}.`);
  },
  elemen: i => jalan(async () => {
    const d = paBacaAtp_();
    if (i === undefined) d.elemen.push({ nama: '', isi: '' });
    else { if (d.elemen[i].isi && !await tanya(`Hapus elemen "${d.elemen[i].nama || 'tanpa nama'}"?`)) return; d.elemen.splice(i, 1); }
    paGambarAtp_();
  }),
  usulTp: () => { const d = paBacaAtp_(); d.tp = paUsulTp_(d.fase); paGambarAtp_(); toast('Usulan materi masuk. Silakan sesuaikan.'); },
  tp: (apa, i, nilai) => jalan(async () => {
    const d = paBacaAtp_(), a = d.tp;
    if (apa === 'tambah') a.push({ tingkat: i, sem: nilai, materi: '', tujuan: '', jp: 0 });
    else if (apa === 'pindah') { const t = a.splice(i, 1)[0], [k, s] = nilai.split('|'); t.tingkat = k; t.sem = +s; a.push(t); }
    else if (apa === 'geser') { let j = i + nilai; while (a[j] && (a[j].tingkat !== a[i].tingkat || a[j].sem !== a[i].sem)) j += nilai; if (!a[j]) return; [a[i], a[j]] = [a[j], a[i]]; }
    else { if ((a[i].materi || a[i].tujuan) && !await tanya(`Hapus materi "${a[i].materi || 'tanpa judul'}"?`)) return; a.splice(i, 1); }
    paGambarAtp_();
    if (apa === 'tambah') { const el = $(`[data-tp="${a.length - 1}"] input`); if (el) el.focus(); }
  }),
  /** Program baru untuk satu kelas, dengan bab dan jam dari ATP. */
  programDari: (id, tingkat) => jalan(async () => {
    const a = paCari_(id).data, p = paBaru_('program'), ada = S.pa.list.some(x => x.jenis === 'program' && x.data.mapel === a.mapel && x.data.tingkat === tingkat && String(x.data.tahun) === String(a.tahun));
    if (ada && !await tanya(`Program ${a.mapel} kelas ${tingkat} ${paTahun_(a.tahun)} sudah ada. Buat satu lagi?`)) return;
    Object.assign(p, { mapel: a.mapel, tingkat: tingkat, tahun: String(a.tahun), jp: paJpJadwal_(a.mapel, tingkat), minggu: paKaldik_(a.tahun), sumber: `Buku paket ${a.mapel}\nLKPD\nInternet`, bab: a.tp.filter(t => t.tingkat === tingkat).map(paBabDari_) });
    [1, 2].forEach(s => {
      if (!p.bab.some(b => b.sem === s && b.jp)) return paBagiJp_(p, s);
      const kosong = p.bab.filter(b => b.sem === s && !b.jp), sisa = Math.max(0, paHitung_(p, s).sisa); // JP dari ATP tetap, sisanya untuk materi yang belum punya JP
      kosong.forEach((b, i) => { b.jp = Math.floor(sisa / kosong.length) + (i < sisa % kosong.length ? 1 : 0); });
    });
    S.pa.tab = 'program'; S.paEdit = { id: '', jenis: 'program', data: p, buka: 0 }; paFormProgram_(); S.paUbah = true; toast(p.bab.some(b => !b.jp) ? 'Bab terisi dari ATP. Isi JP yang masih kosong, lalu simpan.' : 'Bab dan jam terisi dari ATP. Periksa, lalu simpan.');
  }),
  dariAtp: s => jalan(async () => {
    const p = paBacaProgram_(), a = paAtp_(p); if (!a) throw new Error(`Belum ada CP dan ATP ${p.mapel} untuk kelas ${p.tingkat}. Buat dulu di menu CP & ATP.`);
    const list = a.tp.filter(t => t.tingkat === p.tingkat && t.sem === s && !p.bab.some(b => b.judul === t.materi));
    if (!list.length) throw new Error(`Tidak ada materi baru di ATP kelas ${p.tingkat} semester ${PA_SEM[s].toLowerCase()}.`);
    list.forEach(t => p.bab.push(paBabDari_(t))); paGambarBab_(); toast(`${list.length} materi ditambahkan dari ATP`);
  }),
  /* kalender akademik */
  acara: (i, tgl) => jalan(async () => {
    const x = paKalender_(S.pa.kalTahun), y = S.pa.kalTahun, awal = tgl || (hariIni() >= `${y}-07-01` && hariIni() <= `${y + 1}-06-30` ? hariIni() : `${y}-07-13`), a = i === undefined ? { nama: '', mulai: awal, selesai: awal, jenis: 'khusus' } : x.data.acara[i], batas = `min="${y}-07-01" max="${y + 1}-07-31"`;
    if (!await dialogIsi_(i === undefined ? 'Tambah kegiatan' : 'Ubah kegiatan', `<div class="form"><label>Nama kegiatan<input id="kalNama" maxlength="100" list="kalNamaList" value="${esc(a.nama)}"></label><datalist id="kalNamaList">${['Asesmen tengah semester', 'Libur awal Ramadan', 'Pesantren Ramadan', 'Ujian madrasah kelas XII', 'Class meeting', 'Rapat guru', 'Hari Santri', 'Kegiatan madrasah'].map(k => `<option value="${k}">`).join('')}</datalist>
        <div class="dua-kol"><label>Mulai<input id="kalMulai" type="date" ${batas} value="${a.mulai}" onchange="if($('#kalSelesai').value<this.value)$('#kalSelesai').value=this.value"></label><label>Selesai<input id="kalSelesai" type="date" ${batas} value="${a.selesai}"></label></div>
        ${paPilih_('kalJenis', 'Jenis', Object.keys(PA_ACARA).map(k => [k, PA_ACARA[k][0]]), a.jenis)}${i === undefined ? '' : '<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="kalHapus" style="width:auto">Hapus kegiatan ini</label>'}</div>`, async () => {
      const b = { mulai: $('#kalMulai').value, selesai: $('#kalSelesai').value, nama: $('#kalNama').value.trim(), jenis: $('#kalJenis').value }, hapus = $('#kalHapus') && $('#kalHapus').checked, acara = x.data.acara.slice();
      if (!hapus) {
        if (!b.nama) throw new Error('Nama kegiatan wajib diisi.');
        if (!b.mulai || !b.selesai) throw new Error('Tanggal mulai dan selesai wajib diisi.');
        if (b.selesai < b.mulai) throw new Error('Tanggal selesai harus sesudah tanggal mulai.');
        if (b.mulai < `${y}-07-01` || b.selesai > `${y + 1}-07-31`) throw new Error(`Tanggal harus di tahun ajaran ${paTahun_(y)}.`);
      }
      if (i === undefined) acara.push(b); else acara.splice(i, 1, ...(hapus ? [] : [b]));
      await paSimpan_({ id: x.id, jenis: 'kalender', data: Object.assign({}, x.data, { acara: acara }) });
    })) return;
    toast('Kalender tersimpan'); paGambar_();
  }),
  kalenderBawaan: () => jalan(async () => {
    if (!await tanya('Semua perubahan Anda pada kalender tahun ajaran ini dihapus dan diganti susunan bawaan. Lanjutkan?')) return;
    await paHapus_(paKalender_(S.pa.kalTahun).id); toast('Kalender kembali ke bawaan'); paGambar_();
  }),
  unduhKalender: () => jalan(async () => { const d = await dokumenGuru_(), k = paKalender_(S.pa.kalTahun).data; unduhBlob_(paWord_(paDokKalender_(k), d), `${k.judul}.docx`); pesanUnduh_(d); }),
  lihatKalender: () => jalan(async () => {
    const d = await dokumenGuru_(); paHalaman_('Kalender akademik');
    main.innerHTML = `<div class="card"><p class="small muted" style="margin-top:0">Geser untuk melihat seluruh halaman.</p><div class="row"><button class="btn" onclick="aksiPa.unduhKalender()">Unduh Word</button></div></div><div class="pa-layar" tabindex="0" aria-label="Pratinjau dokumen">${paHtml_(paDokKalender_(paKalender_(S.pa.kalTahun).data), d)}</div>`;
  }),
  samakan: () => jalan(async () => {
    const beda = S.pa.list.filter(p => p.jenis === 'program' && +p.data.tahun === S.pa.kalTahun && paBeda_(p.data));
    if (!await tanya(`Minggu efektif di ${rangkai_(beda.map(paNama_))} diganti menurut kalender ini. Minggu yang pernah Anda tandai sendiri di program itu ikut diganti. Lanjutkan?`)) return;
    for (const p of beda) await paSimpan_({ id: p.id, jenis: p.jenis, data: Object.assign({}, p.data, { minggu: paKaldik_(p.data.tahun) }) });
    const lebih = beda.filter(p => [1, 2].some(s => paHitung_(paCari_(p.id).data, s).sisa < 0));
    toast(lebih.length ? `Tersimpan. Jam bab ${rangkai_(lebih.map(paNama_))} kini melebihi jam efektif, sesuaikan di program itu.` : 'Program sudah mengikuti kalender'); paGambar_();
  }),
  ikutKalender: () => { const p = paBacaProgram_(); p.minggu = paKaldik_(p.tahun); S.paUbah = true; aksiPa.hitung(); toast('Minggu efektif mengikuti kalender akademik'); },
  /* program */
  ident: () => {
    if (S.paEdit.jenis !== 'program') return;
    const lama = S.paEdit.data, tahun = lama.tahun, tingkat = lama.tingkat, p = paBacaProgram_();
    if (p.tahun !== tahun) p.minggu = paKaldik_(p.tahun);
    if (p.tingkat !== tingkat) { p.jp = paJpJadwal_(p.mapel, p.tingkat); $('#paJp').value = p.jp; }
    aksiPa.hitung();
  },
  hitung: () => {
    const p = paBacaProgram_(); $('#paEfektif').innerHTML = paKartuMinggu_();
    [1, 2].forEach(s => { const h = paHitung_(p, s), el = $(`[data-jumlah="${s}"]`); el.textContent = paJumlah_(h); el.className = 'badge ' + (h.sisa < 0 ? 'bad' : 'mute'); });
  },
  minggu: senin => jalan(async () => {
    const p = paBacaProgram_(), kini = p.minggu[senin] || '';
    if (!await dialogIsi_(`${tglPendekPa_(senin)} sampai ${tglPendekPa_(paGeser_(senin, 5))}`, `<div class="form">${paPilih_('paStatus', 'Minggu ini', [['1', 'Efektif, ada pelajaran'], ['0', 'Tidak efektif']], kini ? '0' : '1', "$('#paKetKotak').hidden=this.value==='1'")}
      <label id="paKetKotak" ${kini ? '' : 'hidden'}>Keterangan<input id="paKet" maxlength="80" list="paKetList" value="${esc(kini)}"></label><datalist id="paKetList">${['Asesmen tengah semester', 'Asesmen akhir semester', 'Ujian madrasah', 'Libur awal Ramadan', 'Libur Idulfitri', 'Libur semester', 'Kegiatan madrasah'].map(k => `<option value="${k}">`).join('')}</datalist></div>`, async () => {
      if ($('#paStatus').value === '1') delete p.minggu[senin]; else p.minggu[senin] = $('#paKet').value.trim() || 'Tidak efektif';
    })) return;
    S.paUbah = true; aksiPa.hitung();
  }),
  tambahBab: s => { paBacaProgram_().bab.push({ sem: s, judul: '', tujuan: '', materi: '', jp: 0, model: '' }); paGambarBab_(); const el = $$('[data-bab]').filter(x => S.paEdit.data.bab[x.dataset.bab].sem === s).pop(); el.querySelector('input').focus(); },
  hapusBab: i => jalan(async () => { const p = paBacaProgram_(), b = p.bab[i]; if ((b.judul || b.tujuan) && !await tanya(`Hapus bab "${b.judul || 'tanpa judul'}"?`)) return; p.bab.splice(i, 1); paGambarBab_(); }),
  pindahBab: i => { const p = paBacaProgram_(), b = p.bab.splice(i, 1)[0]; b.sem = 3 - b.sem; p.bab.push(b); paGambarBab_(); },
  geserBab: (i, arah) => { const a = paBacaProgram_().bab; let j = i + arah; while (a[j] && a[j].sem !== a[i].sem) j += arah; if (!a[j]) return; [a[i], a[j]] = [a[j], a[i]]; paGambarBab_(); },
  bagi: s => { paBagiJp_(paBacaProgram_(), s); paGambarBab_(); toast('Jam dibagi rata. Silakan sesuaikan.'); },
  dariKisi: s => jalan(async () => {
    const p = paBacaProgram_(), kelas = S.g.kelas.filter(k => k.mapel === p.mapel && paTingkat_(k.namaKelas || k.nama) === p.tingkat).map(k => k.id);
    const list = (await call('dataKisi', S.user.token)).filter(k => !k.kelas.length || k.kelas.some(id => kelas.includes(id))).filter(k => !p.bab.some(b => b.judul === k.judul));
    if (!list.length) throw new Error(`Tidak ada kisi-kisi baru untuk ${p.mapel} kelas ${p.tingkat}.`);
    if (!await dialogIsi_('Ambil dari Kisi-kisi', `<p class="small muted">Judul bab dan butir kisi-kisinya masuk sebagai materi dan tujuan pembelajaran semester ${PA_SEM[s].toLowerCase()}.</p>${paCek_('paKisi', list.map(k => `Bab ${k.bab}. ${k.judul}`), [])}`, async () => {
      const pilih = $$('#paKisi input').map((el, i) => el.checked ? list[i] : null).filter(Boolean); if (!pilih.length) throw new Error('Pilih minimal satu bab.');
      pilih.forEach(k => p.bab.push({ sem: s, judul: k.judul, tujuan: k.butir.map(b => b.teks).join('\n'), materi: '', jp: 0, model: '' }));
    }, 'Ambil')) return;
    paGambarBab_();
  }),
  /* susunan */
  ubahSusunan: id => jalan(async () => paFormSusunan_(paCari_(id))),
  kembaliOtomatis: () => jalan(async () => {
    if (!await tanya('Suntingan Anda pada bagian ini diganti dengan susunan otomatis. Lanjutkan?')) return;
    const x = { id: S.paEdit.id, jenis: S.paEdit.jenis, data: Object.assign(S.paEdit.data, { ubah: null }) };
    await paSimpan_(x); await paLihat_(x);
  }),
  kegiatan: (apa, i, arah) => {
    const a = paBacaKegiatan_();
    if (apa === 'tambah') a.push({ judul: '', perintah: '', jawab: 'garis', baris: 4, kolom: '' });
    else if (apa === 'hapus') a.splice(i, 1); else [a[i], a[i + arah]] = [a[i + arah], a[i]];
    S.paUbah = true; paGambarKegiatan_(a);
  },
  simpan: el => jalan(async () => {
    const e = S.paEdit, wajib = (v, nama) => { if (!v) throw new Error(nama + ' wajib diisi.'); };
    if (e.susunan) {
      if (e.jenis === 'modul') {
        const oto = paSusunModul_(e.data), ubah = {}; $$('[data-s]').forEach(t => { if (paBaris_(t.value).join('\n') !== paBaris_(oto[t.dataset.s]).join('\n')) ubah[t.dataset.s] = t.value.trim(); });
        e.data.ubah = Object.keys(ubah).length ? ubah : null;
      } else {
        const a = paBacaKegiatan_(); if (!a.length) throw new Error('Tulis minimal satu kegiatan.');
        a.forEach((k, i) => { wajib(k.judul, `Judul kegiatan ${i + 1}`); if (k.jawab === 'tabel') { const n = k.kolom.split(',').filter(t => t.trim()).length; if (!n || n > 8) throw new Error(`Tabel di kegiatan ${i + 1} perlu 1 sampai 8 judul kolom.`); } });
        e.data.ubah = JSON.stringify(a) === JSON.stringify(paSusunLkpd_(e.data)) ? null : { kegiatan: a };
      }
    } else if (e.jenis === 'atp') {
      const d = paBacaAtp_(); d.mapel = $('#atMapel').value.trim(); d.fase = $('#atFase').value; wajib(d.mapel, 'Mata pelajaran');
      d.elemen = d.elemen.filter(x => x.nama || x.isi); d.elemen.forEach((x, i) => { wajib(x.nama, `Nama elemen ${i + 1}`); });
      wajib(d.elemen.some(x => x.isi), 'Capaian Pembelajaran');
      d.tp = d.tp.filter(t => t.materi || t.tujuan || t.jp); d.tp.forEach(t => { wajib(t.materi, `Nama materi di kelas ${t.tingkat} semester ${PA_SEM[t.sem].toLowerCase()}`); });
      d.judul = `CP dan ATP ${d.mapel} Fase ${d.fase}`;
    } else if (e.jenis === 'program') {
      const jp = paAngka_('paJp', 1, 20, 'JP per minggu'), menitJp = paAngka_('paMenit', 20, 60, 'Menit per JP'), p = paBacaProgram_(); p.jp = jp; p.menit = menitJp;
      wajib(p.mapel, 'Mata pelajaran'); p.bab = p.bab.filter(b => b.judul || b.tujuan || b.materi || b.jp);
      p.bab.forEach((b, i) => { wajib(b.judul, `Nama materi pada bab ${i + 1}`); });
      const kosong = p.bab.filter(b => !b.jp).length; if (kosong) throw new Error(`${kosong} bab belum punya JP. Isi, atau tekan Bagi jam otomatis.`);
    } else {
      const d = paBacaIsian_(), lama = e.id && paCari_(e.id).data; wajib(d.judul, 'Judul materi'); wajib(d.tujuan, 'Tujuan pembelajaran'); wajib(d.materi, 'Materi'); wajib(d.mapel, 'Mata pelajaran');
      if (e.jenis === 'modul') { wajib(d.dpl.length, 'Dimensi profil lulusan'); wajib(d.cinta.length, 'Topik Panca Cinta'); }
      if (e.jenis === 'modul') { d.jp = paAngka_('paJp', 1, 200, 'Jumlah JP'); d.pertemuan = paAngka_('paTemu', 1, 50, 'Jumlah pertemuan'); d.menit = paAngka_('paMenit', 20, 60, 'Menit per JP');
        if (d.jp * d.menit / d.pertemuan < 20) throw new Error('Jumlah pertemuan terlalu banyak untuk JP itu.'); }
      else d.menit = paAngka_('paMenit', 5, 600, 'Waktu mengerjakan');
      // suntingan lama memuat judul dan langkah lama, jadi guru yang memutuskan
      if (d.ubah && (!lama || ['judul', 'model', 'metode', 'media', 'soal', 'pertemuan', 'cinta'].some(k => JSON.stringify(d[k]) !== JSON.stringify(lama[k])))
        && await modal('Susun ulang?', '<p>Dokumen ini pernah Anda sunting. Susun ulang menurut isian baru, atau pertahankan suntingan Anda?</p>', 'Susun ulang', 'Pertahankan')) d.ubah = null;
    }
    const x = { id: e.id, jenis: e.jenis, data: e.data }; el.disabled = true;
    try { await paSimpan_(x); } finally { el.disabled = false; }
    toast('Tersimpan'); S.pa.tab = x.jenis;
    if (x.jenis === 'program') go('ajar', true); else await paLihat_(x);
  })
};
