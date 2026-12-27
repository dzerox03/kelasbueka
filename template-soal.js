/* Template soal Word dan Excel: dibuat sesuai jenis dan jumlah soal pilihan guru, diisi di luar aplikasi, lalu dibaca kembali.
   Dimuat saat guru mengunduh atau mengunggah template (lihat muatTemplate_ di index.html).
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_TEMPLATE (index.html) dan di sw.js. */

const LEMBAR_SOAL = { pg: 'Pilihan ganda', ganda: 'PG kompleks', bs: 'Benar atau salah', isian: 'Isian singkat', jodoh: 'Menjodohkan', esai: 'Esai' };
const LEBAR_KOTAK_SOAL = 7500; // lebar isi kolom kanan template Word, dalam twip
/** Jenis soal dari tulisan di judul tabel atau nama lembar, atau '' bila tidak dikenal. */
function jenisDari_(teks){
  const t = String(teks).toLowerCase();
  return /kompleks/.test(t) ? 'ganda' : /pilihan ganda|\bpg\b/.test(t) ? 'pg' : /benar/.test(t) ? 'bs' : /isian/.test(t) ? 'isian' : /jodoh/.test(t) ? 'jodoh' : /esai|essay|uraian/.test(t) ? 'esai' : '';
}

/* ---------- Membuat template ---------- */
/** Template Word: satu tabel untuk satu soal. d: { untuk, materi }; soal: hasil susunTemplate_ */
function templateWord_(d, soal){
  const KIRI = 2000, KANAN = 7638, TENGAH = KANAN / 2;
  const garis = `<w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="8A94A6"/>`).join('')}</w:tblBorders>`;
  const sel = (lebar, n, isi, warna) => `<w:tc><w:tcPr><w:tcW w:w="${lebar}" w:type="dxa"/>${n > 1 ? `<w:gridSpan w:val="${n}"/>` : ''}${warna ? `<w:shd w:val="clear" w:color="auto" w:fill="${warna}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>${isi}</w:tc>`;
  const baris = (isi, tinggi) => `<w:tr><w:trPr><w:cantSplit/>${tinggi ? `<w:trHeight w:val="${tinggi}" w:hRule="atLeast"/>` : ''}</w:trPr>${isi}</w:tr>`;
  const tabel = isi => `<w:tbl><w:tblPr><w:tblW w:w="${KIRI + KANAN}" w:type="dxa"/>${garis}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="50" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid><w:gridCol w:w="${KIRI}"/><w:gridCol w:w="${TENGAH}"/><w:gridCol w:w="${TENGAH}"/></w:tblGrid>${isi}</w:tbl>`;
  const label = (teks, ket) => pWord_(teks, { tebal: true, lengket: true }) + (ket ? pWord_(ket, { ukuran: 16, lengket: true }) : '');
  const isian = (teks, ket, o = {}) => baris(sel(KIRI, 1, label(teks, ket), 'F3F5F8') + sel(KANAN, 2, pWord_(o.isi || '', { lengket: !o.akhir }), o.warna), o.tinggi);
  const satu = (q, i) => {
    const kepala = baris(sel(KIRI + KANAN, 3, pWord_(`Soal ${i + 1} · ${NAMA_JENIS_(q.jenis)}`, { tebal: true, lengket: true }), 'DCE8FA'));
    const kunci = (teks, ket) => isian(teks, ket, { akhir: true, warna: 'FFF8E1' });
    let isi = kepala + (q.kisi ? isian('Kisi-kisi', '', { isi: q.kisi }) : '') + isian(q.jenis === 'bs' ? 'Pernyataan' : q.jenis === 'jodoh' ? 'Petunjuk' : 'Pertanyaan', '', { tinggi: 700 }) + isian('Gambar', 'boleh dikosongkan');
    if (q.jenis === 'pg' || q.jenis === 'ganda') isi += q.pilihan.map((p, j) => isian(HURUF[j])).join('');
    if (q.jenis === 'pg') isi += kunci('Kunci', 'satu huruf, mis. B');
    if (q.jenis === 'ganda') isi += kunci('Kunci', 'semua yang benar, mis. A, C');
    if (q.jenis === 'bs') isi += kunci('Kunci', 'Benar atau Salah');
    if (q.jenis === 'isian') isi += kunci('Jawaban', 'bila lebih dari satu, pisahkan dengan titik koma ( ; )');
    if (q.jenis === 'esai') isi += kunci('Pedoman', 'contoh jawaban, boleh dikosongkan');
    if (q.jenis === 'jodoh') isi += baris(sel(KIRI, 1, label('Pasangan'), 'F3F5F8') + sel(TENGAH, 1, label('Pernyataan'), 'F3F5F8') + sel(TENGAH, 1, label('Pasangannya yang benar'), 'F3F5F8')) +
      q.pilihan.map((p, j) => baris(sel(KIRI, 1, label('Pasangan ' + (j + 1)), 'F3F5F8') + sel(TENGAH, 1, pWord_('', { lengket: j < q.pilihan.length - 1 })) + sel(TENGAH, 1, pWord_('')))).join('');
    return tabel(isi) + pWord_('', { sesudah: 120 });
  };
  const petunjuk = ['Isi kotak yang kosong. Jangan mengubah tulisan di kolom kiri dan judul "Soal 1", "Soal 2", dan seterusnya.',
    'Gambar: klik kotak Gambar, lalu Sisipkan > Gambar. Pilihan jawaban juga boleh berupa gambar. Ukuran dan potongannya masih bisa diatur di aplikasi.',
    'Soal yang tidak dipakai dikosongkan saja. Untuk menambah soal, salin satu tabel soal lalu tempel di bawahnya.',
    'Simpan sebagai Word (.docx), lalu di aplikasi buka Tugas, Buat soal, dan tekan Unggah template.'];
  return dokumenWord_([{ isi: pWord_('TEMPLATE SOAL', { tebal: true, ukuran: 30, rata: 'center', sesudah: 120 }) +
    tabel(isian('Materi', '', { isi: d.materi }) + isian('Untuk', '', { isi: UNTUK_SOAL[d.untuk][0], akhir: true })) + pWord_('', { sesudah: 60 }) +
    petunjuk.map((x, i) => pWord_(x, { nomor: (i + 1) + '.', sesudah: 40 })).join('') + pWord_('', { sesudah: 120 }) + soal.map(satu).join('') }]);
}
/** Judul kolom Excel tiap jenis soal; n = banyak pilihan atau pasangan. */
function kolomExcel_(jenis, n){
  const nomor = f => Array.from({ length: n }, (_, i) => f(i));
  return ['No'].concat(jenis === 'pg' ? ['Pertanyaan', ...nomor(i => HURUF[i]), 'Kunci (satu huruf)'] : jenis === 'ganda' ? ['Pertanyaan', ...nomor(i => HURUF[i]), 'Kunci (mis. A, C)']
    : jenis === 'bs' ? ['Pernyataan', 'Kunci (Benar atau Salah)'] : jenis === 'isian' ? ['Pertanyaan', 'Jawaban (pisahkan dengan ; bila lebih dari satu)']
    : jenis === 'esai' ? ['Pertanyaan', 'Pedoman penilaian (boleh kosong)'] : ['Petunjuk', ...nomor(i => ['Pernyataan ' + (i + 1), 'Pasangan ' + (i + 1)]).flat()]);
}
async function templateExcel_(d, soal){
  await muatXlsx_();
  const wb = XLSX.utils.book_new(), adaKisi = soal.some(q => q.kisi);
  URUT_JENIS.forEach(j => {
    const isi = soal.filter(q => q.jenis === j); if (!isi.length) return;
    const kepala = kolomExcel_(j, isi[0].pilihan.length).concat(adaKisi ? ['Kisi-kisi'] : []);
    const ws = XLSX.utils.aoa_to_sheet([kepala].concat(isi.map((q, i) => kepala.map((k, c) => c === 0 ? i + 1 : k === 'Kisi-kisi' ? q.kisi || '' : ''))));
    for (let r = 1; r <= isi.length; r++) for (let c = 1; c < kepala.length; c++) ws[XLSX.utils.encode_cell({ r: r, c: c })].z = '@'; // teks, supaya 1/2 tidak berubah menjadi tanggal
    ws['!cols'] = kepala.map((k, c) => ({ wch: c === 0 ? 5 : /^(Pertanyaan|Petunjuk|Pernyataan$)/.test(k) ? 60 : /^Pedoman/.test(k) ? 50 : Math.max(24, k.length + 2) }));
    XLSX.utils.book_append_sheet(wb, ws, LEMBAR_SOAL[j]);
  });
  const pt = XLSX.utils.aoa_to_sheet([['Materi', d.materi], ['Untuk', UNTUK_SOAL[d.untuk][0]], [], ['Cara mengisi'],
    ['1.', 'Satu baris untuk satu soal. Tiap jenis soal punya lembar sendiri. Jangan mengubah judul kolom dan nama lembar.'], ['2.', 'Baris yang tidak dipakai dikosongkan saja. Soal bisa ditambah di baris bawahnya.'],
    ['3.', 'Template Excel tidak bisa memuat gambar. Untuk soal bergambar, pakai template Word, atau tambahkan gambarnya di aplikasi.'], ['4.', 'Simpan, lalu di aplikasi buka Tugas, Buat soal, dan tekan Unggah template.']]);
  pt['!cols'] = [{ wch: 14 }, { wch: 110 }];
  XLSX.utils.book_append_sheet(wb, pt, 'Petunjuk');
  return new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ---------- Membaca template ---------- */
/** Isian mentah satu soal menjadi soal aplikasi. m: { jenis, tanya, kisi, pilihan: [teks], kiri, kanan, kunci } */
function soalDariIsian_(m){
  const q = Object.assign(soalBaru_(), { jenis: m.jenis, pertanyaan: m.tanya.trim(), pilihan: [], kunci: null, jawab: [] }), kunci = m.kunci.trim();
  if (m.kisi) q.kisi = m.kisi;
  if (q.jenis === 'pg' || q.jenis === 'ganda') {
    q.pilihan = Array.from(m.pilihan, (p, i) => (p || '').trim().replace(new RegExp('^' + HURUF[i] + '\\s*[.)]\\s+', 'i'), ''));
    while (q.pilihan.length && !q.pilihan[q.pilihan.length - 1]) q.pilihan.pop(); // pilihan terakhir yang dikosongkan tidak dipakai
    const sama = q.pilihan.findIndex(p => p && rapi_(p) === rapi_(kunci)); // kunci ditulis sebagai isi jawabannya
    const huruf = /^[A-F]{2,6}$/.test(kunci) ? kunci.split('') : /^[A-F]\s*[.)]\s*\S{2,}/i.test(kunci) ? [kunci[0]] : [...kunci.matchAll(/(?:^|[^\p{L}\d])([A-F])(?![\p{L}\d])/giu)].map(x => x[1]);
    let k = [...new Set(huruf.map(h => HURUF.indexOf(h.toUpperCase())))].filter(i => i < q.pilihan.length).sort((a, b) => a - b);
    if (sama >= 0 && !/^[A-F]$/i.test(kunci)) k = [sama];
    if (q.jenis === 'ganda') q.jawab = k; else q.kunci = k.length === 1 ? k[0] : null;
    while (q.pilihan.length < 2) q.pilihan.push('');
  }
  if (q.jenis === 'bs') q.kunci = /^(b|true|ya)/i.test(kunci) ? 0 : /^(s|false|tidak)/i.test(kunci) ? 1 : null;
  if (q.jenis === 'isian') q.jawab = kunci.split(/\s*[;\n]\s*/).filter(Boolean);
  if (q.jenis === 'esai') q.jawab = kunci ? [kunci.slice(0, 3000)] : [];
  if (q.jenis === 'jodoh') {
    for (let i = 0; i < Math.max(m.kiri.length, m.kanan.length); i++) { const a = (m.kiri[i] || '').trim(), b = (m.kanan[i] || '').trim(); if (a || b) { q.pilihan.push(a); q.jawab.push(b); } }
    while (q.pilihan.length < 2) { q.pilihan.push(''); q.jawab.push(''); }
  }
  return q;
}
const isianBaru_ = jenis => ({ jenis: jenis, tanya: '', kisi: '', pilihan: [], kiri: [], kanan: [], kunci: '', gambar: [], gambarPilihan: [] });

/** Membaca template yang sudah diisi. Hasil: { materi, untuk, soal, kosong, pesan }; soal bergambar membawa data gambarnya di q.gambarBaru. */
async function bacaTemplate_(file, kabari = () => {}){
  await muatXlsx_();
  const RUSAK = 'File tidak bisa dibaca. Pakai template Word (.docx) atau Excel (.xlsx) dari aplikasi ini.';
  if (/\.doc$/i.test(file.name)) throw new Error('File ini Word lama (.doc). Buka di Word, pilih Simpan sebagai, lalu pilih jenis .docx.');
  const isi = new Uint8Array(await file.arrayBuffer()); let zip;
  try { zip = XLSX.CFB.read(isi, { type: 'array' }); } catch(e){ throw new Error(RUSAK); }
  const jalur = zip.FullPaths.map(x => x.replace(/^Root Entry\//, '')), ambil = nama => { const i = jalur.indexOf(nama); return i < 0 ? null : new Uint8Array(zip.FileIndex[i].content); };
  const h = ambil('word/document.xml') ? await bacaWord_(ambil, kabari) : bacaExcel_(isi, RUSAK);
  if (!h.ada) throw new Error('Tabel soal tidak ditemukan. Pakai template yang diunduh dari aplikasi ini.');
  h.untuk = Object.keys(UNTUK_SOAL).find(k => rapi_(UNTUK_SOAL[k][0]) === rapi_(h.untuk)) || '';
  h.materi = h.materi.trim().slice(0, 100);
  return h;
}
function bacaExcel_(isi, rusak){
  let wb; try { wb = XLSX.read(isi, { type: 'array' }); } catch(e){ throw new Error(rusak); }
  const h = { materi: '', untuk: '', soal: [], kosong: 0, pesan: [], ada: false };
  wb.SheetNames.forEach(nama => {
    const baris = XLSX.utils.sheet_to_json(wb.Sheets[nama], { header: 1, raw: false, defval: '', blankrows: false }).map(b => b.map(String)), jenis = jenisDari_(nama);
    if (/petunjuk/i.test(nama)) { baris.forEach(b => { if (rapi_(b[0]) === 'materi') h.materi = b[1] || ''; if (rapi_(b[0]) === 'untuk') h.untuk = b[1] || ''; }); return; }
    const k = baris.findIndex(b => b.some(x => /^(pertanyaan|pernyataan|petunjuk)$/i.test(x.trim())));
    if (!jenis || k < 0) return;
    const kepala = baris[k].map(x => x.trim()); h.ada = true;
    baris.slice(k + 1).forEach(b => {
      const m = isianBaru_(jenis);
      kepala.forEach((t, c) => {
        const v = b[c] || ''; let n;
        if (/^(pertanyaan|pernyataan|petunjuk)$/i.test(t)) m.tanya = v;
        else if (/^kisi/i.test(t)) m.kisi = v.trim();
        else if (/^(kunci|jawaban|pedoman)/i.test(t)) m.kunci = v;
        else if (/^[A-F]$/i.test(t)) m.pilihan[HURUF.indexOf(t.toUpperCase())] = v;
        else if ((n = t.match(/^pernyataan (\d)$/i))) m.kiri[n[1] - 1] = v;
        else if ((n = t.match(/^pasangan (\d)$/i))) m.kanan[n[1] - 1] = v;
      });
      tambahSoal_(h, m, soalDariIsian_(m));
    });
  });
  return h;
}
/** Soal yang seluruhnya kosong dilewati. */
function tambahSoal_(h, m, q){
  const kosong = !q.pertanyaan && !q.gambarBaru && !q.pilihan.concat(q.jawab).some(x => String(x).trim()) && !m.kunci.trim();
  if (kosong) h.kosong++; else h.soal.push(q);
  return !kosong;
}

const W_ = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', NAIK_ = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', n: 'ⁿ' },
  TURUN_ = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '−': '₋' };
/** Teks dan gambar di dalam satu sel atau paragraf Word: { teks, gambar: [{ rid, lebar (twip), potong }] } */
function isiWord_(akar){
  const gambar = [];
  const teks = n => {
    const nama = n.localName;
    if (nama === 't') {
      const v = n.parentNode.getElementsByTagNameNS(W_, 'vertAlign')[0], jenis = v && v.getAttributeNS(W_, 'val'), peta = jenis === 'superscript' ? NAIK_ : jenis === 'subscript' ? TURUN_ : null;
      return peta && [...n.textContent.trim()].every(h => peta[h]) ? [...n.textContent].map(h => peta[h] || h).join('') : n.textContent;
    }
    if (nama === 'tab') return n.parentNode.localName === 'r' ? '\t' : '';
    if (nama === 'br' || nama === 'cr') return '\n';
    if (nama === 'noBreakHyphen') return '-';
    if (/^(pPr|rPr|tblPr|tcPr|trPr|sectPr|del|moveFrom|instrText|Fallback)$/.test(nama)) return '';
    if (nama === 'inline' || nama === 'anchor') {
      const uk = [...n.children].find(x => x.localName === 'extent');
      [...n.getElementsByTagNameNS('*', 'blip')].forEach(b => {
        const rid = b.getAttribute('r:embed'), p = b.parentNode && [...b.parentNode.children].find(x => x.localName === 'srcRect'), s = k => p ? Math.max(0, (+p.getAttribute(k) || 0) / 100000) : 0;
        gambar.push({ rid: rid, lebar: uk ? +uk.getAttribute('cx') / 635 : 0, potong: [s('l'), s('t'), s('r'), s('b')] });
      });
      return [...n.getElementsByTagNameNS('*', 'txbxContent')].map(teks).join('');
    }
    if (nama === 'imagedata') { gambar.push({ rid: n.getAttribute('r:id'), lebar: 0, potong: [0, 0, 0, 0] }); return ''; }
    const isi = [...n.children].map(teks).join('');
    return nama === 'p' || nama === 'tr' ? isi + '\n' : nama === 'tc' && n !== akar ? isi.trim().replace(/\n/g, ' ') + (n.nextElementSibling ? ' | ' : '') : isi;
  };
  return { teks: teks(akar).replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(), gambar: gambar };
}
async function bacaWord_(ambil, kabari){
  const xml = b => new DOMParser().parseFromString(new TextDecoder().decode(b), 'application/xml'), dok = xml(ambil('word/document.xml')), rel = {};
  const r = ambil('word/_rels/document.xml.rels');
  if (r) [...xml(r).getElementsByTagName('*')].forEach(x => { if (x.localName === 'Relationship') rel[x.getAttribute('Id')] = x.getAttribute('Target'); });
  const h = { materi: '', untuk: '', soal: [], kosong: 0, pesan: [], ada: false }, daftar = []; let m = null;
  const tabelInduk = n => { for (n = n.parentNode; n; n = n.parentNode) if (n.localName === 'tbl') return n; return null; };
  // dibaca per baris, bukan per tabel: di Word, dua tabel yang bersentuhan menyatu menjadi satu
  [...dok.getElementsByTagNameNS(W_, 'tr')].filter(b => !tabelInduk(tabelInduk(b))).forEach(b => {
    const sel = [...b.getElementsByTagNameNS(W_, 'tc')].filter(c => { let n = c.parentNode; while (n.localName !== 'tr') n = n.parentNode; return n === b; }).map(isiWord_);
    if (!sel.length) return;
    const label = sel[0].teks.trim(), awal = label.split('\n')[0].trim(), kanan = sel.slice(1), teks = kanan.map(x => x.teks).filter(Boolean).join('\n'), gambar = kanan.flatMap(x => x.gambar); let c;
    if ((c = awal.match(/^soal\s*\d*\s*[·:.\-–—|]*\s*(.+)$/i)) && jenisDari_(c[1])) { m = isianBaru_(jenisDari_(c[1])); daftar.push(m); return; }
    if (!m) { if (/^materi$/i.test(awal)) h.materi = teks; if (/^untuk$/i.test(awal)) h.untuk = teks; return; }
    if (/^kisi/i.test(awal)) m.kisi = teks;
    else if (/^(pertanyaan|pernyataan|petunjuk)/i.test(awal)) { m.tanya = teks; m.gambar.push(...gambar); }
    else if (/^gambar/i.test(awal)) { m.gambar.push(...gambar); if (teks) m.tanya += '\n' + teks; }
    else if (/^[A-F]$/i.test(awal)) { const i = HURUF.indexOf(awal.toUpperCase()); m.pilihan[i] = teks; if (gambar.length) m.gambarPilihan.push([i, gambar[0]]); }
    else if (/^(kunci|jawaban|pedoman)/i.test(awal)) m.kunci = teks;
    else if ((c = awal.match(/^pasangan\s*(\d)$/i))) { m.kiri[c[1] - 1] = (kanan[0] || {}).teks || ''; m.kanan[c[1] - 1] = (kanan[1] || {}).teks || '';
      const g = (kanan[0] || { gambar: [] }).gambar[0]; if (g) { m.gambarPilihan.push(['Gambar ' + c[1], g]); if (!m.kiri[c[1] - 1]) m.kiri[c[1] - 1] = 'Gambar ' + c[1]; }
      if (kanan[1] && kanan[1].gambar.length) m.catatan = 'gambar di kolom pasangannya tidak ikut, tulis pasangannya dengan kata'; }
  });
  h.ada = daftar.length > 0;
  const berisi = daftar.filter(x => x.gambar.length || x.gambarPilihan.length).length; let ke = 0;
  for (const x of daftar) {
    let g = null; const gagal = [];
    if (x.gambar.length || x.gambarPilihan.length) {
      kabari(`Membaca gambar ${++ke} dari ${berisi}`);
      const buka = async a => {
        let t = rel[a.rid]; const d = t && ambil(t[0] === '/' ? t.slice(1) : 'word/' + t.replace(/^\.\//, ''));
        const c = d && await gambarWord_(d, t, a.potong); if (!c) gagal.push(1); return c && { c: c, lebar: a.lebar };
      };
      const utama = [], pilihan = [];
      for (const a of x.gambar) { const c = await buka(a); if (c) utama.push(c); }
      for (const [i, a] of x.gambarPilihan) { const c = await buka(a); if (c) { pilihan.push([typeof i === 'number' ? HURUF[i] : i, c]); if (typeof i === 'number' && !x.pilihan[i]) x.pilihan[i] = 'Gambar ' + HURUF[i]; } }
      if (utama.length || pilihan.length) g = await susunGambar_(utama, pilihan);
    }
    const q = soalDariIsian_(x);
    if (g) { q.gambarBaru = g.data; q.lebar = g.lebar; }
    if (gagal.length) x.catatan = 'gambarnya tidak bisa dibaca, tambahkan lagi lewat tombol + Gambar';
    if (tambahSoal_(h, x, q) && x.catatan) h.pesan.push([h.soal.length - 1, x.catatan]);
  }
  return h;
}
/** Gambar dari Word menjadi kanvas, sudah dipotong seperti di Word. null bila jenisnya tidak bisa dibuka browser (mis. WMF). */
async function gambarWord_(isi, nama, potong){
  const jenis = { jpg: 'jpeg', jpe: 'jpeg', jfif: 'jpeg', svg: 'svg+xml' }, x = nama.split('.').pop().toLowerCase(), url = URL.createObjectURL(new Blob([isi], { type: 'image/' + (jenis[x] || x) }));
  try {
    const img = new Image(); img.src = url; await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight, [l, t, r, b] = potong, w = W * (1 - l - r), h = H * (1 - t - b); if (!(w >= 1 && h >= 1)) return null;
    const s = Math.min(1, 1600 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(img, W * l, H * t, w, h, 0, 0, c.width, c.height);
    return c;
  } catch(e){ return null; } finally { URL.revokeObjectURL(url); }
}
/** Satu soal hanya punya satu gambar, jadi beberapa gambar disatukan: gambar soal berjajar di atas, gambar pilihan berlabel huruf di bawahnya. */
async function susunGambar_(utama, pilihan){
  const persen = x => x ? Math.max(20, Math.min(100, Math.round(x / LEBAR_KOTAK_SOAL * 20) * 5)) : 100;
  let kanvas = utama.length ? utama[0].c : null, lebar = pilihan.length ? 100 : persen(utama.reduce((a, x) => a + x.lebar, 0));
  if (utama.length > 1 || pilihan.length) {
    const LEBAR = 1000, SELA = 20, baris = [], jajar = (isi, tinggiMaks) => { // tinggi baris disamakan supaya lebarnya pas
      const t = Math.min(tinggiMaks, (LEBAR - SELA * (isi.length + 1)) / isi.reduce((a, x) => a + x.c.width / x.c.height, 0));
      baris.push({ isi: isi, t: t, label: isi[0].label ? 44 : 0 });
    };
    if (utama.length) jajar(utama, 700);
    for (let i = 0; i < pilihan.length; i += 2) jajar(pilihan.slice(i, i + 2).map(([l, x]) => ({ c: x.c, label: l })), 420);
    kanvas = document.createElement('canvas'); kanvas.width = LEBAR; kanvas.height = Math.round(baris.reduce((a, b) => a + b.t + b.label + SELA, SELA));
    const k = kanvas.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, kanvas.width, kanvas.height); k.fillStyle = '#111'; k.font = 'bold 34px sans-serif';
    let y = SELA;
    baris.forEach(b => {
      const petak = b.label ? (LEBAR - SELA) / 2 : 0; let x = b.label ? SELA : (LEBAR - b.isi.reduce((a, g) => a + g.c.width / g.c.height * b.t, 0) - SELA * (b.isi.length - 1)) / 2;
      b.isi.forEach(g => {
        let w = g.c.width / g.c.height * b.t, t = b.t; if (petak && w > petak - SELA) { t *= (petak - SELA) / w; w = petak - SELA; }
        if (g.label) k.fillText(g.label, x, y + 34);
        k.drawImage(g.c, x, y + b.label, w, t); x += petak || w + SELA;
      });
      y += b.t + b.label + SELA;
    });
  }
  return { data: await kecilkanGambar_(await new Promise(ok => kanvas.toBlob(ok, 'image/png'))), lebar: lebar };
}
