/* SMART TEACHER — Generator LKM (Tahap 4): daftar, editor, data dari RPM, bantuan AI, pratinjau, cetak, dan PDF ke Drive */

const JENIS_LKM = ['Individu', 'Kelompok', 'Berbasis Proyek', 'Literasi', 'Numerasi', 'Eksperimen', 'Pengamatan', 'Pemecahan Masalah', 'Refleksi'];
const TEMA_LKM = {
  'Biru Ceria': { utama: '#1d4ed8', terang: '#dbeafe', aksen: '#fbbf24' },
  'Hijau Alam': { utama: '#15803d', terang: '#dcfce7', aksen: '#facc15' },
  'Jingga Hangat': { utama: '#c2410c', terang: '#ffedd5', aksen: '#38bdf8' },
  'Ungu Kreatif': { utama: '#6d28d9', terang: '#ede9fe', aksen: '#fbbf24' }
};
const UKURAN_HURUF_LKM = { 'Normal': 12, 'Besar': 14 };
const RUANG_JAWAB_LKM = { 'Sempit (2 baris)': 2, 'Sedang (3 baris)': 3, 'Luas (5 baris)': 5 };
const BATAS_ILUSTRASI_LKM = 20000; // karakter data URL; menjaga isi dokumen tetap di bawah batas sel Sheets dan batas PDF

// Kolom yang disimpan sebagai kolom sheet LKM; sisanya masuk data_json.
const KOLOM_LKM = ['judul', 'jenis', 'mapel', 'kelas', 'materi', 'status', 'sumber_id'];
const ID_ISI_LKM = ['tujuan', 'petunjuk', 'alat_bahan', 'langkah', 'aktivitas', 'kolom_tabel', 'pertanyaan', 'kesimpulan', 'refleksi', 'ide_ilustrasi', 'catatan_guru'];
const NILAI_AWAL_LKM = { status: 'Draft', tema: 'Biru Ceria', ukuran_huruf: 'Normal', ruang_jawab: 'Sedang (3 baris)', jumlah_pertanyaan: '5', baris_tabel: '4', ruang_gambar: false, halaman_baru: false };

const FORM_LKM = [
  { judul: 'Sumber dan Identitas', ikon: 'clipboard-list', ket: 'Pilih RPM agar data terisi otomatis, atau isi manual. Identitas sekolah diambil dari menu Pengaturan.', isi: [
    { id: 'sumber_id', tipe: 'sumber' },
    { id: 'judul', label: 'Judul LKM', opsional: true, penuh: true, hint: 'Bila dikosongkan, judul dibuat otomatis dari jenis, mata pelajaran, kelas, dan materi.' },
    { id: 'jenis', label: 'Jenis LKM', wajib: true, tipe: 'select', pilihan: JENIS_LKM },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: IPAS' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'alokasi_waktu', label: 'Alokasi waktu', placeholder: 'Contoh: 2 × 35 menit' },
    { id: 'materi', label: 'Materi / topik', wajib: true, penuh: true },
    { id: 'model', label: 'Model pembelajaran', opsional: true, saran: SARAN_MODEL, hint: 'Terisi dari RPM. Dipakai sebagai konteks AI; tidak dicetak.' },
    { id: 'hari_tanggal', label: 'Hari / tanggal', opsional: true, placeholder: 'Contoh: Senin, 4 Januari 2027', hint: 'Kosongkan bila murid yang menulisnya.' }
  ] },
  { judul: 'Arahan untuk AI', ikon: 'sparkles', ket: 'AI menyusun draf dari identitas di atas (dan RPM bila dipilih). Anda yang memeriksa dan menyimpan.', ai: 'lkm', isi: [
    { id: 'jumlah_pertanyaan', label: 'Jumlah pertanyaan / tugas', tipe: 'select', pilihan: ['3', '4', '5', '6', '7', '8', '9', '10'] },
    { id: 'arahan', label: 'Arahan tambahan untuk AI', tipe: 'textarea', baris: 2, opsional: true, penuh: true, hint: 'Contoh: "gunakan konteks pasar tradisional" atau "sertakan permainan kartu".' }
  ] },
  { judul: 'Isi Lembar Kerja', ikon: 'pencil-line', ket: 'Tulis sendiri atau susun dengan AI. Untuk daftar, tulis satu item per baris.', isi: [
    { id: 'tujuan', label: 'Tujuan kegiatan', tipe: 'textarea', penuh: true, baris: 3, hint: 'Terisi dari Tujuan Pembelajaran RPM bila RPM dipilih.' },
    { id: 'petunjuk', label: 'Petunjuk pengerjaan', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'alat_bahan', label: 'Alat dan bahan', tipe: 'textarea', penuh: true, baris: 3, opsional: true },
    { id: 'langkah', label: 'Langkah kegiatan', tipe: 'textarea', penuh: true, baris: 6, hint: 'Nomor ditambahkan otomatis saat dicetak.' },
    { id: 'aktivitas', label: 'Aktivitas', tipe: 'textarea', penuh: true, baris: 5, hint: 'Teks aktivitas utama; untuk LKM literasi, tempat teks bacaan.' },
    { id: 'kolom_tabel', label: 'Kolom tabel isian', opsional: true, hint: 'Judul kolom dipisah koma, misalnya: Benda, Dugaan, Hasil. Kosong = tanpa tabel.' },
    { id: 'baris_tabel', label: 'Jumlah baris tabel', tipe: 'select', pilihan: ['3', '4', '5', '6', '8'] },
    { id: 'pertanyaan', label: 'Pertanyaan / tugas', tipe: 'textarea', penuh: true, baris: 6, hint: 'Satu pertanyaan per baris. Ruang jawaban ditambahkan otomatis.' },
    { id: 'kesimpulan', label: 'Kalimat pembuka kesimpulan', opsional: true, penuh: true, hint: 'Murid melengkapi sendiri. Bila kosong dipakai kalimat standar.' },
    { id: 'refleksi', label: 'Refleksi murid', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Satu pertanyaan per baris. Bila kosong dipakai dua pertanyaan refleksi standar.' },
    { id: 'ide_ilustrasi', label: 'Ide ilustrasi / prompt gambar', tipe: 'textarea', penuh: true, baris: 2, opsional: true, hint: 'Untuk Anda: ide gambar atau prompt untuk membuat gambar di aplikasi lain. Tidak dicetak.' },
    { id: 'catatan_guru', label: 'Catatan guru (kunci jawaban)', tipe: 'textarea', penuh: true, baris: 4, opsional: true, hint: 'Hanya untuk Anda. TIDAK dicetak pada lembar murid.' }
  ] },
  { judul: 'Tampilan dan Tata Letak', ikon: 'palette', ket: 'Halaman A4 portrait dengan header identitas sekolah.', isi: [
    { id: 'tema', label: 'Desain / warna', tipe: 'select', pilihan: Object.keys(TEMA_LKM) },
    { id: 'ukuran_huruf', label: 'Ukuran huruf', tipe: 'select', pilihan: Object.keys(UKURAN_HURUF_LKM), hint: 'Pilih Besar untuk kelas rendah.' },
    { id: 'ruang_jawab', label: 'Ruang jawaban tiap pertanyaan', tipe: 'select', pilihan: Object.keys(RUANG_JAWAB_LKM) },
    { id: 'ruang_gambar', tipe: 'cek', label: 'Sediakan ruang menggambar di bagian aktivitas' },
    { id: 'halaman_baru', tipe: 'cek', label: 'Mulai bagian Pertanyaan di halaman baru' },
    { id: 'ilustrasi', tipe: 'ilustrasi' }
  ] }
];

function semuaIdLkm() {
  const ids = [];
  FORM_LKM.forEach(function (b) { b.isi.forEach(function (f) { if (f.tipe !== 'ilustrasi') ids.push(f.id); }); });
  return ids;
}

function barisLkm(t) {
  return String(t || '').split(/\r?\n/).map(function (x) { return x.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim(); }).filter(Boolean);
}

function ilustrasiAman(u) {
  return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u || '') ? u : '';
}

// Mengecilkan gambar dari guru menjadi JPEG kecil agar muat di sel Google Sheets dan PDF.
function kecilkanIlustrasi(file) {
  return new Promise(function (selesai, tolak) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { tolak(new Error('Gunakan gambar berformat PNG, JPG, atau WebP.')); return; }
    const pembaca = new FileReader();
    pembaca.onerror = function () { tolak(new Error('File gambar tidak dapat dibaca.')); };
    pembaca.onload = function () {
      const gambar = new Image();
      gambar.onerror = function () { tolak(new Error('File bukan gambar yang valid.')); };
      gambar.onload = function () {
        const lebarCoba = [480, 400, 320, 260, 200];
        const mutu = [0.7, 0.55, 0.4];
        for (let i = 0; i < lebarCoba.length; i++) {
          const skala = Math.min(1, lebarCoba[i] / gambar.width);
          const kanvas = document.createElement('canvas');
          kanvas.width = Math.max(1, Math.round(gambar.width * skala));
          kanvas.height = Math.max(1, Math.round(gambar.height * skala));
          const c = kanvas.getContext('2d');
          c.fillStyle = '#ffffff';
          c.fillRect(0, 0, kanvas.width, kanvas.height);
          c.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
          for (let j = 0; j < mutu.length; j++) {
            const hasil = kanvas.toDataURL('image/jpeg', mutu[j]);
            if (hasil.length <= BATAS_ILUSTRASI_LKM) { selesai(hasil); return; }
          }
        }
        tolak(new Error('Gambar terlalu detail untuk disimpan. Gunakan gambar yang lebih sederhana.'));
      };
      gambar.src = pembaca.result;
    };
    pembaca.readAsDataURL(file);
  });
}

// ---------- Formulir ----------

function htmlFieldLkm(f, d) {
  const nilai = d[f.id];
  if (f.tipe === 'sumber') {
    return '<div class="field penuh"><label for="f-sumber_id">Susun dari RPM <span class="opsional">(opsional)</span></label>' +
      '<div class="pilih-sumber"><select class="pilih" id="f-sumber_id"><option value="">Tanpa RPM (isi manual)</option>' +
      (d.sumber_id ? '<option value="' + esc(d.sumber_id) + '" selected>' + esc(d.sumber_judul || d.sumber_id) + '</option>' : '') + '</select>' +
      '<button type="button" class="btn btn-garis btn-kecil" id="b-ambil-rpm"' + (d.sumber_id ? '' : ' hidden') + '>' + ikon('refresh-cw') + ' Ambil ulang data RPM</button></div>' +
      '<p class="hint" id="h-sumber">Mata pelajaran, kelas, materi, tujuan, alokasi waktu, dan model diambil dari RPM. Mengubah LKM tidak mengubah RPM.</p></div>';
  }
  if (f.tipe === 'cek') {
    return '<div class="field"><label class="centang"><input type="checkbox" id="f-' + f.id + '"' + (nilai ? ' checked' : '') + '> <span>' + esc(f.label) + '</span></label></div>';
  }
  if (f.tipe === 'ilustrasi') {
    return '<div class="field penuh"><label>Ilustrasi <span class="opsional">(opsional)</span></label><div class="logo-unggah"><div class="logo-pratinjau lebar" id="ilu-pratinjau"></div><div>' +
      '<input type="file" id="ilu-berkas" accept="image/png,image/jpeg,image/webp" hidden>' +
      '<button type="button" class="btn btn-garis btn-kecil" id="ilu-pilih">' + ikon('image-plus') + ' Pilih gambar</button> ' +
      '<button type="button" class="btn btn-garis btn-kecil" id="ilu-hapus">' + ikon('trash-2') + ' Hapus</button>' +
      '<p class="hint">Gambar dikecilkan otomatis dan dicetak di bagian aktivitas.</p></div></div><p class="galat-field" id="g-ilustrasi" hidden></p></div>';
  }
  return htmlFieldRpm(f, nilai === undefined || nilai === null ? '' : String(nilai));
}

function htmlFormLkm(d) {
  return FORM_LKM.map(function (b) {
    const ai = b.ai === 'lkm'
      ? '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-draf">' + ikon('sparkles') + ' Susun draf LKM dengan AI</button>' +
        '<button type="button" class="btn btn-garis btn-kecil" id="ai-soal">' + ikon('list-checks') + ' Buat ulang pertanyaan saja</button>' +
        '<span class="hint">Bisa memakan waktu hingga satu menit. Hasilnya perlu Anda periksa.</span></div>'
      : '';
    return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(b.ikon) + '</div><div><h3>' + esc(b.judul) + '</h3><p>' + esc(b.ket) + '</p></div></div></div>' +
      '<div class="kartu-isi">' + ai + '<div class="form-grid">' + b.isi.map(function (f) { return htmlFieldLkm(f, d); }).join('') + '</div></div></section>';
  }).join('');
}

// ---------- Dokumen cetak (A4 portrait, ramah anak SD) ----------

function cssLkm(d) {
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  const pt = UKURAN_HURUF_LKM[d.ukuran_huruf] || 12;
  return 'body{font-family:"Trebuchet MS",Verdana,Arial,sans-serif;font-size:' + pt + 'pt;line-height:1.5}li{margin-bottom:3px}' +
    'table.judul{margin:2px 0 10px}table.judul td{background:' + t.utama + ';color:#fff;text-align:center;padding:6px 12px}' +
    'table.judul td.u{font-size:10.5pt;font-weight:bold;letter-spacing:1px;padding-bottom:0}table.judul td.j{font-size:16pt;font-weight:bold}' +
    'table.judul td.jn{background:' + t.aksen + ';color:#1f2937;font-weight:bold;font-size:10.5pt;padding:3px}' +
    'table.idn td{border:1px solid #475569;padding:5px 8px;vertical-align:top}table.idn td.l{width:19%;font-weight:bold;background:' + t.terang + ';color:' + t.utama + '}table.idn td.v{width:31%}' +
    'table.bag{margin:14px 0 6px;page-break-after:avoid}table.bag td{border:0}table.bag td.no{width:34px;background:' + t.utama + ';color:#fff;font-weight:bold;text-align:center;font-size:13pt}' +
    'table.bag td.tt{background:' + t.terang + ';color:' + t.utama + ';font-weight:bold;padding:5px 10px;font-size:12pt}' +
    'table.kotak td{border:2px solid ' + t.utama + ';padding:8px 10px}' +
    'table.isian{margin-top:8px}table.isian th{background:' + t.utama + ';color:#fff;border:1px solid #334155;padding:5px}table.isian td{border:1px solid #334155;height:30px}' +
    'table.garis{margin-bottom:6px}table.garis td{height:25px;border:0;border-bottom:1px solid #94a3b8;padding:0}' +
    'table.soal{margin:0 0 9px;page-break-inside:avoid}td.ns,td.isi{border:0;vertical-align:top}td.ns{width:30px;text-align:center;font-weight:bold;font-size:14pt;color:' + t.utama + '}td.isi{padding-left:6px}' +
    'table.gambar{margin-top:8px}table.gambar td{height:150px;border:2px dashed #94a3b8;text-align:center;color:#94a3b8;vertical-align:middle}' +
    'p.ilu{text-align:center;margin-top:8px}p.ilu img{max-width:100%;max-height:260px}' +
    'p.paham{margin-top:8px}p.semangat{text-align:center;font-weight:bold;color:' + t.utama + ';margin-top:18px}';
}

function htmlDokumenLkm(d, s) {
  s = s || {};
  const v = function (x) { return esc(x || ''); };
  const jawab = RUANG_JAWAB_LKM[d.ruang_jawab] || 3;
  let no = 0;
  const bag = function (judul, isi) { no++; return '<table class="bag"><tr><td class="no">' + no + '</td><td class="tt">' + esc(judul) + '</td></tr></table>' + isi; };
  const garis = function (n) { let h = '<table class="garis">'; for (let i = 0; i < n; i++) h += '<tr><td>&nbsp;</td></tr>'; return h + '</table>'; };
  const daftar = function (arr, urut) { const tag = urut ? 'ol' : 'ul'; return '<' + tag + '>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + tag + '>'; };
  const baris = function (a, b, c, e) {
    return '<tr><td class="l">' + esc(a) + '</td><td class="v">' + b + '</td><td class="l">' + esc(c) + '</td><td class="v">' + e + '</td></tr>';
  };
  const barisPenuh = function (a, isi) { return '<tr><td class="l">' + esc(a) + '</td><td colspan="3">' + isi + '</td></tr>'; };

  const judul = d.judul || ('LKM ' + (d.jenis || '') + ' ' + (d.mapel || '') + ' Kelas ' + (d.kelas || '') + ' - ' + (d.materi || ''));
  const kop = '<table class="kop"><tr>' + (s.logo_data ? '<td class="logo"><img src="' + esc(s.logo_data) + '" alt=""></td>' : '') +
    '<td><div class="nama">' + esc(s.nama_sekolah || 'Nama Sekolah') + '</div><div class="alamat">' + esc(s.alamat_sekolah || '') + '</div></td>' + (s.logo_data ? '<td class="logo"></td>' : '') + '</tr></table><hr class="kop">';

  const kelompok = d.jenis === 'Kelompok';
  const identitas = '<table class="idn">' +
    barisPenuh(kelompok ? 'Nama kelompok' : 'Nama murid', '&nbsp;') +
    (kelompok ? barisPenuh('Anggota kelompok', '&nbsp;<br>&nbsp;') : '') +
    baris('Mata pelajaran', v(d.mapel) || '&nbsp;', 'Kelas / Fase', v(d.kelas ? d.kelas + (d.fase ? ' / ' + d.fase : '') : '') || '&nbsp;') +
    barisPenuh('Materi', v(d.materi) || '&nbsp;') +
    baris('Hari / tanggal', v(d.hari_tanggal) || '&nbsp;', 'Alokasi waktu', v(d.alokasi_waktu) || '&nbsp;') + '</table>';

  let isi = '';
  const tujuan = barisLkm(d.tujuan);
  if (tujuan.length) isi += bag('Tujuan Kegiatan', daftar(tujuan));
  const petunjuk = barisLkm(d.petunjuk);
  if (petunjuk.length) isi += bag('Petunjuk Pengerjaan', daftar(petunjuk));
  const alat = barisLkm(d.alat_bahan);
  if (alat.length) isi += bag('Alat dan Bahan', daftar(alat));
  const langkah = barisLkm(d.langkah);
  if (langkah.length) isi += bag('Langkah Kegiatan', daftar(langkah, true));

  const kolom = String(d.kolom_tabel || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5);
  const ilu = ilustrasiAman(d.ilustrasi_data);
  if (String(d.aktivitas || '').trim() || kolom.length || ilu || d.ruang_gambar) {
    let akt = '';
    if (String(d.aktivitas || '').trim()) akt += '<table class="kotak"><tr><td>' + teksKeHtml(d.aktivitas) + '</td></tr></table>';
    if (ilu) akt += '<p class="ilu"><img src="' + esc(ilu) + '" alt=""></p>';
    if (kolom.length) {
      const n = Math.min(10, Math.max(1, Number(d.baris_tabel) || 4));
      let tb = '<table class="isian"><tr><th style="width:8%">No</th>' + kolom.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr>';
      for (let i = 1; i <= n; i++) tb += '<tr><td style="text-align:center">' + i + '</td>' + kolom.map(function () { return '<td>&nbsp;</td>'; }).join('') + '</tr>';
      akt += tb + '</table>';
    }
    if (d.ruang_gambar) akt += '<table class="gambar"><tr><td>Ruang menggambar</td></tr></table>';
    isi += bag('Aktivitas', akt);
  }

  const soal = barisLkm(d.pertanyaan);
  if (soal.length) {
    isi += (d.halaman_baru ? '<div style="page-break-before:always"></div>' : '') +
      bag('Pertanyaan / Tugas', soal.map(function (q, i) {
        return '<table class="soal"><tr><td class="ns">' + (i + 1) + '</td><td class="isi">' + esc(q) + garis(jawab) + '</td></tr></table>';
      }).join(''));
  }

  isi += bag('Kesimpulan', '<p>' + esc(String(d.kesimpulan || '').trim() || 'Kesimpulan yang aku dapatkan dari kegiatan ini:') + '</p>' + garis(3));

  const refleksi = barisLkm(d.refleksi);
  const refl = refleksi.length ? refleksi : ['Hal baru yang aku pelajari hari ini adalah ...', 'Bagian yang masih sulit bagiku adalah ...'];
  isi += bag('Refleksi', refl.map(function (q) { return '<p>' + esc(q) + '</p>' + garis(2); }).join('') +
    '<p class="paham">Aku merasa: &nbsp; [&nbsp;&nbsp;&nbsp;&nbsp;] Sudah paham &nbsp;&nbsp; [&nbsp;&nbsp;&nbsp;&nbsp;] Cukup paham &nbsp;&nbsp; [&nbsp;&nbsp;&nbsp;&nbsp;] Perlu belajar lagi</p>');

  const body = kop +
    '<table class="judul"><tr><td class="u">LEMBAR KERJA MURID (LKM)</td></tr><tr><td class="j">' + esc(judul) + '</td></tr>' +
    (d.jenis ? '<tr><td class="jn">LKM ' + esc(String(d.jenis).toUpperCase()) + '</td></tr>' : '') + '</table>' +
    identitas + isi + '<p class="semangat">Selamat mengerjakan, tetap semangat!</p>';

  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>LKM ' + esc(d.mapel || '') + '</title><style>' + CSS_DOKUMEN + cssLkm(d) + '</style></head><body>' + body + '</body></html>';
}

// ---------- Editor ----------

// Mengambil RPM lengkap (kolom sheet + isi JSON) sebagai satu objek.
async function ambilRpmLengkap(id) {
  const row = (await Api.ambil('get', { kategori: 'rpm', id: id })).data;
  let isi = {};
  try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
  const r = Object.assign({}, isi);
  KOLOM_RPM.forEach(function (k) { r[k] = row[k]; });
  r.id = row.id;
  return r;
}

async function editorLkm(root, param, rpmAwal) {
  let id = param === 'baru' ? '' : param;
  let d = {};
  let dirty = false;
  let rpm = null;            // RPM sumber yang sedang dipakai (hanya untuk konteks AI; tidak pernah diubah)
  let sumberTerakhir = '';
  let ilustrasi = '';
  let sumberHilang = false;
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'lkm', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, NILAI_AWAL_LKM, isi);
      KOLOM_LKM.forEach(function (k) { d[k] = row[k]; });
      d.sumber_judul = row.sumber_judul || '';
      if (d.sumber_id && d.sumber_judul === '(RPM sumber sudah dihapus)') { sumberHilang = true; d.sumber_id = ''; d.sumber_judul = ''; }
      ilustrasi = ilustrasiAman(d.ilustrasi_data);
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/lkm">Kembali ke daftar LKM</a></p></div>';
      return;
    }
  } else {
    d = Object.assign({}, NILAI_AWAL_LKM, { semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', sumber_id: rpmAwal || '' });
  }
  sumberTerakhir = d.sumber_id || '';

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/lkm" class="kecil" style="text-decoration:none">← Daftar LKM</a><h1>' + (id ? 'Edit LKM' : 'Buat LKM baru') + '</h1>' +
    '<p>Pilih RPM agar data terisi otomatis, lalu susun isi lembar kerja sendiri atau dengan bantuan AI.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Isi dari AI belum diperiksa</h4><p>Periksa agar sesuai kelas dan aman bagi murid, isi catatan guru bila perlu, lalu simpan.</p></div></div>' +
    '<form id="form-lkm" novalidate>' + htmlFormLkm(d) +
    '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('flag') + '</div><div><h3>Status dokumen</h3><p>Dokumen Final harus memiliki tujuan, petunjuk, langkah, pertanyaan atau aktivitas, tahun pelajaran, dan semester.</p></div></div></div>' +
    '<div class="kartu-isi"><div class="form-grid"><div class="field"><label for="f-status">Status</label><select class="pilih" id="f-status"><option' + (d.status !== 'Final' ? ' selected' : '') + '>Draft</option><option' + (d.status === 'Final' ? ' selected' : '') + '>Final</option></select></div></div></div></section>' +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/lkm">Kembali</a>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Unduh PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="b-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="b-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="b-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const $f = function (k) { return root.querySelector('#f-' + k); };
  const ids = semuaIdLkm();

  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { const el = $f(k); o[k] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    o.status = $f('status').value;
    o.ilustrasi_data = ilustrasi;
    return o;
  }
  function tampilGalat(peta) {
    ids.forEach(function (k) {
      const g = root.querySelector('#g-' + k);
      if (g) { g.textContent = peta[k] || ''; g.hidden = !peta[k]; }
      $f(k).setAttribute('aria-invalid', peta[k] ? 'true' : 'false');
    });
  }
  function wajibDasar(o) {
    const g = {};
    if (!o.jenis) g.jenis = 'Pilih jenis LKM.';
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Materi wajib diisi.';
    return g;
  }
  function validasi(o) {
    const g = wajibDasar(o);
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!o.tujuan) g.tujuan = 'Tujuan wajib diisi untuk dokumen Final.';
      if (!o.petunjuk) g.petunjuk = 'Petunjuk wajib diisi untuk dokumen Final.';
      if (!o.langkah) g.langkah = 'Langkah kegiatan wajib diisi untuk dokumen Final.';
      if (!o.pertanyaan && !o.aktivitas) { g.pertanyaan = 'Isi pertanyaan atau aktivitas untuk dokumen Final.'; }
      if (!o.tahun_pelajaran) g.tahun_pelajaran = 'Tahun pelajaran wajib diisi untuk dokumen Final.';
      if (!o.semester) g.semester = 'Pilih semester untuk dokumen Final.';
    }
    return g;
  }
  function tandaiUbah() {
    dirty = true;
    const c = root.querySelector('#status-simpan');
    c.textContent = 'Belum disimpan'; c.classList.add('kuning');
  }
  function tandaiTersimpan() {
    dirty = false;
    const c = root.querySelector('#status-simpan');
    c.textContent = 'Tersimpan'; c.classList.remove('kuning');
  }
  Aplikasi.tahan = function () { return dirty; };
  const form = root.querySelector('#form-lkm');
  form.addEventListener('input', tandaiUbah);
  form.addEventListener('change', tandaiUbah);
  $f('kelas').addEventListener('change', function () {
    if (!$f('fase').value || $f('fase').dataset.otomatis === '1') { $f('fase').value = FASE_DARI_KELAS[$f('kelas').value] || ''; $f('fase').dataset.otomatis = '1'; }
  });
  $f('fase').addEventListener('change', function () { delete $f('fase').dataset.otomatis; });
  if (!d.fase && d.kelas) $f('fase').value = FASE_DARI_KELAS[d.kelas] || '';

  // ----- Ilustrasi -----
  function tampilIlustrasi() {
    const k = root.querySelector('#ilu-pratinjau');
    k.innerHTML = ilustrasi ? '<img src="' + esc(ilustrasi) + '" alt="Ilustrasi LKM">' : ikon('image');
    muatIkon();
  }
  tampilIlustrasi();
  root.querySelector('#ilu-pilih').addEventListener('click', function () { root.querySelector('#ilu-berkas').click(); });
  root.querySelector('#ilu-hapus').addEventListener('click', function () { if (ilustrasi) { ilustrasi = ''; tampilIlustrasi(); tandaiUbah(); } });
  root.querySelector('#ilu-berkas').addEventListener('change', async function (e) {
    const file = e.target.files[0];
    e.target.value = '';
    const g = root.querySelector('#g-ilustrasi');
    g.hidden = true;
    if (!file) return;
    try { ilustrasi = await kecilkanIlustrasi(file); tampilIlustrasi(); tandaiUbah(); } catch (err) { g.textContent = err.message; g.hidden = false; }
  });

  // ----- Sumber RPM -----
  function perbaruiTombolSumber() { root.querySelector('#b-ambil-rpm').hidden = !$f('sumber_id').value; }

  async function muatDaftarRpm() {
    const sel = $f('sumber_id');
    const hint = root.querySelector('#h-sumber');
    const h = await Api.panggil('list', { kategori: 'rpm' });
    if (!h.ok) { hint.textContent = 'Daftar RPM belum dapat dimuat (' + h.pesan + ') Anda tetap dapat mengisi LKM secara manual.'; return; }
    const dipilih = sel.value;
    const items = h.data.items || [];
    let opsi = '<option value="">Tanpa RPM (isi manual)</option>';
    if (dipilih && !items.some(function (x) { return x.id === dipilih; })) opsi += '<option value="' + esc(dipilih) + '">' + esc(d.sumber_judul || dipilih) + '</option>';
    opsi += items.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.judul + (x.kelas ? ' · Kelas ' + x.kelas : '')) + '</option>'; }).join('');
    sel.innerHTML = opsi;
    sel.value = dipilih;
    if (!items.length) hint.textContent = 'Belum ada RPM tersimpan. Buat RPM terlebih dahulu bila ingin LKM terhubung, atau isi LKM secara manual.';
  }

  // Mengisi identitas dan tujuan dari RPM. Hanya mengubah isian LKM; RPM tidak disentuh.
  async function terapkanRpm(rid, diam) {
    let r;
    try { r = await ambilRpmLengkap(rid); } catch (err) { toast(err.message, 'galat'); return false; }
    const peta = {
      mapel: r.mapel, kelas: r.kelas, fase: r.fase || FASE_DARI_KELAS[r.kelas] || '', semester: r.semester,
      tahun_pelajaran: r.tahun_pelajaran, materi: r.materi, alokasi_waktu: r.alokasi_waktu, model: r.model,
      tujuan: barisLkm(r.tp).map(function (x) { return '- ' + x; }).join('\n')
    };
    const bentrok = Object.keys(peta).some(function (k) { const sekarang = $f(k).value.trim(); return peta[k] && sekarang && sekarang !== peta[k]; });
    if (bentrok && !diam && !(await konfirmasi({ judul: 'Isi dari RPM?', pesan: 'Identitas dan tujuan kegiatan pada LKM akan diganti dengan data dari RPM. RPM tidak berubah.', ya: 'Isi dari RPM' }))) return false;
    Object.keys(peta).forEach(function (k) { if (peta[k]) $f(k).value = peta[k]; });
    $f('sumber_id').value = rid;
    sumberTerakhir = rid;
    rpm = r;
    perbaruiTombolSumber();
    tandaiUbah();
    toast('Data dari RPM sudah terisi. Perubahan pada LKM tidak mengubah RPM.', 'sukses');
    return true;
  }

  $f('sumber_id').addEventListener('change', async function () {
    const rid = this.value;
    if (!rid) { rpm = null; sumberTerakhir = ''; perbaruiTombolSumber(); return; }
    if (!(await terapkanRpm(rid, false))) { this.value = sumberTerakhir; perbaruiTombolSumber(); }
  });
  root.querySelector('#b-ambil-rpm').addEventListener('click', function (e) {
    const rid = $f('sumber_id').value;
    if (rid) denganLoading(e.currentTarget, function () { return terapkanRpm(rid, false); });
  });

  muatDaftarRpm();
  if (id && d.sumber_id) ambilRpmLengkap(d.sumber_id).then(function (r) { rpm = r; }).catch(function () { rpm = null; });
  if (!id && rpmAwal) {
    terapkanRpm(rpmAwal, true).then(function (ok) { if (!ok) { $f('sumber_id').value = ''; sumberTerakhir = ''; perbaruiTombolSumber(); } });
  }
  if (sumberHilang) { toast('RPM sumber LKM ini sudah dihapus. LKM tetap dapat diedit tanpa RPM.', 'info'); tandaiUbah(); }

  // ----- Simpan -----
  async function simpan() {
    const o = ambilNilai();
    const g = validasi(o);
    tampilGalat(g);
    if (Object.keys(g).length) {
      toast('Periksa kembali isian yang ditandai.', 'galat');
      const pertama = root.querySelector('[aria-invalid="true"]');
      if (pertama) { pertama.scrollIntoView({ block: 'center' }); pertama.focus(); }
      return false;
    }
    if (!o.judul) { o.judul = ('LKM ' + o.jenis + ' ' + o.mapel + ' Kelas ' + o.kelas + ' - ' + o.materi).slice(0, 200); $f('judul').value = o.judul; }
    if (!o.fase) { o.fase = FASE_DARI_KELAS[o.kelas] || ''; $f('fase').value = o.fase; }
    const isi = Object.assign({ versi: 1 }, o);
    KOLOM_LKM.forEach(function (k) { delete isi[k]; });
    if (!isi.ilustrasi_data) delete isi.ilustrasi_data;
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi LKM terlalu panjang untuk disimpan. Ringkas beberapa bagian atau hapus ilustrasi.', 'galat'); return false; }
    const data = { data_json: json };
    KOLOM_LKM.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'lkm', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/lkm/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'lkm', id: id, data: data });
      }
      tandaiTersimpan();
      toast(h.pesan, 'sukses');
      return true;
    } catch (err) {
      toast(err.message, 'galat');
      return false;
    } finally {
      tombol.disabled = false;
    }
  }

  function peringatIdentitas() {
    const p = Aplikasi.pengaturan || {};
    if (!p.nama_sekolah) toast('Lengkapi nama sekolah di Pengaturan agar header LKM terisi.', 'info');
  }
  const htmlSaatIni = function () { return htmlDokumenLkm(ambilNilai(), Aplikasi.pengaturan); };

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { peringatIdentitas(); pratinjauDokumen('Pratinjau LKM', htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { peringatIdentitas(); cetakHtml(htmlSaatIni()); });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    const html = htmlSaatIni();
    if (html.length > 100000) { toast('Dokumen terlalu besar untuk dibuat PDF di server. Hapus ilustrasi atau ringkas isi, atau gunakan Cetak lalu "Simpan sebagai PDF".', 'galat'); return; }
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'lkm', id: id, html: html }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      unduhBase64(h.data.nama, h.data.base64);
      toast('PDF diunduh dan disimpan di Google Drive.', 'sukses');
    });
  });
  if (id) {
    root.querySelector('#b-gandakan').addEventListener('click', async function (e) {
      const tombol = e.currentTarget;
      if (dirty && !(await simpan())) return;
      await denganLoading(tombol, async function () {
        try {
          const h = await Api.ambil('duplicate', { kategori: 'lkm', id: id });
          toast(h.pesan, 'sukses');
          dirty = false;
          location.hash = '#/lkm/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('lkm', id, $f('judul').value || 'LKM ini')) { dirty = false; location.hash = '#/lkm'; }
    });
  }

  // ----- AI -----
  function konteksRpm() {
    if (!rpm || rpm.id !== $f('sumber_id').value) return {};
    return {
      tp: rpm.tp, model: rpm.model, metode: rpm.metode, pendekatan: rpm.pendekatan, karakteristik_murid: rpm.karakteristik_murid,
      kegiatan_inti: rpm.langkah_inti, pengalaman_mengaplikasikan: rpm.pengalaman_mengaplikasikan
    };
  }
  function masukanAi(o) {
    const m = {};
    ['jenis', 'mapel', 'kelas', 'fase', 'materi', 'alokasi_waktu', 'tujuan', 'model', 'arahan', 'jumlah_pertanyaan'].forEach(function (k) { m[k] = o[k]; });
    m.konteks_rpm = konteksRpm();
    return m;
  }

  root.querySelector('#ai-draf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await, jadi disimpan dulu
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi jenis LKM, mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    if (ID_ISI_LKM.some(function (k) { return o[k] && k !== 'ide_ilustrasi'; }) &&
      !(await konfirmasi({ judul: 'Ganti isi lembar kerja?', pesan: 'Bagian isi lembar kerja yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiLkm', { tugas: 'draf', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      ID_ISI_LKM.forEach(function (k) { $f(k).value = h.data[k] || ''; });
      if (h.data.kolom_tabel && !$f('baris_tabel').value) $f('baris_tabel').value = '4';
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Draf AI sudah masuk. Periksa dan sesuaikan dengan kelas Anda.', 'sukses');
    });
  });

  root.querySelector('#ai-soal').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi jenis LKM, mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    if (o.pertanyaan && !(await konfirmasi({ judul: 'Ganti pertanyaan?', pesan: 'Pertanyaan yang sudah Anda tulis akan diganti dengan usulan AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiLkm', { tugas: 'soal', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      $f('pertanyaan').value = h.data.pertanyaan || '';
      if (h.data.catatan_guru) $f('catatan_guru').value = h.data.catatan_guru;
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Pertanyaan dari AI sudah masuk. Periksa kunci jawabannya.', 'sukses');
    });
  });
}

const daftarLkm = buatHalamanModul({
  kunci: 'lkm', judul: 'Generator LKM', baru: 'Buat LKM baru',
  deskripsi: 'Susun Lembar Kerja Murid yang ramah anak SD dari RPM tersimpan atau secara manual, lalu cetak atau simpan sebagai PDF.'
});

Halaman.lkm = {
  judul: 'Generator LKM',
  render: function (root, param, param2) {
    if (!param) return daftarLkm.render(root);
    return editorLkm(root, param, param === 'baru' ? param2 : '');
  }
};
