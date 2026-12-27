-- Data contoh untuk uji otomatis. Hari ini dianggap 2026-12-10 oleh peramban (lihat alat.js).
do $$
declare g uuid; k uuid; t uuid; i int; j int; h text := public._hash('siswa123');
begin
  update public.guru set hash = public._hash('guru1234'), nama = 'Guru Contoh' where username = 'guru' returning id into g;
  insert into public.guru (username, nama, hash) values ('guru2', 'Guru Lain', public._hash('guru1234'));
  for i in 1..2 loop
    insert into public.kelas (nama, id_guru, mapel) values ('XI Contoh ' || i, g, 'Biologi') returning id into k;
    insert into public.siswa (nis, nama, id_kelas, hash, wajib_ganti) select (3000000000 + i * 100 + n)::bigint::text, 'Siswa Contoh ' || i || '-' || n, k, h, false from generate_series(1, 12) n;
    for j in 1..18 loop
      insert into public.tugas (id_kelas, judul, tenggat, dibuat, jenis, kategori) values (k, 'Tugas ' || j || ' kelas ' || i,
        timestamptz '2026-07-20 20:00+07' + (j * 7 || ' days')::interval, timestamptz '2026-07-15 08:00+07' + (j * 7 || ' days')::interval,
        case when j % 3 = 0 then 'kuis' else 'unggah' end, 'Tugas') returning id into t;
      if j % 3 = 0 then
        insert into public.soal (id_tugas, nomor, pertanyaan, pilihan, kunci) select t, n, 'Pertanyaan ' || n || '?', '["A1","B1","C1","D1"]', n % 4 from generate_series(1, 5) n;
      end if;
      insert into public.kumpul (id_tugas, id_siswa, nama_file, waktu, nilai) select t, s.id, 'tugas.pdf', timestamptz '2026-07-19 20:00+07' + (j * 7 || ' days')::interval, case when j < 15 then 80 end
        from public.siswa s where s.id_kelas = k and (right(s.nis, 2)::int + j) % 6 > 0;
      insert into public.pertemuan (id_kelas, tanggal, jam_ke, materi) values (k, date '2026-07-20' + j * 7 + i, '1-2', 'Materi ' || j);
      insert into public.absen (id_kelas, tanggal, id_siswa, status) select k, date '2026-07-20' + j * 7 + i, s.id, 'S' from public.siswa s where s.id_kelas = k and (right(s.nis, 2)::int + j) % 9 = 0;
    end loop;
    insert into public.jadwal (id_kelas, hari, mulai, selesai, jam_ke, semester) values (k, i, '07:15', '08:35', '1-2', '2026-1');
    insert into public.pengumuman (id_kelas, judul, isi) values (k, 'Pengumuman', 'Isi "berkutip" dan baris' || chr(10) || 'baru');
    insert into public.sikap (id_kelas, id_siswa, tanggal, jenis, aspek, catatan) select k, s.id, date '2026-09-01', 'positif', 'Disiplin', 'Baik' from public.siswa s where s.id_kelas = k limit 3;
    insert into public.skor_game (id_siswa, game, terbaik, kali) select s.id, 'tts', 50, 2 from public.siswa s where s.id_kelas = k;
    insert into public.wali_kelas (id_kelas, aktif, info) values (k, i = 1, jsonb_build_object('catatan', repeat('Catatan panjang. ', 4000)));
  end loop;
  insert into public.materi (id_guru, judul, kelas) values (g, 'Materi contoh', array[k]) returning id into t;
  insert into public.gambar_soal (id_guru, id, data) values (g, md5('gambar'), 'data:image/png;base64,' || repeat('AAAA', 20000));
  update public.soal set gambar = md5('gambar') where nomor = 1;
end $$;
insert into public.catatan_siswa (id_guru, id_siswa, jenis, tanggal, data) select k.id_guru, s.id, 'anekdot', date '2026-11-02', '{"bidang": "Sikap", "nada": "positif", "peristiwa": "Contoh"}' from public.siswa s join public.kelas k on k.id = s.id_kelas where s.nis = '3000000205';
