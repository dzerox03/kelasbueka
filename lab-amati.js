/* =====================================================================
   LAB VIRTUAL bagian 3 — pengamatan sampel air, jamur, bakteri, virus, dan DNA,
   serta uji Sachs dan ekstraksi DNA buah.
   Dimuat setelah lab.js dan lab-sma.js, memakai kerangkanya (PK_LAB, PK_COBA, pkCatat_).
   Gambar ada di folder lab/. Sampel air dan jamur adalah foto mikroskop asli dari
   iNaturalist Open Data (CC0, CC BY, CC BY-SA); pembuatnya ditulis di PK_FOTO dan
   ditampilkan di bawah foto. Gambar lain adalah model 3D buatan sendiri.
   Setelah mengubah file ini, naikkan nomornya di index.html dan sw.js.
   ===================================================================== */
document.head.insertAdjacentHTML('beforeend', `<style id="gaya-lab-amati">
.pk-bulat{width:min(100%,42vh,360px);aspect-ratio:1;border-radius:50%;overflow:hidden;background:#dfe6e2;box-shadow:0 0 0 6px #0b1319,inset 0 0 40px #000}
.pk-bulat img{width:100%;height:100%;object-fit:cover;display:block}
.pk-bulat.kotak{border-radius:18px}
.pk-bulat.tem img{filter:grayscale(1) contrast(.8) brightness(1.25) blur(.6px)}
.pk-skala{position:absolute;right:12px;bottom:10px;background:rgba(0,0,0,.6);color:#fff;border-radius:99px;padding:4px 12px;font-size:12px;font-weight:700}
.pk-kredit{font-size:12px;color:var(--muted);margin:0 0 10px;text-align:center}
.pk-kredit a{color:inherit}
.pk-kunci-ciri summary{cursor:pointer;font-weight:700;padding:8px 0}
.pk-jawab{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px}
.pk-jawab .btn{white-space:normal;min-height:52px}
.pk-gbr{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-bottom:12px}
.pk-gbr button{border:2px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:600 13px/1.25 inherit;font-family:inherit;padding:6px;cursor:pointer;min-height:92px}
.pk-gbr button.on{border-color:var(--pri);background:var(--pri-soft)}
.pk-gbr img{display:block;width:100%;height:58px;object-fit:contain;margin-bottom:4px}
.pk-basa{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-bottom:12px}
.pk-basa div{display:grid;gap:4px}.pk-basa b,.pk-basa button{display:grid;place-items:center;width:31px;height:42px;border-radius:9px;color:#fff;font:800 17px/1 inherit;font-family:inherit;border:0}
.pk-basa button{background:var(--mute-soft);color:var(--ink);border:2px dashed var(--garis-drop);cursor:pointer}
.pk-basa .bA{background:#c93d3d;color:#fff;border-style:solid}.pk-basa .bT{background:#9a6c00;color:#fff;border-style:solid}.pk-basa .bG{background:#2f7a4a;color:#fff;border-style:solid}.pk-basa .bC{background:#3560b0;color:#fff;border-style:solid}
@keyframes pkNaik{from{transform:translateY(8px);opacity:0}60%{opacity:.9}to{transform:translateY(-26px);opacity:0}}.pk-didih circle{animation:pkNaik 1.3s infinite}
@media(prefers-reduced-motion:reduce){.pk-didih circle{animation:none}}
</style>`);

/* foto: pembuat, lisensi, nomor foto di iNaturalist */
const PK_FOTO = /*FOTO*/{"daphnia":["Ken Kneidel","CC0",178143465],"paramecium":["Don Loarie","CC BY",2352002],"volvox":["Ken Kneidel","CC0",114639062],"navicula":["Patrick Hanly","CC BY",185835624],"closterium":["Petr Knotek","CC BY",162208065],"ulnaria":["crseaquist","CC BY",246719675],"euglena":["crseaquist","CC BY",170917828],"spirogyra":["Patrick Hanly","CC BY",191547550],"planaria":["Johan Kjær Prehn","CC BY",190598034],"noctiluca":["Lee Cain","CC BY",73960220],"coscinodiscus":["Allison Gong","CC BY",183974880],"copepoda":["Dmitry Kulakov","CC BY",53114783],"oscillatoria":["Patrick Hanly","CC BY",190023551],"beggiatoa":["zookanthos","CC BY",59921198],"stylonychia":["crseaquist","CC BY",165372932],"ceratium":["Charlotte Kirchner","CC BY",234938701],"stentor":["crseaquist","CC BY",180698097],"rotifera":["zookanthos","CC BY",41044769],"vorticella":["Ken Kneidel","CC0",114318906],"cyclops":["Aleksandr Novikov","CC BY",69315299],"chaetoceros":["Thomas Irvine","CC BY",215796610],"anabaena":["Lena Struwe","CC BY-SA",128131251],"pediastrum":["Ivan Sinkov","CC BY",92615414],"brachionus":["Ken Kneidel","CC0",118781686],"amoeba":["Kathy Richardson","CC BY",155979460],"rhizopus":["David Rankin","CC BY",238191331],"mucor":["Mark Richman","CC BY",173369757],"penicillium":["Mark Richman","CC BY",173503111],"aspergillus":["T. Pedro Hafermann","CC0",204326164],"cladosporium":["Björn Sothmann","CC BY-SA",221159448],"saccharomyces":["Cristian Riquelme","CC BY",65959440],"rhizopusb":["Atsushi Nakajima","CC BY",210957929]}/*FOTO*/;
const pkKredit_ = id => { const f = PK_FOTO[id]; return f ? `<p class="pk-kredit">Foto: ${esc(f[0])}, ${f[1]}, <a href="https://www.inaturalist.org/photos/${f[2]}" target="_blank" rel="noopener">iNaturalist</a> (dipotong)</p>` : ''; };

/* ---------- Data pengamatan ---------- */
/* makhluk: nama, kelompok, ciri */
const PK_AIR = {
  paramecium: ['Paramecium', 'Protozoa (Ciliophora)', 'Bentuk seperti sandal, bersel satu, seluruh tepinya bersilia.'],
  euglena: ['Euglena', 'Protista (Euglenophyta)', 'Bersel satu, hijau, memiliki bintik mata merah dan flagela.'],
  spirogyra: ['Spirogyra', 'Alga hijau (Chlorophyta)', 'Benang panjang dengan kloroplas berbentuk pita spiral.'],
  volvox: ['Volvox', 'Alga hijau (Chlorophyta)', 'Koloni berbentuk bola berongga, berisi koloni anak yang hijau.'],
  daphnia: ['Daphnia (kutu air)', 'Crustacea', 'Tubuh bercangkang tembus pandang, satu mata hitam, antena bercabang.'],
  navicula: ['Navicula', 'Diatom (Bacillariophyta)', 'Seperti perahu yang meruncing di kedua ujung, kloroplas kuning kecokelatan.'],
  ulnaria: ['Synedra (Ulnaria)', 'Diatom (Bacillariophyta)', 'Seperti jarum yang sangat panjang dan lurus, dinding dari silika.'],
  closterium: ['Closterium', 'Alga hijau (Charophyta)', 'Seperti bulan sabit hijau dengan celah bening di tengah.'],
  stylonychia: ['Stylonychia', 'Protozoa (Ciliophora)', 'Lonjong, silianya menyatu menjadi duri kaku untuk merayap.'],
  planaria: ['Planaria (Dugesia)', 'Cacing pipih (Platyhelminthes)', 'Tubuh pipih cokelat, kepala berbentuk segitiga. Penghuni sungai yang bersih.'],
  ceratium: ['Ceratium (Tripos)', 'Dinoflagellata', 'Bersel satu dengan tiga tanduk panjang seperti jangkar.'],
  noctiluca: ['Noctiluca', 'Dinoflagellata', 'Bola bening dengan satu tentakel. Dapat memancarkan cahaya di laut malam hari.'],
  copepoda: ['Copepoda laut (Acartia)', 'Crustacea', 'Tubuh lonjong dengan sepasang antena sangat panjang yang terentang.'],
  chaetoceros: ['Chaetoceros', 'Diatom (Bacillariophyta)', 'Rantai sel berbentuk kotak dengan duri panjang di setiap sudut.'],
  coscinodiscus: ['Coscinodiscus', 'Diatom (Bacillariophyta)', 'Cakram bulat seperti roda dengan butiran kloroplas cokelat keemasan.'],
  oscillatoria: ['Oscillatoria', 'Bakteri (Cyanobacteria)', 'Benang lurus hijau yang bersekat rapat seperti tumpukan koin, tanpa inti sel.'],
  beggiatoa: ['Beggiatoa', 'Bakteri belerang', 'Benang tidak berwarna berisi butiran belerang. Hidup di air kotor yang miskin oksigen.'],
  vorticella: ['Vorticella', 'Protozoa (Ciliophora)', 'Seperti lonceng terbalik pada tangkai yang dapat mengerut.'],
  rotifera: ['Rotifera (Philodina)', 'Rotifera', 'Hewan bersel banyak, tubuh beruas seperti teleskop dengan roda silia di kepala.'],
  stentor: ['Stentor', 'Protozoa (Ciliophora)', 'Seperti terompet kebiruan, mulutnya dikelilingi silia.'],
  cyclops: ['Cyclops', 'Crustacea', 'Tubuh seperti tetes air, antena pendek, ekor bercabang dengan rambut kaku.'],
  anabaena: ['Anabaena', 'Bakteri (Cyanobacteria)', 'Rantai sel seperti manik-manik, sebagian selnya mengikat nitrogen (heterosista).'],
  pediastrum: ['Pediastrum', 'Alga hijau (Chlorophyta)', 'Koloni pipih seperti roda gigi atau bintang hijau.'],
  brachionus: ['Brachionus', 'Rotifera', 'Tubuh dilindungi cangkang seperti vas dengan duri di depan dan belakang.'],
  amoeba: ['Amoeba', 'Protozoa (Rhizopoda)', 'Bentuk tidak tetap karena menjulurkan kaki semu (pseudopodia).']
};
/* sampel: nama, keterangan, warna air, isi */
const PK_SAMPEL = {
  kolam: ['Air kolam', 'Air tenang yang kaya sinar matahari dan tumbuhan air.', '#a8c66c', ['paramecium', 'euglena', 'spirogyra', 'volvox', 'daphnia']],
  sungai: ['Air sungai', 'Air mengalir yang kaya oksigen. Banyak yang melekat pada batu.', '#b9d3c2', ['navicula', 'ulnaria', 'closterium', 'stylonychia', 'planaria']],
  laut: ['Air laut', 'Air asin. Plankton menjadi dasar rantai makanan laut.', '#7cc3dc', ['ceratium', 'noctiluca', 'copepoda', 'chaetoceros', 'coscinodiscus']],
  selokan: ['Air selokan', 'Banyak bahan organik dan sedikit oksigen.', '#8d8a63', ['oscillatoria', 'beggiatoa', 'vorticella', 'rotifera', 'stentor']],
  sawah: ['Air sawah', 'Air dangkal yang hangat dan kaya pupuk.', '#c2b56b', ['cyclops', 'anabaena', 'pediastrum', 'brachionus', 'amoeba']]
};
/* jamur: nama, kelompok, struktur spora, ciri, tempat atau manfaat */
const PK_JAMUR = {
  rhizopus: ['Rhizopus stolonifer', 'Zygomycota', 'Sporangium', 'Sporangium berupa bola kehitaman di ujung tangkai yang rapat, dengan hifa putih seperti kapas. Difoto dengan perbesaran rendah.', 'Kapang pada roti dan buah. Kerabatnya dipakai membuat tempe.'],
  mucor: ['Mucor', 'Zygomycota', 'Sporangium', 'Satu sporangium besar berisi ribuan spora, di ujung satu tangkai (sporangiofor) tanpa sekat.', 'Kapang pada sisa makanan dan kotoran hewan.'],
  aspergillus: ['Aspergillus', 'Ascomycota', 'Konidium', 'Ujung tangkai membengkak seperti bola dan dikelilingi rantai konidium, seperti bunga dandelion.', 'Ada yang dipakai membuat kecap, ada yang menghasilkan racun aflatoksin.'],
  penicillium: ['Penicillium', 'Ascomycota', 'Konidium', 'Tangkainya bercabang seperti sapu atau kuas, dengan rantai konidium di ujungnya.', 'Penghasil antibiotik penisilin dan kapang pada jeruk.'],
  saccharomyces: ['Saccharomyces cerevisiae', 'Ascomycota', 'Tunas', 'Bersel satu, bulat telur, tidak berhifa. Sel baru muncul sebagai tunas. Birunya berasal dari pewarna.', 'Ragi untuk roti dan tape.'],
  cladosporium: ['Cladosporium', 'Ascomycota', 'Konidium', 'Hifa bersekat berwarna cokelat, konidiumnya lonjong dan mudah lepas.', 'Kapang gelap pada daun dan dinding lembap.']
};
/* bakteri: bentuk, golongan bentuk, ciri, contoh, keterangan */
const PK_BENTUK = {
  stafilokokus: ['Stafilokokus', 'Kokus', 'Bola yang bergerombol seperti buah anggur.', 'Staphylococcus aureus', 'Penyebab bisul dan infeksi kulit'],
  streptokokus: ['Streptokokus', 'Kokus', 'Bola yang berderet seperti rantai.', 'Streptococcus thermophilus', 'Dipakai membuat yoghurt'],
  diplokokus: ['Diplokokus', 'Kokus', 'Bola yang berpasangan dua-dua.', 'Streptococcus pneumoniae', 'Penyebab radang paru-paru'],
  basil: ['Basil tunggal', 'Basil', 'Batang yang berdiri sendiri. Contoh ini memiliki flagela di seluruh tubuh (peritrik).', 'Escherichia coli', 'Hidup di usus besar manusia'],
  streptobasil: ['Streptobasil', 'Basil', 'Batang yang bersambung seperti rantai.', 'Bacillus anthracis', 'Penyebab antraks pada ternak'],
  vibrio: ['Vibrio', 'Spiral', 'Seperti koma dengan satu flagela di ujung (monotrik).', 'Vibrio cholerae', 'Penyebab kolera'],
  spirilum: ['Spirilum', 'Spiral', 'Spiral tebal dan kaku dengan seberkas flagela di kedua ujung (amfitrik).', 'Spirillum volutans', 'Hidup di air tawar'],
  spiroket: ['Spiroket', 'Spiral', 'Spiral halus dan lentur seperti pegas panjang.', 'Leptospira interrogans', 'Penyebab leptospirosis']
};
/* virus: nama, bentuk, ukuran (nm), panjang di cetakan foto (cm), materi genetik, inang, ciri */
const PK_VIRUS = {
  fag: ['Bakteriofag T4', 'Kompleks (kepala dan ekor)', 200, 5, 'DNA', 'Bakteri Escherichia coli', 'Kepala bersegi banyak, ekor, dan enam serabut ekor seperti kaki.'],
  korona: ['Virus korona', 'Bulat berselubung', 120, 4, 'RNA', 'Manusia dan hewan', 'Selubung dengan paku protein (spike) yang jarang dan besar seperti mahkota.'],
  influenza: ['Virus influenza', 'Bulat berselubung', 100, 5, 'RNA', 'Manusia, burung, babi', 'Selubung penuh paku pendek yang rapat, terdiri atas hemaglutinin dan neuraminidase.'],
  hiv: ['HIV', 'Bulat berselubung', 120, 6, 'RNA', 'Sel darah putih manusia', 'Dibelah: di dalam selubungnya ada kapsid berbentuk kerucut.'],
  tmv: ['Virus mosaik tembakau', 'Batang (heliks)', 300, 6, 'RNA', 'Tumbuhan tembakau', 'Batang lurus dari protein yang tersusun melingkari RNA.'],
  adeno: ['Adenovirus', 'Polihedral (20 sisi)', 90, 3, 'DNA', 'Saluran napas manusia', 'Kapsid 20 sisi tanpa selubung, serabut di setiap sudutnya.'],
  ebola: ['Virus ebola', 'Benang (filamen)', 900, 6, 'RNA', 'Manusia dan primata', 'Benang panjang yang melengkung, permukaannya berpaku halus.'],
  rabies: ['Virus rabies', 'Peluru', 180, 6, 'RNA', 'Mamalia, terutama anjing', 'Satu ujung bulat dan ujung lain datar, seperti peluru.']
};
/* tingkat DNA: gambar, nama, ukuran, keterangan, pertanyaan, pilihan (yang pertama benar) */
const PK_UNTAI = [
  ['gumpal', 'Gumpalan DNA hasil ekstraksi', 'Terlihat mata', 'Jutaan molekul DNA dari banyak sel saling melilit, sehingga terlihat sebagai benang putih.', 'Mengapa benang putih ini bisa dilihat tanpa mikroskop?', ['Jutaan molekul DNA menggumpal bersama', 'Satu molekul DNA berukuran besar', 'DNA berubah menjadi protein']],
  ['kromosom', 'Kromosom', 'Lebar 1.400 nm', 'DNA digulung sangat padat saat sel akan membelah. Dua lengannya yang kembar disebut kromatid.', 'Bagian tengah tempat kedua kromatid menyatu disebut …', ['Sentromer', 'Ribosom', 'Telomer']],
  ['nukleosom', 'Nukleosom', 'Lebar 11 nm', 'DNA melilit delapan protein histon, sehingga tampak seperti manik-manik pada benang.', 'Bola berwarna yang dililit DNA adalah …', ['Protein histon', 'Gula deoksiribosa', 'Enzim polimerase']],
  ['dnaheliks', 'Heliks ganda', 'Lebar 2 nm', 'Dua untai saling berpilin. Rangkanya tersusun dari gula (putih) dan fosfat (jingga).', 'Rangka luar untai DNA tersusun dari …', ['Gula dan fosfat', 'Basa nitrogen saja', 'Protein dan lemak']],
  ['dnabasa', 'Pasangan basa', 'Jarak antarbasa 0,34 nm', 'Adenin (merah) selalu berpasangan dengan timin (kuning), guanin (hijau) dengan sitosin (biru).', '', []]
];
/* perlakuan daun: nama, gambar awal, gambar akhir, hasil */
const PK_DAUN = {
  foil: ['Sebagian ditutup foil', 'daun_foil', 'daun_uji', 'Bagian terbuka biru kehitaman, bagian yang ditutup cokelat', 'Amilum hanya ada di bagian terbuka'],
  terang: ['Terkena cahaya penuh', 'daun_hijau', 'daun_penuh', 'Seluruh daun biru kehitaman', 'Amilum ada di seluruh daun'],
  gelap: ['Disimpan di tempat gelap 2 hari', 'daun_hijau', 'daun_gelap', 'Seluruh daun cokelat', 'Tidak ada amilum']
};
const PK_SACHS = [['jemur', 'Jemur 6 jam', 'Daun disiapkan sesuai perlakuannya.'], ['rebus', 'Rebus dalam air', 'Air panas mematikan sel sehingga pereaksi mudah masuk.'], ['alkohol', 'Rebus dalam alkohol di penangas air', 'Alkohol panas melarutkan klorofil. Alkoholnya menjadi hijau dan daunnya pucat.'],
  ['bilas', 'Bilas dengan air hangat', 'Daun yang kaku menjadi lunak lagi dan sisa alkoholnya hilang.'], ['lugol', 'Tetesi lugol', 'Lugol bereaksi dengan amilum dan berubah menjadi biru kehitaman.']];
const PK_BUAH = { stroberi: ['Stroberi', '#d9505a'], pisang: ['Pisang', '#ecd98f'], kiwi: ['Kiwi', '#a9cc55'], pepaya: ['Pepaya', '#f08a4a'], bawang: ['Bawang merah', '#c987a6'] };
const PK_HASIL_DNA = ['Tidak ada', 'Sedikit', 'Banyak'];
const pkHasilDna_ = d => Math.max(0, 2 - (d.s ? 0 : 2) - (d.g ? 0 : 1) - (d.a === 'd' ? 0 : 1));

const PK_AMAN_MIKRO = 'Cuci tangan setelah praktikum dan jangan membuka biakan yang tertutup.';
Object.assign(PK_LAB, {
  sampelair: { nama: 'Penghuni Sampel Air', warna: '#0e7490', ket: 'Pilih sampel air, lalu kenali penghuninya', waktu: 30, foto: 'volvox',
    tujuan: 'Mengamati dan mengenali makhluk hidup di dalam air kolam, sungai, laut, selokan, dan sawah berdasarkan cirinya.',
    alat: ['Sampel air kolam, sungai, laut, selokan, dan sawah', 'Mikroskop cahaya', 'Kaca benda, kaca penutup, dan pipet tetes', 'Kunci ciri makhluk hidup air'],
    langkah: ['Pilih sampel air dan ambil setetes.', 'Putar fokus sampai bayangannya tajam.', 'Cocokkan bentuknya dengan kunci ciri, lalu tentukan namanya.', 'Geser preparat untuk mencari makhluk hidup lain.', 'Kenali sedikitnya 10 makhluk hidup dari sampel yang berbeda.'],
    aman: 'Ambil sampel bersama guru atau orang dewasa, dan pakai sarung tangan untuk air selokan. Cuci tangan dengan sabun setelahnya. Pada air sungguhan, jenis yang ditemukan bisa berbeda setiap kali.',
    target: [10, 'makhluk hidup'],
    tabel: d => ({ kepala: ['Sampel', 'Makhluk hidup', 'Kelompok', 'Ciri'], baris: d.map(x => [PK_SAMPEL[x.a][0]].concat(PK_AIR[x.m])) }),
    soal: [
      ['Euglena dapat berfotosintesis sekaligus bergerak. Bagian apa yang dipakai untuk bergerak?', ['Flagela', 'Silia', 'Kaki semu', 'Tentakel'], 'Euglena memiliki flagela seperti cambuk. Kloroplasnya dipakai untuk fotosintesis.'],
      ['Mengapa Beggiatoa mudah ditemukan di air selokan?', ['Tahan hidup di air yang miskin oksigen dan kaya sulfida', 'Memerlukan air asin', 'Memerlukan air yang sangat jernih', 'Hanya hidup di air yang mengalir deras'], 'Beggiatoa memperoleh energi dari senyawa belerang (sulfida) yang banyak terbentuk di air kotor.'],
      ['Apa peran fitoplankton seperti diatom di laut?', ['Produsen', 'Konsumen tingkat 1', 'Konsumen tingkat 2', 'Pengurai'], 'Fitoplankton berfotosintesis dan menjadi makanan bagi zooplankton seperti copepoda.'],
      ['Oscillatoria berwarna hijau, tetapi tidak termasuk alga hijau. Apa alasannya?', ['Selnya tidak memiliki membran inti', 'Tidak dapat berfotosintesis', 'Bersel banyak', 'Hidup di air'], 'Oscillatoria adalah Cyanobacteria. Selnya prokariotik, sedangkan alga hijau eukariotik.'],
      ['Banyak planaria ditemukan di suatu sungai. Apa kemungkinan keadaan air sungai itu?', ['Bersih dan kaya oksigen', 'Tercemar berat', 'Asin', 'Tidak mengandung oksigen'], 'Planaria peka terhadap pencemaran, sehingga dapat dipakai sebagai petunjuk (bioindikator) air bersih.']
    ] },
  jamur: { nama: 'Jamur Mikroskopis', warna: '#7c5a2b', ket: 'Kenali kapang dan khamir dari sporanya', waktu: 20, foto: 'aspergillus',
    tujuan: 'Mengamati bentuk hifa dan spora beberapa jamur mikroskopis, lalu menentukan nama dan cara perkembangbiakannya.',
    alat: ['Preparat Rhizopus, Mucor, Aspergillus, Penicillium, Saccharomyces, dan Cladosporium', 'Mikroskop cahaya', 'Kunci ciri jamur'],
    langkah: ['Pilih preparat.', 'Putar fokus sampai bayangannya tajam.', 'Tentukan nama jamur dari bentuk hifa dan sporanya.', 'Tentukan struktur yang dipakai untuk berkembang biak.', 'Selesaikan sedikitnya 5 preparat.'],
    aman: 'Spora jamur mudah terhirup. Pakai masker, jangan mencium biakan, dan jangan membuka cawan di dekat wajah. ' + PK_AMAN_MIKRO,
    target: [5, 'jamur'],
    tabel: d => ({ kepala: ['Jamur', 'Kelompok', 'Berkembang biak dengan', 'Peran'], baris: d.map(x => { const j = PK_JAMUR[x.m]; return [j[0], j[1], j[2], j[4]]; }) }),
    soal: [
      ['Apa perbedaan utama khamir (ragi) dengan kapang?', ['Khamir bersel satu, kapang membentuk hifa', 'Khamir berklorofil, kapang tidak', 'Khamir prokariotik, kapang eukariotik', 'Khamir selalu merugikan'], 'Saccharomyces adalah khamir bersel satu. Kapang tersusun dari benang hifa yang membentuk miselium.'],
      ['Tangkai spora Penicillium tampak seperti …', ['Sapu atau kuas', 'Bola tunggal', 'Bulan sabit', 'Pegas'], 'Cabang-cabang di ujung konidiofor membentuk susunan seperti kuas. Nama Penicillium berasal dari kata yang berarti kuas.'],
      ['Jamur dari marga apa yang berperan utama dalam pembuatan tempe?', ['Rhizopus', 'Penicillium', 'Cladosporium', 'Saccharomyces'], 'Hifa Rhizopus mengikat biji kedelai menjadi padat dan memecah proteinnya.'],
      ['Mengapa jamur tidak termasuk tumbuhan?', ['Tidak berklorofil dan dinding selnya dari kitin', 'Tidak memiliki inti sel', 'Tidak memiliki dinding sel', 'Selalu bersel satu'], 'Jamur menyerap makanan dari lingkungannya (heterotrof), dan dinding selnya tersusun dari kitin.'],
      ['Saccharomyces dipakai untuk mengembangkan adonan roti karena menghasilkan …', ['Karbon dioksida', 'Oksigen', 'Nitrogen', 'Penisilin'], 'Fermentasi gula oleh ragi menghasilkan alkohol dan karbon dioksida. Gas itu membuat adonan mengembang.']
    ] },
  bakteri: { nama: 'Bentuk Bakteri', warna: '#15803d', ket: 'Bedakan kokus, basil, dan spiral', waktu: 20, foto: 'basil',
    tujuan: 'Mengenali bentuk dan susunan sel bakteri, serta letak flagelanya.',
    alat: ['Delapan sampel bakteri', 'Mikroskop elektron (gambar model 3D dengan warna buatan)', 'Kunci bentuk bakteri'],
    langkah: ['Pilih sampel.', 'Putar fokus sampai bayangannya tajam.', 'Perhatikan bentuk sel, susunannya, dan flagelanya.', 'Tentukan bentuknya untuk sedikitnya 6 sampel.'],
    aman: 'Bakteri penyebab penyakit tidak boleh dibiakkan di sekolah. Pengamatan sungguhan di sekolah memakai preparat awetan atau bakteri yoghurt. Mikroskop elektron hanya menghasilkan gambar hitam putih; warnanya ditambahkan dengan komputer.',
    target: [6, 'sampel'],
    tabel: d => ({ kepala: ['Bentuk', 'Golongan', 'Contoh', 'Keterangan'], baris: d.map(x => { const b = PK_BENTUK[x.m]; return [b[0], b[1], b[3], b[4]]; }) }),
    soal: [
      ['Bakteri berbentuk bola yang bergerombol seperti buah anggur disebut …', ['Stafilokokus', 'Streptokokus', 'Diplokokus', 'Streptobasil'], 'Awalan stafilo- berarti gerombolan, strepto- berarti rantai, dan diplo- berarti berpasangan.'],
      ['Bakteri yang memiliki flagela di seluruh permukaan tubuhnya disebut …', ['Peritrik', 'Monotrik', 'Amfitrik', 'Atrik'], 'Monotrik memiliki satu flagela, amfitrik memilikinya di kedua ujung, dan atrik tidak memilikinya.'],
      ['Bakteri penyebab kolera berbentuk …', ['Koma (vibrio)', 'Bola', 'Batang bersambung', 'Pegas panjang'], 'Vibrio cholerae berbentuk koma dan bergerak dengan satu flagela.'],
      ['Bagian apa yang tidak dimiliki sel bakteri?', ['Membran inti', 'Ribosom', 'Dinding sel', 'DNA'], 'Bakteri adalah prokariotik. DNA-nya berada di daerah nukleoid tanpa membran inti.'],
      ['Bakteri mana yang bermanfaat dalam pembuatan yoghurt?', ['Streptococcus thermophilus', 'Staphylococcus aureus', 'Leptospira interrogans', 'Vibrio cholerae'], 'Bersama Lactobacillus, bakteri ini mengubah laktosa menjadi asam laktat.']
    ] },
  virus: { nama: 'Pengamatan Virus', warna: '#1e3a8a', ket: 'Kenali bentuk virus dan hitung ukurannya', waktu: 25, foto: 'fag',
    tujuan: 'Mengenali bentuk beberapa virus dan menghitung ukuran sebenarnya dari skala foto.',
    alat: ['Delapan sampel virus yang sudah tidak aktif', 'Mikroskop elektron (gambar model 3D)', 'Penggaris dan skala foto'],
    langkah: ['Pilih sampel dan pertajam bayangannya.', 'Tentukan nama virus dari bentuknya.', 'Hitung ukuran sebenarnya: panjang pada foto × skala.', 'Baca materi genetik dan inangnya. Selesaikan sedikitnya 5 virus.'],
    aman: 'Virus terlalu kecil untuk mikroskop cahaya, jadi pengamatannya memakai mikroskop elektron di laboratorium khusus. Warna pada gambar model ditambahkan supaya bagiannya mudah dibedakan.',
    target: [5, 'virus'],
    tabel: d => ({ kepala: ['Virus', 'Bentuk', 'Ukuran', 'Materi genetik', 'Inang'], baris: d.map(x => { const v = PK_VIRUS[x.m]; return [v[0], v[1], v[2] + ' nm', v[4], v[5]]; }) }),
    soal: [
      ['Mengapa virus tidak dapat dilihat dengan mikroskop cahaya biasa?', ['Ukurannya lebih kecil daripada batas kemampuan mikroskop cahaya', 'Virus tidak berwarna hijau', 'Virus selalu bergerak cepat', 'Virus hanya hidup di air'], 'Batas mikroskop cahaya sekitar 200 nm. Sebagian besar virus lebih kecil dari itu.'],
      ['Selubung protein yang membungkus materi genetik virus disebut …', ['Kapsid', 'Kapsul', 'Sitoplasma', 'Membran inti'], 'Kapsid tersusun dari kapsomer. Sebagian virus masih memiliki selubung lemak di luarnya.'],
      ['Panjang virus pada foto 6 cm dan skala foto 1 cm = 50 nm. Berapa panjang sebenarnya?', ['300 nm', '56 nm', '120 nm', '30 nm'], 'Panjang sebenarnya = 6 × 50 nm = 300 nm.'],
      ['Mengapa virus hanya dapat memperbanyak diri di dalam sel hidup?', ['Tidak memiliki ribosom dan alat metabolisme sendiri', 'Tidak memiliki materi genetik', 'Tidak memiliki protein', 'Tidak tahan cahaya'], 'Virus memakai ribosom, enzim, dan energi sel inangnya. Karena itu virus disebut parasit intraseluler obligat.'],
      ['Virus yang menyerang bakteri disebut …', ['Bakteriofag', 'Bakteriosin', 'Retrovirus', 'Prion'], 'Bakteriofag menempel dengan serabut ekornya, lalu menyuntikkan DNA ke dalam bakteri.']
    ] },
  untaidna: { nama: 'Pengamatan Untai DNA', warna: '#6d28d9', ket: 'Dari gumpalan DNA sampai pasangan basa', waktu: 20, foto: 'dnaheliks',
    tujuan: 'Mengamati susunan DNA dari gumpalan, kromosom, nukleosom, heliks ganda, sampai pasangan basanya.',
    alat: ['DNA hasil ekstraksi', 'Gambar model 3D dari pengamatan mikroskop elektron dan sinar-X', 'Kode basa nitrogen: A, T, G, C'],
    langkah: ['Amati DNA mulai dari yang terlihat mata.', 'Jawab pertanyaan di setiap tingkat untuk memperbesar lagi.', 'Pada tingkat terakhir, pasangkan basa untai kedua.', 'Bandingkan ukuran kelima tingkat.'],
    aman: 'Pasangan basa tidak terlihat dengan mikroskop cahaya. Bentuk heliks ganda ditemukan tahun 1953 dari foto difraksi sinar-X. Warna pada model hanya untuk membedakan bagian.',
    target: [5, 'tingkat'],
    tabel: d => ({ kepala: ['Yang diamati', 'Ukuran', 'Hasil pengamatan'], baris: d.map(x => { const t = PK_UNTAI[x.t]; return [t[1], t[2], t[3] + (x.b ? ` Untai ${x.b} berpasangan dengan ${x.c}.` : '')]; }) }),
    soal: [
      ['Satu untai DNA berurutan ATGCCA. Bagaimana untai pasangannya?', ['TACGGT', 'ATGCCA', 'UACGGU', 'TAGCCT'], 'A berpasangan dengan T, dan G berpasangan dengan C.'],
      ['Ikatan apa yang menghubungkan dua basa yang berpasangan?', ['Ikatan hidrogen', 'Ikatan peptida', 'Ikatan ion', 'Ikatan glikosidik'], 'A dan T dihubungkan dua ikatan hidrogen, sedangkan G dan C tiga ikatan hidrogen.'],
      ['Apa saja yang menyusun satu nukleotida DNA?', ['Gula deoksiribosa, fosfat, dan basa nitrogen', 'Gula ribosa, asam amino, dan basa', 'Asam lemak dan gliserol', 'Protein histon dan fosfat'], 'Nukleotida tersambung melalui gula dan fosfatnya sehingga membentuk satu untai.'],
      ['Sampel DNA mengandung 30% adenin. Berapa persen guaninnya?', ['20%', '30%', '40%', '70%'], 'A = T = 30%, jadi G + C = 40%. Karena G = C, guaninnya 20%.'],
      ['Apa fungsi protein histon?', ['Tempat DNA digulung supaya padat', 'Menghasilkan energi', 'Memecah DNA', 'Membentuk membran inti'], 'DNA satu sel manusia panjangnya sekitar 2 meter. Histon membantu menggulungnya ke dalam inti sel.']
    ] },
  sachs: { nama: 'Uji Sachs', warna: '#3f7d20', ket: 'Buktikan fotosintesis menghasilkan amilum', waktu: 20, foto: 'daun_uji',
    tujuan: 'Membuktikan bahwa fotosintesis memerlukan cahaya dan menghasilkan amilum.',
    alat: ['Daun segar', 'Kertas aluminium (foil)', 'Air, alkohol 70%, dan larutan lugol', 'Gelas kimia, tabung reaksi, penangas air, dan pinset'],
    langkah: ['Pilih perlakuan daun.', 'Kerjakan lima tahap dengan urutan yang tepat.', 'Amati warna daun setelah ditetesi lugol.', 'Tentukan bagian yang mengandung amilum. Ulangi untuk ketiga perlakuan.'],
    aman: 'Alkohol mudah terbakar. Panaskan alkohol di dalam penangas air, jangan langsung di atas api. Pakai kacamata pelindung dan pinset.',
    target: [3, 'perlakuan'],
    tabel: d => ({ kepala: ['Perlakuan daun', 'Warna setelah lugol', 'Kesimpulan'], baris: d.map(x => { const p = PK_DAUN[x.p]; return [p[0], p[3], p[4]]; }) }),
    soal: [
      ['Mengapa daun direbus di dalam alkohol?', ['Melarutkan klorofil', 'Menambah amilum', 'Mematikan kuman', 'Membuat daun kaku'], 'Setelah klorofil larut, warna lugol pada daun mudah terlihat.'],
      ['Bagian daun yang ditutup foil tidak menjadi biru kehitaman. Apa artinya?', ['Tidak ada amilum karena tidak berfotosintesis', 'Bagian itu mengandung banyak glukosa', 'Lugolnya kurang banyak', 'Bagian itu tidak memiliki sel'], 'Tanpa cahaya, bagian itu tidak membuat amilum.'],
      ['Mengapa tanaman disimpan di tempat gelap sebelum percobaan Sachs?', ['Supaya amilum yang lama habis dipakai', 'Supaya klorofilnya bertambah', 'Supaya daun mendapat oksigen', 'Supaya daunnya menjadi kering'], 'Dengan begitu, amilum yang ditemukan pasti terbentuk selama percobaan.'],
      ['Mengapa alkohol dipanaskan di dalam penangas air?', ['Alkohol mudah terbakar', 'Alkohol tidak bisa mendidih', 'Supaya alkohol tetap dingin', 'Supaya air berubah menjadi alkohol'], 'Penangas air mencegah uap alkohol terkena api secara langsung.'],
      ['Percobaan Sachs membuktikan bahwa fotosintesis menghasilkan …', ['Amilum', 'Oksigen', 'Protein', 'Nitrogen'], 'Oksigen dibuktikan oleh percobaan Ingenhousz, sedangkan amilum oleh percobaan Sachs.']
    ] },
  dnabuah: { nama: 'Ekstraksi DNA Buah', warna: '#be123c', ket: 'Ambil DNA buah dengan sabun dan garam', waktu: 20, foto: 'stroberi',
    tujuan: 'Memisahkan DNA dari sel buah dan menyelidiki fungsi sabun, garam, serta alkohol dingin.',
    alat: ['Stroberi, pisang, kiwi, pepaya, atau bawang merah', 'Sabun cuci piring cair', 'Garam dapur', 'Alkohol 95% dingin', 'Kantong plastik, saringan, tabung reaksi, dan lidi'],
    langkah: ['Pilih buah dan bahan yang dipakai.', 'Lumatkan buah, campur dengan larutan, lalu saring.', 'Tuang alkohol pelan-pelan lewat dinding tabung.', 'Amati lapisan di antara filtrat dan alkohol.', 'Ubah satu bahan saja, lalu bandingkan. Lakukan minimal 4 percobaan.'],
    aman: 'Alkohol mudah terbakar, jadi jauhkan dari api. Buah yang sudah dipakai praktikum tidak boleh dimakan. Benang yang terlihat adalah DNA yang masih bercampur sedikit protein.',
    target: [4, 'percobaan'],
    tabel: d => ({ kepala: ['No', 'Buah', 'Sabun', 'Garam', 'Alkohol', 'Benang DNA'], baris: d.map((x, i) => [i + 1, PK_BUAH[x.b][0], x.s ? 'Ada' : 'Tidak', x.g ? 'Ada' : 'Tidak', x.a === 'd' ? 'Dingin' : 'Suhu ruang', PK_HASIL_DNA[x.n]]) }),
    soal: [
      ['Apa fungsi sabun dalam ekstraksi DNA?', ['Memecah membran sel dan membran inti', 'Mewarnai DNA', 'Mengendapkan DNA', 'Menambah jumlah DNA'], 'Membran tersusun dari lemak. Sabun melarutkan lemak sehingga DNA keluar dari inti.'],
      ['Apa fungsi garam?', ['Membantu DNA menggumpal dan lepas dari protein', 'Memberi rasa asin', 'Memecah dinding sel', 'Menurunkan suhu'], 'Ion natrium menetralkan muatan negatif DNA, sehingga molekulnya dapat saling mendekat.'],
      ['Mengapa DNA mengendap di dalam alkohol?', ['DNA tidak larut dalam alkohol', 'DNA bereaksi dengan alkohol membentuk gula', 'Alkohol lebih berat daripada air', 'Alkohol mengubah DNA menjadi protein'], 'DNA larut dalam air, tetapi tidak larut dalam alkohol. Alkohol dingin memberi endapan yang lebih banyak.'],
      ['Mengapa buah harus dilumatkan dulu?', ['Memecah dinding sel supaya isinya keluar', 'Menghilangkan warnanya', 'Mengurangi airnya', 'Mematikan bakteri'], 'Melumatkan buah merusak jaringan dan dinding sel, sehingga larutan sabun mudah mencapai sel.'],
      ['Stroberi sering dipakai karena sebagian besar varietasnya oktoploid. Apa artinya?', ['Memiliki delapan set kromosom', 'Memiliki delapan kromosom', 'Memiliki delapan biji', 'Memiliki delapan sel'], 'Setiap sel stroberi membawa delapan set kromosom, sehingga DNA-nya banyak.']
    ] }
});

/* ---------- Lensa bersama: gambar kabur sampai fokusnya tepat ---------- */
const pkFokusTepat_ = id => 25 + pkAcak_(id.length, id.charCodeAt(0), id.charCodeAt(id.length - 1)) * 50;
const pkTajam_ = u => Math.abs(u.fok - pkFokusTepat_(u.m)) <= 4;
function pkLensa_(u, alt, info, kelas, ket){
  if (u.fm !== u.m) { u.fm = u.m; u.fok = pkFokusTepat_(u.m) > 50 ? 5 : 95; u.sudahTajam = false; }
  return `<div class="pk-meja pk-lensa"><div class="pk-bulat ${kelas || ''}"><img id="pkFotoL" src="${pkGbr_(u.m)}" alt="${alt}" width="640" height="640"></div>${info ? `<span class="pk-info">${info}</span>` : ''}${ket ? `<span class="pk-skala">${ket}</span>` : ''}</div>${pkKredit_(u.m)}`;
}
const pkGeserFokus_ = u => u.sudahTajam ? '' : `<div class="pk-geser"><label for="pkFok">Putar fokus sampai gambar tajam</label><output></output><input type="range" id="pkFok" min="0" max="100" value="${u.fok}" oninput="act.pkFokus(+this.value)"></div>`;
function pkKabur_(){ const u = S.lab.u, i = $('#pkFotoL'); if (i && !u.sudahTajam) i.style.filter = `blur(${(Math.max(0, Math.abs(u.fok - pkFokusTepat_(u.m)) - 2) * .42 + 1).toFixed(1)}px)`; }
/** Empat pilihan jawaban: yang benar dan tiga pengecoh, urutannya tetap untuk satu siswa. */
const pkEmpat_ = (benar, semua, benih) => acakUrutan([benar].concat(acakUrutan(semua.filter(x => x !== benar), benih + benar).slice(0, 3)), benih + benar + 'x');
const pkCiri_ = (judul, isi) => `<details class="pk-kunci-ciri" ${S.lab.u.kunci ? 'open' : ''} ontoggle="S.lab.u.kunci=this.open"><summary>${judul}</summary><ul class="pk-daftar">${isi.map(x => `<li><b>${x[0]}</b>: ${x[1]}</li>`).join('')}</ul></details>`;
const pkTombolJawab_ = (list, aksi) => `<div class="pk-jawab">${list.map(([v, t]) => `<button class="btn sec" onclick="act.${aksi}('${v}')">${t}</button>`).join('')}</div>`;
const pkBerikut_ = (semua, data, m) => { const i = semua.indexOf(m), l = semua.slice(i + 1).concat(semua.slice(0, i + 1)); return l.find(x => !data.some(d => d.m === x)); };

/* ---------- Mikroorganisme air ---------- */
PK_COBA.sampelair = (L, el) => {
  const u = L.u, isi = a => acakUrutan(PK_SAMPEL[a][3], L.st.benih + a), n = a => L.st.data.filter(d => d.a === a).length;
  if (!u.a) { u.a = 'kolam'; }
  if (!PK_SAMPEL[u.a][3].includes(u.m)) u.m = isi(u.a).find(m => !L.st.data.some(d => d.m === m)) || isi(u.a)[0];
  const P = PK_SAMPEL[u.a], M = PK_AIR[u.m], urut = isi(u.a), sudah = L.st.data.some(d => d.m === u.m); if (sudah) { u.fm = u.m; u.sudahTajam = true; }
  el.innerHTML = `${pkLensa_(u, 'Makhluk hidup di bidang pandang mikroskop', P[0], '', `${urut.indexOf(u.m) + 1} dari 5`)}
    <div class="card">${pkGeserFokus_(u)}
      ${!u.sudahTajam ? '' : sudah ? `<div class="pk-tanda ok"><b>${M[0]}</b> (${M[1]}). ${M[2]}</div>`
      : `<p style="margin:0 0 8px"><b>Makhluk hidup apa ini?</b></p>${pkTombolJawab_(pkEmpat_(u.m, Object.keys(PK_AIR), L.st.benih).map(m => [m, PK_AIR[m][0]]), 'pkAirJawab')}<div id="pkSaran"></div>
        ${pkCiri_('Buka kunci ciri', pkEmpat_(u.m, Object.keys(PK_AIR), L.st.benih).map(m => [PK_AIR[m][0], PK_AIR[m][2]]))}`}
      <button class="btn ${sudah ? '' : 'sec'} full" onclick="act.pkAirGeser()">Geser preparat</button>
      <label>Sampel air</label><div class="pk-pilih">${Object.keys(PK_SAMPEL).map(a => `<button class="chip ${a === u.a ? 'on' : ''}" aria-pressed="${a === u.a}" onclick="act.pkAirSampel('${a}')"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${PK_SAMPEL[a][2]};border:1px solid rgba(0,0,0,.25);margin-right:6px"></i>${PK_SAMPEL[a][0]} <small>${n(a)}/5</small></button>`).join('')}</div>
      <p class="small muted" style="margin:0">${P[1]}</p></div>`;
  pkKabur_();
};

/* ---------- Jamur ---------- */
PK_COBA.jamur = (L, el) => {
  const u = L.u, semua = acakUrutan(Object.keys(PK_JAMUR), L.st.benih); if (!u.m) u.m = semua.find(m => !L.st.data.some(d => d.m === m)) || semua[0];
  const J = PK_JAMUR[u.m], sudah = L.st.data.some(d => d.m === u.m); if (sudah) { u.fm = u.m; u.sudahTajam = true; }
  el.innerHTML = `${pkLensa_(u, 'Jamur di bidang pandang mikroskop', 'Preparat ' + (semua.indexOf(u.m) + 1))}
    <div class="card">${pkGeserFokus_(u)}
      ${!u.sudahTajam ? '' : sudah ? `<div class="pk-tanda ok"><b>${J[0]}</b> (${J[1]}). ${J[3]} ${J[4]}</div>`
      : u.nama !== u.m ? `<p style="margin:0 0 8px"><b>Jamur apa ini?</b></p>${pkTombolJawab_(pkEmpat_(u.m, Object.keys(PK_JAMUR), L.st.benih).map(m => [m, PK_JAMUR[m][0]]), 'pkJamurNama')}<div id="pkSaran"></div>${pkCiri_('Buka kunci ciri', Object.values(PK_JAMUR).map(j => [j[0], j[3]]))}`
      : `<div class="pk-tanda ok">Benar, ini <b>${J[0]}</b>.</div><p style="margin:0 0 8px"><b>Dengan apa jamur ini berkembang biak?</b></p>${pkTombolJawab_([['Sporangium', 'Spora di dalam sporangium'], ['Konidium', 'Konidium di ujung hifa'], ['Tunas', 'Tunas pada sel']], 'pkJamurSpora')}<div id="pkSaran"></div>`}
      ${pkPreparatM_(semua, L, sudah)}</div>`;
  pkKabur_();
};
const pkPreparatM_ = (semua, L, sudah) => `${sudah && pkBerikut_(semua, L.st.data, L.u.m) ? '<button class="btn full" onclick="act.pkBerikutM()">Sampel berikutnya</button>' : ''}<label>Sampel</label>${pkChip_('pkPilihM', semua.map((m, i) => [m, (L.st.data.some(d => d.m === m) ? '✓ ' : '') + (i + 1)]), L.u.m)}`;

/* ---------- Bakteri ---------- */
PK_COBA.bakteri = (L, el) => {
  const u = L.u, semua = acakUrutan(Object.keys(PK_BENTUK), L.st.benih); if (!u.m) u.m = semua.find(m => !L.st.data.some(d => d.m === m)) || semua[0];
  const B = PK_BENTUK[u.m], sudah = L.st.data.some(d => d.m === u.m); if (sudah) { u.fm = u.m; u.sudahTajam = true; }
  el.innerHTML = `${pkLensa_(u, 'Sel bakteri diperbesar', 'Sampel ' + (semua.indexOf(u.m) + 1), 'kotak', 'Warna buatan')}
    <div class="card">${pkGeserFokus_(u)}
      ${!u.sudahTajam ? '' : sudah ? `<div class="pk-tanda ok"><b>${B[0]}</b>, golongan ${B[1].toLowerCase()}. ${B[2]} Contoh: <i>${B[3]}</i>. ${B[4]}.</div>`
      : `<p style="margin:0 0 8px"><b>Apa bentuk bakteri ini?</b></p>${pkTombolJawab_(pkEmpat_(u.m, Object.keys(PK_BENTUK), L.st.benih).map(m => [m, PK_BENTUK[m][0]]), 'pkBentuk')}<div id="pkSaran"></div>${pkCiri_('Buka kunci bentuk', Object.values(PK_BENTUK).map(b => [b[0], b[2]]))}`}
      ${pkPreparatM_(semua, L, sudah)}</div>`;
  pkKabur_();
};

/* ---------- Virus ---------- */
PK_COBA.virus = (L, el) => {
  const u = L.u, semua = acakUrutan(Object.keys(PK_VIRUS), L.st.benih); if (!u.m) u.m = semua.find(m => !L.st.data.some(d => d.m === m)) || semua[0];
  const V = PK_VIRUS[u.m], sudah = L.st.data.some(d => d.m === u.m), warna = sudah || u.nama === u.m; if (sudah) { u.fm = u.m; u.sudahTajam = true; }
  el.innerHTML = `${pkLensa_(u, 'Virus pada mikroskop elektron', 'Sampel ' + (semua.indexOf(u.m) + 1), 'kotak' + (warna ? '' : ' tem'), warna ? 'Model 3D, warna buatan' : 'Gaya mikroskop elektron')}
    <div class="card">${pkGeserFokus_(u)}
      ${!u.sudahTajam ? '' : sudah ? `<div class="pk-tanda ok"><b>${V[0]}</b>, ${V[2]} nm. ${V[6]} Materi genetiknya ${V[4]}. Inangnya ${V[5].charAt(0).toLowerCase() + V[5].slice(1)}.</div>`
      : !warna ? `<p style="margin:0 0 8px"><b>Virus apa ini?</b></p>${pkTombolJawab_(pkEmpat_(u.m, Object.keys(PK_VIRUS), L.st.benih).map(m => [m, PK_VIRUS[m][0]]), 'pkVirusNama')}<div id="pkSaran"></div>${pkCiri_('Buka kunci bentuk', Object.values(PK_VIRUS).map(v => [v[0], v[6]]))}`
      : `<div class="pk-tanda ok">Benar, ini <b>${V[0]}</b>. ${V[6]}</div><p>Pada cetakan foto, panjangnya <b>${V[3]} cm</b>. Skala foto: <b>1 cm = ${V[2] / V[3]} nm</b>.</p><button id="pkMulai" hidden></button><div id="pkSaran"></div>`}
      ${pkPreparatM_(semua, L, sudah)}</div>`;
  if (warna && !sudah) pkBaca_('Berapa ukuran sebenarnya?', 'nm', V[2], 0, () => { pkCatat_({ m: u.m }, `${V[0]} dicatat`); setTimeout(pkLagi_); });
  if (!u.sudahTajam) pkKabur_();
};

/* ---------- Untai DNA ---------- */
const pkUntaiSoal_ = L => Array.from({ length: 8 }, (_, i) => 'ATGC'[Math.floor(pkAcak_(i, +String(L.st.benih).slice(-6) || 7) * 4)]).join('');
const PK_PASANG = { A: 'T', T: 'A', G: 'C', C: 'G' };
PK_COBA.untaidna = (L, el) => {
  const u = L.u, maju = Math.min(4, L.st.data.length); if (u.t == null || u.t > maju) u.t = maju;
  const T = PK_UNTAI[u.t], sudah = L.st.data.some(d => d.t === u.t), akhir = u.t === 4, s = pkUntaiSoal_(L); if (!u.b) u.b = Array(8).fill('');
  el.innerHTML = `<div class="pk-meja pk-lensa"><div class="pk-bulat kotak"><img src="${pkGbr_(T[0])}" alt="${T[1]}" width="640" height="640"></div><span class="pk-info">${T[1]}</span><span class="pk-skala">${T[2]}</span></div>
    <div class="card"><div class="pk-tanda">${T[3]}</div>
      ${sudah ? (u.t < 4 ? '<button class="btn full" onclick="act.pkUntaiPilih(S.lab.u.t+1)">Perbesar lagi</button>' : '<div class="pk-tanda ok">Semua tingkat sudah diamati.</div>')
      : akhir ? `<p style="margin:0 0 8px"><b>Lengkapi untai kedua. Ketuk kotak kosong untuk mengganti basanya.</b></p><div class="pk-basa">${s.split('').map((b, i) => `<div><b class="b${b}">${b}</b><button class="${u.b[i] ? 'b' + u.b[i] : ''}" aria-label="Pasangan basa ${b} nomor ${i + 1}: ${u.b[i] || 'kosong'}" onclick="act.pkBasa(${i})">${u.b[i] || '?'}</button></div>`).join('')}</div><div id="pkSaran"></div><button class="btn full" ${u.b.includes('') ? 'disabled' : ''} onclick="act.pkBasaCek()">Periksa pasangan</button>`
      : `<p style="margin:0 0 8px"><b>${T[4]}</b></p>${acakUrutan(T[5], L.st.benih + u.t).map(o => `<button class="btn sec full" style="white-space:normal;margin-bottom:8px" onclick="act.pkUntaiJawab(${T[5].indexOf(o)})">${o}</button>`).join('')}<div id="pkSaran"></div>`}
      <label>Tingkat</label>${pkChip_('pkUntaiPilih', PK_UNTAI.map((t, i) => [i, `${L.st.data.some(d => d.t === i) ? '✓ ' : ''}${i + 1}`, i > maju]), u.t)}</div>`;
};

/* ---------- Uji Sachs ---------- */
const pkKacaGelas_ = (x, y, w, h) => `<path d="M${x} ${y}v${h - 8}a8 8 0 0 0 8 8h${w - 16}a8 8 0 0 0 8-8V${y}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3"/><path d="M${x + 9} ${y + 8}v${h - 26}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/><path d="M${x + w - 8} ${y + 10}v${h - 34}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="5" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>`;
const pkDidih_ = (x, y, w) => pkTenang_() ? '' : `<g class="pk-didih" fill="#fff" opacity=".7">${Array.from({ length: 9 }, (_, i) => `<circle cx="${x + pkAcak_(i, 3) * w}" cy="${y - pkAcak_(i, 5) * 34}" r="${1.4 + pkAcak_(i, 7) * 2}" style="animation-delay:${(pkAcak_(i, 9) * 1.3).toFixed(2)}s"/>`).join('')}</g>`;
const pkApi_ = x => `<path d="M${x} 214c-10-10-3-17 0-27 3 10 10 17 0 27z" fill="#3b82f6"/><path d="M${x} 212c-5-6-1-10 0-15 1 5 5 9 0 15z" fill="#bfdbfe"/><path d="M${x - 18} 238v-14a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v14z" fill="#46535f"/>`;
PK_COBA.sachs = (L, el) => {
  const u = L.u; if (!u.p) Object.assign(u, { p: 'foil', n: 0, jw: '' });
  const P = PK_DAUN[u.p], sudah = L.st.data.some(d => d.p === u.p); if (sudah) u.n = 5;
  const g = u.n < 2 ? P[1] : u.n < 3 ? 'daun_rebus' : u.n < 5 ? 'daun_pucat' : P[2], masak = u.n === 2 || u.n === 3, daun = (x, y, w) => `<image href="${pkGbr_(g)}" x="${x}" y="${y}" width="${w}" height="${w * .58}"/>`;
  el.innerHTML = `<div class="pk-meja"><svg viewBox="0 0 360 240" role="img" aria-label="Daun setelah tahap ${u.n}"><image href="${pkGbr_('meja')}" width="360" height="240" preserveAspectRatio="xMidYMid slice"/>
      ${u.n === 1 && u.p !== 'gelap' ? '<circle cx="316" cy="40" r="22" fill="#fde047"/><circle cx="316" cy="40" r="34" fill="#fde047" opacity=".35"/>' : ''}
      ${masak ? `<path d="M96 184h168M112 184v54M248 184v54" stroke="#5b6670" stroke-width="5" stroke-linecap="round"/>${pkApi_(180)}<path d="M104 78h152v96a8 8 0 0 1-8 8H112a8 8 0 0 1-8-8z" fill="${u.n === 3 ? '#bfe0ee' : '#cfe6d2'}" opacity=".55"/>
        ${u.n === 3 ? '<path d="M126 92h108v72a8 8 0 0 1-8 8H134a8 8 0 0 1-8-8z" fill="#58a53c" opacity=".62"/>' : ''}${daun(u.n === 3 ? 134 : 116, u.n === 3 ? 104 : 96, u.n === 3 ? 92 : 128)}${pkDidih_(114, 168, 130)}${u.n === 3 ? pkKacaGelas_(126, 66, 108, 106) : ''}${pkKacaGelas_(104, 52, 152, 130)}`
      : `<ellipse cx="180" cy="196" rx="150" ry="24" fill="#000" opacity=".16"/><ellipse cx="180" cy="150" rx="158" ry="72" fill="#eef4f6" opacity=".75" stroke="#fff" stroke-width="3"/>${daun(36, 66, 288)}`}</svg><span class="pk-info">${['Daun segar', u.p === 'gelap' ? 'Disimpan di tempat gelap' : 'Sudah dijemur', 'Direbus dengan air', 'Direbus dengan alkohol', 'Sudah dibilas', 'Ditetesi lugol'][u.n]}</span></div>
    <div class="card"><label style="margin-top:0">Perlakuan daun</label>${pkChip_('pkDaun', Object.keys(PK_DAUN).map(k => [k, (L.st.data.some(d => d.p === k) ? '✓ ' : '') + PK_DAUN[k][0]]), u.p)}
      ${sudah ? `<div class="pk-tanda ok">${P[3]}. ${P[4]}.</div>`
      : u.n < 5 ? `${u.n ? `<div class="pk-tanda ok">${PK_SACHS[u.n - 1][0] === 'jemur' && u.p === 'gelap' ? 'Daun ini disimpan di tempat gelap, jadi tidak terkena cahaya.' : PK_SACHS[u.n - 1][2]}</div>` : ''}<p style="margin:0 0 8px"><b>Tahap ${u.n + 1} dari 5: apa yang dilakukan?</b></p>${acakUrutan(PK_SACHS, L.st.benih + u.p).filter(t => PK_SACHS.indexOf(t) >= u.n).map(t => `<button class="btn sec full" style="white-space:normal;margin-bottom:8px" onclick="act.pkSachs('${t[0]}')">${t[0] === 'jemur' && u.p === 'gelap' ? 'Simpan di tempat gelap 2 hari' : t[1]}</button>`).join('')}<div id="pkSaran"></div>`
      : `<p style="margin:0 0 8px"><b>Bagian mana yang mengandung amilum?</b></p>${pkTombolJawab_([['foil', 'Hanya bagian yang terbuka'], ['terang', 'Seluruh daun'], ['gelap', 'Tidak ada']], 'pkSachsHasil')}<div id="pkSaran"></div>`}</div>`;
};

/* ---------- Ekstraksi DNA buah ---------- */
PK_COBA.dnabuah = (L, el) => {
  const u = L.u; if (!u.b) Object.assign(u, { b: 'stroberi', s: 1, g: 1, a: 'd', w: 0, hasil: null });
  const B = PK_BUAH[u.b]; u.jalan = false;
  el.innerHTML = `<div class="pk-meja"><svg viewBox="0 0 360 250" role="img" aria-label="Ekstraksi DNA ${B[0]}"><image href="${pkGbr_('meja')}" width="360" height="250" preserveAspectRatio="xMidYMid slice"/>
      <g id="pkAwal"><ellipse cx="86" cy="222" rx="54" ry="9" opacity=".2"/><image href="${pkGbr_(u.b)}" x="26" y="112" width="120" height="116"/></g>
      <g id="pkLumat" opacity="0"><path d="M34 140q52-14 104 0l8 78q-60 16-120 0z" fill="${B[1]}"/><path d="M34 140q52-14 104 0l8 78q-60 16-120 0z" fill="#fff" fill-opacity=".18" stroke="#fff" stroke-opacity=".8" stroke-width="2.5"/><path d="M48 158q8 28 2 50M116 152q10 26 6 54" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/><g fill="#000" opacity=".12">${Array.from({ length: 16 }, (_, i) => `<circle cx="${46 + pkAcak_(i, 1) * 84}" cy="${152 + pkAcak_(i, 2) * 60}" r="${3 + pkAcak_(i, 3) * 6}"/>`).join('')}</g></g>
      <g transform="translate(250 0)"><ellipse cy="234" rx="44" ry="7" opacity=".22"/><clipPath id="pkTabKlip"><path d="M-30 36h60v162a30 30 0 0 1-60 0z"/></clipPath><g clip-path="url(#pkTabKlip)"><rect id="pkFil" x="-32" y="230" width="64" height="0" fill="${B[1]}"/><rect id="pkAlk" x="-32" y="150" width="64" height="0" fill="#e8f4fa" opacity=".55"/><image id="pkBenang" href="" x="-40" y="72" width="80" height="104" opacity="0"/></g>
        <path d="M-36 34h72M-32 36v162a32 32 0 0 0 64 0V36" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3.5" stroke-linecap="round"/><path d="M-20 52v138" stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"/><path d="M22 56v126" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/></g></svg><span class="pk-info" id="pkWaktu">${B[0]}</span></div>
    <div class="card"><div id="pkAtur"><label style="margin-top:0">Buah</label><div class="pk-gbr">${Object.keys(PK_BUAH).map(b => `<button class="${b === u.b ? 'on' : ''}" aria-pressed="${b === u.b}" onclick="act.pkSet('b','${b}')"><img src="${pkGbr_(b)}" alt="">${PK_BUAH[b][0]}</button>`).join('')}</div>
      ${pkOpsi_('Sabun', 's', [[1, 'Dipakai'], [0, 'Tidak']])}${pkOpsi_('Garam', 'g', [[1, 'Dipakai'], [0, 'Tidak']])}${pkOpsi_('Alkohol', 'a', [['d', 'Dingin'], ['r', 'Suhu ruang']])}</div>${pkTombol_('Mulai ekstraksi', 'pkEkstrak')}</div>`;
  pkSatuFaktor_(['b', 's', 'g', 'a']);
};

/* ---------- Aksi ---------- */
Object.assign(act, {
  pkFokus(v){ const u = S.lab.u; u.fok = v; if (pkTajam_(u)) { u.sudahTajam = true; pkLagi_(); } else pkKabur_(); },
  pkPilihM(m){ S.lab.u.m = m; pkLagi_(); },
  pkBerikutM(){ const L = S.lab, semua = acakUrutan(Object.keys({ jamur: PK_JAMUR, bakteri: PK_BENTUK, virus: PK_VIRUS }[L.id]), L.st.benih); L.u.m = pkBerikut_(semua, L.st.data, L.u.m) || L.u.m; pkLagi_(); },
  pkAirSampel(a){ Object.assign(S.lab.u, { a, m: '' }); pkLagi_(); },
  pkAirGeser(){
    const L = S.lab, u = L.u, l = acakUrutan(PK_SAMPEL[u.a][3], L.st.benih + u.a);
    u.m = pkBerikut_(l, L.st.data, u.m) || l[(l.indexOf(u.m) + 1) % 5]; pkLagi_();
  },
  pkAirJawab(m){
    const u = S.lab.u; if (m !== u.m) return pkSaran_(`Belum tepat. Ciri ${PK_AIR[m][0]}: ${PK_AIR[m][2].charAt(0).toLowerCase() + PK_AIR[m][2].slice(1)}`, 'no');
    pkCatat_({ a: u.a, m }, PK_AIR[m][0] + ' dicatat'); pkLagi_();
  },
  pkJamurNama(m){ const u = S.lab.u; if (m !== u.m) return pkSaran_('Belum tepat. ' + PK_JAMUR[m][0] + ': ' + PK_JAMUR[m][3].charAt(0).toLowerCase() + PK_JAMUR[m][3].slice(1), 'no'); u.nama = m; pkLagi_(); },
  pkJamurSpora(s){ const u = S.lab.u; if (s !== PK_JAMUR[u.m][2]) return pkSaran_('Belum tepat. Perhatikan apakah sporanya terbungkus, berantai di ujung hifa, atau berupa sel yang menonjol dari sel lain.', 'no'); pkCatat_({ m: u.m }, PK_JAMUR[u.m][0] + ' dicatat'); pkLagi_(); },
  pkBentuk(m){ const u = S.lab.u; if (m !== u.m) return pkSaran_('Belum tepat. ' + PK_BENTUK[m][0] + ': ' + PK_BENTUK[m][2].charAt(0).toLowerCase() + PK_BENTUK[m][2].slice(1), 'no'); pkCatat_({ m }, PK_BENTUK[m][0] + ' dicatat'); pkLagi_(); },
  pkVirusNama(m){ const u = S.lab.u; if (m !== u.m) return pkSaran_('Belum tepat. ' + PK_VIRUS[m][0] + ': ' + PK_VIRUS[m][6].charAt(0).toLowerCase() + PK_VIRUS[m][6].slice(1), 'no'); u.nama = m; pkLagi_(); },
  pkUntaiPilih(t){ S.lab.u.t = +t; pkLagi_(); },
  pkUntaiJawab(i){ const u = S.lab.u; if (i) return pkSaran_('Belum tepat. Baca lagi keterangan di atas.', 'no'); pkCatat_({ t: u.t }, 'Benar. ' + PK_UNTAI[u.t][1] + ' dicatat'); pkLagi_(); },
  pkBasa(i){ const u = S.lab.u, b = 'ATGC'; u.b[i] = b[(b.indexOf(u.b[i]) + 1) % 4]; pkLagi_(); },
  pkBasaCek(){
    const L = S.lab, u = L.u, s = pkUntaiSoal_(L), salah = s.split('').findIndex((b, i) => u.b[i] !== PK_PASANG[b]);
    if (salah >= 0) return pkSaran_(`Pasangan nomor ${salah + 1} belum tepat. A dengan T, G dengan C.`, 'no');
    pkCatat_({ t: 4, b: s, c: u.b.join('') }, 'Semua basa berpasangan'); pkLagi_();
  },
  pkDaun(p){ Object.assign(S.lab.u, { p, n: 0 }); pkLagi_(); },
  pkSachs(t){
    const u = S.lab.u, T = PK_SACHS[u.n][0]; if (t === T) { u.n++; return pkLagi_(); }
    pkSaran_({ lugol: 'Belum saatnya. Daun masih hijau atau kaku, jadi warna lugol sulit diamati.', alkohol: 'Belum saatnya. Daun harus dijemur dan direbus dengan air dulu.', bilas: 'Belum saatnya. Pembilasan dilakukan setelah klorofilnya larut.', rebus: 'Belum saatnya. Beri perlakuan cahaya pada daun dulu.', jemur: 'Belum tepat.' }[t], 'no');
  },
  pkSachsHasil(p){ const u = S.lab.u; if (p !== u.p) return pkSaran_('Belum tepat. Bagian yang mengandung amilum berwarna biru kehitaman.', 'no'); pkCatat_({ p }, 'Hasil dicatat'); pkLagi_(); },
  pkEkstrak(){
    const u = S.lab.u, d = { b: u.b, s: u.s, g: u.g, a: u.a }; if (pkSudah_(x => x.b === d.b && x.s === d.s && x.g === d.g && x.a === d.a, 'Percobaan ini sudah dilakukan. Ubah salah satu bahan.')) return;
    const n = pkHasilDna_(d); if (n) $('#pkBenang').setAttribute('href', pkGbr_(n > 1 ? 'dna_banyak' : 'dna_sedikit'));
    const bg = (w, a, b) => Math.max(0, Math.min(1, (w - a) / (b - a))), campur = [d.s && 'sabun', d.g && 'garam'].filter(Boolean).join(' dan ');
    pkJalan_(8, w => {
      const lm = bg(w, .05, .2), sr = bg(w, .35, .55), al = bg(w, .6, .75), be = bg(w, .78, 1);
      $('#pkAwal').setAttribute('opacity', 1 - lm); $('#pkLumat').setAttribute('opacity', lm * (1 - sr * .65));
      pkTulis_('#pkFil', { y: 230 - 74 * sr, height: 74 * sr }); pkTulis_('#pkAlk', { y: 156 - 66 * al, height: 66 * al }); pkTulis_('#pkBenang', { opacity: be, y: 60 + (1 - be) * 22 });
      $('#pkWaktu').textContent = w < .2 ? 'Buah dilumatkan' : w < .35 ? (campur ? 'Ditambah ' + campur : 'Hanya ditambah air') : w < .58 ? 'Disaring ke dalam tabung' : w < .76 ? `Dituangi alkohol ${d.a === 'd' ? 'dingin' : 'suhu ruang'}` : 'Tunggu lapisan tengah';
    }, () => {
      u.jawab = n; $('#pkMulai').hidden = true;
      $('#pkSaran').innerHTML = `<p style="margin:0 0 8px"><b>Seberapa banyak benang putih di lapisan alkohol?</b></p>${pkTombolJawab_(PK_HASIL_DNA.map((t, i) => [i, t]), 'pkDnaHasil')}<div id="pkBacaKet"></div>`;
    });
  },
  pkDnaHasil(i){
    const u = S.lab.u, d = { b: u.b, s: u.s, g: u.g, a: u.a, n: u.jawab };
    if (+i !== u.jawab) { $('#pkBacaKet').innerHTML = '<div class="pk-tanda no">Belum tepat. Lihat lagi bagian tabung di atas filtrat yang berwarna.</div>'; return; }
    $('#pkMulai').hidden = false; pkKunciAlat_(false); pkCatat_(d);
    pkSaran_(d.n > 1 ? 'DNA mengendap sebagai gumpalan benang putih.' : !d.s ? 'Tanpa sabun, membran sel dan inti tetap utuh sehingga DNA tidak keluar.' : !d.g && d.a !== 'd' ? 'Tanpa garam dan alkohol dingin, DNA tetap larut dan tidak terlihat.' : !d.g ? 'Tanpa garam, DNA sulit menggumpal.' : 'Alkohol yang tidak dingin mengendapkan lebih sedikit DNA.', d.n > 1 ? 'ok' : '');
  }
});
