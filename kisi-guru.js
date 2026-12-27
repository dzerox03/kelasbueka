/* Kisi-kisi guru: disusun otomatis dari soal, lengkap dengan kunci jawaban, serta naskah soalnya. Hanya untuk guru, tidak pernah dikirim ke siswa.
   Dimuat sesudah perangkat.js (lihat muatKisiGuru_ di index.html). Dipakai di bawah editor soal dan di Perangkat Ajar > Asesmen.
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_KISI_GURU (index.html) dan di sw.js.
   Isian kolom satu soal = { materi, cp, tujuan, level (1-6, taksonomi Bloom) }, diambil berurutan dari: suntingan guru (q.kg), dokumen tersimpan, lalu usulan otomatis.
   Dokumen tersimpan di perangkat_ajar, jenis 'kisi': { judul, mapel, tingkat, teks: [...], butir: { tanda soal: [indeks materi, cp, tujuan, level] } },
   ditambah { bank: [id soal], kat, tahun, sem } untuk asesmen yang disusun dari bank soal. */

document.head.insertAdjacentHTML('beforeend', `<style id="gaya-kisi-guru">
.kg-kertas tr[data-no]{cursor:pointer}
.kg-kertas tr.kg-periksa td{background:#fff6d6}
.kg-kertas img{display:block;max-width:min(100%,340px);max-height:340px;margin:6px 0}
.kg-kertas img.ukur{max-width:100%;max-height:none}
.kg-soal{display:grid;grid-template-columns:32px 1fr;margin:0 0 12px}
.kg-tanya{white-space:pre-line}
.kg-opsi{display:grid;grid-template-columns:26px 1fr}
.kg-jodoh{display:grid;grid-template-columns:1fr 1fr;gap:16px}
</style>`);

/* ================= Mencocokkan soal dengan tujuan ================= */
const KG_UMUM = new Set('yang dari pada dalam untuk dengan adalah atau oleh sebagai berikut tersebut antara secara akan dapat bisa tidak bukan lebih paling suatu setiap para serta juga karena maka jika bila ini itu manakah apakah apa siapa bagaimana mengapa benar salah tepat pernyataan jawaban soal gambar murid siswa mampu akhir fase memiliki kemampuan kecuali merupakan disebut terjadi terdapat bagian contoh jenis materi bab kelas'.split(' '));
/** Kata yang ada di banyak materi, jadi hanya menjadi petunjuk lemah. */
const KG_LEMAH = new Set('struktur fungsi sistem peran organ proses makhluk hidup manusia tubuh prinsip kait pengaruh jelas analisis deskripsi terap hubung kehidupan ciri'.split(' ').map(t => kgAkar_(t)));
function kgAkar_(kata){
  let k = kata.toLowerCase();
  if (k.length > 6) k = k.replace(/^(?:meng|meny|mem|men|peng|peny|pem|pen|ber|per|ter|di|ke|me|pe)(?=.{4})/, '');
  if (k.length > 5) k = k.replace(/(?:nya|kan|an|i)$/, '');
  return k.slice(0, 6);
}
const kgKata_ = teks => new Set((String(teks).toLowerCase().match(/[a-z\u00c0-\u024f]{3,}/g) || []).filter(k => !KG_UMUM.has(k)).map(kgAkar_).filter(k => k.length > 1));
/** Banyak kata yang sama; kata lemah dihitung sebagian. */
function kgCocok_(a, b){ let n = 0; a.forEach(k => { if (b.has(k)) n += KG_LEMAH.has(k) ? .3 : 1; }); return n; }
/** Kata tanya di soal yang menunjuk ke kata kerja di tujuan. */
const KG_KERJA = [[/beda|banding|persamaan/i, /beda|banding|kelompok/i], [/sebab|akibat|mengapa|dampak|pengaruh/i, /analisis|pengaruh|dampak|gangguan/i], [/fungsi|berfungsi|berperan|peranan/i, /fungsi|peran/i],
  [/kelompok|golong|klasifikasi/i, /kelompok|klasifikasi/i], [/tahap|urutan|proses|siklus|daur/i, /proses|tahap|daur|replikasi|mekanisme/i], [/ciri|struktur|bentuk/i, /ciri|struktur/i]];

/** Judul tugas tanpa keterangan ujiannya: "Ulangan harian 1: Virus" menjadi "Virus", "PTS Ganjil" menjadi "". */
function kgMateri_(t){
  const m = String(t.deskripsi || '').match(/^Materi: *(.+)$/m), judul = m ? m[1] : String(t.judul || '');
  const x = judul.replace(/^\s*remedial\s*:?\s*/i, '').replace(/^\s*(?:(?:nilai|ulangan|penilaian|asesmen|sumatif|formatif|harian|tengah|akhir|semester|tahun|ujian|kuis|tugas|latihan|soal|uh|ph|pts|pas|pat|sts|sas|sat|uts|uas|ganjil|genap|biologi|kelas|xii|xi|x|bab|ke|\d+(?:\/\d+)?)(?![a-z0-9])[\s:.,–-]*)+/i, '').trim();
  return x;
}
/** Materi dan tujuan yang tersedia untuk mapel dan kelas ini: program tahunan, ATP, kisi-kisi bab milik guru, lalu usulan Biologi bawaan. */
function kgCalon_(k){
  const h = [], kelas = S.g.kelas.filter(x => x.mapel === k.mapel && paTingkat_(x.namaKelas || x.nama) === k.tingkat).map(x => x.id);
  const tambah = (materi, tujuan, sem) => paBaris_(tujuan).forEach(t => { if (materi && !h.some(x => x.tujuan === t && x.materi === materi)) h.push({ materi: materi, tujuan: t, sem: sem || 0, kM: kgKata_(materi), kT: kgKata_(t) }); });
  const p = paProgram_(k), a = paAtp_(k);
  if (p) p.bab.forEach(b => tambah(b.judul, b.tujuan, b.sem));
  if (a) a.tp.filter(t => t.tingkat === k.tingkat).forEach(t => tambah(t.materi, t.tujuan, t.sem));
  (S.kgKisi || []).filter(x => x.kelas.some(id => kelas.includes(id))).forEach(x => tambah(x.judul, x.butir.map(b => b.teks).join('\n')));
  if (!p && !a && paBiologi_(k.mapel) && PA_TINGKAT[k.tingkat]) paUsulTp_(PA_TINGKAT[k.tingkat]).filter(t => t.tingkat === k.tingkat).forEach(t => tambah(t.materi, t.tujuan, t.sem));
  return h;
}
/** Kalimat-kalimat CP yang bisa dipilih untuk satu soal. */
function kgBarisCp_(k){
  const a = paAtp_(k), teks = (paProgram_(k) || {}).cp;
  const isi = teks ? [teks] : (a ? a.elemen : paBiologi_(k.mapel) && PA_TINGKAT[k.tingkat] ? PA_CP_BIOLOGI[PA_TINGKAT[k.tingkat]] : []).filter(e => e.isi && !/keterampilan proses/i.test(e.nama)).map(e => e.isi);
  return isi.flatMap(paBaris_).filter(b => !/:$/.test(b) && b.split(' ').length > 2).map(b => b.replace(/^serta\s+/i, '').replace(/;$/, '.')).map(b => b[0].toUpperCase() + b.slice(1));
}
/** Tujuan sederhana dari kata tanya di soal, bila belum ada tujuan yang cocok di perangkat ajar. */
function kgTujuanBaku_(q, materi){
  const t = q.pertanyaan, m = materi || 'materi ini';
  return 'Murid mampu ' + (/beda|banding|persamaan/i.test(t) ? `membandingkan bagian-bagian dalam materi ${m}.` : /urut|tahap|proses|siklus|daur|mekanisme/i.test(t) ? `menjelaskan proses dalam materi ${m}.`
    : /mengapa|sebab|akibat|dampak|pengaruh/i.test(t) ? `menganalisis sebab dan akibat dalam materi ${m}.` : q.gambar || /gambar|grafik|tabel|diagram/i.test(t) ? `menafsirkan gambar atau data dalam materi ${m}.`
    : /fungsi|peran/i.test(t) ? `menjelaskan fungsi dalam materi ${m}.` : /contoh/i.test(t) ? `memberikan contoh dalam materi ${m}.` : `menjelaskan konsep dalam materi ${m}.`);
}
const KG_BLOOM = ['', 'Mengingat', 'Memahami', 'Menerapkan', 'Menganalisis', 'Mengevaluasi', 'Mencipta'];
/** Tanda level Bloom (revisi Anderson dan Krathwohl) di kalimat soal, diperiksa dari yang tertinggi. */
const KG_LEVEL = [
  [6, /\b(rancang(lah)?|merancang|rancangan|ciptakan|susunlah|buatlah|rumuskan(lah)?|kembangkan(lah)?|usulkan(lah)?|modifikasi(lah)?)\b/i],
  [5, /\b(nilailah|menilai|evaluasi(lah)?|setujukah|setuju|pendapat(mu|kamu| anda)?|kritik(lah)?|argumen|pertimbangkan(lah)?|buktikan(lah)?|putuskan(lah)?|tepatkah)\b|(paling|lebih) (efektif|efisien|baik|sesuai) (untuk|dilakukan|adalah)|(tindakan|keputusan|solusi|upaya|langkah) (yang )?paling/i],
  [4, /\b(analisis(lah)?|menganalisis|mengapa|hubungan|keterkaitan|kaitkan|penyebab|menyebabkan|simpulkan(lah)?|simpulan|kesimpulan|uraikan pengaruh|bandingkan(lah)?|diagnosis)\b|berdasarkan (data|grafik|tabel|hasil|percobaan|diagram|wacana|pernyataan|informasi|ilustrasi)|perhatikan (data|grafik|tabel|hasil percobaan|percobaan)|apa (yang )?(akan )?terjadi (jika|bila|apabila)/i],
  [3, /\b(hitung(lah)?|berapa(kah)?|terapkan(lah)?|menerapkan|penerapan|gunakan(lah)?|disilangkan|persilangan|peluang|rasio|persentase|demonstrasikan|praktikkan)\b|^(jika|bila|apabila)\b|\bmaka\b/i],
  [2, /\b(jelaskan(lah)?|menjelaskan|perbedaan|persamaan|membedakan|bedakan(lah)?|fungsi(nya)?|berfungsi|berperan|peran(an)?|contoh(nya)?|ciri|ciri-ciri|proses|tahap(an)?|urutan|urutkan|tujuan|kelompokkan|klasifikasikan|golongkan|maksud|manfaat|dampak|akibat|pengaruh|ditandai|kecuali)\b|perhatikan (gambar|pernyataan)/i],
  [1, /\b(sebutkan(lah)?|disebut|dinamakan|dikenal|istilah|pengertian|definisi|siapa(kah)?|kapan|tuliskan|nama)\b/i]];
const kgLevel_ = q => { const x = KG_LEVEL.find(l => l[1].test(q.pertanyaan.trim())); return x ? x[0] : q.jenis === 'esai' || q.jenis === 'jodoh' || q.gambar ? 2 : 1; };
const kgTeksLevel_ = l => `C${l} ${KG_BLOOM[l]}`;
/** Usulan untuk satu soal. k: konteks (lihat kgKonteks_). Hasil { materi, cp, tujuan, periksa } */
function kgUsul_(q, k){
  const topik = q.topik === undefined ? k.materi : kgMateri_({ judul: q.topik }), isi = kgKata_([q.pertanyaan].concat(q.pilihan, q.jenis === 'pg' || q.jenis === 'bs' || q.jenis === 'ganda' ? [] : q.jawab).join(' ')), kTopik = kgKata_(topik);
  const nilai = (c, w) => kgCocok_(isi, c.kT) + w * kgCocok_(isi, c.kM) + KG_KERJA.reduce((a, x) => a + (x[0].test(q.pertanyaan) && x[1].test(c.tujuan) ? .5 : 0), 0);
  let calon = k.calon, pas = 0, pilih = null;
  if (topik) { const s = calon.map(c => kgCocok_(kTopik, c.kM)), maks = Math.max(0, ...s); calon = maks >= 1 ? calon.filter((c, i) => s[i] === maks) : []; }
  else if (k.sem && calon.some(c => c.sem === k.sem)) calon = calon.filter(c => !c.sem || c.sem === k.sem);
  calon.forEach(c => { const n = nilai(c, topik ? 0 : 1); if (!pilih || n > pas) { pilih = c; pas = n; } });
  if (!topik && pas < 1) pilih = null; // tanpa materi, jangan menebak dari kata umum
  const nama = topik || (pilih ? pilih.materi : (TOPIK_KISI.find(t => t[2].test(q.pertanyaan.toLowerCase())) || [])[1] || ''), tujuan = q.kisi || (pilih ? pilih.tujuan : kgTujuanBaku_(q, nama));
  const kCp = kgKata_(nama + ' ' + (pilih ? pilih.materi : '')); let cp = '', cpPas = 0;
  k.cp.forEach(b => { const n = 3 * kgCocok_(kgKata_(b), kCp) + kgCocok_(kgKata_(b), kgKata_(tujuan)); if (n > cpPas) { cpPas = n; cp = b; } });
  return { materi: nama, cp: cp || (k.cp.length === 1 ? k.cp[0] : ''), tujuan: tujuan, periksa: !nama || (!q.kisi && (!pilih || (pas === 0 && calon.length > 1))) };
}

/* ================= Data satu asesmen =================
   S.kg = { t: { judul, kat, waktu }, mapel, tingkat, kelas, tahun, sem, materi, calon, cp, dok (dokumen tersimpan atau null), soal: () => [soal], editor } */
const kgTanda_ = q => { let h = 5381, g = 52711; for (const c of JSON.stringify([q.jenis, q.pertanyaan.trim(), q.gambar || '', q.pilihan])) { const n = c.charCodeAt(0); h = Math.imul(h, 33) ^ n; g = Math.imul(g, 31) + n | 0; } return (h >>> 0).toString(36) + (g >>> 0).toString(36); };
let kgIngat = new WeakMap(); // isian dari dokumen tersimpan, supaya tidak hilang saat pertanyaannya disunting
async function kgMuat_(){
  if (!S.pa) S.pa = Object.assign({ tab: 'program' }, await paMuat_());
  if (!S.kgKisi) S.kgKisi = await call('dataKisi', S.user.token).catch(() => []);
}
const kgKonteks_ = d => Object.assign(d, { calon: kgCalon_(d), cp: kgBarisCp_(d) });
const kgKelas_ = ids => { const k = S.g.kelas.filter(x => ids.includes(x.id)), a = k[0] || {}; return { mapel: a.mapel || 'Biologi', tingkat: paTingkat_(a.namaKelas || a.nama) || 'X', kelas: k.map(x => x.namaKelas || x.nama).join(', ') }; };
/** Dokumen yang memuat paling banyak soal yang sama; judul yang sama didahulukan. */
function kgDokumen_(judul, soal){
  const tanda = soal.map(kgTanda_); let hasil = null, maks = 0;
  S.pa.list.forEach(x => { if (x.jenis !== 'kisi' || x.data.bank) return; const n = tanda.filter(t => x.data.butir[t]).length, s = n && n + (x.data.judul === judul ? 1000 : 0); if (s > maks) { maks = s; hasil = x; } });
  return hasil;
}
const kgBaca_ = (dok, q) => { const b = dok && dok.data.butir[kgTanda_(q)], t = b && dok.data.teks; return b ? { materi: t[b[0]], cp: t[b[1]], tujuan: t[b[2]], level: b[3] || 0 } : null; };
function kgIsian_(q, k){
  if (q.kg) return q.kg;
  if (!kgIngat.has(q)) { const x = kgBaca_(k.dok, q); if (x) kgIngat.set(q, x); }
  return kgIngat.get(q) || kgUsul_(q, k);
}
const kgBarisan_ = k => k.soal().map((q, i) => { const x = Object.assign({ q: q, no: i + 1 }, kgIsian_(q, k)); x.level = x.level || kgLevel_(q); return x; });
/** Menyimpan isian kolom semua soal. Isian soal lama tetap disimpan, karena kelas lain bisa memakai dokumen yang sama. */
async function kgSimpan_(k){
  const baris = kgBarisan_(k), teks = [], butir = {}, no = t => { const i = teks.indexOf(t); return i >= 0 ? i : teks.push(t) - 1; }, lama = k.dok ? k.dok.data : null;
  baris.forEach(b => { butir[kgTanda_(b.q)] = [no(b.materi || ''), no(b.cp || ''), no(b.tujuan || ''), b.level]; });
  if (lama && !lama.bank) Object.keys(lama.butir).slice(0, Math.max(0, 200 - baris.length)).forEach(t => { if (!butir[t]) butir[t] = lama.butir[t].slice(0, 3).map(i => no(lama.teks[i])).concat(lama.butir[t][3] || 0); });
  const x = { id: k.dok ? k.dok.id : '', jenis: 'kisi', data: Object.assign({}, lama, { judul: k.t.judul, mapel: k.mapel, tingkat: k.tingkat, teks: teks, butir: butir }, k.bank ? { bank: k.bank, kat: k.t.kat, tahun: k.tahun, sem: k.sem } : {}) };
  const ubah = S.paUbah; await paSimpan_(x); S.paUbah = ubah; k.dok = x;
}

/* ================= Isi dokumen ================= */
/** Isi satu soal untuk pratinjau dan Word. Pasangan menjodohkan diacak dengan urutan tetap, supaya naskah dan kuncinya cocok. */
function kgSoal_(q){
  const pilihan = q.pilihan.map(p => String(p || '').trim());
  if (q.jenis === 'pg' || q.jenis === 'ganda') return { opsi: pilihan.map((p, i) => [HURUF[i] + '.', p]), kunci: (q.jenis === 'ganda' ? q.jawab : [q.kunci]).filter(i => i != null && i >= 0).map(i => `${HURUF[i]}. ${pilihan[i] || ''}`).join('\n') };
  if (q.jenis === 'bs') return { opsi: [['', 'Benar / Salah']], kunci: q.kunci == null || q.kunci < 0 ? '' : ['Benar', 'Salah'][q.kunci] };
  if (q.jenis === 'jodoh') {
    const kanan = acakUrutan([...new Set(q.jawab.map(j => String(j || '').trim()).filter(Boolean))], kgTanda_(q)), huruf = j => 'abcdefgh'[kanan.indexOf(String(j || '').trim())] || '-';
    return { opsi: pilihan.map((p, i) => [i + 1 + '.', p]), kanan: kanan.map((p, i) => ['abcdefgh'[i] + '.', p]), kunci: pilihan.map((p, i) => `${i + 1} = ${huruf(q.jawab[i])}`).join('\n') };
  }
  return { opsi: [], kunci: q.jenis === 'isian' ? q.jawab.join(' / ') : String(q.jawab[0] || '') || 'Dinilai guru' };
}
const KG_KEPALA = ['No', 'Materi', 'Capaian Pembelajaran', 'Tujuan Pembelajaran', 'Soal', 'Level dan Jenis Soal', 'Kunci Jawaban'], KG_LEBAR = [600, 1700, 2300, 2300, 3920, 1800, 1950];
const kgJumlah_ = soal => URUT_JENIS.map(j => [soal.filter(q => q.jenis === j).length, NAMA_JENIS_(j).toLowerCase()]).filter(x => x[0]).map(x => x.join(' ')).join(', ');
const kgSebaran_ = baris => [1, 2, 3, 4, 5, 6].map(l => [l, baris.filter(b => b.level === l).length]).filter(x => x[1]).map(x => `C${x[0]}: ${x[1]} soal`).join(', ');
const kgIdent_ = (k, baris, soal = baris.map(b => b.q)) => [['Satuan pendidikan', KONFIG.NAMA_SEKOLAH || ''], ['Nama guru', S.user.nama], ['Mata pelajaran', k.mapel], ['Kelas / Fase', `${k.kelas || k.tingkat}${PA_TINGKAT[k.tingkat] ? ' / Fase ' + PA_TINGKAT[k.tingkat] : ''}`],
  ['Semester', `${PA_SEM[k.sem]} ${paTahun_(k.tahun)}`], ['Asesmen', k.t.judul], ['Jumlah dan bentuk soal', `${soal.length} soal (${kgJumlah_(soal)})`], ['Level taksonomi Bloom', kgSebaran_(baris)]].concat(k.t.waktu ? [['Alokasi waktu', k.t.waktu + ' menit']] : []);
/** Petunjuk tiap bentuk soal; hanya dipakai bila soal sebentuk berurutan, supaya nomornya tetap sama dengan kisi-kisi. */
const KG_PETUNJUK = { pg: 'Pilihlah satu jawaban yang paling tepat!', ganda: 'Pilihlah semua jawaban yang benar! Jawaban benar bisa lebih dari satu.', bs: 'Tentukan apakah pernyataan berikut benar atau salah!', isian: 'Isilah titik-titik dengan jawaban singkat!', jodoh: 'Pasangkan pernyataan di kiri dengan pilihan di kanan!', esai: 'Jawablah pertanyaan berikut dengan jelas!' };
function kgBagian_(soal){
  const h = []; soal.forEach((q, i) => { if (!h.length || h[h.length - 1].jenis !== q.jenis) h.push({ jenis: q.jenis, soal: [] }); h[h.length - 1].soal.push([q, i + 1]); });
  return new Set(h.map(b => b.jenis)).size === h.length ? h : [{ jenis: '', soal: soal.map((q, i) => [q, i + 1]) }];
}

/* ---------- Pratinjau ---------- */
const kgGambar_ = q => q.gambar ? `<img data-gbr="${esc(q.gambar)}" ${q.lebar ? `data-lebar="${+q.lebar}"` : ''} alt="Gambar soal">` : '';
function kgSoalHtml_(q, kisi){
  const s = kgSoal_(q), daftar = a => a.map(x => x[0] ? `<div class="kg-opsi"><span>${esc(x[0])}</span><span>${esc(x[1])}</span></div>` : `<div>${esc(x[1])}</div>`).join('');
  return `<div class="kg-tanya">${esc(q.pertanyaan)}</div>${kgGambar_(q)}${s.kanan && !kisi ? `<div class="kg-jodoh"><div>${daftar(s.opsi)}</div><div>${daftar(s.kanan)}</div></div>` : daftar(s.opsi) + (s.kanan ? `<div>Pilihan pasangan:</div>${daftar(s.kanan)}` : '')}${kisi ? '' : q.jenis === 'esai' || q.jenis === 'isian' ? '<div>Jawab: ................................................................</div>' : ''}`;
}
function kgKisiHtml_(k, baris, dok){
  const ttd = [['Mengetahui,', jabatanKepala_(), dok.kepala, dok.nipKepala], [paTempat_(dok), 'Guru Mata Pelajaran', S.user.nama, dok.nip]], jumlah = KG_LEBAR.reduce((a, b) => a + b);
  return `<div class="pa-kertas lebar kg-kertas"><p style="text-align:center;font-size:17px"><b>KISI-KISI SOAL<br>${esc(k.t.judul.toUpperCase())}</b></p>
    <table class="polos"><colgroup><col style="width:200px"><col></colgroup>${kgIdent_(k, baris).map(x => `<tr><td>${esc(x[0])}</td><td>: ${esc(x[1])}</td></tr>`).join('')}</table>
    <table><colgroup>${KG_LEBAR.map(l => `<col style="width:${(l / jumlah * 100).toFixed(2)}%">`).join('')}</colgroup><tr>${KG_KEPALA.map(t => `<td style="background:#E2EFDA;text-align:center"><b>${t}</b></td>`).join('')}</tr>
      ${baris.map(b => `<tr data-no="${b.no}" class="${b.periksa ? 'kg-periksa' : ''}" onclick="aksiKg.ubah(${b.no})"><td style="text-align:center">${b.no}</td><td>${esc(b.materi || '-')}</td><td>${esc(b.cp || '-')}</td><td>${esc(b.tujuan || '-')}</td><td>${kgSoalHtml_(b.q, true)}</td><td>${kgTeksLevel_(b.level)}\n${esc(NAMA_JENIS_(b.q.jenis))}</td><td>${esc(kgSoal_(b.q).kunci || '-')}</td></tr>`).join('')}</table>
    <table class="polos" style="margin-top:20px"><tr>${ttd.map(t => `<td>${esc(t[0])}\n${esc(t[1])}\n\n\n\n<b>${esc(t[2] || '........................................')}</b>\nNIP. ${esc(t[3] || '........................................')}</td>`).join('')}</tr></table></div>`;
}
const kgKepalaNaskah_ = k => [[['Mata pelajaran', k.mapel], ['Nama', '................................']], [['Kelas', k.kelas || k.tingkat], ['Kelas', '................................']], [['Waktu', k.t.waktu ? k.t.waktu + ' menit' : '.............. menit'], ['Tanggal', '................................']]];
function kgNaskahHtml_(k, soal){
  return `<div class="pa-kertas kg-kertas"><p style="text-align:center;font-size:17px"><b>${[KONFIG.NAMA_SEKOLAH, k.t.judul.toUpperCase(), 'TAHUN AJARAN ' + paTahun_(k.tahun)].filter(Boolean).map(esc).join('<br>')}</b></p>
    <table class="polos"><colgroup><col style="width:18%"><col style="width:36%"><col style="width:12%"><col></colgroup>${kgKepalaNaskah_(k).map(b => `<tr>${b.map(x => `<td>${x[0]}</td><td>: ${esc(x[1])}</td>`).join('')}</tr>`).join('')}</table>
    ${kgBagian_(soal).map((b, i) => `${b.jenis ? `<h4>${'ABCDEF'[i]}. ${esc(NAMA_JENIS_(b.jenis))}</h4><p>${KG_PETUNJUK[b.jenis]}</p>` : ''}${b.soal.map(([q, no]) => `<div class="kg-soal"><span>${no}.</span><div>${kgSoalHtml_(q)}</div></div>`).join('')}`).join('')}</div>
    <div class="pa-kertas kg-kertas"><p style="text-align:center;font-size:16px"><b>KUNCI JAWABAN</b><br>${esc(k.t.judul)}</p><table><colgroup><col style="width:9%"><col></colgroup><tr><td style="background:#E2EFDA;text-align:center"><b>No</b></td><td style="background:#E2EFDA;text-align:center"><b>Kunci jawaban</b></td></tr>${soal.map((q, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${esc(kgSoal_(q).kunci || '-')}</td></tr>`).join('')}</table></div>`;
}

/* ---------- Word ---------- */
/** Gambar soal menjadi JPEG untuk Word: { media: [isi], ukuran: { id: { n, l, t, persen } } } */
async function kgMedia_(soal){
  const ids = [...new Set(soal.map(q => q.gambar).filter(Boolean))], media = [], ukuran = {};
  await muatGambar_(ids);
  for (const id of ids) {
    if (!GBR_SOAL[id]) throw new Error('Ada gambar soal yang belum bisa dimuat. Periksa sinyal, lalu coba lagi.');
    const img = new Image(); img.src = GBR_SOAL[id];
    try { await img.decode(); } catch(e){ throw new Error(`Gambar di soal nomor ${soal.findIndex(q => q.gambar === id) + 1} rusak. Ganti gambarnya, lalu unduh lagi.`); }
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
    ukuran[id] = { n: media.length, l: c.width, t: c.height, persen: (soal.find(q => q.gambar === id && q.lebar) || {}).lebar || lebarGambar_(GBR_SOAL[id]) };
    media.push(Uint8Array.from(atob(c.toDataURL('image/jpeg', .88).split(',')[1]), h => h.charCodeAt(0)));
  }
  return { media: media, ukuran: ukuran };
}
/** Lebar gambar dalam piksel seperti yang diatur guru di soal: persen dari 640 piksel. Yang belum diatur dibatasi 340 piksel, supaya tidak memenuhi halaman. */
const kgLebarPx_ = (persen, l, t) => persen ? persen * 6.4 : Math.min(l, 340, 340 * l / t);
/** u: ukuran gambar; lebar: lebar tempatnya dalam twip. */
function kgGambarWord_(u, lebar, kiri){
  const penuh = (lebar - kiri) * 635; let l = Math.min(penuh, kgLebarPx_(u.persen, u.l, u.t) * 9525), t = l * u.t / u.l;
  if (t > 6000000) { l *= 6000000 / t; t = 6000000; }
  l = Math.round(l); t = Math.round(t);
  return `<w:p><w:pPr><w:keepNext/><w:spacing w:before="60" w:after="60"/><w:ind w:left="${kiri}"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${l}" cy="${t}"/><wp:docPr id="${u.n + 1}" name="Gambar ${u.n + 1}" descr="Gambar soal"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${u.n + 1}" name="g${u.n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdG${u.n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${l}" cy="${t}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}
/** Paragraf bernomor yang menggantung. */
const kgButir_ = (nomor, teks, kiri, gantung, o = {}) => pWord_(teks, Object.assign({ nomor: nomor, kiri: kiri }, o)).replace('w:hanging="480"', `w:hanging="${gantung}"`);
async function kgKisiWord_(k, baris, dok){
  const g = await kgMedia_(baris.map(b => b.q)), tengah = t => pWord_(t, { rata: 'center' });
  const isi = baris.map(b => { const q = b.q, s = kgSoal_(q), opsi = a => a.map(x => x[0] ? kgButir_(x[0], x[1], 340, 340) : pWord_(x[1])).join('');
    return [tengah(b.no), pWord_(b.materi || '-'), pWord_(b.cp || '-'), pWord_(b.tujuan || '-'), pWord_(q.pertanyaan) + (q.gambar ? kgGambarWord_(g.ukuran[q.gambar], KG_LEBAR[4] - 200, 0) : '') + opsi(s.opsi) + (s.kanan ? pWord_('Pilihan pasangan:') + opsi(s.kanan) : ''), pWord_(kgTeksLevel_(b.level) + '\n' + NAMA_JENIS_(q.jenis)), pWord_(s.kunci || '-')]; });
  return dokumenWord_([{ mendatar: true, isi: pWord_('KISI-KISI SOAL', { tebal: true, ukuran: 28, rata: 'center' }) + pWord_(k.t.judul.toUpperCase(), { tebal: true, ukuran: 24, rata: 'center', sesudah: 200 }) +
    tabelWord_([2900, 11670], kgIdent_(k, baris).map(x => [pWord_(x[0]), pWord_(': ' + x[1])])) + pWord_('') +
    tabelWord_(KG_LEBAR, [KG_KEPALA.map(t => pWord_(t, { tebal: true, rata: 'center' }))].concat(isi), true) + pWord_('', { lengket: true }) + sahWord_(dok, 'Guru Mata Pelajaran', [9570, 5000]) }], g.media);
}
/** Satu soal sebagai tabel tanpa garis, supaya huruf pilihan tetap lurus di bawah kata pertama soal di semua aplikasi pembaca Word.
    Huruf dan isi pilihannya satu sel, karena ada pembaca yang mengabaikan lebar kolom sehingga keduanya berjauhan.
    baris: [[banyak kolom, isi], ...] pada tiga kolom: nomor, isi, isi kanan (menjodohkan). */
function kgPetak_(baris){
  const w = [480, 4600, 4558];
  return `<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${w.map(l => `<w:gridCol w:w="${l}"/>`).join('')}</w:tblGrid>` +
    baris.map(b => { let k = 0; return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${b.map(([n, isi]) => { const l = w.slice(k, k + n).reduce((x, y) => x + y); k += n; return `<w:tc><w:tcPr><w:tcW w:w="${l}" w:type="dxa"/>${n > 1 ? `<w:gridSpan w:val="${n}"/>` : ''}</w:tcPr>${isi}</w:tc>`; }).join('')}</w:tr>`; }).join('') + '</w:tbl>';
}
async function kgNaskahWord_(k, soal){
  const g = await kgMedia_(soal), titik = '.'.repeat(90);
  const satu = ([q, no]) => { const s = kgSoal_(q), opsi = s.opsi.filter(x => x[0]), isi = t => pWord_(t, { lengket: true }), pilih = (x, lengket = true) => kgButir_(x[0], x[1], 340, 340, { lengket: lengket });
    const baris = [[[1, isi(no + '.')], [2, isi(q.pertanyaan) + (q.gambar ? kgGambarWord_(g.ukuran[q.gambar], 9158, 0) : '')]]];
    if (s.kanan) for (let i = 0; i < Math.max(opsi.length, s.kanan.length); i++) baris.push([[1, isi('')]].concat([opsi[i], s.kanan[i]].map(x => [1, x ? pilih(x) : isi('')])));
    else opsi.forEach((x, i) => baris.push([[1, isi('')], [2, pilih(x, i < opsi.length - 1)]]));
    const bawah = q.jenis === 'bs' ? ['Benar / Salah'] : q.jenis === 'isian' ? ['Jawab: ' + titik.slice(0, 60)] : q.jenis === 'esai' ? [1, 2, 3, 4].map(() => titik + '.'.repeat(45)) : [];
    if (bawah.length) baris.push([[1, isi('')], [2, bawah.map(t => pWord_(t, { sesudah: 60 })).join('')]]);
    return kgPetak_(baris) + pWord_('', { ukuran: 12 }); };
  return dokumenWord_([{ isi: [KONFIG.NAMA_SEKOLAH, k.t.judul.toUpperCase(), 'TAHUN AJARAN ' + paTahun_(k.tahun)].filter(Boolean).map((t, i, a) => pWord_(t, { tebal: true, ukuran: i ? 24 : 28, rata: 'center', sesudah: i === a.length - 1 ? 160 : 0 })).join('') +
    tabelWord_([1700, 3400, 1100, 3438], kgKepalaNaskah_(k).map(b => b.flatMap(x => [pWord_(x[0]), pWord_(': ' + x[1])]))) + pWord_('') +
    kgBagian_(soal).map((b, i) => (b.jenis ? pWord_(`${'ABCDEF'[i]}. ${NAMA_JENIS_(b.jenis)}`, { tebal: true, lengket: true }) + pWord_(KG_PETUNJUK[b.jenis], { lengket: true, sesudah: 120 }) : '') + b.soal.map(satu).join('')).join('') +
    pWord_('KUNCI JAWABAN', { tebal: true, ukuran: 26, rata: 'center', halamanBaru: true }) + pWord_(k.t.judul, { rata: 'center', sesudah: 160 }) +
    tabelWord_([900, 8738], [['No', 'Kunci jawaban'].map(t => pWord_(t, { tebal: true, rata: 'center' }))].concat(soal.map((q, i) => [pWord_(i + 1, { rata: 'center' }), pWord_(kgSoal_(q).kunci || '-')])), true) }], g.media);
}

/* ================= Tampilan ================= */
const kgTombol_ = () => `<div class="row"><button class="btn" onclick="aksiKg.unduh('kisi')">Unduh kisi-kisi Word</button><button class="btn sec" onclick="aksiKg.unduh('soal')">Unduh soal Word</button><button class="btn sec" onclick="aksiKg.ubah()">Ubah isian</button><button class="btn sec" onclick="act.ubahDokumen(() => aksiKg.gambar())">NIP dan tanda tangan</button></div>`;
function kgPesan_(k, baris){
  const cek = baris.filter(b => b.periksa).map(b => b.no), cp = baris.filter(b => !b.cp).length;
  return (cek.length ? `<p class="small" style="color:var(--warn)">Periksa nomor ${cek.length > 12 ? cek.slice(0, 12).join(', ') + ', dan lainnya' : cek.join(', ')}: tujuannya masih kalimat umum, atau belum ada yang benar-benar cocok. Ketuk barisnya untuk mengubah.</p>` : '') +
    (cp ? `<p class="small" style="color:var(--warn)">Capaian Pembelajaran ${cp === baris.length ? '' : `${cp} soal `}belum terisi. Isi di Perangkat Ajar &gt; CP &amp; ATP, atau lewat Ubah isian.</p>` : '');
}
/** Kisi-kisi di bawah daftar soal; mengikuti soal yang sedang diketik. */
async function kgEditor_(){
  const t = S.soalTugas, kotak = $('#kgKotak'); await Promise.all([kgMuat_(), pastikanGuru()]); const dok = await dokumenGuru_();
  if (!kotak.isConnected || S.soalTugas !== t) return;
  const isi = S.soalEdit.filter(q => !soalKosong_(q));
  if (!S.kg || S.kg.editor !== t) {
    const f = t.form, sem = f ? SEMESTER_AKTIF || semesterKini_() : semesterDari_(t.tenggat), k = kgKelas_(f ? f.kelas : [t.idKelas]);
    S.kg = kgKonteks_(Object.assign(k, { editor: t, t: { judul: t.judul, kat: f ? UNTUK_SOAL[f.untuk][0] : katLabel(t.kategori), waktu: t.durasi || 0 }, tahun: sem.slice(0, 4), sem: +sem.slice(5), materi: f ? kgMateri_({ judul: f.materi }) : kgMateri_(t),
      soal: () => S.soalEdit.filter(q => !soalKosong_(q)) }));
    S.kg.dok = f ? null : kgDokumen_(t.judul, isi);
  }
  const y = kotak.querySelector('.pa-layar'), geser = y && [y.scrollLeft, y.scrollTop], baris = kgBarisan_(S.kg);
  kotak.innerHTML = `<div class="card" id="kgKartu"><h2>Kisi-kisi soal</h2><p class="muted small">Tersusun otomatis dari soal di atas dan hanya terlihat oleh guru. Level C1 sampai C6 diperkirakan dari kata di pertanyaannya, ketuk baris untuk mengubahnya.</p>
    ${baris.length ? kgPesan_(S.kg, baris) + kgTombol_() + `<div class="pa-layar" style="margin-top:12px" tabindex="0" aria-label="Pratinjau kisi-kisi">${kgKisiHtml_(S.kg, baris, dok)}</div>` : '<p class="small">Kisi-kisi muncul di sini setelah ada soal yang diisi.</p>'}</div>`;
  const b = kotak.querySelector('.pa-layar'); if (b && geser) { b.scrollLeft = geser[0]; b.scrollTop = geser[1]; }
  pasangGambar_();
}
/** Kuis dan latihan yang sama di beberapa kelas digabung menjadi satu asesmen. */
function kgKelompok_(){
  const h = {}; S.g.tugas.filter(t => (t.jenis === 'kuis' || t.jenis === 'latihan') && t.jumlahSoal).forEach(t => {
    const k = kgKelas_([t.idKelas]), kunci = JSON.stringify([t.judul, t.jenis, t.kategori, t.jumlahSoal, k.mapel, k.tingkat]); (h[kunci] = h[kunci] || { t: t, ids: [] }).ids.push(t.idKelas); });
  return Object.values(h);
}
function kgHalaman_(chip){
  const A = S.kgCari = S.kgCari || '', list = kgKelompok_().map(x => ({ id: x.t.id, judul: x.t.judul, ket: `${kgKelas_(x.ids).kelas} · ${x.t.jumlahSoal} soal`, jenis: x.t.jenis === 'latihan' ? 'Latihan' : katLabel(x.t.kategori) }));
  const bank = S.pa.list.filter(x => x.jenis === 'kisi' && x.data.bank).map(x => ({ id: x.id, bank: 1, judul: x.data.judul, ket: `${x.data.mapel} kelas ${x.data.tingkat} · ${x.data.bank.length} soal`, jenis: x.data.kat })), semua = bank.concat(list), lokal = S.pa.list.some(x => x.jenis === 'kisi' && String(x.id).startsWith('l'));
  main.innerHTML = `${chip}<div class="card" id="kgDaftar"><h2>Asesmen</h2><p class="muted small">Semua kuis, ulangan, dan latihan yang Anda buat ada di sini. Unduh naskah soal dan kisi-kisinya sebagai Word, lengkap dengan tanda tangan.</p>
      ${lokal ? '<p class="small" style="color:var(--warn)">Perubahan kisi-kisi baru tersimpan di perangkat ini saja, karena database belum diperbarui.</p>' : ''}
      <div class="row"><button class="btn" onclick="pindah_(() => act.buatSoal())">+ Buat soal</button><button class="btn sec" onclick="pindah_(() => act.bukaBank())">Susun dari bank soal</button><button class="btn sec" onclick="aksiPa.ttd()">NIP dan tanda tangan</button></div>
      ${semua.length > 6 ? `<input type="search" style="margin-top:12px" value="${esc(A)}" placeholder="Cari judul atau kelas" aria-label="Cari asesmen" oninput="S.kgCari=this.value;kgSaring_()">` : ''}</div>
    ${semua.map(x => `<div class="card item" data-kg="${esc((x.judul + ' ' + x.ket + ' ' + x.jenis).toLowerCase())}"><b class="mt-tebal">${esc(x.judul)}</b><div class="small muted">${esc(x.ket)}</div><div class="badges"><span class="badge info">${esc(x.jenis)}</span>${x.bank ? '<span class="badge mute">Dari bank soal</span>' : ''}</div>
      <div class="row"><button class="btn sm" onclick="aksiKg.langsung('${x.id}','kisi')">Unduh kisi-kisi</button><button class="btn sm" onclick="aksiKg.langsung('${x.id}','soal')">Unduh soal</button><button class="btn sec sm" onclick="aksiKg.lihat('${x.id}')">Lihat dan ubah</button>${x.bank ? `<button class="btn danger sm" onclick="aksiKg.hapus('${x.id}')">Hapus</button>` : ''}</div></div>`).join('')
      || '<p class="muted">Belum ada soal di semester ini. Buat soal dulu, lalu naskah dan kisi-kisinya langsung tersedia di sini.</p>'}`;
  kgSaring_();
}
const kgSaring_ = () => { const c = (S.kgCari || '').trim().toLowerCase(); $$('[data-kg]').forEach(x => { x.hidden = !!c && !x.dataset.kg.includes(c); }); };
/** Membuka satu asesmen: id tugas, atau id dokumen yang disusun dari bank soal. */
async function kgBuka_(id){
  await kgMuat_(); const d = S.pa.list.find(x => x.id === id && x.jenis === 'kisi'); let k, soal;
  if (d) {
    const bank = await call('dataBank', S.user.token), p = d.data; soal = p.bank.map(b => bank.find(q => q.id === b)).filter(Boolean);
    if (!soal.length) throw new Error('Soalnya sudah dihapus dari bank soal.');
    k = { mapel: p.mapel, tingkat: p.tingkat, kelas: '', t: { judul: p.judul, kat: p.kat, waktu: 0 }, tahun: p.tahun, sem: p.sem, materi: '', bank: p.bank, dok: d };
  } else {
    const g = kgKelompok_().find(x => x.t.id === id), m = await call('monitor', S.user.token, id), t = m.tugas, sem = semesterDari_(t.tenggat); soal = m.soal || [];
    if (!soal.length) throw new Error('Asesmen ini belum berisi soal.');
    k = Object.assign(kgKelas_(g ? g.ids : [t.idKelas]), { t: { judul: t.judul, kat: katLabel(t.kategori), waktu: t.durasi || 0 }, tahun: sem.slice(0, 4), sem: +sem.slice(5), materi: kgMateri_(t), dok: kgDokumen_(t.judul, soal) });
  }
  k.soal = () => soal; S.kg = kgKonteks_(k);
}
async function kgLihat_(apa){
  const k = S.kg, dok = await dokumenGuru_(), baris = kgBarisan_(k); k.lihat = apa = apa || k.lihat || 'kisi';
  if (!$('#kgLihat')) paHalaman_('Asesmen');
  main.innerHTML = `<div class="card" id="kgLihat"><h2>${esc(k.t.judul)}</h2><div class="chips" style="margin-bottom:12px">${[['kisi', 'Kisi-kisi'], ['soal', 'Naskah soal']].map(x => `<button class="chip ${x[0] === apa ? 'on' : ''}" aria-pressed="${x[0] === apa}" onclick="aksiKg.gambar('${x[0]}')">${x[1]}</button>`).join('')}</div>
      ${apa === 'kisi' ? kgPesan_(k, baris) : ''}<p class="small muted">${apa === 'kisi' ? 'Ketuk baris untuk mengubah materi, capaian, tujuan, atau level C1 sampai C6.' : 'Kunci jawaban ada di halaman terakhir, jadi bisa dilepas sebelum soal dibagikan.'} Geser untuk melihat seluruh halaman.</p>${kgTombol_()}</div>
    <div class="pa-layar" tabindex="0" aria-label="Pratinjau dokumen">${apa === 'kisi' ? kgKisiHtml_(k, baris, dok) : kgNaskahHtml_(k, k.soal())}</div>`;
  pasangGambar_();
}
/** "1-3, 7" menjadi [1, 2, 3, 7]. */
function kgNomor_(teks, n){
  const h = new Set(); String(teks).split(/[,;\s]+(?![-–]|\d*\s*[-–])|[,;]/).map(x => x.trim()).filter(Boolean).forEach(x => {
    const m = x.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/), a = m && +m[1], b = m && +(m[2] || m[1]); if (!m || a < 1 || b > n || b < a) throw new Error(`Nomor soal ditulis seperti 1-5, 8 dan paling besar ${n}.`);
    for (let i = a; i <= b; i++) h.add(i); });
  if (!h.size) throw new Error('Isi nomor soalnya dulu.');
  return [...h];
}
const aksiKg = {
  gambar: apa => jalan(async () => { if (S.kg && S.kg.editor) await kgEditor_(); else await kgLihat_(apa); }),
  lihat: id => jalan(async () => { await kgBuka_(id); await kgLihat_('kisi'); }),
  langsung: (id, apa) => jalan(async () => { await kgBuka_(id); await aksiKg.kirim(apa); }),
  unduh: apa => jalan(async () => { if (S.kg.editor) bacaSoalEditor(); await aksiKg.kirim(apa); }),
  kirim: async apa => {
    const k = S.kg, d = await dokumenGuru_(), soal = k.soal(), salah = soal.map((q, i) => salahSoal_(rapikanSoal_(q), i + 1)).filter(Boolean);
    if (!soal.length) throw new Error('Belum ada soal yang diisi.');
    if (salah.length) throw new Error(salah[0] + ' Lengkapi dulu, lalu unduh lagi.');
    unduhBlob_(apa === 'kisi' ? await kgKisiWord_(k, kgBarisan_(k), d) : await kgNaskahWord_(k, soal), `${apa === 'kisi' ? 'Kisi-kisi' : 'Soal'} ${k.t.judul} ${k.tingkat}`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/ +/g, ' ') + '.docx');
    if (apa === 'kisi') pesanUnduh_(d); else toast('Soal diunduh sebagai file Word');
  },
  /** Mengubah isian kolom beberapa soal sekaligus. Hanya kolom yang diganti guru yang diterapkan; bila tidak ada yang diganti, seluruh isian baris ini disalin ke nomor-nomor itu. */
  ubah: no => jalan(async () => {
    const k = S.kg; if (k.editor) bacaSoalEditor();
    const baris = kgBarisan_(k), pilih = no ? baris.filter(b => b.no === no) : baris, sama = f => pilih.every(b => b[f] === pilih[0][f]) ? pilih[0][f] : '', usul = k.calon.filter((c, i, a) => a.findIndex(x => x.tujuan === c.tujuan) === i);
    const kolom = (id, label, f, n) => `<label>${label}<textarea id="${id}" rows="${n}" maxlength="${f === 'materi' ? 150 : 1500}" placeholder="${sama(f) ? '' : 'Kosongkan bila tidak diubah'}">${esc(sama(f) || '')}</textarea></label>`;
    if (!await dialogIsi_(no ? 'Ubah kisi-kisi nomor ' + no : 'Ubah isian kisi-kisi', `<div class="form"><label>Berlaku untuk nomor<input id="kgNo" value="${no || '1-' + baris.length}" placeholder="mis. 1-5, 8" autocomplete="off"></label>
      ${usul.length ? `<label>Ambil dari perangkat ajar (opsional)<select id="kgUsul" onchange="aksiKg.pakai(this.value)"><option value="">Pilih tujuan</option>${usul.map(c => `<option value="${k.calon.indexOf(c)}">${esc(c.materi)}: ${esc(c.tujuan.replace(/^Murid mampu /, ''))}</option>`).join('')}</select></label>` : ''}
      ${kolom('kgMat', 'Materi', 'materi', 2)}${kolom('kgCp', 'Capaian Pembelajaran', 'cp', 4)}${kolom('kgTuj', 'Tujuan Pembelajaran', 'tujuan', 4)}
      ${paPilih_('kgLv', 'Level taksonomi Bloom', (sama('level') ? [] : [['', 'Berbeda-beda, tidak diubah']]).concat([1, 2, 3, 4, 5, 6].map(l => [l, kgTeksLevel_(l)])), sama('level'))}</div>`, async () => {
      const nomor = kgNomor_($('#kgNo').value, baris.length), isi = { materi: $('#kgMat').value.trim(), cp: $('#kgCp').value.trim(), tujuan: $('#kgTuj').value.trim(), level: +$('#kgLv').value };
      if (Object.keys(isi).some(f => isi[f] !== (sama(f) || (f === 'level' ? 0 : '')))) Object.keys(isi).forEach(f => { if (isi[f] === sama(f)) isi[f] = ''; });
      const lama = nomor.map(n => baris[n - 1].q.kg);
      nomor.forEach(n => { const b = baris[n - 1]; b.q.kg = { materi: isi.materi || b.materi, cp: isi.cp || b.cp, tujuan: isi.tujuan || b.tujuan, level: isi.level || b.level }; });
      if (!k.editor) { try { await kgSimpan_(k); } catch(e){ nomor.forEach((n, i) => { if (lama[i]) baris[n - 1].q.kg = lama[i]; else delete baris[n - 1].q.kg; }); throw e; } }
    })) return;
    if (k.editor) { if (S.soalTugas.draf) simpanDraf_(); await kgEditor_(); toast(S.soalTugas.draf ? 'Kisi-kisi diubah' : 'Kisi-kisi diubah. Tekan Simpan soal supaya tersimpan.'); }
    else { await kgLihat_(); toast('Kisi-kisi tersimpan'); }
  }),
  pakai: i => { const c = S.kg.calon[i]; if (!c) return; $('#kgMat').value = c.materi; $('#kgTuj').value = c.tujuan; $('#kgCp').value = kgUsul_({ pertanyaan: c.tujuan, pilihan: [], jawab: [], topik: c.materi }, S.kg).cp || $('#kgCp').value; },
  hapus: id => jalan(async () => { const x = S.pa.list.find(y => y.id === id); if (!await tanya(`Hapus asesmen "${x.data.judul}"? Soalnya tetap ada di bank soal.`)) return; await paHapus_(id); toast('Dihapus'); paGambar_(); }),
  /** Soal yang dipilih di bank soal menjadi satu asesmen. */
  dariBank: () => jalan(async () => {
    const soal = S.bank.list.filter(q => S.bank.pilih.has(q.id)).sort((a, b) => URUT_JENIS.indexOf(a.jenis) - URUT_JENIS.indexOf(b.jenis)); if (!soal.length) throw new Error('Pilih soalnya dulu.');
    if (soal.length > MAKS_SOAL) throw new Error('Paling banyak ' + MAKS_SOAL + ' soal dalam satu asesmen.');
    await Promise.all([kgMuat_(), pastikanGuru()]); const a = paAwal_();
    if (!await dialogIsi_(`Asesmen dari ${soal.length} soal`, `<div class="form"><label>Judul<input id="kbJudul" maxlength="120" placeholder="mis. PTS Ganjil Biologi"></label>
      ${paPilih_('kbKat', 'Untuk', Object.keys(UNTUK_SOAL).map(u => [UNTUK_SOAL[u][0], UNTUK_SOAL[u][0]]), 'PTS')}<div class="dua-kol">${paPilih_('kbMapel', 'Mata pelajaran', [...new Set(S.g.kelas.map(x => x.mapel).filter(Boolean).concat(a.mapel))].map(m => [m, m]), a.mapel)}${paPilih_('kbTingkat', 'Kelas', Object.keys(PA_TINGKAT).map(x => [x, x]), a.tingkat)}</div></div>`, async () => {
      const judul = $('#kbJudul').value.trim(); if (!judul) throw new Error('Judul wajib diisi.');
      const k = kgKonteks_({ mapel: $('#kbMapel').value, tingkat: $('#kbTingkat').value, kelas: '', t: { judul: judul, kat: $('#kbKat').value, waktu: 0 }, tahun: a.tahun, sem: a.sem, materi: '', bank: soal.map(q => q.id), dok: null, soal: () => soal });
      await kgSimpan_(k); S.kg = k;
    }, 'Buat')) return;
    S.pa.tab = 'asesmen'; go('ajar'); toast('Asesmen siap diunduh');
  })
};
/** Dipanggil setelah soal dibagikan ke siswa atau disimpan di editor. */
async function kgSesudahSimpan_(judul, soal){
  const k = S.kg; if (!k || k.editor !== S.soalTugas || !soal.length) return;
  if (!S.soalTugas.draf && !k.dok && !soal.some(q => q.kg)) return; // masih usulan otomatis, tidak perlu disimpan
  await kgSimpan_(Object.assign({}, k, { t: Object.assign({}, k.t, { judul: judul }), soal: () => soal }));
}
