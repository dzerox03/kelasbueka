-- =====================================================================
--  Perbaikan review: hanya fungsi yang berubah
--  1. ekspor_semua: hapus kolom hash dari lembar baca (lembar pemulihan
--     tidak diubah).
--  2. _pato_ciri + _pato_lihat: kirim petunjuk laboratorium lewat
--     rapat.ciri dan sembunyikan rapat.kasus sampai pemain mengirim
--     diagnosis atau fase hasil.
--  3. _pato_urus: tambahkan filter "and not blokir" saat mengeluarkan
--     pemain hasil voting.
--
--  Jalankan sesudah versi terbaru aplikasi (patogen.js?v=2) terpasang,
--  supaya layar rapat tidak error pada perangkat yang masih memakai
--  patogen.js?v=1.
--
--  Cara pakai: Supabase > SQL Editor > New query > tempel SEMUA isi
--  file ini > Run. Aman dijalankan ulang.
-- =====================================================================
begin;

-- Cadangan mingguan, dipanggil Apps Script dengan kunci rahasia: satu lembar per tabel untuk dibaca, ditambah lembar
-- "pemulihan" yang dibaca aplikasi. Isinya diawali "~" supaya Google Sheet tidak mengubah angka dan tanggal.
-- pelanggaran dan pelanggaran_jenis hanya ada bila filenya pernah dijalankan
create or replace function public.ekspor_semua()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v jsonb := '{}'::jsonb; isi jsonb; semua jsonb := '[]'::jsonb; n text;
begin
  foreach n in array array['guru', 'kelas', 'siswa', 'tugas', 'soal', 'kumpul', 'pertemuan', 'absen',
    'jadwal', 'pengumuman', 'materi', 'sikap', 'skor_game', 'soal_game', 'wali_kelas', 'wali_biodata',
    'wali_harian', 'wali_catatan', 'tanya', 'tanya_balas', 'tukin', 'deskripsi_rapor', 'kuis_susulan', 'riwayat_kelas', 'lab_kerja', 'bank_soal', 'kuis_mulai', 'kirim_ulang', 'rekap_manual', 'kisi', 'perangkat_ajar', 'catatan_siswa', 'materi_isi', 'pelanggaran',
    'pelanggaran_jenis', 'gambar_soal', 'materi_gambar'] loop
    continue when to_regclass('public.' || n) is null;
    if n not in ('gambar_soal', 'materi_gambar') then -- gambar hanya ada di lembar pemulihan
      execute format('select coalesce(jsonb_agg(to_jsonb(x) - ''hash''), ''[]''::jsonb) from public.%I x', n) into isi;
      v := v || jsonb_build_object(n, public._bagi_sel(isi));
    end if;
    if n = 'guru' then
      select coalesce(jsonb_agg(jsonb_build_object('tabel', n, 'nomor', z.o, 'bagian', 1, 'isi', '~' || jsonb_build_object('id', z.id, 'username', z.username)::text)), '[]'::jsonb)
        into isi from (select g.id, g.username, row_number() over () o from public.guru g) z;
      semua := semua || isi;
    elsif public._syarat_pulih(n) is not null then
      execute format('select coalesce(jsonb_agg(jsonb_build_object(''tabel'', %1$L::text, ''nomor'', z.o, ''bagian'', b, ''isi'', ''~'' || substr(z.t, (b - 1) * 30000 + 1, 30000)) order by z.o, b), ''[]''::jsonb)
        from (select to_jsonb(x)::text t, row_number() over () o from public.%1$I x) z cross join lateral generate_series(1, (length(z.t) + 29999) / 30000) b', n) into isi;
      semua := semua || isi;
    end if;
  end loop;
  return v || jsonb_build_object('pemulihan', semua);
end $$;

-- Petunjuk laboratorium per kasus diagnosis; samakan dengan KASUS_PATOGEN di patogen-soal.js.
create or replace function public._pato_ciri(p_kasus int)
returns jsonb language sql immutable set search_path = public as $$
  select case p_kasus
    when 0 then '["Tidak mempunyai sel. Materi genetiknya RNA.","Mempunyai hemaglutinin dan neuraminidase di permukaannya.","Menyerang sel epitel saluran pernapasan."]'::jsonb
    when 1 then '["Membawa enzim transkriptase balik.","Menyerang limfosit T yang mempunyai reseptor CD4.","Penderitanya makin mudah terkena infeksi lain."]'::jsonb
    when 2 then '["Materi genetiknya RNA dan tidak bisa hidup di luar sel inang.","Berpindah lewat gigitan nyamuk Aedes aegypti.","Jumlah trombosit penderitanya turun."]'::jsonb
    when 3 then '["Materi genetiknya DNA.","Menyerang sel hati.","Menular lewat darah, dan bisa dicegah dengan vaksin sejak bayi lahir."]'::jsonb
    when 4 then '["Berbentuk batang dan tahan asam pada pewarnaan.","Sering bertahan hidup di dalam makrofag paru-paru.","Vaksin pencegahnya BCG."]'::jsonb
    when 5 then '["Berbentuk koma dan bergerak dengan flagela.","Racunnya membuat usus mengeluarkan banyak air.","Masuk ke tubuh lewat air dan makanan yang tercemar."]'::jsonb
    when 6 then '["Berbentuk batang dan termasuk Gram negatif.","Masuk bersama makanan, lalu menembus dinding usus halus.","Menyebabkan demam tifoid."]'::jsonb
    when 7 then '["Membentuk spora dan hidup tanpa oksigen.","Masuk lewat luka tusuk yang dalam dan kotor.","Racunnya membuat otot kejang dan kaku."]'::jsonb
    when 8 then '["Berbentuk bulat, sering berpasangan, dan termasuk Gram positif.","Mempunyai kapsul yang menyulitkan fagositosis.","Membuat alveolus terisi cairan."]'::jsonb
    when 9 then '["Berbentuk spiral yang ramping.","Menular terutama lewat hubungan seksual atau dari ibu ke janin.","Menyebabkan sifilis dan bisa diobati dengan penisilin."]'::jsonb
    when 10 then '["Eukariotik dan dinding selnya mengandung kitin.","Berkembang biak dengan tunas.","Menimbulkan bercak putih di mulut saat daya tahan tubuh turun."]'::jsonb
    when 11 then '["Tubuhnya tersusun dari hifa.","Memakan keratin pada kulit, rambut, dan kuku.","Menyebabkan kurap dan kutu air."]'::jsonb
    when 12 then '["Eukariotik bersel satu tanpa alat gerak pada tahap dewasanya.","Berpindah lewat gigitan nyamuk Anopheles betina.","Berkembang biak di sel hati dan sel darah merah."]'::jsonb
    when 13 then '["Bersel satu dan bergerak dengan kaki semu.","Tertelan dalam bentuk kista dari air yang tercemar.","Menyebabkan disentri, tinja penderitanya berdarah dan berlendir."]'::jsonb
    when 14 then '["Bersel satu dengan flagela dan selaput bergelombang.","Hidup di plasma darah, bukan di dalam sel darah merah.","Menyebabkan penyakit tidur dan dibawa oleh lalat tsetse."]'::jsonb
    when 15 then '["Bersel banyak, tubuhnya gilig dan tidak beruas.","Telurnya tertelan bersama makanan atau tangan yang kotor.","Larvanya melewati paru-paru, dewasanya hidup di usus halus."]'::jsonb
    else '[]'::jsonb
  end
$$;

-- Keadaan ruang menurut satu pemain. Peran orang lain hanya ikut terkirim bila memang boleh diketahuinya.
create or replace function public._pato_lihat(p_ruang uuid, p_siswa uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r public.pato_ruang; m public.pato_main; v_awas boolean;
begin
  select * into r from public.pato_ruang where id = p_ruang;
  select * into m from public.pato_main where id_ruang = p_ruang and id_siswa = p_siswa;
  v_awas := not m.hidup or r.fase = 'selesai'; -- yang sudah gugur melihat semua pemain
  return jsonb_build_object('kode', r.kode, 'fase', r.fase, 'ronde', r.ronde, 'ke', r.ke, 'topik', r.topik, 'n', m.nomor,
    'jam', floor(extract(epoch from clock_timestamp()) * 1000)::bigint, 'sisa', public._pato_ms(r.sampai),
    'lewat', floor(extract(epoch from clock_timestamp() - r.mulai) * 1000)::bigint,
    'tuan', (select p.nomor from public.pato_main p where p.id_ruang = r.id and p.id_siswa = r.tuan),
    'pemain', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('n', p.nomor, 'nama', p.nama, 'k', p.keluar or (r.fase = 'lobi' and p.terakhir < now() - interval '20 seconds'), 't', p.tempat,
        'h', p.hidup or (p.mayat is not null and not v_awas), 's', p.suara is not null,
        'x', case when p.hidup or v_awas then round(p.x) end, 'y', case when p.hidup or v_awas then round(p.y) end,
        'p', case when p.nomor = m.nomor or p.terbuka or r.fase = 'selesai' or (m.peran = 'patogen' and p.peran = 'patogen') then p.peran end,
        'skor', case when r.fase = 'selesai' then p.skor end)) order by p.nomor), '[]'::jsonb)
      from public.pato_main p where p.id_ruang = r.id and not p.blokir),
    'mayat', (select coalesce(jsonb_agg(jsonb_build_object('n', p.nomor, 'x', p.mayat->'x', 'y', p.mayat->'y', 't', p.mayat->'t')), '[]'::jsonb)
      from public.pato_main p where p.id_ruang = r.id and p.mayat is not null),
    'maju', (select coalesce(round(100.0 * count(*) filter (where (z->>'ok')::boolean) / nullif(count(*), 0)), 0)
      from public.pato_main p, jsonb_array_elements(p.tugas) z where p.id_ruang = r.id and p.peran <> 'patogen' and (not p.keluar or (z->>'ok')::boolean)),
    'toksin', public._pato_ms((r.data->>'toksin')::timestamptz),
    'saya', jsonb_build_object('peran', m.peran, 'hidup', m.hidup, 'tugas', m.tugas, 'siap', public._pato_ms(m.siap), 'siapToksin', public._pato_ms(m.siap_toksin),
      'darurat', m.darurat, 'periksa', m.periksa = r.ronde, 'temuan', m.temuan, 'suara', m.suara, 'diagnosis', m.diagnosis, 'skor', m.skor),
    -- jawaban diagnosis baru dikirim setelah pemain menjawab atau rapat selesai
    'rapat', case when r.fase in ('rapat', 'hasil') then
      ((r.data->'rapat') - 'kasus')
      || jsonb_build_object('ciri', public._pato_ciri((r.data->'rapat'->>'kasus')::int))
      || case when m.diagnosis is not null or r.fase = 'hasil' then jsonb_build_object('kasus', r.data->'rapat'->'kasus') else '{}'::jsonb end
    end,
    'hasil', case when r.fase = 'hasil' then r.data->'hasil' end,
    'akhir', case when r.fase = 'selesai' then r.data->'akhir' end,
    'chat', case when r.fase in ('rapat', 'hasil') then (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'n', c.nomor, 'isi', c.isi) order by c.id), '[]'::jsonb)
      from (select * from public.pato_chat c where c.id_ruang = r.id and c.ke = r.ke and c.ronde = r.ronde order by c.id desc limit 80) c) end);
end $$;

-- Merapikan ruang: pemain yang terputus, waktu yang habis, dan pemenang. Dilewati bila ruang sedang diurus permintaan lain.
create or replace function public._pato_urus(p_ruang uuid)
returns void language plpgsql security definer set search_path = public as $$
declare r public.pato_ruang; v_n int; v_top int; v_sama int; v_lewati int; v_menang text; v_pato boolean;
begin
  select * into r from public.pato_ruang where id = p_ruang for update skip locked;
  if not found then return; end if;
  if r.fase = 'lobi' then delete from public.pato_main where id_ruang = r.id and not blokir and (keluar or terakhir < now() - interval '5 minutes'); -- sempat keluar untuk mengirim undangan
  else update public.pato_main set keluar = true where id_ruang = r.id and not keluar and terakhir < now() - interval '75 seconds'; end if;
  if not exists (select 1 from public.pato_main where id_ruang = r.id and id_siswa = r.tuan and not keluar) then
    update public.pato_ruang set tuan = coalesce((select id_siswa from public.pato_main where id_ruang = r.id and not keluar and not blokir order by nomor limit 1), tuan) where id = r.id;
  end if;
  if r.fase = 'rapat' and (r.sampai <= now() or not exists (select 1 from public.pato_main where id_ruang = r.id and hidup and not keluar and suara is null)) then
    select coalesce(max(c), 0) into v_top from (select count(*) c from public.pato_main where id_ruang = r.id and hidup and suara > 0 group by suara) z;
    select count(*), min(suara) into v_sama, v_n from (select suara from public.pato_main where id_ruang = r.id and hidup and suara > 0 group by suara having count(*) = v_top) z;
    select count(*) into v_lewati from public.pato_main where id_ruang = r.id and hidup and suara = 0;
    if v_top = 0 or v_sama > 1 or v_lewati >= v_top then v_n := null; end if;
    update public.pato_main set hidup = false, terbuka = true where id_ruang = r.id and nomor = v_n and not blokir returning peran = 'patogen' into v_pato;
    update public.pato_main p set skor = p.skor + 20 where p.id_ruang = r.id and p.peran <> 'patogen'
      and exists (select 1 from public.pato_main q where q.id_ruang = r.id and q.nomor = p.suara and q.peran = 'patogen' and not q.blokir);
    update public.pato_ruang set fase = 'hasil', mulai = now(), ubah = now(), sampai = now() + interval '9 seconds', data = data || jsonb_build_object('hasil', jsonb_build_object('n', v_n, 'pato', v_pato, 'seri', v_top > 0 and v_n is null,
      'suara', (select coalesce(jsonb_agg(jsonb_build_array(nomor, suara) order by nomor), '[]'::jsonb) from public.pato_main where id_ruang = r.id and suara is not null))) where id = r.id;
  elsif r.fase = 'hasil' and r.sampai <= now() then
    v_menang := public._pato_pemenang(r.id);
    if v_menang is null then perform public._pato_ronde(r.id); else perform public._pato_tamat(r.id, v_menang); end if;
  elsif r.fase = 'main' then
    v_menang := public._pato_pemenang(r.id);
    if v_menang is not null then perform public._pato_tamat(r.id, v_menang); end if;
  end if;
end $$;

revoke all on function public.ekspor_semua() from public, anon, authenticated;
grant execute on function public.ekspor_semua() to service_role;
revoke all on function public._pato_ciri(int) from public, anon, authenticated;
revoke all on function public._pato_lihat(uuid, uuid) from public, anon, authenticated;
revoke all on function public._pato_urus(uuid) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';

select 'Selesai. Fungsi perbaikan review sudah diperbarui.' as hasil;
