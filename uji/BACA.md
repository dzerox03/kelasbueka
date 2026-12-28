# Uji otomatis

Berjalan sendiri di GitHub Actions setiap kali ada pull request dan setiap kali main berubah. Semua datanya contoh:
database dibuat baru dari `database/kelas-bu-eka.sql`, dan situs asli tidak disentuh.

- `hilang.js`: membandingkan dengan main. Fungsi, tombol (`act`), atau fungsi database yang hilang dianggap tidak sengaja
  terhapus. Bila memang sengaja, tulis di pesan commit: `Dihapus: namaSatu, namaDua`.
- `uji.js`: SQL dijalankan dua kali, hak akses, semua menu guru dan siswa di layar HP, ujian, foto tugas, daftar tugas,
  pergantian semester, cadangan dan pemulihan. Satu uji saja: `node uji.js cadangan`.

Menjalankan sendiri: siapkan PostgreSQL 16, lalu di folder ini `npm ci`, `npx playwright install chromium`, dan
`PG=postgres://postgres:sandi@127.0.0.1:5432/postgres npm test`. Database `kbe_uji` di server itu dibuat ulang setiap kali (nama lain: `NAMA_DB=...`, supaya beberapa uji bisa berjalan bersamaan).

Menu baru ikut diuji sendiri. Fitur penting baru sebaiknya diberi satu uji di `uji.js`.
