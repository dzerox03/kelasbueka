/* Soal game Detektif Patogen.
   SOAL_ORGANEL = soal tugas tiap organel, urutannya sama dengan ORGANEL di patogen.js. Satu baris = satu soal: pertanyaan|jawaban benar|salah|salah.
   KASUS_PATOGEN = patogen yang diuji di laboratorium saat rapat: [nama, golongan, tiga petunjuk]. Jumlahnya harus 16, sama dengan di pato_aksi, dan petunjuknya sama dengan _pato_ciri (database).
   Setiap berkas ini berubah, naikkan nomor ?v= di BERKAS_PATOGEN (index.html) dan di sw.js. */
const SOAL_ORGANEL = [`
Nukleus mengatur kegiatan sel melalui molekul?|DNA|Glikogen|Lemak
Lubang pada selubung nukleus disebut?|Pori nukleus|Stomata|Plasmodesma
Tempat pembentukan subunit ribosom di nukleus?|Nukleolus|Kromatin|Sentromer
Proses pembentukan RNA dari DNA?|Transkripsi|Translasi|Replikasi
Benang DNA yang membungkus protein histon disebut?|Kromatin|Mikrotubulus|Krista
Molekul yang membawa pesan genetik dari nukleus ke ribosom?|mRNA|tRNA|ATP
Sel tanpa selubung nukleus disebut?|Prokariotik|Eukariotik|Diploid
Penggandaan DNA disebut?|Replikasi|Transkripsi|Fagositosis`, `
Fungsi utama mitokondria?|Menghasilkan ATP|Mencerna zat asing|Menyimpan air
Lipatan membran dalam mitokondria disebut?|Krista|Grana|Stroma
Siklus Krebs berlangsung di?|Matriks mitokondria|Sitosol|Nukleus
Rantai transpor elektron berlangsung di?|Membran dalam mitokondria|Matriks mitokondria|Sitosol
Akseptor elektron terakhir pada respirasi aerob?|Oksigen|Karbon dioksida|Air
Sel yang sangat banyak mitokondrianya?|Sel otot jantung|Sel darah merah matang|Sel kulit mati
Gas yang dihasilkan respirasi aerob?|Karbon dioksida|Oksigen|Nitrogen
Mitokondria mempunyai ribosom dan materi genetik berupa?|DNA|Kitin|Selulosa`, `
Fungsi ribosom?|Sintesis protein|Sintesis lemak|Respirasi sel
Penerjemahan mRNA menjadi rantai asam amino?|Translasi|Transkripsi|Replikasi
Molekul pembawa asam amino ke ribosom?|tRNA|mRNA|DNA
Ribosom tersusun dari protein dan?|rRNA|DNA|Lipid
Kodon terdiri atas berapa basa nitrogen?|Tiga|Dua|Empat
Ribosom sel bakteri berukuran?|70S|80S|60S
Ikatan antara asam amino disebut ikatan?|Peptida|Hidrogen|Glikosidik
Monomer penyusun protein?|Asam amino|Glukosa|Asam lemak`, `
Retikulum endoplasma kasar ditempeli oleh?|Ribosom|Lisosom|Sentriol
Fungsi retikulum endoplasma halus?|Sintesis lipid|Sintesis protein|Membuat ATP
Retikulum endoplasma halus di sel hati berperan menetralkan?|Racun|Oksigen|Air
Membran retikulum endoplasma bersambung dengan?|Selubung nukleus|Membran mitokondria|Dinding sel
Ion yang disimpan retikulum endoplasma di sel otot?|Kalsium|Natrium|Klorida
Protein dari RE kasar dikirim ke badan Golgi dalam?|Vesikel|Kromosom|Sentriol
Sel penghasil antibodi mempunyai banyak?|RE kasar|RE halus|Vakuola
Sel penghasil hormon steroid mempunyai banyak?|RE halus|RE kasar|Dinding sel`, `
Fungsi badan Golgi?|Mengemas dan mengirim protein|Memecah glukosa|Menggandakan DNA
Kantong pipih penyusun badan Golgi disebut?|Sisterna|Krista|Grana
Sisi badan Golgi yang menerima vesikel dari RE?|Sisi cis|Sisi trans|Sisi matriks
Organel yang dibentuk oleh badan Golgi?|Lisosom|Ribosom|Mitokondria
Pengeluaran zat dari sel melalui vesikel disebut?|Eksositosis|Endositosis|Osmosis
Badan Golgi pada sel tumbuhan disebut juga?|Diktiosom|Sentrosom|Peroksisom
Penambahan gula pada protein disebut?|Glikosilasi|Glikolisis|Fotolisis
Sel yang banyak badan Golginya adalah sel?|Kelenjar|Darah merah|Tulang rawan`, `
Isi lisosom?|Enzim hidrolitik|Klorofil|Pigmen
Penghancuran organel sendiri yang rusak disebut?|Autofagi|Eksositosis|Plasmolisis
Enzim lisosom bekerja paling baik pada suasana?|Asam|Basa|Netral
Sel yang kaya lisosom untuk mencerna patogen?|Makrofag|Sel darah merah|Sel otot
Bakteri yang ditelan fagosit terkurung dalam?|Fagosom|Nukleosom|Ribosom
Penghancuran sel oleh enzimnya sendiri disebut?|Autolisis|Mitosis|Difusi
Penyakit Tay-Sachs terjadi karena kelainan pada?|Lisosom|Ribosom|Sentriol
Proses menelan partikel padat oleh sel?|Fagositosis|Pinositosis|Osmosis`, `
Fungsi vakuola?|Menyimpan air dan zat|Sintesis protein|Membuat ATP
Vakuola tumbuhan dibatasi oleh membran?|Tonoplas|Plasmalema|Karioteka
Vakuola berdenyut pada Paramecium berfungsi mengatur?|Kadar air|Gerak|Warna
Vakuola makanan pada Amoeba terbentuk melalui?|Fagositosis|Eksositosis|Mitosis
Pigmen yang larut dalam vakuola bunga?|Antosianin|Klorofil|Hemoglobin
Sel yang mempunyai vakuola tengah besar?|Sel tumbuhan dewasa|Sel hewan|Bakteri
Perpindahan air melalui membran semipermeabel?|Osmosis|Fagositosis|Eksositosis
Sel tumbuhan yang penuh air dan menegang disebut?|Turgid|Lisis|Krenasi`, `
Fungsi sentrosom saat pembelahan sel?|Membentuk benang spindel|Membuat protein|Menyimpan lemak
Sentriol tersusun dari?|Mikrotubulus|Selulosa|Kitin
Sentriol umumnya terdapat pada sel?|Hewan|Tumbuhan berbunga|Bakteri
Pada metafase, kromosom berjajar di?|Bidang ekuator|Kutub sel|Membran sel
Pada anafase, kromatid bergerak menuju?|Kutub sel|Bidang ekuator|Nukleolus
Hasil mitosis satu sel adalah?|Dua sel anak identik|Empat sel anak|Satu sel besar
Tahap DNA digandakan sebelum pembelahan?|Fase S|Fase G2|Fase M
Pembelahan sitoplasma disebut?|Sitokinesis|Kariokinesis|Translasi`, `
Enzim khas di dalam peroksisom?|Katalase|Amilase|Pepsin
Katalase menguraikan zat beracun?|Hidrogen peroksida|Asam laktat|Etanol
Hasil penguraian hidrogen peroksida?|Air dan oksigen|Air dan nitrogen|Garam dan air
Organ manusia yang selnya kaya peroksisom?|Hati|Kulit|Tulang
Zat yang dipecah di peroksisom selain racun?|Asam lemak|Selulosa|DNA
Rumus kimia hidrogen peroksida?|H₂O₂|H₂O|CO₂
Gelembung saat hati segar diberi H₂O₂ berisi gas?|Oksigen|Hidrogen|Nitrogen
Peroksisom dibatasi oleh membran sebanyak?|Satu lapis|Dua lapis|Tiga lapis`
].map(t => t.trim().split('\n').map(b => b.trim().split('|')));

const KASUS_PATOGEN = [
  ['Virus influenza', 'Virus', ['Tidak mempunyai sel. Materi genetiknya RNA.', 'Mempunyai hemaglutinin dan neuraminidase di permukaannya.', 'Menyerang sel epitel saluran pernapasan.']],
  ['HIV', 'Virus', ['Membawa enzim transkriptase balik.', 'Menyerang limfosit T yang mempunyai reseptor CD4.', 'Penderitanya makin mudah terkena infeksi lain.']],
  ['Virus dengue', 'Virus', ['Materi genetiknya RNA dan tidak bisa hidup di luar sel inang.', 'Berpindah lewat gigitan nyamuk Aedes aegypti.', 'Jumlah trombosit penderitanya turun.']],
  ['Virus hepatitis B', 'Virus', ['Materi genetiknya DNA.', 'Menyerang sel hati.', 'Menular lewat darah, dan bisa dicegah dengan vaksin sejak bayi lahir.']],
  ['Mycobacterium tuberculosis', 'Bakteri', ['Berbentuk batang dan tahan asam pada pewarnaan.', 'Sering bertahan hidup di dalam makrofag paru-paru.', 'Vaksin pencegahnya BCG.']],
  ['Vibrio cholerae', 'Bakteri', ['Berbentuk koma dan bergerak dengan flagela.', 'Racunnya membuat usus mengeluarkan banyak air.', 'Masuk ke tubuh lewat air dan makanan yang tercemar.']],
  ['Salmonella typhi', 'Bakteri', ['Berbentuk batang dan termasuk Gram negatif.', 'Masuk bersama makanan, lalu menembus dinding usus halus.', 'Menyebabkan demam tifoid.']],
  ['Clostridium tetani', 'Bakteri', ['Membentuk spora dan hidup tanpa oksigen.', 'Masuk lewat luka tusuk yang dalam dan kotor.', 'Racunnya membuat otot kejang dan kaku.']],
  ['Streptococcus pneumoniae', 'Bakteri', ['Berbentuk bulat, sering berpasangan, dan termasuk Gram positif.', 'Mempunyai kapsul yang menyulitkan fagositosis.', 'Membuat alveolus terisi cairan.']],
  ['Treponema pallidum', 'Bakteri', ['Berbentuk spiral yang ramping.', 'Menular terutama lewat hubungan seksual atau dari ibu ke janin.', 'Menyebabkan sifilis dan bisa diobati dengan penisilin.']],
  ['Candida albicans', 'Jamur', ['Eukariotik dan dinding selnya mengandung kitin.', 'Berkembang biak dengan tunas.', 'Menimbulkan bercak putih di mulut saat daya tahan tubuh turun.']],
  ['Trichophyton', 'Jamur', ['Tubuhnya tersusun dari hifa.', 'Memakan keratin pada kulit, rambut, dan kuku.', 'Menyebabkan kurap dan kutu air.']],
  ['Plasmodium', 'Protozoa', ['Eukariotik bersel satu tanpa alat gerak pada tahap dewasanya.', 'Berpindah lewat gigitan nyamuk Anopheles betina.', 'Berkembang biak di sel hati dan sel darah merah.']],
  ['Entamoeba histolytica', 'Protozoa', ['Bersel satu dan bergerak dengan kaki semu.', 'Tertelan dalam bentuk kista dari air yang tercemar.', 'Menyebabkan disentri, tinja penderitanya berdarah dan berlendir.']],
  ['Trypanosoma', 'Protozoa', ['Bersel satu dengan flagela dan selaput bergelombang.', 'Hidup di plasma darah, bukan di dalam sel darah merah.', 'Menyebabkan penyakit tidur dan dibawa oleh lalat tsetse.']],
  ['Ascaris lumbricoides', 'Cacing', ['Bersel banyak, tubuhnya gilig dan tidak beruas.', 'Telurnya tertelan bersama makanan atau tangan yang kotor.', 'Larvanya melewati paru-paru, dewasanya hidup di usus halus.']]
];
