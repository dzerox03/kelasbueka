const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), XLSX = require('xlsx');
const { siapkanDatabase, jalankanSql, q, rpc, nyalakan, matikan, buka } = require('./alat');
const SQL = '../database/kelas-bu-eka.sql', SISWA = ['siswa', '3000000101', 'siswa123'], GURU = ['guru', 'guru', 'guru1234'];
const tunggu = (p, ms) => p.waitForTimeout(ms), teks = (p, s) => p.innerText(s || '#main');
const ke = async (p, t) => { await p.evaluate(t => go(t), t); await tunggu(p, 700); };

const uji = {
  async 'hak akses'() {
    const tabel = await q("select relname, relrowsecurity r, has_table_privilege('anon', oid, 'select,insert,update,delete') a from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'");
    assert.deepStrictEqual(tabel.filter(t => !t.r || t.a).map(t => t.relname), [], 'tabel terbuka');
    const fungsi = await q("select proname from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('anon', oid, 'execute') and (left(proname, 1) = '_' or proname in ('ekspor_semua', 'reset_demo', 'izin_berkas', 'kumpul_file', 'kumpul_drive'))");
    assert.deepStrictEqual(fungsi, [], 'fungsi dalam terbuka');
  },

  async 'hemat kuota'() {
    const masuk = async (r, u, k) => (await rpc('login', { p_peran: r, p_user: u, p_sandi: k })).token, g = await masuk(...GURU), g2 = await masuk('guru', 'guru2', 'guru1234'), w = await masuk(...SISWA);
    const hemat = (t, apa, data, tanda) => rpc('baca_hemat', { p_token: t, p_apa: apa, p_data: data || {}, p_tanda: tanda || {} }), kelas = (await q("select id from kelas where nama = 'XI Contoh 1'"))[0].id;
    const urut = x => [...x].map(y => JSON.stringify(y)).sort(), satukan = d => { const h = {}; for (const k in d) { const n = k.split('|')[0]; h[n] = Array.isArray(d[k]) ? (h[n] || []).concat(d[k]) : d[k]; } return h; };
    // isinya sama persis dengan fungsi lama, dan pengambilan kedua hampir kosong
    for (const [t, lama] of [[g, await rpc('data_guru_semester', { p_token: g, p_semester: '2026-1' }).then(x => x.data)], [w, await rpc('data_siswa', { p_token: w })]]) {
      const r = await hemat(t, 'data', { semester: '2026-1' }), d = satukan(r.data);
      lama.Tanya = await rpc('data_tanya', { p_token: t }); lama.Susulan = await rpc('data_susulan', { p_token: t }); lama.RekapManual = await rpc('data_rekap_manual', { p_token: t }); delete lama.Jam; delete d.Jam;
      assert.deepStrictEqual(Object.keys(d).sort(), Object.keys(lama).sort()); for (const k in lama) Array.isArray(lama[k]) ? assert.deepStrictEqual(urut(d[k]), urut(lama[k]), k) : assert.deepStrictEqual(d[k], lama[k], k);
      assert(JSON.stringify(await hemat(t, 'data', { semester: '2026-1' }, r.tanda)).length < 700, 'data yang sama dikirim ulang');
    }
    // satu nilai berubah: hanya kiriman tugas itu; tugas dihapus: kuncinya disebut
    const awal = await hemat(g, 'data', { semester: '2026-1' }), k = (await q("select c.id, id_tugas from kumpul c join tugas t on t.id = c.id_tugas where judul = 'Tugas 16 kelas 1' limit 1"))[0], besar = r => Object.keys(r.data).filter(n => r.tanda[n]);
    await q('update kumpul set nilai = 91 where id = $1', [k.id]); assert.deepStrictEqual(besar(await hemat(g, 'data', { semester: '2026-1' }, awal.tanda)), ['Kumpul|' + k.id_tugas]); await q('update kumpul set nilai = null where id = $1', [k.id]);
    assert.deepStrictEqual((await hemat(g, 'data', { semester: '2026-1' }, { 'Kumpul|hilang': 'x' })).hapus, ['Kumpul|hilang']);
    // hak akses tetap sama
    await assert.rejects(hemat('salah', 'data'), /SESI_HABIS/); await assert.rejects(hemat(g2, 'foto', { kelas })); await assert.rejects(hemat(g2, 'game', { kelas })); await assert.rejects(hemat(w, 'foto', { kelas }), /ditolak/); await assert.rejects(hemat(w, 'online'), /ditolak/); await assert.rejects(hemat(w, 'bank'), /ditolak/); await assert.rejects(hemat(g, 'lain'), /tidak dikenal/);
    // di aplikasi: foto dan siswa online, perubahan dari tempat lain terlihat, dan sesudah keluar tidak ada salinan yang tertinggal
    await q("update siswa set foto = 'data:image/webp;base64,' || repeat('AAAA', 5000) where nis = '3000000101'"); await rpc('detak_siswa', { p_token: w });
    const { p, galat, tutup } = await buka(...GURU), terima = []; p.on('response', async r => { if (/baca_hemat/.test(r.url())) terima.push((await r.body().catch(() => '')).length); });
    assert.strictEqual(await p.evaluate(() => S.tanpaHemat), false); await p.evaluate(() => API.siswaOnline(S.user.token)); assert.deepStrictEqual(await p.evaluate(() => API.siswaOnline(S.user.token).then(l => l.map(x => [x.nama, x.kelas, x.online]))), [['Siswa Contoh 1-1', 'XI Contoh 1', true]]);
    const foto = () => p.evaluate(k => API.fotoKelas(S.user.token, k).then(f => Object.values(f).map(x => x.length)), kelas); assert.deepStrictEqual(await foto(), [20023]); await tunggu(p, 300); terima.length = 0; assert.deepStrictEqual(await foto(), [20023]); await tunggu(p, 200); assert(terima[0] < 100, 'foto diunduh lagi: ' + terima);
    await q("update siswa set foto = '' where nis = '3000000101'"); assert.deepStrictEqual(await foto(), []);
    await q("update siswa set nama = 'Nama Baru' where nis = '3000000102'"); await ke(p, 'beranda'); assert(await p.evaluate(() => ST.rowsMentah('Siswa').some(x => x.nama === 'Nama Baru'))); await q("update siswa set nama = 'Siswa Contoh 1-2' where nis = '3000000102'");
    await p.evaluate(() => keluar(true)); await tunggu(p, 500); assert.strictEqual(await p.evaluate(() => new Promise(ok => { const b = indexedDB.open('kelas-bu-eka', 1); b.onsuccess = () => { const x = b.result.transaction('data').objectStore('data').count(); x.onsuccess = () => ok(x.result); }; })), 0, 'salinan data tertinggal sesudah keluar');
    assert.deepStrictEqual(galat, []); await tutup();
    // aplikasi baru dengan database lama tetap berjalan
    await q('alter function baca_hemat(text, text, jsonb, jsonb) rename to baca_hemat_x');
    try { for (const a of [GURU, SISWA]) { const x = await buka(...a); await ke(x.p, 'nilai'); await ke(x.p, 'beranda'); assert.strictEqual(await x.p.evaluate(() => S.tanpaHemat), true); assert((await teks(x.p)).length > 100); assert.deepStrictEqual(x.galat.filter(y => !/status of 400/.test(y)), []); await x.tutup(); } }
    finally { await q('alter function baca_hemat_x(text, text, jsonb, jsonb) rename to baca_hemat'); }
  },

  async 'semua menu'() {
    await Promise.all([[GURU], [SISWA], [GURU, '2027-01-05T09:00:00+07:00']].map(async ([akun, jam]) => {
      const { p, galat, tutup } = await buka(...akun, jam), menu = await p.$$eval('#nav button[data-tab]', l => l.map(b => b.dataset.tab));
      assert(menu.length >= 8, 'menu ' + akun[0] + ' hanya ' + menu.length);
      for (const t of menu) {
        await ke(p, t);
        const x = await p.evaluate(() => ({ lebih: document.documentElement.scrollWidth - innerWidth, isi: document.querySelector('#main').innerText.length }));
        assert.deepStrictEqual(galat, [], `menu ${t} (${akun[0]})`);
        assert(x.lebih <= 0, `menu ${t} (${akun[0]}) melebar ${x.lebih} piksel`);
        assert(x.isi > 40, `menu ${t} (${akun[0]}) kosong`);
      }
      await tutup();
    }));
  },

  async 'jadwal semester baru'() {
    const { p, tutup } = await buka(...GURU, '2027-01-05T09:00:00+07:00');
    await p.click('button:has-text("Salin jadwal")'); await p.waitForSelector('text=2 jadwal disalin');
    assert.strictEqual((await q("select count(*)::int n from jadwal where semester = '2026-2'"))[0].n, 2);
    await tunggu(p, 500); assert(!/masih kosong/.test(await teks(p)));
    await tutup();
  },

  async 'daftar tugas guru'() {
    const { p, galat, tutup } = await buka(...GURU); await ke(p, 'tugas');
    assert.strictEqual(await p.locator('#daftarTugas > .card').count(), 15);
    assert(/Pantau|Nilai/.test(await teks(p, '#daftarTugas > .card >> nth=0')), 'yang perlu dinilai tidak di atas');
    await p.fill('#tCari', '13 kelas 2'); assert.strictEqual(await p.locator('#daftarTugas > .card').count(), 1);
    await p.click('#daftarTugas summary'); assert(await p.locator('#daftarTugas button:visible').count() > 2);
    await p.fill('#tCari', ''); await p.click('#tStatus button:has-text("Selesai")'); assert(await p.locator('#daftarTugas > details').count() === 15);
    await p.click('text=/Tampilkan \\d+ lagi/'); assert(await p.locator('#daftarTugas > details').count() > 15);
    assert.deepStrictEqual(galat, []); await tutup();
  },

  async 'tugas siswa: terlewat dan foto'() {
    const { p, galat, tutup } = await buka(...SISWA);
    assert(/\d+ tugas terlewat/.test(await teks(p, '#kTerlewat')), 'tugas terlewat tidak disebut');
    assert(!/Semua tugas sudah dikirim/.test(await teks(p)));
    await p.click('#kTerlewat button'); await tunggu(p, 500);
    const id = await p.evaluate(() => S.sdata.tugas.find(t => t.jenis === 'unggah' && !t.sudah && statusSiswa_(t) === 'belum').id);
    await p.evaluate(id => act.bukaTugas(id), id); await p.waitForSelector('#dr_' + id, { state: 'attached' });
    await p.evaluate(() => { API.kirimTugas = async (t, id, f) => { const b = new Uint8Array(await f.arrayBuffer()); window.kiriman = { nama: f.name, jenis: f.type, isi: btoa(b.reduce((a, x) => a + String.fromCharCode(x), '')) }; }; });
    await p.evaluate(async id => {
      const d = new DataTransfer();
      for (const [l, t] of [[3000, 4000], [2400, 1200]]) { const c = document.createElement('canvas'); c.width = l; c.height = t; const x = c.getContext('2d'); x.fillStyle = '#fc0'; x.fillRect(0, 0, l, t); x.fillStyle = '#024'; x.fillRect(l / 4, t / 4, l / 2, t / 2);
        d.items.add(new File([await new Promise(r => c.toBlob(r, 'image/png'))], l + '.png', { type: 'image/png' })); }
      const inp = document.querySelector(`#dr_${id} input`); inp.files = d.files; inp.dispatchEvent(new Event('change'));
    }, id);
    await p.waitForSelector('.foto-kirim > div:nth-child(2)'); await p.click('#kb_' + id); await p.waitForFunction(() => window.kiriman);
    const k = await p.evaluate(() => window.kiriman), pdf = Buffer.from(k.isi, 'base64'), s = pdf.toString('latin1');
    if (process.env.SIMPAN) fs.writeFileSync(process.env.SIMPAN, pdf);
    assert.strictEqual(k.jenis, 'application/pdf'); assert(/\(2 halaman\)\.pdf$/.test(k.nama), k.nama);
    assert(s.startsWith('%PDF-1.4') && s.trimEnd().endsWith('%%EOF') && /\/Count 2/.test(s) && /\/Width 1350\/Height 1800/.test(s), 'PDF salah');
    s.match(/^\d{10} 00000 n/gm).forEach((x, i) => assert(s.slice(+x.slice(0, 10)).startsWith(i + 1 + ' 0 obj'), 'daftar isi PDF salah'));
    assert.deepStrictEqual(galat, []); await tutup();
  },

  async 'ujian terkunci'() {
    const id = (await q("insert into tugas (id_kelas, judul, tenggat, jenis, kategori, durasi, pantau, batas_keluar) select id, 'Ulangan', now() + interval '2 hours', 'kuis', 'UH', 30, true, 1 from kelas where nama = 'XI Contoh 1' returning id"))[0].id;
    await q("insert into soal (id_tugas, nomor, pertanyaan, pilihan, kunci) select $1, n, 'Soal ' || n, '[\"A1\",\"B1\",\"C1\",\"D1\"]', 1 from generate_series(1, 5) n", [id]);
    const { p, galat, tutup } = await buka(...SISWA, new Date().toISOString());
    await p.waitForFunction(id => S.sdata && S.sdata.tugas.some(t => t.id === id), id);
    p.evaluate(id => { act.kerjakanKuis(id); }, id); await p.waitForSelector('#dlg:not([hidden])');
    assert(/Layar dijaga tetap menyala/.test(await teks(p, '#dlg')));
    await p.click('#mOk'); await p.waitForSelector('body.uj-aktif'); await tunggu(p, 500);
    assert(await p.evaluate(() => jumlahKunciLayar) >= 1, 'layar tidak dijaga menyala');
    const pindah = h => p.evaluate(h => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await pindah(true); await tunggu(p, 800); await pindah(false);
    await p.waitForSelector('text=layar HP mati');
    assert.strictEqual((await q('select terkunci from kuis_mulai where id_tugas = $1', [id]))[0].terkunci, true);
    assert.deepStrictEqual(galat, []); await tutup();
  },

  async 'atur waktu, token, dan aktifkan soal'() {
    const jam = new Date().toISOString(), lokal = ms => new Date(Date.now() + ms + 7 * 36e5).toISOString().slice(0, 16), baris = async () => (await q("select * from tugas where judul = 'Ulangan bertoken'"))[0];
    const g = await buka(...GURU, jam), p = g.p, simpan = async h => { await p.click('#mOk'); await p.waitForSelector('text=' + h); await tunggu(p, 500); };
    // guru menyiapkan soal dulu, dengan token otomatis, tanpa diacak
    await ke(p, 'tugas'); await p.evaluate(() => { act.buatSoal(); }); await p.waitForSelector('#buatSoal'); await p.evaluate(() => act.bsUntuk('uh')); await p.fill('#bsMateri', 'Virus'); await p.fill('#bsn_pg', '6');
    await p.evaluate(() => { act.buatTemplate(); }); await p.waitForSelector('#sq_5');
    for (let i = 0; i < 6; i++) { await p.fill(`#sq_${i}`, 'Nomor ' + (i + 1)); for (let j = 0; j < 5; j++) await p.fill(`#sp_${i}_${j}`, 'P' + j); await p.check(`input[name=kunci_${i}][value="1"]`); }
    await p.evaluate(() => { act.bagikanSoal(); }); await p.fill('#bJudul', 'Ulangan bertoken'); await p.selectOption('#bSaat', 'nanti'); await p.selectOption('#bAcak', ''); await p.selectOption('#bPakai', 'auto');
    const token = await p.inputValue('#bToken'); assert(/^[A-Z2-9]{6}$/.test(token), token); assert(!await p.isVisible('#bTutup')); await simpan('belum aktif');
    let t = await baris(); assert.deepStrictEqual([t.aktif, t.token, t.acak, t.buka], [false, token, false, null]);
    const s = await rpc('login', { p_peran: 'siswa', p_user: SISWA[1], p_sandi: SISWA[2] }), data = () => rpc('data_siswa', { p_token: s.token }), mulai = kode => rpc('mulai_kuis', Object.assign({ p_token: s.token, p_tugas: t.id }, kode ? { p_kode: kode } : {}));
    assert(!JSON.stringify(await data()).includes('Ulangan bertoken'), 'soal yang belum aktif terlihat siswa'); await assert.rejects(mulai(token), /belum diaktifkan/);
    // diaktifkan pada hari dan jam tertentu
    const kartu = '#daftarTugas .item:has-text("Ulangan bertoken") '; await p.fill('#tCari', 'bertoken'); await p.click(kartu + 'button:text-is("Aktifkan")');
    await p.selectOption('#kSaat', 'jadwal'); await p.fill('#kDurasi', '30'); await p.fill('#kBuka', lokal(36e5)); await p.dispatchEvent('#kBuka', 'change'); assert.strictEqual(await p.inputValue('#kTutup'), lokal(36e5 + 30 * 6e4));
    await p.fill('#kTutup', lokal(18e5)); await p.dispatchEvent('#kTutup', 'change'); assert(/harus sesudah/.test(await teks(p, '#kRingkas'))); await p.click('#mOk'); await tunggu(p, 400); assert(await p.isVisible('#kTutup'), 'waktu terbalik diterima');
    await p.fill('#kTutup', lokal(72e5)); await p.dispatchEvent('#kTutup', 'change'); await simpan('Soal diaktifkan'); t = await baris(); assert(t.aktif && t.buka > new Date() && t.tenggat > t.buka && t.durasi === 30);
    let d = await data(); assert(!JSON.stringify(d).includes(token), 'token terkirim ke siswa'); assert(d.Tugas.some(x => x.id === t.id && x.pakaiToken === 'true') && !d.Soal.some(x => x.idTugas === t.id)); await assert.rejects(mulai(token), /baru dibuka/);
    const w = await buka(...SISWA, jam), sp = w.p, k = `#tg_${t.id} `; await sp.evaluate(id => act.bukaTugas(id), t.id); await sp.waitForSelector(k); assert(await sp.isDisabled(k + 'button[data-buka]')); assert(/Dibuka .* Ditutup/.test(await teks(sp, k)));
    // tombolnya hidup sendiri saat waktunya tiba; tokennya harus benar
    await q("update tugas set buka = now() - interval '1 minute' where id = $1", [t.id]); await sp.evaluate(() => { document.querySelector('[data-buka]').dataset.buka = Date.now() - 1; }); await tunggu(sp, 1300);
    await sp.click(k + 'button:has-text("Mulai kuis")'); await sp.fill('#tkSiswa', 'SALAH1'); await sp.click('#mOk'); await sp.waitForSelector('text=Tokennya belum benar'); assert.strictEqual((await q('select 1 from kuis_mulai where id_tugas = $1', [t.id])).length, 0);
    await sp.fill('#tkSiswa', token.toLowerCase()); await sp.click('#mOk'); await sp.waitForSelector('#kuisIsi >> text=Nomor 1');
    assert.deepStrictEqual(await sp.evaluate(() => S.kuis.urut.map(x => x.pertanyaan)), [1, 2, 3, 4, 5, 6].map(n => 'Nomor ' + n), 'soal tetap diacak');
    await assert.rejects(q("select _atur_soal(t, '{\"aktif\": false}') from tugas t where id = $1", [t.id]), /tidak bisa dinonaktifkan/);
    // lewat waktunya: siswa lain tidak bisa mulai
    await q("update tugas set tenggat = now() - interval '3 minutes', buka = now() - interval '1 hour' where id = $1", [t.id]);
    const s2 = await rpc('login', { p_peran: 'siswa', p_user: '3000000102', p_sandi: 'siswa123' }); await assert.rejects(rpc('mulai_kuis', { p_token: s2.token, p_tugas: t.id, p_kode: token }), /sudah ditutup/);
    // latihan: token, lama mengerjakan, dan waktu tutup
    const l = (await q("insert into tugas (id_kelas, judul, tenggat, jenis, durasi, token, tutup) select id_kelas, 'Latihan bertoken', now(), 'latihan', 1, 'SEL123', now() + interval '1 hour' from tugas where id = $1 returning id", [t.id]))[0].id;
    await q("insert into soal (id_tugas, nomor, pertanyaan, pilihan, kunci) select $1, n, 'Lat ' || n, '[\"A1\",\"B1\"]', 1 from generate_series(1, 3) n", [l]);
    d = await data(); assert(!d.Soal.some(x => x.idTugas === l) && !JSON.stringify(d).includes('SEL123')); await assert.rejects(rpc('buka_latihan', { p_token: s.token, p_tugas: l, p_kode: 'X' }), /belum benar/); await w.tutup();
    const z = await buka(...SISWA, jam); await ke(z.p, 'materi'); await z.p.click(`button[onclick*="mulaiLatihan('${l}')"]`); await z.p.fill('#tkSiswa', 'sel123'); await z.p.click('#mOk'); await z.p.waitForSelector('#latJam');
    await z.p.evaluate(() => { S.lat.akhir = Date.now() - 1; }); await z.p.waitForSelector('text=Latihan selesai');
    await q("update tugas set tutup = now() - interval '1 minute' where id = $1", [l]); await ke(z.p, 'beranda'); await ke(z.p, 'materi'); assert(/Sudah lewat waktunya/.test(await teks(z.p))); assert(!(await data()).Soal.some(x => x.idTugas === l));
    // aplikasi versi lama yang belum mengirim pengaturan ini tidak mengubahnya
    const gt = await rpc('login', { p_peran: 'guru', p_user: 'guru', p_sandi: 'guru1234' }); await rpc('ubah_tugas', { p_token: gt.token, p_tugas: l, p_data: { judul: 'Latihan bertoken', jenis: 'latihan', tenggat: jam } });
    assert.strictEqual((await q('select token from tugas where id = $1', [l]))[0].token, 'SEL123');
    assert.deepStrictEqual([...g.galat, ...z.galat, ...w.galat].filter(x => !/status of 400/.test(x)), []); await z.tutup(); await g.tutup();
    await q('delete from tugas where id = any($1)', [[t.id, l]]);
  },

  async 'detektif patogen: main bersama'() {
    const nis = [1, 2, 3, 4, 5, 6].map(n => '300000010' + n), sesi = await Promise.all(nis.map(n => rpc('login', { p_peran: 'siswa', p_user: n, p_sandi: 'siswa123' })));
    const tuan = await buka(...SISWA), p = tuan.p; await ke(p, 'game'); await p.click('.petak:has-text("Detektif Patogen")'); await p.click('text=Buat ruang baru'); await p.waitForSelector('#ptLobi');
    const kode = (await teks(p, '.pt-kodebesar')).trim(); assert(/^[A-Z0-9]{5}$/.test(kode), kode); assert(/Tunggu 3 pemain lagi/.test(await teks(p)));
    // teman kedua masuk lewat tautan undangan, sisanya lewat fungsi database
    const teman = await buka('siswa', nis[1], 'siswa123'), t = teman.p; await t.evaluate(k => { location.hash = '#patogen=' + k; }, kode); await t.waitForSelector('#ptKode'); assert.strictEqual(await t.inputValue('#ptKode'), kode);
    await t.click('.pt-kode .btn'); await t.waitForSelector('text=memulai permainan');
    const main_ = [2, 3, 4, 5], aksi = (i, a, d) => rpc('pato_aksi', { p_token: sesi[i].token, p_kode: kode, p_aksi: a, p_data: d || {} }), lihat = i => rpc('pato_sinkron', { p_token: sesi[i].token, p_kode: kode });
    await assert.rejects(rpc('pato_gabung', { p_token: sesi[2].token, p_kode: 'XXXXX' }), /tidak ditemukan/); for (const i of main_) await rpc('pato_gabung', { p_token: sesi[i].token, p_kode: kode.toLowerCase() });
    await assert.rejects(aksi(2, 'mulai'), /Hanya pembuat ruang/); await p.click('text=Mulai permainan'); await p.waitForSelector('#ptKanvas'); await t.waitForSelector('#ptKanvas');
    const semua = async () => Promise.all(sesi.map((_, i) => lihat(i))), id = (await q('select id from pato_ruang where kode = $1', [kode]))[0].id, set = (k, i) => q(`update pato_main set ${k} where id_ruang = $1 and id_siswa = (select id from siswa where nis = $2)`, [id, nis[i]]);
    let s = await semua(); const peran = s.map(x => x.saya.peran), pato = peran.indexOf('patogen'), det = peran.indexOf('detektif'), sel = peran.map((x, i) => x === 'sel' ? i : -1).filter(i => i >= 0);
    assert.deepStrictEqual(peran.slice().sort(), ['detektif', 'patogen', 'sel', 'sel', 'sel', 'sel']); s.forEach(x => assert.deepStrictEqual(x.pemain.filter(y => y.p).map(y => y.n), [x.n], 'peran orang lain terkirim'));
    const no = s.map(x => x.n), korban = sel[0], saksi = sel[1]; await tunggu(p, 300); assert.strictEqual(await p.locator('.pt-tugas').count(), 1);
    // kuis satu tugas dikerjakan di layar pembuat ruang
    if (pato !== 0) { await p.click('text="Mulai"'); await p.evaluate(() => { const o = ORGANEL[S.game.st.saya.tugas[0].t]; S.game.p.x = o.x; S.game.p.y = o.y; }); await p.click('.pt-btn.tugas');
      for (let k = 0; k < 2; k++) { await p.waitForFunction(() => S.game.kuis && S.game.kuis.q); await p.click(`.im-jawab >> nth=${await p.evaluate(() => S.game.kuis.q.b)}`); await tunggu(p, 400); } await p.waitForFunction(() => S.game.st.saya.tugas[0].ok); }
    await assert.rejects(aksi(pato, 'infeksi', { n: no[korban] }), /Belum siap/); await set("siap = now()", pato); await assert.rejects(aksi(saksi, 'infeksi', { n: no[korban] }), /ditolak/);
    // letak pemain di layar terus dikirim, jadi patogen didekatkan ke korban
    const letak = (await lihat(pato)).pemain.find(x => x.n === no[korban]), k = await aksi(pato, 'infeksi', { n: no[korban], ronde: 1, x: letak.x, y: letak.y, di: -1 }); assert.strictEqual(k.mayat.length, 1);
    assert(!(await lihat(korban)).saya.hidup); const awam = (await lihat(saksi)).pemain.find(x => x.n === no[korban]); assert(awam.h && awam.x === undefined, 'korban diumumkan sebelum rapat');
    await assert.rejects(aksi(korban, 'lapor', { n: no[korban] }), /ditolak/); await aksi(saksi, 'lapor', { n: no[korban], ronde: 1, x: letak.x, y: letak.y, di: -1 });
    await p.waitForSelector('.pt-rapat'); await t.waitForSelector('.pt-rapat');
    const rapatSaksi = (await lihat(saksi)).rapat; assert.strictEqual(rapatSaksi.kasus, undefined, 'kunci diagnosis bocor sebelum dijawab'); assert.strictEqual(rapatSaksi.ciri.length, 3, 'petunjuk diagnosis tidak terkirim');
    const kasus = (await q("select (data->'rapat'->>'kasus')::int k from pato_ruang where id = $1", [id]))[0].k;
    const jawabSaksi = await aksi(saksi, 'diagnosis', { n: kasus }); assert.strictEqual(jawabSaksi.saya.temuan.length, 1); assert.strictEqual(jawabSaksi.rapat.kasus, kasus);
    assert.strictEqual((await aksi(pato, 'diagnosis', { n: kasus })).saya.temuan.length, 0);
    await assert.rejects(aksi(korban, 'pesan', { isi: 'Hantu' }), /gugur/); await assert.rejects(aksi(saksi, 'suara', { n: 0 }), /Diskusikan dulu/); await aksi(saksi, 'pesan', { isi: '<img src=x onerror=alert(1)> buktinya' });
    await p.click('.pt-tab [data-t=diskusi]'); await p.waitForSelector('#ptChat >> text=<img src=x'); if (korban !== 0) { await p.fill('#ptPesan', 'Aku di ribosom'); await p.click('.pt-kirim .btn'); await t.waitForFunction(() => /Aku di ribosom/.test(document.querySelector('#ptChat').textContent)); }
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rapat melebar');
    await q("update pato_ruang set mulai = now() - interval '30 seconds' where id = $1", [id]); for (let i = 0; i < 6; i++) if (i !== korban) await aksi(i, 'suara', { n: i === pato ? no[saksi] : no[pato] });
    let r = await lihat(saksi); assert.deepStrictEqual([r.fase, r.hasil.n, r.hasil.pato], ['hasil', no[pato], true]); await q('update pato_ruang set sampai = now() where id = $1', [id]);
    r = await lihat(saksi); assert.deepStrictEqual([r.fase, r.akhir.menang], ['selesai', 'sel']); await p.waitForSelector('text=Peran sebenarnya'); await tunggu(p, 500);
    const skor = (await q("select terbaik from skor_game g join siswa x on x.id = g.id_siswa where x.nis = $1 and game = 'patogen'", [nis[0]]))[0]; assert.strictEqual(skor.terbaik, (await lihat(0)).saya.skor);
    // main lagi: semua kuis selesai, dan patogen yang terputus dianggap keluar
    await p.click('text=Main lagi dengan ruang ini'); await t.waitForSelector('#ptLobi'); await p.click('text=Mulai permainan'); await p.waitForSelector('#ptKanvas'); s = await semua(); const pato2 = s.findIndex(x => x.saya.peran === 'patogen');
    await q("update pato_main set terakhir = now() - interval '2 minutes' where id_ruang = $1 and peran = 'patogen'", [id]); await q("update pato_main set tugas = '[{\"t\": 0, \"ok\": true}]' where id_ruang = $1 and id_siswa <> (select id from siswa where nis = $2)", [id, nis[(pato2 + 1) % 6]]);
    const akhir = (pato2 + 1) % 6; for (const x of s[akhir].saya.tugas) { await set('tugas_di = null', akhir); await aksi(akhir, 'tugas', { t: x.t }); } assert.strictEqual((await lihat(akhir)).fase, 'selesai');
    // guru kelas ini bisa membaca diskusinya, guru lain dan siswa tidak
    const g = await rpc('login', { p_peran: 'guru', p_user: 'guru', p_sandi: 'guru1234' }), g2 = await rpc('login', { p_peran: 'guru', p_user: 'guru2', p_sandi: 'guru1234' });
    assert(JSON.stringify(await rpc('pato_guru', { p_token: g.token })).includes('buktinya')); assert.deepStrictEqual(await rpc('pato_guru', { p_token: g2.token }), []); await assert.rejects(rpc('pato_guru', { p_token: sesi[0].token }), /ditolak/);
    assert.deepStrictEqual([...tuan.galat, ...teman.galat], []); await tuan.tutup(); await teman.tutup();
  },

  async 'game per kelas dan paket game'() {
    const lebar = async (p, h) => assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), h + ' melebar'), foto = async (p, n) => process.env.FOTO && p.screenshot({ path: process.env.FOTO + n + '.png' });
    const gid = (await q("select id from guru where username = 'guru'"))[0].id, isi = (jenis, t, pilihan, kunci, jawab, gambar = '') => q("insert into bank_soal (id_guru, topik, jenis, pertanyaan, pilihan, kunci, jawab, gambar, tanda) values ($1, 'Bab Sel', $2, $3, $4, $5, $6, $7, md5($3))", [gid, jenis, t, JSON.stringify(pilihan), kunci, JSON.stringify(jawab), gambar]);
    for (const [t, ...p] of [['Organel tempat respirasi sel?', 'Mitokondria', 'Ribosom', 'Vakuola', 'Lisosom'], ['Organel pembuat protein?', 'Ribosom', 'Lisosom', 'Vakuola', 'Semua jawaban benar'], ['Pusat pengatur kegiatan sel?', 'Nukleus', 'Membran', 'Vakuola'], ['Organel pencerna zat sisa?', 'Lisosom', 'Ribosom', 'Sentriol'], ['Zat hijau pada daun?', 'Klorofil', 'Melanin', 'Karoten']]) await isi('pg', t, p, 0, []);
    await isi('isian', 'Kumpulan sel sejenis disebut?', [], -1, ['Jaringan', 'jaringan']); await isi('bs', 'Sel hewan mempunyai dinding sel', ['Benar', 'Salah'], 1, []);
    await isi('pg', 'Merujuk pilihan lain?', ['Satu', 'Dua', 'Semua benar'], 2, []); await isi('esai', 'Jelaskan sel', [], -1, ['x']); await isi('pg', 'Perhatikan gambar', ['A', 'B', 'C'], 0, [], 'abc');

    // guru: paket dari bank soal, satu kumpulan soal untuk beberapa game
    const g = await buka(...GURU), p = g.p; await ke(p, 'game'); await p.click('.seg button:has-text("Paket game")'); await p.click('text=+ Buat paket game'); await p.waitForSelector('#pgForm');
    await p.click('text=Ambil dari bank soal'); await p.selectOption('#bkTopik', 'Bab Sel'); assert.strictEqual(await p.locator('.bank-b').count(), 7, 'soal yang tidak cocok ikut ditawarkan'); await p.click('text="Pilih semua"'); await p.click('.savebar .btn');
    await p.waitForSelector('text=7 soal ditambahkan'); await p.fill('#pgNama', 'Paket Sel'); await p.click('#pgKelas label >> nth=0'); await foto(p, 'g-form');
    const cocok = g => teks(p, `.gp-game:has(input[value=${g}])`);
    assert(/6 soal cocok/.test(await cocok('tts')) && /5 soal cocok/.test(await cocok('lari')) && /6 soal cocok/.test(await cocok('kilat')) && /6 soal cocok/.test(await cocok('memori')), await teks(p, '#pgGame'));
    await p.click('#pgSoal button:has-text("✕") >> nth=0'); await p.click('text=Ketik soal'); await p.fill('#pgTeks', 'Organ pemompa darah? = Jantung / Ginjal'); await p.click('#mOk'); await p.waitForSelector('text=Baris 1 belum sesuai');
    await p.fill('#pgTeks', 'Organ pemompa darah? = Jantung / Ginjal / Hati\nVirus termasuk sel = Salah'); await p.click('#mOk'); await p.waitForSelector('text=2 soal ditambahkan'); await lebar(p, 'form paket');
    await p.click('#pgSoal button:has-text("Ubah") >> nth=0'); assert.strictEqual(await p.locator('#peTanya').count(), 1); await p.click('#mBatal');
    await p.click('text=Pilih yang cocok'); await p.click('.gp-game:has(input[value=organ])'); assert(/9 game dipilih/.test(await teks(p, '#pgInfo'))); await foto(p, 'g-game');
    await p.click('text=Simpan paket'); await p.waitForSelector('.gp-paket >> text=Paket Sel'); await lebar(p, 'daftar paket'); await tunggu(p, 500); await foto(p, 'g-daftar');
    const baris = (await q("select * from paket_game where nama = 'Paket Sel'"))[0]; assert.deepStrictEqual([baris.soal.length, baris.game.length, baris.kelas.length, baris.aktif], [8, 9, 1, true]);

    // guru: hanya dua game yang tampil di kelas pertama
    await p.click('.seg button:has-text("Atur per kelas")'); await p.click('.gp-kelas:has-text("XI Contoh 1")'); await p.click('#gpSemua'); for (const x of ['pilah', 'kata']) await p.click(`.gp-game:has(input[value=${x}])`);
    await lebar(p, 'atur game'); await foto(p, 'g-atur'); await p.click('text="Simpan"'); await p.waitForSelector('text=2 dari 13 game tampil'); await foto(p, 'g-kelas');

    // siswa: paket di atas, lalu hanya game pilihan guru
    const w = await buka(...SISWA), s = w.p; await ke(s, 'game'); await s.waitForSelector('.gp-kartu'); assert.deepStrictEqual(await s.$$eval('.petak b', l => l.map(b => b.textContent)), ['Tebak Kata', 'Pilah Makhluk Hidup']); await lebar(s, 'daftar game siswa'); await foto(s, 's-daftar');
    await s.evaluate(() => act.mainGame('labirin')); await s.waitForSelector('text=belum dibuka gurumu'); assert.strictEqual(await s.evaluate(() => S.game), null);
    await s.click('.gp-kartu'); await s.waitForSelector('.petak'); assert.strictEqual(await s.locator('.petak').count(), 9); assert(!/\d+ soal/.test(await teks(s)), 'jumlah soal terlihat siswa'); await foto(s, 's-paket');
    // tiap game langsung dimulai dengan soal paket
    const soal = baris.soal.map(x => x[0]), dari = l => l.every(x => soal.includes(x)), main_ = async (g, siap) => { await s.evaluate(g => act.mainGame(g), g); await s.waitForSelector(siap); await tunggu(s, 300); await lebar(s, g); await foto(s, 's-' + g); };
    await main_('tts', '#ttsPapan'); assert(dari(await s.evaluate(() => S.game.kata.map(k => k.pet))));
    await main_('kata', '.tebak-kata'); assert(dari(await s.evaluate(() => S.game.m.soal.map(k => k[1]))));
    await main_('memori', '#mmPapan'); assert(dari(await s.evaluate(() => S.game.pasangan.map(k => k[1]))));
    await main_('lari', '.lr-avatar'); await s.evaluate(() => act.lariMain(materiLari_()[0].id)); await s.waitForSelector('#lrKanvas'); assert(dari(await s.evaluate(() => { const G = S.game; return antreLari_(G.materi).map(x => x[0]); })));
    await main_('kebun', '.kebun-pilih button'); await s.click('.kebun-pilih button >> nth=0'); await s.click('.kebun-tombol button >> nth=0'); assert(dari(await s.evaluate(() => [S.game.q.t])));
    await main_('pertahanan', '.im-level'); assert(dari(await s.evaluate(() => antreImun_().map(x => x[0])))); await main_('ikan', '.im-level'); assert(dari(await s.evaluate(() => antreIkan_(PERAIRAN[0].id).map(x => x[0]))));
    // keluar dari game kembali ke paket, bukan ke daftar game
    await s.click('.g-kepala button >> nth=0'); await s.waitForSelector('.petak'); assert.strictEqual(await s.locator('.petak').count(), 9);
    await main_('kilat', '#klKartu'); for (let i = 0; i < 12; i++) { const x = await s.evaluate(() => [S.game.q, S.game.betul, S.game.tampil]); assert(soal.includes(x[0][0])); if (x[0].length === 3) { assert.strictEqual(x[1], x[0][1] === 'Benar'); assert.strictEqual(x[2], ''); } await s.evaluate(b => act.kilatJawab(b), x[1]); }
    await s.evaluate(() => { S.game.akhir = Date.now() - 1; }); await s.waitForSelector('text=Waktu habis!'); await foto(s, 's-hasil'); assert(/Lanjut: Kebun Mini/.test(await teks(s)), await teks(s)); await s.click('text="Kembali ke paket"');
    await s.waitForSelector('.gp-usai'); assert.strictEqual(await s.locator('.gp-usai').count(), 1); await s.click('#btnKembali'); await s.waitForSelector('.gp-kartu'); assert(/1 dari 9 game/.test(await teks(s, '.gp-kartu')));
    // tombol kembali HP dari dalam game
    await s.click('.gp-kartu'); await s.click('.petak:has-text("Kartu Memori")'); await s.waitForSelector('#mmPapan'); await s.goBack(); await s.waitForSelector('.petak'); assert.strictEqual(await s.locator('.petak').count(), 9); await s.goBack(); await s.waitForSelector('.gp-kartu');
    // di luar paket, game kembali memakai materi bawaan
    await s.click('.petak:has-text("Tebak Kata")'); await s.waitForSelector('.tts-materi button'); assert(await s.locator('.tts-materi button').count() > 5);

    // paket disembunyikan, dan kelas lain tidak pernah melihatnya
    await p.click('.seg button:has-text("Paket game")'); await p.click('text="Sembunyikan"'); await p.waitForSelector('.badge:has-text("Disembunyikan")');
    const masuk = (r, u, x) => rpc('login', { p_peran: r, p_user: u, p_sandi: x }), t1 = await masuk('siswa', '3000000101', 'siswa123'), t2 = await masuk('siswa', '3000000201', 'siswa123'), g1 = await masuk('guru', 'guru', 'guru1234'), g2 = await masuk('guru', 'guru2', 'guru1234');
    assert.deepStrictEqual((await rpc('data_game', { p_token: t1.token })).paket, []); await p.click('text="Tampilkan"'); await p.waitForSelector('.badge:has-text("Tampil")'); await tunggu(p, 500);
    const d1 = await rpc('data_game', { p_token: t1.token }), d2 = await rpc('data_game', { p_token: t2.token }); assert.deepStrictEqual([d1.paket.length, d1.game, d2.paket, d2.game], [1, ['kata', 'pilah'], [], null]);
    // guru lain dan siswa tidak bisa mengubahnya
    const d = { nama: 'X', kelas: baris.kelas, game: ['tts'], soal: [] }; await assert.rejects(rpc('simpan_paket', { p_token: g2.token, p_id: null, p_data: d }), /Kelas tidak ditemukan/); await assert.rejects(rpc('simpan_paket', { p_token: g2.token, p_id: baris.id, p_data: { ...d, kelas: [] } }), /tidak ditemukan/);
    await assert.rejects(rpc('hapus_paket', { p_token: g2.token, p_id: baris.id }), /tidak ditemukan/); await assert.rejects(rpc('atur_game', { p_token: g2.token, p_kelas: baris.kelas, p_game: [] }), /tidak ditemukan/); await assert.rejects(rpc('data_paket', { p_token: t1.token }));
    await assert.rejects(rpc('simpan_paket', { p_token: g1.token, p_id: null, p_data: { ...d, soal: [['T', 'sama', 'Sama', 'x']] } }), /nomor 1/); assert.deepStrictEqual((await rpc('data_paket', { p_token: g2.token })).paket, []);
    // semua game ditutup: tinggal paketnya
    await rpc('atur_game', { p_token: g1.token, p_kelas: baris.kelas, p_game: [] }); await s.evaluate(() => { S.dgameW = 0; }); await ke(s, 'game'); assert.deepStrictEqual([await s.locator('.gp-kartu').count(), await s.locator('.petak').count()], [1, 0]);
    // dari halaman bank soal
    await p.evaluate(() => act.bukaBank()); await p.waitForSelector('#bkTopik'); await p.selectOption('#bkTopik', 'Bab Sel'); await p.click('text="Pilih semua"'); await lebar(p, 'bank soal'); await foto(p, 'g-bank'); await p.click('[aria-label="Jadikan paket game"]'); await p.waitForSelector('#pgForm'); assert(/7 soal/.test(await teks(p, '#pgJumlah')));
    await p.click('#btnKembali'); await p.waitForSelector('text=belum disimpan'); await p.click('#mOk'); await p.waitForSelector('.gp-paket');
    assert.deepStrictEqual([...g.galat, ...w.galat], []); await w.tutup(); await g.tutup(); await rpc('atur_game', { p_token: g1.token, p_kelas: baris.kelas, p_game: null }); await q("delete from bank_soal where topik = 'Bab Sel'");
  },

  async 'konseling dan anekdot'() {
    const { p, galat, tutup } = await buka(...GURU); await ke(p, 'ajar');
    await p.click('button.chip:has-text("Konseling")'); await p.waitForSelector('#ctIsi li button'); await p.click('#ctIsi li button >> nth=0');
    const lebar = async h => assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), h + ' melebar');
    await p.click('text=+ Anekdot'); await p.fill('[data-ct=peristiwa]', 'Membantu teman'); await p.fill('[data-ct=tindak]', 'Beri pujian'); await p.click('#mOk'); await p.waitForSelector('text=Masih proses');
    await p.click('text=+ Konseling'); await p.fill('[data-ct=masalah]', 'RAHASIA-KONSELING'); await p.click('#mOk'); await p.waitForSelector('text=RAHASIA-KONSELING'); await lebar('halaman siswa');
    await p.click('text=Isi instrumen'); await p.waitForSelector('#ctForm'); await lebar('instrumen');
    await p.evaluate(() => { $$('#ctForm input[type=radio]').forEach(i => { const k = i.name.slice(3); if (i.value === (k === 'k5' ? '4' : k[0] === 'k' ? '1' : '3')) i.checked = true; }); });
    await p.click('.savebar >> text="Simpan"'); await p.waitForSelector('text=Kesimpulan dan saran');
    const isi = await teks(p); assert(/3,00 · Baik/.test(isi) && /1,38 · Sangat ringan/.test(isi) && /Kendala pertemanan sering muncul/.test(isi), isi);
    const unduh = async f => (await Promise.all([p.waitForEvent('download'), f()]))[0];
    const baca = async d => fs.readFileSync(await d.path(), 'utf8');
    await p.click('text=Unduh laporan'); await p.uncheck('#ctUraian'); const w = await baca(await unduh(() => p.click('#mOk')));
    assert(/Membantu teman/.test(w) && !/RAHASIA-KONSELING/.test(w), 'uraian konseling ikut tercetak');
    await p.click('text=Lihat laporan'); await p.waitForSelector('#ctLihat'); await lebar('pratinjau'); await p.click('#btnKembali'); await p.waitForSelector('text=Hasil pengukuran'); await p.click('#btnKembali'); await p.waitForSelector('#ctIsi li button');
    assert(/Unduh laporan kelas/.test(await teks(p))); await unduh(() => p.click('text=Unduh kuesioner kosong'));
    assert.deepStrictEqual(galat, []); await tutup();
    // guru lain dan siswa tidak bisa membacanya
    const k = (await q("select id_kelas k from siswa where nis = '3000000101'"))[0].k, g2 = await rpc('login', { p_peran: 'guru', p_user: 'guru2', p_sandi: 'guru1234' }), s = await rpc('login', { p_peran: 'siswa', p_user: '3000000101', p_sandi: 'siswa123' });
    for (const x of [g2, s]) await assert.rejects(rpc('data_catatan_siswa', { p_token: x.token, p_kelas: k }));
    await assert.rejects(rpc('hapus_catatan_siswa', { p_token: g2.token, p_id: (await q('select id from catatan_siswa limit 1'))[0].id }), /tidak ditemukan/);
  },

  async 'laporan kelas lengkap'() {
    const id = (await q("select id from kelas where nama = 'XI Contoh 2'"))[0].id, sen = (await q("select id from siswa where nis = '3000000205'"))[0].id;
    // satu nilai harian dan satu UH; PTS dan PAS tetap punya kolom walaupun kosong
    for (const [j, k, n] of [['Latihan sel', 'Harian', 70], ['Ulangan sel', 'UH', 90]]) { const t = (await q("insert into tugas (id_kelas, judul, tenggat, jenis, kategori) values ($1, $2, '2026-09-01 20:00+07', 'kelas', $3) returning id", [id, j, k]))[0].id;
      await q('insert into kumpul (id_tugas, id_siswa, nilai) select $1, id, $2 from siswa where id_kelas = $3', [t, n, id]); }
    await q("insert into catatan_siswa (id_guru, id_siswa, jenis, tanggal, data) select id_guru, $1, 'konseling', '2026-11-03', '{\"bidang\": \"Pribadi\", \"masalah\": \"RAHASIA-KONSELING\"}' from kelas where id = $2", [sen, id]);
    const { p, galat, tutup } = await buka(...GURU); await ke(p, 'kelas'); await p.click('.kartu-kls:has-text("XI Contoh 2")');
    const unduh = async siap => { await p.click('text=Laporan kelas lengkap (Word)'); await p.waitForSelector('#lkKepala'); if (siap) await siap(); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#mOk')]); await tunggu(p, 400);
      if (process.env.SIMPAN) fs.copyFileSync(await d.path(), process.env.SIMPAN); return [d.suggestedFilename(), fs.readFileSync(await d.path(), 'utf8').match(/<w:document[\s\S]*<\/w:document>/)[0]]; };
    const isi = x => x.split('</w:tr>').map(b => [...b.matchAll(/<w:tc>.*?<\/w:tc>/g)].map(c => [...c[0].matchAll(/<w:t[ >][^<]*/g)].map(t => t[0].replace(/^.*?>/, '')).join(' '))), baris = (x, nama) => isi(x).filter(b => b.includes(nama));
    const [berkas, w] = await unduh(async () => { await p.fill('#lkKepala', 'Kepala Contoh'); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); });
    assert.strictEqual(berkas, 'Laporan Kelas XI Contoh 2 Biologi Ganjil 2026-2027.docx');
    for (const t of ['LAPORAN KELAS', 'Rekap Absen Siswa', 'Daftar Nilai', 'Catatan Perilaku Siswa', 'Rekap Jurnal Mengajar', 'Juli', 'Desember', 'Kepala Contoh', 'Guru Contoh', 'PTS', 'PAS', 'Contoh', 'Materi 3', 'rIdG0', 'Kementerian Agama Kabupaten Kotawaringin Timur', 'Provinsi Kalimantan Tengah']) assert(w.includes(t), t + ' tidak ada');
    assert(!w.includes('RAHASIA-KONSELING'), 'isi konseling ikut tercetak'); assert.strictEqual(w.split('Kepala Contoh').length, 2, 'tanda tangan hanya di akhir laporan'); assert(w.indexOf('Kepala Contoh') > w.indexOf('Rekap Jurnal Mengajar'));
    // angka absen sama dengan database: tiap bulan dan totalnya
    const db = await q("select to_char(tanggal, 'MM') b, count(*)::int n from absen where id_siswa = $1 and id_kelas = $2 group by 1", [sen, id]), a = baris(w, 'Siswa Contoh 2-5')[2], ada = (await q("select distinct to_char(tanggal, 'MM') b from pertemuan where id_kelas = $1", [id])).map(x => x.b);
    ['07', '08', '09', '10', '11', '12'].forEach((b, i) => assert.strictEqual(a[3 + i * 3], ada.includes(b) ? String((db.find(x => x.b === b) || { n: 0 }).n) : '-', 'sakit bulan ' + b));
    assert.deepStrictEqual(a.slice(21, 25), [String(db.reduce((x, y) => x + y.n, 0)), '0', '0', String(db.reduce((x, y) => x + y.n, 0))]);
    // daftar hadir per tanggal: satu kolom tiap pertemuan (18 pertemuan = dua tabel), statusnya sama dengan database
    const tgl = (await q("select to_char(p.tanggal, 'DD/MM') t, coalesce(a.status, 'H') s from pertemuan p left join absen a on a.id_kelas = p.id_kelas and a.tanggal = p.tanggal and a.id_siswa = $1 where p.id_kelas = $2 order by p.tanggal", [sen, id]));
    assert.deepStrictEqual(isi(w).filter(b => /^\d\d\/\d\d$/.test(b[3])).flatMap(b => b.slice(3)), tgl.map(x => x.t)); assert.deepStrictEqual(baris(w, 'Siswa Contoh 2-5').slice(0, 2).flatMap(b => b.slice(3)), tgl.map(x => x.s)); assert(tgl.some(x => x.s === 'S'));
    const n = await p.evaluate(async id => (await call('rekapNilai', S.user.token, id)).siswa.find(s => s.nis === '3000000205').akhir, id); assert(baris(w, 'Siswa Contoh 2-5')[3].join('|').includes('70|') && baris(w, 'Siswa Contoh 2-5').some(b => b[b.length - 2] === String(n).replace('.', ',')), 'nilai akhir');
    assert(!(await unduh(() => p.uncheck('#lkAnekdot')))[1].includes('Sikap'), 'anekdot tetap ikut');
    // rekap manual: tanpa rincian bulan, kecuali guru memilih presensi harian
    await p.evaluate(([k, s]) => call('simpanRekapManual', S.user.token, k, '2026-1', { pertemuan: 40, isi: { [s]: { S: 3, I: 2, A: 1 } } }), [id, sen]); await ke(p, 'kelas'); await p.click('.kartu-kls:has-text("XI Contoh 2")');
    const m = (await unduh())[1]; assert(m.includes('diisi manual') && !m.includes('>Agustus<')); assert.deepStrictEqual(baris(m, 'Siswa Contoh 2-5')[2].slice(3), ['3', '2', '1', '6', '85%']);
    const m2 = (await unduh(() => p.selectOption('#lkAbsen', '1')))[1]; assert(m2.includes('>Agustus<')); assert.deepStrictEqual(baris(m2, 'Siswa Contoh 2-5')[2], a);
    assert.deepStrictEqual(galat, []); await tutup();
    await q('delete from rekap_manual where id_kelas = $1', [id]); await q("delete from tugas where judul in ('Latihan sel', 'Ulangan sel') and id_kelas = $1", [id]); await q("delete from catatan_siswa where jenis = 'konseling' and id_siswa = $1", [sen]);
  },

  async 'sampul dan huruf semua laporan'() {
    const xml = f => fs.readFileSync(f, 'utf8'), dasar = ['Madrasah Aliyah Negeri Kotawaringin Timur Plus Keterampilan', 'Kementerian Agama Kabupaten Kotawaringin Timur', 'Provinsi Kalimantan Tengah'], sudah = [];
    // sampul: logo dan nama instansi berurutan di bagian pertama; sesudahnya semua tulisan Times New Roman 12
    const periksa = async (p, nama, jalan, ok = true) => {
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.evaluate(jalan); if (ok) { await p.waitForSelector('#mOk'); await p.click('#mOk'); } })()]), f = await d.path(), x = xml(f), excel = /xlsx$/.test(d.suggestedFilename());
      if (process.env.SIMPAN) { fs.mkdirSync(process.env.SIMPAN, { recursive: true }); fs.copyFileSync(f, path.join(process.env.SIMPAN, nama + (excel ? '.xlsx' : '.docx'))); }
      const w = excel ? x.slice(x.indexOf('<sheetData>', x.indexOf('sheet0.xml'))) : x.match(/<w:document[\s\S]*<\/w:document>/)[0], letak = dasar.map(t => w.indexOf(t));
      assert(letak.every((l, i) => l > (i ? letak[i - 1] : 0)), nama + ': tulisan dasar sampul ' + letak); assert(excel ? x.includes('xl/media/logo.jpg') : w.indexOf('rIdG0') > 0 && w.indexOf('rIdG0') < letak[0], nama + ': logo');
      if (excel) { const wb = XLSX.readFile(f); assert.strictEqual(wb.SheetNames[0], 'Sampul'); assert(!/Arial/.test(x), nama + ': huruf'); }
      else { const isi = w.slice(w.indexOf('</w:sectPr>')); assert(letak[2] < w.indexOf('</w:sectPr>'), nama + ': bukan di sampul'); assert(!/<w:sz /.test(isi) && /<w:docDefaults>.*Times New Roman.*?<w:sz w:val="24"\/>/.test(x) && !/w:ascii="(?!Times New Roman)/.test(x), nama + ': ukuran huruf'); }
      await tunggu(p, 300); sudah.push(nama); return w;
    };
    const { p, galat, tutup } = await buka(...GURU);
    await ke(p, 'presensi'); const jurnal = await periksa(p, 'jurnal', () => { act.unduhJurnal(); $('#uPeriode').value = SEMESTER_AKTIF; $('#uKelas').value = ''; }); assert.strictEqual(jurnal.split('JURNAL MENGAJAR').length, 4, 'satu sampul untuk semua kelas');
    await ke(p, 'kelas'); await p.click('.kartu-kls:has-text("XI Contoh 2")'); await periksa(p, 'kelas', () => { act.laporanKelas(); return new Promise(r => setTimeout(r, 900)); });
    await ke(p, 'ajar'); await p.click('button.chip:has-text("Konseling")'); await p.click('#ctIsi li button >> nth=0'); await p.waitForSelector('text=Unduh laporan');
    await periksa(p, 'konseling-siswa', () => ctUnduh_(ctDokSiswa_(S.ct.buka), 'x', { judul: 'LAPORAN CATATAN KONSELING DAN ANEKDOT SISWA', baris: ['Siswa', 'Kelas'] }), false);
    await periksa(p, 'konseling-kelas', () => { aksiCt.unduhKelas(); }, await p.evaluate(() => S.ct.list.some(x => x.jenis === 'konseling')));
    await ke(p, 'tugas'); await p.evaluate(async () => { const m = (await Promise.all(S.g.tugas.filter(t => t.jenis === 'kuis').map(t => call('monitor', S.user.token, t.id))))[0];
      m.siswa.forEach((s, i) => { s.jawaban = Object.fromEntries(m.soal.map((q, n) => [q.id, (i * 7 + n * 3) % 5 < 3 ? q.kunci : (q.kunci + 1) % 4])); }); S.an = { id: m.tugas.id, mon: [m], pilih: 0, saring: '' }; renderAnalisis(); });
    await periksa(p, 'analisis', () => { act.unduhAnalisis('word'); }, false);
    // wali kelas dengan 16 mapel: rekap nilainya dibagi dua tabel
    await ke(p, 'wali'); await p.evaluate(() => { const i = S.w.d.info, m = ['Biologi', 'Matematika', 'Pendidikan Pancasila'].concat(Array.from({ length: 13 }, (x, n) => 'Mapel ' + (n + 4)));
      i[kunciNilai_()] = m.map((x, n) => ({ id: 'm' + n, mapel: x, guru: 'Guru ' + n })); m.forEach((x, n) => { i[kunciNilai_('m' + n)] = Object.fromEntries(S.w.siswa.map((s, k) => [s.id, 70 + (k * 5 + n * 3) % 29 + .25])); }); });
    const wali = await periksa(p, 'wali', () => { aksiWali.unduhLaporan(); return new Promise(r => setTimeout(r, 600)); }); assert(/Bagian 2 dari 2/.test(wali) && wali.includes('>16<'));
    for (const j of ['word', 'excel']) await periksa(p, 'peringkat', new Function(`aksiWali.unduhPeringkat('${j}'); return new Promise(r => setTimeout(r, 600));`));
    await ke(p, 'tukin'); await p.waitForTimeout(500); await periksa(p, 'tukin', () => { aksiTukin.unduh(); });
    assert.deepStrictEqual(galat, []); await tutup();
    const s = await buka(...SISWA); await ke(s.p, 'lab'); await s.p.waitForSelector('.petak');
    await periksa(s.p, 'praktikum', () => { act.pkBuka('bedahkatak'); const L = S.lab; Object.assign(L.st, { jwb: L.E.soal.map(q => q[1][0]), simpul: 'Organ katak tersusun menjadi beberapa sistem organ.', selesai: hariIni() }); act.pkWord(); }, false);
    assert.deepStrictEqual(s.galat, []); await s.tutup(); assert.strictEqual(sudah.length, 10);
  },

  async 'perangkat ajar: CP dan ATP'() {
    const { p, galat, tutup } = await buka(...GURU); await ke(p, 'ajar');
    await p.click('.chip:has-text("CP & ATP")'); await p.click('#main button:has-text("Buat CP dan ATP")');
    await p.fill('#atMapel', 'Biologi'); await p.press('#atMapel', 'Tab'); await tunggu(p, 200);
    await p.selectOption('#atFase', 'F'); await tunggu(p, 200);
    assert(/organel/.test(await p.inputValue('[data-el="0"] textarea')), 'CP tidak mengikuti fase');
    await p.click('button:has-text("Isi dengan usulan")'); await p.click('.savebar .btn'); await p.waitForSelector('.pa-kertas');
    const d = (await q("select data from perangkat_ajar where jenis = 'atp'")).map(x => x.data);
    assert.strictEqual(d.length, 1, 'ATP tidak tersimpan di akun'); assert.deepStrictEqual([...new Set(d[0].tp.map(t => t.tingkat))], ['XI', 'XII']);
    await ke(p, 'ajar'); await p.click('.chip:has-text("CP & ATP")'); await p.click('button:has-text("Buat program kelas XII")'); await tunggu(p, 300);
    assert.strictEqual(await p.evaluate(() => S.paEdit.data.bab.length), 5); await p.click('.savebar .btn'); await tunggu(p, 700);
    assert((await q("select count(*)::int n from perangkat_ajar where jenis = 'program' and data->>'tingkat' = 'XII'"))[0].n === 1, 'program tidak tersimpan');
    assert.deepStrictEqual(galat, []); await tutup();
  },

  async 'kisi-kisi dari soal'() {
    const { p, galat, tutup } = await buka(...GURU), baris = () => p.evaluate(() => kgBarisan_(S.kg).map(b => [b.materi, b.cp, b.tujuan, !!b.periksa]));
    const unduh = async tombol => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(tombol)]); return fs.readFileSync(await d.path()).toString('utf8'); };
    await ke(p, 'tugas'); await p.evaluate(() => act.buatSoal()); await p.waitForSelector('#buatSoal');
    await p.evaluate(() => act.bsUntuk('uh')); await p.fill('#bsMateri', 'Struktur dan fungsi sel'); await p.fill('#bsn_pg', '2'); await p.fill('#bsn_esai', '1');
    await p.evaluate(() => act.buatTemplate()); await p.waitForSelector('#kgKartu >> text=muncul di sini');
    await p.fill('#sq_0', 'Organel tempat respirasi sel adalah'); await p.fill('#sq_1', 'Perbedaan sel hewan dan sel tumbuhan adalah'); await p.fill('#sq_2', 'Jelaskan fungsi ribosom');
    for (const i of [0, 1]) { for (let j = 0; j < 5; j++) await p.fill(`#sp_${i}_${j}`, `Pilihan${i}${j}`); await p.check(`input[name=kunci_${i}][value="1"]`); }
    await p.waitForSelector('#kgKartu tr[data-no="3"]'); await p.waitForFunction(() => /Pilihan11/.test(document.querySelector('#kgKartu tr[data-no="2"] td:last-child').textContent));
    let b = await baris(); assert(/organel/.test(b[0][1]) && /organel/.test(b[0][2]) && /membandingkan sel hewan/.test(b[1][2]), JSON.stringify(b));
    await p.click('#kgKartu tr[data-no="1"]'); await p.fill('#kgNo', '1, 3'); await p.fill('#kgTuj', 'Tujuan suntingan guru.'); await p.selectOption('#kgLv', '5'); await p.click('#mOk'); await tunggu(p, 500);
    const x = await unduh('#kgKartu button:has-text("Unduh kisi-kisi")');
    for (const t of ['Capaian Pembelajaran', 'Tujuan suntingan guru.', 'B. Pilihan01', 'C5 Mengevaluasi', 'C2 Memahami', 'C2: 1 soal, C5: 2 soal', 'Mengetahui,', 'Kepala Madrasah', 'Guru Contoh']) assert(x.includes(t), 'kisi-kisi tanpa ' + t);
    p.evaluate(() => { act.bagikanSoal(); }); await p.waitForSelector('#bJudul'); await p.click('#mOk'); await p.waitForSelector('text=soal dibagikan'); await tunggu(p, 500);

    await ke(p, 'ajar'); await p.click('.chip:has-text("Asesmen")'); const kartu = '.item:has-text("Struktur dan fungsi sel") ';
    const naskah = await unduh(kartu + 'button:has-text("Unduh soal")'); const [isiSoal, kunci] = naskah.split('KUNCI JAWABAN');
    assert(/Pilihan10/.test(isiSoal) && !/B\. Pilihan11/.test(isiSoal) && /B\. Pilihan01[^]*B\. Pilihan11/.test(kunci), 'kunci harus hanya di akhir naskah');
    await p.click(kartu + 'button:has-text("Lihat")'); await p.waitForSelector('#kgLihat'); b = await baris();
    assert.deepStrictEqual([b[0][2], b[2][2]], ['Tujuan suntingan guru.', 'Tujuan suntingan guru.']);
    assert.deepStrictEqual(await p.evaluate(() => kgBarisan_(S.kg).map(b => b.level)), [5, 2, 5]);
    assert.deepStrictEqual(await p.evaluate(() => ['Bagian sel tempat respirasi disebut', 'Jelaskan fungsi ribosom', 'Jika bergenotipe Bb disilangkan dengan bb, berapa peluang anak bb?', 'Berdasarkan grafik, simpulan yang tepat adalah', 'Setujukah kamu dengan kloning? Berikan alasan', 'Rancanglah percobaan fotosintesis'].map(t => kgLevel_({ jenis: 'pg', pertanyaan: t }))), [1, 2, 3, 4, 5, 6]);
    // hanya kolom yang diganti yang berlaku untuk nomor lain
    await p.click('tr[data-no="2"]'); await p.fill('#kgNo', '1-3'); await p.fill('#kgMat', 'Sel'); await p.click('#mOk'); await p.waitForSelector('text=Kisi-kisi tersimpan');
    assert.deepStrictEqual(await p.evaluate(() => kgBarisan_(S.kg).map(b => [b.materi, b.level])), [['Sel', 5], ['Sel', 2], ['Sel', 5]]);
    // soal campuran tanpa judul materi: tiap soal mencari materinya sendiri, dan yang tidak dikenal ditandai
    const c = await p.evaluate(() => { const k = kgKonteks_({ mapel: 'Biologi', tingkat: 'X', tahun: '2026', sem: 1, materi: '' }), s = t => kgUsul_({ jenis: 'pg', pertanyaan: t, pilihan: [], jawab: [] }, k);
      return [s('Replikasi virus secara litik diakhiri dengan'), s('Contoh keanekaragaman tingkat gen adalah'), s('Hasil dari 2 + 2 adalah'), kgMateri_({ judul: 'Remedial: Ulangan harian 1: Virus' }), kgMateri_({ judul: 'PTS Ganjil Biologi 2026/2027' })]; });
    assert(/^Virus/.test(c[0].materi) && /hayati/.test(c[1].materi) && c[2].periksa && c[3] === 'Virus' && c[4] === '', JSON.stringify(c));
    // dari bank soal
    await p.evaluate(() => act.bukaBank()); await p.fill('#bkCari', 'Pilihan'); await p.click('button:has-text("Pilih semua")');
    assert(await p.evaluate(() => [...document.querySelectorAll('.savebar .btn')].every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && x.scrollWidth <= x.clientWidth; })), 'tombol bank soal terpotong');
    if (process.env.SIMPAN_BANK) await p.screenshot({ path: process.env.SIMPAN_BANK });
    await p.click('button[aria-label="Jadikan asesmen"]'); await p.fill('#kbJudul', 'PTS dari bank'); await p.click('#mOk'); await p.waitForSelector('.item:has-text("PTS dari bank")');
    assert(/Pilihan01/.test(await unduh('.item:has-text("PTS dari bank") button:has-text("Unduh kisi-kisi")')));
    // siswa tidak bisa membaca kisi-kisi guru
    const s = await rpc('login', { p_peran: 'siswa', p_user: SISWA[1], p_sandi: SISWA[2] }); await assert.rejects(rpc('data_ajar', { p_token: s.token }));
    assert.deepStrictEqual(galat, []); await tutup();
  },

  async 'lab virtual'() {
    const { p, galat, tutup } = await buka(...SISWA); await ke(p, 'lab'); await p.waitForSelector('.petak');
    const ids = await p.evaluate(() => Object.keys(PK_LAB)), topik = await p.evaluate(() => PK_TOPIK.flatMap(t => t[1]));
    assert.deepStrictEqual([...topik].sort(), [...ids].sort(), 'praktikum tidak ada di daftar topik'); assert(ids.every(i => /^[a-z]{2,10}$/.test(i)), 'kode praktikum ditolak database');
    const gambar = await p.evaluate(() => [...Object.keys(PK_AIR), ...Object.keys(PK_JAMUR), ...Object.keys(PK_BENTUK), ...Object.keys(PK_VIRUS), ...PK_UNTAI.map(t => t[0]), ...PK_BAHAN.map(b => b[0]), ...Object.keys(PK_BUAH), ...Object.keys(PK_ALAT_BEDAH),
      'meja', 'ingen', 'lampu', 'darah_tetes', 'darah_rata', 'darah_gumpal', 'daun_rebus', 'daun_pucat', 'dna_banyak', 'dna_sedikit', ...Object.values(PK_DAUN).flatMap(d => [d[1], d[2]]), ...Object.values(PK_BEDAH).flatMap(b => ['a', 'z', 'b', 'c', 'd'].map(k => b.h + '-' + k))]);
    assert.deepStrictEqual(gambar.filter(g => !fs.existsSync(path.join('..', 'lab', g + '.webp'))), [], 'gambar tidak ada');
    for (const id of ids) {
      await p.evaluate(id => { act.pkBuka(id); act.pkTahap(2); }, id); await tunggu(p, 60);
      const x = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector('#pkAlat').innerText.length]);
      assert.deepStrictEqual(galat, [], id); assert(x[0] <= 0, id + ' melebar'); assert(x[1] > 20, id + ' kosong');
    }
    // satu pembedahan dari awal sampai selesai: menyayat dengan jari, lalu mengetuk setiap organ
    await p.evaluate(() => { act.pkBuka('bedahkatak'); act.pkTahap(2); act.pkBedahMulai(); }); await p.click('text=Pinset'); assert(/bukan memotong/.test(await teks(p, '#pkSaran')));
    await p.click('text=Gunting bedah'); await p.$eval('#pkBadan', s => s.scrollIntoView({ block: 'center' }));
    const garis = await p.evaluate(() => { const T = PK_LETAK.katak, r = document.querySelector('#pkBadan').getBoundingClientRect(); return pkTitikGaris_(T.z, 20).map(q => [r.left + q[0] / T.u[0] * r.width, r.top + q[1] / T.u[1] * r.height]); });
    await p.mouse.move(...garis[0]); await p.mouse.down(); for (const t of garis) await p.mouse.move(...t); await p.mouse.up();
    assert((await p.evaluate(() => S.lab.st.data[0].n)) > 85, 'sayatan tepat dinilai rendah');
    await p.evaluate(() => { act.pkAlatBedah('skalpel'); act.pkBantuSayat(); });
    const sisa = await p.evaluate(() => { const T = PK_LETAK.katak; for (let i = 0; i < 30 && S.lab.st.data.length < PK_LAB.bedahkatak.target[0]; i++) { if (!S.lab.u.cari) act.pkAngkat(); const l = T[S.lab.u.angkat ? 'd' : 'c'], [x, y] = l[S.lab.u.cari][0]; pkKetukOrgan_(x, y, { [S.lab.u.cari]: l[S.lab.u.cari] }); } return PK_LAB.bedahkatak.target[0] - S.lab.st.data.length; });
    assert.strictEqual(sisa, 0, 'organ tidak bisa ditemukan semua'); assert(/Nilai keterampilanmu \d+/.test(await teks(p)));
    await p.evaluate(() => act.pkTahap(3)); assert(await p.$('.pk-soal')); assert.deepStrictEqual(galat, []); await tutup();
  },

  async 'cadangan dan pemulihan'() {
    // isi database tanpa urutan, untuk dibandingkan
    // ruang Detektif Patogen (pato_*) hanya sementara dan tidak dicadangkan; skornya ada di skor_game
    const TABEL = (await q("select relname n from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relname not in ('sesi', 'gagal_login', 'perangkat', 'aktif_siswa', 'kuis_mulai') and relname not like 'pato\\_%'")).map(x => x.n);
    const potret = async (tanpaSandi) => { const h = {}; for (const n of TABEL) h[n] = (await q(`select ${n === 'siswa' && tanpaSandi ? "(to_jsonb(x) - 'hash' - 'wajib_ganti')" : 'to_jsonb(x)'}::text t from ${n} x order by 1`)).map(x => x.t); return h; };
    const f = path.join(os.tmpdir(), 'cadangan-uji.xlsx');

    // 1. cadangan mingguan, ditulis seperti Apps Script lalu diunduh sebagai Excel
    const e = await rpc('ekspor_semua', {}, 'service_role'), wb = XLSX.utils.book_new();
    Object.entries(e).forEach(([n, rows]) => {
      const k = Object.keys(rows[0] || { kosong: 1 }), sel = v => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v);
      const aoa = [k].concat(rows.map(r => k.map(x => sel(r[x]))));
      aoa.forEach(r => r.forEach(v => assert(String(v).length <= 32767, 'sel terlalu panjang di ' + n)));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), n);
    });
    assert('info (lanjutan 2)' in e.wali_kelas[0], 'wali_kelas.info tidak dibagi'); XLSX.writeFile(wb, f);
    const sebelum = await potret(), k = (await q("select id from kelas where nama = 'XI Contoh 1'"))[0].id;

    const { p, galat, tutup } = await buka(...GURU); await ke(p, 'akun');
    const pulihkan = async (berkas, pilih) => {
      await p.setInputFiles('input[onchange^="act.pulihkan"]', berkas); await p.waitForSelector('#dlg:not([hidden])');
      if (!pilih) return teks(p, '#dlg');
      const isi = await teks(p, '#dlg'); for (const s of pilih) await p.check(s);
      await p.click('#mOk'); await p.waitForSelector('text=Data sudah kembali', { timeout: 60000 }); const hasil = await teks(p, '#dlg'); await p.click('#mOk'); await tunggu(p, 300);
      return isi + '\n' + hasil;
    };
    assert(/Tidak ada yang hilang/.test(await pulihkan(f))); await p.click('#mOk');

    // satu kelas terhapus seluruhnya
    await q('delete from siswa where id_kelas = $1', [k]); await q('delete from kelas where id = $1', [k]); await q('delete from gambar_soal');
    await pulihkan(f, ['#dlg input[data-t=kelas]']);
    const sesudah = await potret(); for (const n of TABEL) assert.deepStrictEqual(sesudah[n], sebelum[n], 'tabel ' + n + ' tidak kembali utuh');
    await (await buka(...SISWA)).tutup(); // kata sandinya ikut kembali

    // 2. unduhan guru, lalu satu tugas dan satu siswa terhapus; siswanya sudah didaftarkan lagi dengan NISN yang sama
    const [unduhan] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.evaluate(() => { act.unduhSemua(); })]); await unduhan.saveAs(f);
    assert(!/"hash"/.test(JSON.stringify(XLSX.utils.sheet_to_json(XLSX.readFile(f).Sheets.pemulihan))), 'kata sandi ikut terunduh');
    const lama = await potret(true), t = (await q("select id from tugas where judul = 'Tugas 3 kelas 2'"))[0].id, s = (await q("select id, id_kelas, nama from siswa where nis = '3000000205'"))[0];
    await q('delete from tugas where id = $1', [t]); await q('delete from siswa where id = $1', [s.id]);
    const barunya = (await q("insert into siswa (nis, nama, id_kelas, hash, wajib_ganti) values ('3000000205', $1, $2, 'x', false) returning id", [s.nama, s.id_kelas]))[0].id;
    await pulihkan(f, ['#dlg input[data-t=tugas]', '#dlg input[data-t=siswa]']);
    const kini = await potret(true); for (const n of TABEL) assert.deepStrictEqual(kini[n].map(x => x.split(barunya).join(s.id)).sort(), [...lama[n]].sort(), 'tabel ' + n + ' tidak kembali utuh');
    assert.deepStrictEqual(galat, []); await tutup();

    // 3. guru lain tidak bisa mengisi data ke kelas yang bukan miliknya, dan tidak bisa membaca cadangannya
    const g2 = await rpc('login', { p_peran: 'guru', p_user: 'guru2', p_sandi: 'guru1234' });
    await q('delete from tugas where id = $1', [t]);
    const r = await rpc('pulihkan_tabel', { p_token: g2.token, p_tabel: 'tugas', p_baris: lama.tugas.map(x => JSON.parse(x)) });
    assert.strictEqual(r.masuk, 0); assert.deepStrictEqual(await rpc('cadangan_tabel', { p_token: g2.token, p_tabel: 'siswa' }), []);
    await assert.rejects(rpc('pulihkan_tabel', { p_token: g2.token, p_tabel: 'guru', p_baris: [{ id: t }] }), /tidak dikenal/);
  }
};

(async () => {
  let gagal = 0; const pilih = process.argv.slice(2).join(' ');
  try {
    await siapkanDatabase(); await jalankanSql(SQL); await jalankanSql('isi.sql'); await jalankanSql(SQL); console.log('✓ SQL dijalankan dua kali');
    await nyalakan();
    for (const [nama, jalan] of Object.entries(uji)) {
      if (!nama.includes(pilih)) continue;
      const t0 = Date.now();
      try { await jalan(); console.log(`✓ ${nama} (${((Date.now() - t0) / 1000).toFixed(1)} detik)`); }
      catch (e) { gagal++; console.error(`✗ ${nama}: ${String(e.stack || e).slice(0, 2500)}`); }
    }
  } finally { await matikan(); }
  process.exit(gagal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
