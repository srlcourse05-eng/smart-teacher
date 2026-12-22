/* SMART TEACHER — Generator LKM (desain baru): satu halaman A4, gambar dari AI atau unggahan sendiri,
   data dari RPM, bantuan AI, pratinjau, cetak, dan PDF ke Drive */

const JENIS_LKM = ['Individu', 'Kelompok', 'Berbasis Proyek', 'Literasi', 'Numerasi', 'Eksperimen', 'Pengamatan', 'Pemecahan Masalah', 'Refleksi'];
// utama/terang/aksen juga dipakai modul lain (asesmen, media, jurnal, laporan); w = empat warna nomor bagian pada lembar LKM.
const TEMA_LKM = {
  'Biru Ceria': { utama: '#1d4ed8', terang: '#dbeafe', aksen: '#fbbf24', w: ['#16a34a', '#f97316', '#8b5cf6', '#0ea5e9'] },
  'Hijau Alam': { utama: '#15803d', terang: '#dcfce7', aksen: '#facc15', w: ['#0ea5e9', '#f97316', '#8b5cf6', '#ef4444'] },
  'Jingga Hangat': { utama: '#c2410c', terang: '#ffedd5', aksen: '#38bdf8', w: ['#16a34a', '#2563eb', '#8b5cf6', '#db2777'] },
  'Ungu Kreatif': { utama: '#6d28d9', terang: '#ede9fe', aksen: '#fbbf24', w: ['#16a34a', '#f97316', '#0ea5e9', '#db2777'] }
};
const UKURAN_HURUF_LKM = { 'Normal': 12, 'Besar': 14 };
const RUANG_JAWAB_LKM = { 'Sempit (2 baris)': 2, 'Sedang (3 baris)': 3, 'Luas (5 baris)': 5 };
const BATAS_ILUSTRASI_LKM = 20000; // ilustrasi lama (versi sebelumnya) yang tersimpan langsung di dokumen
const BATAS_DATA_GAMBAR = 190000;  // karakter data URL gambar setelah dikecilkan di peramban
const HURUF_HALAMAN_LKM = 11;      // ukuran huruf dasar (pt) sebelum disesuaikan agar pas satu halaman
const TINGGI_HALAMAN_PX = 1048;    // 277 mm pada 96 dpi, sisakan sedikit ruang

// Kolom yang disimpan sebagai kolom sheet LKM; sisanya masuk data_json.
const KOLOM_LKM = ['judul', 'jenis', 'mapel', 'kelas', 'materi', 'status', 'sumber_id'];
const ID_ISI_LKM = ['materi_singkat', 'tujuan', 'petunjuk', 'alat_bahan', 'langkah', 'aktivitas', 'kolom_tabel', 'pertanyaan', 'kesimpulan', 'refleksi', 'slogan', 'catatan_guru'];
const NILAI_AWAL_LKM = { status: 'Draft', tema: 'Biru Ceria', ukuran_huruf: 'Normal', ruang_jawab: 'Sedang (3 baris)', jumlah_pertanyaan: '5', baris_tabel: '4', ruang_gambar: false, halaman_baru: false, jawab_gambar: true };
const SLOT_GAMBAR = [
  'Gambar kepala (tokoh dan topik, tampil di samping judul)', 'Gambar aktivitas 1', 'Gambar aktivitas 2', 'Gambar aktivitas 3', 'Gambar aktivitas 4'
];
const GALERI_CACHE = {};   // ID file Drive -> data URL, agar gambar tidak diunduh berulang

const FORM_LKM = [
  { judul: 'Sumber dan Identitas', ikon: 'clipboard-list', ket: 'Pilih RPM agar data terisi otomatis, atau isi manual.', isi: [
    { id: 'sumber_id', tipe: 'sumber' },
    { id: 'judul', label: 'Judul LKM', opsional: true, penuh: true, hint: 'Hanya untuk daftar dan nama berkas. Bila kosong dibuat otomatis.' },
    { id: 'jenis', label: 'Jenis LKM', wajib: true, tipe: 'select', pilihan: JENIS_LKM },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: IPAS' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'bab', label: 'Bab', opsional: true, placeholder: 'Contoh: 1', hint: 'Tampil pada label di judul: BAB 1.' },
    { id: 'pertemuan_ke', label: 'Pertemuan ke-', opsional: true, placeholder: 'Contoh: 2' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'alokasi_waktu', label: 'Alokasi waktu', placeholder: 'Contoh: 2 × 35 menit', hint: 'Dipakai sebagai konteks AI; tidak dicetak.' },
    { id: 'materi', label: 'Materi / topik', wajib: true, penuh: true, hint: 'Tampil sebagai sub-judul pada lembar.' },
    { id: 'model', label: 'Model pembelajaran', opsional: true, saran: SARAN_MODEL, hint: 'Terisi dari RPM. Dipakai sebagai konteks AI; tidak dicetak.' }
  ] },
  { judul: 'Arahan untuk AI', ikon: 'sparkles', ket: 'AI menyusun draf dari identitas di atas (dan RPM bila dipilih). Anda yang memeriksa dan menyimpan.', ai: 'lkm', isi: [
    { id: 'jumlah_pertanyaan', label: 'Jumlah pertanyaan / tugas', tipe: 'select', pilihan: ['3', '4', '5', '6', '7', '8', '9', '10'], hint: 'Lembar dicetak pada satu halaman; 4 sampai 6 pertanyaan paling nyaman.' },
    { id: 'arahan', label: 'Arahan tambahan untuk AI', tipe: 'textarea', baris: 2, opsional: true, penuh: true, hint: 'Contoh: "gunakan konteks pasar tradisional" atau "sertakan permainan kartu".' }
  ] },
  { judul: 'Isi Lembar Kerja', ikon: 'pencil-line', ket: 'Tulis sendiri atau susun dengan AI. Untuk daftar, tulis satu item per baris. Semua isi dicetak pada SATU halaman, jadi tulis ringkas.', isi: [
    { id: 'materi_singkat', label: 'Materi singkat', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Ringkasan untuk murid, 3 sampai 5 butir pendek.' },
    { id: 'tujuan', label: 'Tujuan kegiatan', tipe: 'textarea', penuh: true, baris: 3, hint: 'Terisi dari Tujuan Pembelajaran RPM bila RPM dipilih.' },
    { id: 'petunjuk', label: 'Petunjuk pengerjaan', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'alat_bahan', label: 'Alat dan bahan', tipe: 'textarea', penuh: true, baris: 3, opsional: true },
    { id: 'langkah', label: 'Langkah kegiatan', tipe: 'textarea', penuh: true, baris: 5, hint: 'Nomor ditambahkan otomatis saat dicetak.' },
    { id: 'aktivitas', label: 'Aktivitas', tipe: 'textarea', penuh: true, baris: 4, hint: 'Pengantar aktivitas; untuk LKM literasi, tempat teks bacaan singkat.' },
    { id: 'kolom_tabel', label: 'Kolom tabel isian', opsional: true, hint: 'Judul kolom dipisah koma, misalnya: Benda, Dugaan, Hasil. Kosong = tanpa tabel.' },
    { id: 'baris_tabel', label: 'Jumlah baris tabel', tipe: 'select', pilihan: ['2', '3', '4', '5', '6'] },
    { id: 'pertanyaan', label: 'Pertanyaan / tugas', tipe: 'textarea', penuh: true, baris: 6, hint: 'Satu pertanyaan per baris. Ruang jawaban ditambahkan otomatis.' },
    { id: 'kesimpulan', label: 'Kalimat pembuka kesimpulan', opsional: true, penuh: true, hint: 'Murid melengkapi sendiri. Bila kosong dipakai kalimat standar.' },
    { id: 'refleksi', label: 'Refleksi murid', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Satu pertanyaan per baris. Bila kosong dipakai dua pertanyaan standar.' },
    { id: 'slogan', label: 'Kalimat penyemangat (bagian bawah lembar)', opsional: true, penuh: true, placeholder: 'Belajar dengan gembira, raih prestasi!' },
    { id: 'catatan_guru', label: 'Catatan guru (kunci jawaban)', tipe: 'textarea', penuh: true, baris: 4, opsional: true, hint: 'Hanya untuk Anda. TIDAK dicetak pada lembar murid.' }
  ] },
  { judul: 'Gambar', ikon: 'image', ket: 'Tiap gambar bisa dibuat AI dari deskripsi, atau diunggah sendiri. Gambar disimpan di folder GAMBAR pada Google Drive Anda.', ai: 'gambar', isi: [
    { id: 'galeri', tipe: 'galeri' }
  ] },
  { judul: 'Tampilan dan Tata Letak', ikon: 'palette', ket: 'Halaman A4 portrait, otomatis diperkecil atau diperbesar agar pas satu halaman.', isi: [
    { id: 'tema', label: 'Desain / warna', tipe: 'select', pilihan: Object.keys(TEMA_LKM) },
    { id: 'ruang_jawab', label: 'Ruang jawaban tiap pertanyaan', tipe: 'select', pilihan: Object.keys(RUANG_JAWAB_LKM) },
    { id: 'jawab_gambar', tipe: 'cek', label: 'Beri garis jawaban di bawah tiap gambar aktivitas' },
    { id: 'ruang_gambar', tipe: 'cek', label: 'Sediakan kotak ruang menggambar di bagian aktivitas' }
  ] }
];

function semuaIdLkm() {
  const ids = [];
  FORM_LKM.forEach(function (b) { b.isi.forEach(function (f) { if (f.tipe !== 'ilustrasi' && f.tipe !== 'galeri') ids.push(f.id); }); });
  return ids;
}

function barisLkm(t) {
  return String(t || '').split(/\r?\n/).map(function (x) { return x.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim(); }).filter(Boolean);
}

function ilustrasiAman(u) {
  return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u || '') ? u : '';
}

// ---------- Gambar ----------

// Mengecilkan gambar (berkas atau data URL) menjadi JPEG kecil agar cepat diunggah dan ringan dicetak.
function kecilkanGambar(sumber) {
  return new Promise(function (selesai, tolak) {
    const olah = function (src) {
      const gambar = new Image();
      gambar.onerror = function () { tolak(new Error('File bukan gambar yang valid.')); };
      gambar.onload = function () {
        const coba = [[640, 0.82], [560, 0.72], [480, 0.62], [400, 0.55]];
        for (let i = 0; i < coba.length; i++) {
          const skala = Math.min(1, coba[i][0] / Math.max(gambar.width, gambar.height));
          const kanvas = document.createElement('canvas');
          kanvas.width = Math.max(1, Math.round(gambar.width * skala));
          kanvas.height = Math.max(1, Math.round(gambar.height * skala));
          const c = kanvas.getContext('2d');
          c.fillStyle = '#ffffff';
          c.fillRect(0, 0, kanvas.width, kanvas.height);
          c.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
          const hasil = kanvas.toDataURL('image/jpeg', coba[i][1]);
          if (hasil.length <= BATAS_DATA_GAMBAR) { selesai(hasil); return; }
        }
        tolak(new Error('Gambar terlalu detail. Gunakan gambar yang lebih sederhana.'));
      };
      gambar.src = src;
    };
    if (typeof sumber === 'string') { olah(sumber); return; }
    if (!/^image\/(png|jpeg|webp)$/.test(sumber.type)) { tolak(new Error('Gunakan gambar berformat PNG, JPG, atau WebP.')); return; }
    const pembaca = new FileReader();
    pembaca.onerror = function () { tolak(new Error('File gambar tidak dapat dibaca.')); };
    pembaca.onload = function () { olah(pembaca.result); };
    pembaca.readAsDataURL(sumber);
  });
}

async function unggahGambarLkm(dataUrl) {
  const h = await Api.ambil('gambarUnggah', { mime: 'image/jpeg', base64: dataUrl.split(',')[1] }, { timeout: 90000 });
  GALERI_CACHE[h.data.id] = dataUrl;
  return h.data.id;
}

async function muatDataGambar(id) {
  if (GALERI_CACHE[id]) return GALERI_CACHE[id];
  const h = await Api.ambil('gambarAmbil', { id: id }, { timeout: 60000 });
  GALERI_CACHE[id] = h.data.data_url;
  return GALERI_CACHE[id];
}

// Daftar gambar dokumen: larik {s: 'header'|'konten', f: ID Drive, u: data URL lama, k: keterangan, p: deskripsi}.
function daftarGambarLkm(d) {
  if (Array.isArray(d.gambar)) return d.gambar.filter(function (g) { return g && typeof g === 'object'; });
  const lama = ilustrasiAman(d.ilustrasi_data);
  return lama ? [{ s: 'konten', f: '', u: lama, k: '', p: '' }] : [];
}

// ---------- Formulir ----------

function htmlGaleriLkm() {
  return SLOT_GAMBAR.map(function (label, i) {
    return '<div class="field penuh slot-gambar" data-i="' + i + '" style="border:1px solid #e5e7eb;border-radius:12px;padding:10px"><label>' + esc(label) + '</label>' +
      '<div class="logo-unggah"><div class="logo-pratinjau lebar" id="gm-pv-' + i + '"></div>' +
      '<div style="flex:1;min-width:220px"><textarea class="textarea" id="gm-p-' + i + '" rows="2" maxlength="300" placeholder="Deskripsi gambar untuk AI, contoh: anak menyinari batu dengan senter di ruang gelap"></textarea>' +
      (i > 0 ? '<input class="input" id="gm-k-' + i + '" maxlength="80" placeholder="Keterangan di bawah gambar (opsional)" style="margin-top:6px">' : '') +
      '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-garis btn-kecil" data-aksi="ai" data-i="' + i + '">' + ikon('sparkles') + ' Buat dengan AI</button>' +
      '<button type="button" class="btn btn-garis btn-kecil" data-aksi="unggah" data-i="' + i + '">' + ikon('image-plus') + ' Unggah</button>' +
      '<button type="button" class="btn btn-garis btn-kecil" data-aksi="hapus" data-i="' + i + '">' + ikon('trash-2') + ' Hapus gambar</button>' +
      '<input type="file" id="gm-f-' + i + '" accept="image/png,image/jpeg,image/webp" hidden></div>' +
      '<p class="galat-field" id="gm-g-' + i + '" hidden></p></div></div></div>';
  }).join('');
}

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
  if (f.tipe === 'galeri') return htmlGaleriLkm();
  return htmlFieldRpm(f, nilai === undefined || nilai === null ? '' : String(nilai));
}

function htmlFormLkm(d) {
  return FORM_LKM.map(function (b) {
    let ai = '';
    if (b.ai === 'lkm') {
      ai = '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-draf">' + ikon('sparkles') + ' Susun draf LKM dengan AI</button>' +
        '<button type="button" class="btn btn-garis btn-kecil" id="ai-soal">' + ikon('list-checks') + ' Buat ulang pertanyaan saja</button>' +
        '<span class="hint">Bisa memakan waktu hingga satu menit. Hasilnya perlu Anda periksa.</span></div>';
    } else if (b.ai === 'gambar') {
      ai = '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-ide-gambar">' + ikon('lightbulb') + ' Usulkan deskripsi gambar dengan AI</button>' +
        '<button type="button" class="btn btn-garis btn-kecil" id="ai-semua-gambar">' + ikon('images') + ' Buat semua gambar dengan AI</button>' +
        '<span class="hint">Membuat gambar butuh pengaturan penyedia gambar di menu Pengaturan; tiap gambar bisa memakan sekitar 10 sampai 60 detik. Anda juga bebas mengunggah gambar sendiri.</span></div>';
    }
    return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(b.ikon) + '</div><div><h3>' + esc(b.judul) + '</h3><p>' + esc(b.ket) + '</p></div></div></div>' +
      '<div class="kartu-isi">' + ai + '<div class="form-grid">' + b.isi.map(function (f) { return htmlFieldLkm(f, d); }).join('') + '</div></div></section>';
  }).join('');
}

// ---------- Dokumen cetak (A4 portrait, satu halaman, ramah anak SD) ----------

// CSS lama, tetap dipakai modul lain (asesmen, media, jurnal, laporan) sebagai dasar tampilan.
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

// CSS lembar LKM baru. Semua ukuran memakai "em" sehingga satu angka (ukuran huruf dasar) mengatur seluruh lembar.
function cssLembarLkm(d, opsi) {
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  const pt = (HURUF_HALAMAN_LKM * (opsi.skala || 1)).toFixed(2);
  return '@page{size:A4;margin:8mm}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}' +
    'body{font-family:"Trebuchet MS",Verdana,Arial,sans-serif;font-size:' + pt + 'pt;line-height:1.27;color:#1f2937}' +
    '.hal{width:194mm;' + (opsi.ukur ? '' : 'height:281mm;overflow:hidden;') + '}' +
    'table{border-collapse:separate;border-spacing:0;width:100%}td{vertical-align:top;padding:0}p{margin:0 0 .25em}img{display:block;margin:0 auto}' +
    'ul.ls,ol.ls{margin:.1em 0 .2em;padding-left:1.3em}ul.ls li,ol.ls li{margin:0 0 .1em}.jr{margin-top:.45em}.sp{height:.4em}' +
    '.pl{display:inline-block;background:' + t.aksen + ';color:#1f2937;font-weight:bold;border-radius:.9em;padding:.08em .8em;font-size:.85em}' +
    '.bn{display:inline-block;background:' + t.utama + ';color:#fff;font-weight:bold;font-size:2.3em;letter-spacing:.08em;line-height:1.1;padding:.02em .55em;border-radius:.4em;border:.08em solid ' + t.aksen + '}' +
    '.sj{font-size:1.6em;font-weight:bold;color:' + t.utama + ';line-height:1.1;margin:.12em 0 .15em}' +
    '.tp{display:inline-block;background:' + t.terang + ';color:' + t.utama + ';font-weight:bold;border-radius:.6em;padding:.1em .7em}' +
    '.jn{font-size:.75em;color:#64748b;letter-spacing:.08em;margin-top:.15em}' +
    '.hi{width:25%;padding-right:.5em}.hi img{max-width:100%;max-height:9em}.ht{text-align:center}.hn{width:31%}' +
    'table.nm{border:.1em dashed ' + t.utama + ';border-radius:.6em;padding:.2em .5em}table.nm td{padding:.2em .15em;font-size:.88em}table.nm td.v{border-bottom:.08em dotted #64748b}table.nm td.l{width:36%;font-weight:bold;color:' + t.utama + ';white-space:nowrap}' +
    '.kt{border:.14em solid #999;border-radius:.7em;overflow:hidden}.kh{width:1.9em;text-align:center;font-weight:bold;color:#fff;font-size:1.1em;padding:.12em 0}' +
    '.kj{font-weight:bold;padding:.18em .55em;font-size:1.02em}.kb{padding:.35em .5em}' +
    '.no{display:inline-block;width:1.45em;height:1.45em;line-height:1.45em;border-radius:50%;text-align:center;color:#fff;font-weight:bold;font-size:.9em}' +
    '.gc{text-align:center;padding:0 .25em}.gc img{max-width:100%;max-height:7.2em;margin-top:.15em}.gk{font-size:.85em;font-weight:bold;margin-top:.1em}' +
    '.gl{height:1.35em;border-bottom:.07em solid #94a3b8}.gl2{height:1.45em;border-bottom:.07em dotted #64748b}' +
    'table.isian th{color:#fff;border:.07em solid #334155;padding:.1em .2em;font-size:.9em}table.isian td{border:.07em solid #334155;height:1.5em}' +
    'td.ns{width:1.9em;padding-top:.1em}td.is{padding-left:.15em;padding-bottom:.2em}.cb{display:inline-block;width:.9em;height:.9em;border:.1em solid #475569;border-radius:.2em;vertical-align:-.1em;margin-right:.2em}' +
    '.rg{height:4.5em;border:.12em dashed #94a3b8;border-radius:.5em;text-align:center;color:#94a3b8;font-size:.85em;padding-top:1.5em}' +
    '.nl{border:.14em solid ' + t.utama + ';border-radius:.7em;text-align:center;padding:.2em .3em;font-weight:bold;color:' + t.utama + '}.nl span{display:block;font-size:1.25em;color:#1f2937}' +
    '.ft{background:' + t.utama + ';color:#fff;text-align:center;font-weight:bold;padding:.3em .5em;border-radius:.7em}';
}

function htmlTeksLkm(t) {
  const a = barisLkm(t);
  if (!a.length) return '';
  return a.length > 1 ? '<ul class="ls">' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(a[0]) + '</p>';
}

// opsi: { skala, ukur (tinggi bebas untuk pengukuran), gambar (peta ID -> data URL), pdf (gambar sebagai penanda untuk server) }
function htmlDokumenLkm(d, s, opsi) {
  opsi = opsi || {};
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  const W = t.w;
  const jawab = RUANG_JAWAB_LKM[d.ruang_jawab] || 3;
  const garis = function (n, kelas) { let h = ''; for (let i = 0; i < n; i++) h += '<div class="' + (kelas || 'gl') + '"></div>'; return h; };
  const daftar = function (arr, urut) { const tag = urut ? 'ol' : 'ul'; return '<' + tag + ' class="ls">' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + tag + '>'; };
  const dua = function (kiri, kanan, lebarKiri) {
    if (kiri && kanan) return '<table class="jr"><tr><td style="width:' + lebarKiri + '%;padding-right:.35em">' + kiri + '</td><td>' + kanan + '</td></tr></table>';
    return kiri || kanan ? '<div class="jr">' + (kiri || kanan) + '</div>' : '';
  };
  const kartu = function (no, judul, isi, warna) {
    const terang = t.terang;
    return '<table class="kt" style="border-color:' + warna + '"><tr>' +
      (no !== '' ? '<td class="kh" style="background:' + warna + '">' + no + '</td><td class="kj" style="background:' + terang + ';color:' + warna + '">' + esc(judul) + '</td>'
        : '<td class="kj" colspan="2" style="background:' + terang + ';color:' + warna + '">' + esc(judul) + '</td>') +
      '</tr><tr><td class="kb" colspan="2">' + isi + '</td></tr></table>';
  };
  let nomor = 0;
  const bernomor = function (judul, isi) { const n = nomor++; return { no: n + 1, w: W[n % 4], judul: judul, isi: isi }; };

  const gambar = daftarGambarLkm(d);
  const srcDari = function (g) {
    if (g.u && ilustrasiAman(g.u)) return g.u;
    if (g.f) return opsi.pdf ? 'gambar:' + g.f : ((opsi.gambar || {})[g.f] || '');
    return '';
  };
  const kepala = gambar.filter(function (g) { return g.s === 'header'; })[0];
  const srcKepala = kepala ? srcDari(kepala) : '';
  const konten = gambar.filter(function (g) { return g.s !== 'header'; }).slice(0, 4).map(function (g) { return { src: srcDari(g), k: g.k || '' }; }).filter(function (g) { return g.src; });

  // ----- Kepala lembar -----
  const kelompok = d.jenis === 'Kelompok';
  const label = [d.bab ? 'BAB ' + d.bab : '', d.pertemuan_ke ? 'Pertemuan ke-' + d.pertemuan_ke : ''].filter(Boolean).join(' | ');
  const baris = function (a) { return '<tr><td class="l">' + esc(a) + '</td><td class="v">&nbsp;</td></tr>'; };
  const nama = '<table class="nm">' + (kelompok ? baris('Kelompok') + baris('Anggota') + baris('') : baris('Nama') + baris('No. Absen')) + baris('Kelas') + '</table>';
  const mapelKelas = String(d.mapel || '').toUpperCase() + (d.kelas ? ' KELAS ' + d.kelas + ' SD' : '');
  const kepalaHtml = '<table><tr>' + (srcKepala ? '<td class="hi"><img src="' + esc(srcKepala) + '" alt=""></td>' : '') +
    '<td class="ht">' + (label ? '<div class="pl">' + esc(label) + '</div><br>' : '') + '<div class="bn">LKM</div>' +
    '<div class="sj">' + esc(mapelKelas || 'LEMBAR KERJA MURID') + '</div>' + (d.materi ? '<div class="tp">' + esc(d.materi) + '</div>' : '') +
    '<div class="jn">LEMBAR KERJA MURID' + (d.jenis ? ' · ' + esc(String(d.jenis).toUpperCase()) : '') + '</div></td><td class="hn">' + nama + '</td></tr></table>';

  // ----- Materi singkat | tujuan dan petunjuk -----
  const ms = htmlTeksLkm(d.materi_singkat);
  const tujuan = barisLkm(d.tujuan), petunjuk = barisLkm(d.petunjuk);
  const kiriMateri = ms ? kartu('', 'MATERI SINGKAT', ms, t.utama) : '';
  const kananTujuan = (tujuan.length ? kartu('', 'Tujuan Kegiatan', daftar(tujuan), W[2]) : '') +
    (tujuan.length && petunjuk.length ? '<div class="sp"></div>' : '') + (petunjuk.length ? kartu('', 'Petunjuk Pengerjaan', daftar(petunjuk, true), W[1]) : '');
  const barisMateri = dua(kiriMateri, kananTujuan, 56);

  // ----- Kartu 1: aktivitas -----
  const alat = barisLkm(d.alat_bahan), langkah = barisLkm(d.langkah);
  const kolom = String(d.kolom_tabel || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5);
  let akt = '';
  if (String(d.aktivitas || '').trim()) akt += '<p>' + esc(String(d.aktivitas).trim()) + '</p>';
  if (konten.length) {
    const lebar = (100 / konten.length).toFixed(2);
    akt += '<table><tr>' + konten.map(function (g, i) {
      return '<td class="gc" style="width:' + lebar + '%"><span class="no" style="background:' + W[i % 4] + '">' + (i + 1) + '</span><img src="' + esc(g.src) + '" alt="">' +
        (g.k ? '<div class="gk">' + esc(g.k) + '</div>' : '') + (d.jawab_gambar ? '<div class="gl2"></div>' : '') + '</td>';
    }).join('') + '</tr></table>';
  }
  if (langkah.length || alat.length) {
    const kl = langkah.length ? '<b>Langkah kegiatan</b>' + daftar(langkah, true) : '';
    const ka = alat.length ? '<b>Alat dan bahan</b>' + daftar(alat) : '';
    akt += '<div class="sp"></div>' + dua(kl, ka, langkah.length && alat.length ? 62 : 100);
  }
  if (kolom.length) {
    const n = Math.min(6, Math.max(1, Number(d.baris_tabel) || 3));
    let tb = '<div class="sp"></div><table class="isian"><tr><th style="width:8%;background:' + t.utama + '">No</th>' + kolom.map(function (k) { return '<th style="background:' + t.utama + '">' + esc(k) + '</th>'; }).join('') + '</tr>';
    for (let i = 1; i <= n; i++) tb += '<tr><td style="text-align:center">' + i + '</td>' + kolom.map(function () { return '<td>&nbsp;</td>'; }).join('') + '</tr>';
    akt += tb + '</table>';
  }
  if (d.ruang_gambar) akt += '<div class="sp"></div><div class="rg">Ruang menggambar</div>';
  const k1 = akt ? bernomor('Ayo, Beraktivitas!', akt) : null;
  const barisAktivitas = k1 ? '<div class="jr">' + kartu(k1.no, k1.judul, k1.isi, k1.w) + '</div>' : '';

  // ----- Pertanyaan | kesimpulan dan refleksi -----
  const soal = barisLkm(d.pertanyaan);
  const k2 = soal.length ? bernomor('Jawab Pertanyaan', soal.map(function (q, i) {
    return '<table><tr><td class="ns"><span class="no" style="background:' + W[i % 4] + '">' + (i + 1) + '</span></td><td class="is">' + esc(q) + garis(jawab) + '</td></tr></table>';
  }).join('')) : null;
  const k3 = bernomor('Kesimpulan', '<p>' + esc(String(d.kesimpulan || '').trim() || 'Kesimpulan yang aku dapatkan dari kegiatan ini:') + '</p>' + garis(3));
  const refleksi = barisLkm(d.refleksi);
  const refl = refleksi.length ? refleksi : ['Hal baru yang aku pelajari hari ini adalah ...', 'Bagian yang masih sulit bagiku adalah ...'];
  const k4 = bernomor('Refleksi Diri', refl.map(function (q) { return '<p>' + esc(q) + '</p>' + garis(1); }).join('') +
    '<p style="margin-top:.3em"><span class="cb"></span>Sudah paham &nbsp;<span class="cb"></span>Cukup paham &nbsp;<span class="cb"></span>Perlu belajar lagi</p>');
  const kanan34 = kartu(k3.no, k3.judul, k3.isi, k3.w) + '<div class="sp"></div>' + kartu(k4.no, k4.judul, k4.isi, k4.w);
  const barisSoal = dua(k2 ? kartu(k2.no, k2.judul, k2.isi, k2.w) : '', kanan34, 56);

  // ----- Komentar guru, nilai, penyemangat -----
  const bawah = '<table class="jr"><tr><td style="width:64%;padding-right:.35em"><table class="kt" style="border-color:' + t.utama + '"><tr><td class="kb"><b>Komentar Guru</b>' + garis(2, 'gl2') + '</td></tr></table></td>' +
    '<td><div class="nl">Nilai<span>........../100</span></div></td></tr></table>';
  const slogan = String(d.slogan || '').trim() || 'Belajar dengan gembira, raih prestasi!';

  const body = '<div class="hal">' + kepalaHtml + barisMateri + barisAktivitas + barisSoal + bawah + '<div class="jr ft">' + esc(slogan) + '</div></div>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>LKM ' + esc(d.mapel || '') + '</title><style>' + cssLembarLkm(d, opsi) + '</style></head><body>' + body + '</body></html>';
}

// Mencari ukuran huruf terbesar (0.55x sampai 1.3x) yang membuat seluruh lembar muat satu halaman A4.
// bangun(skala, ukur) -> html lengkap. Pengukuran memakai iframe tersembunyi selebar 194 mm.
async function pasKeSatuHalaman(bangun) {
  const bingkai = document.createElement('iframe');
  bingkai.setAttribute('aria-hidden', 'true');
  bingkai.style.cssText = 'position:fixed;left:-10000px;top:0;width:194mm;height:1500px;border:0;visibility:hidden';
  document.body.appendChild(bingkai);
  const tinggi = function (skala) {
    return new Promise(function (selesai) {
      bingkai.onload = function () {
        setTimeout(function () {
          const h = bingkai.contentDocument.querySelector('.hal');
          selesai(h ? h.getBoundingClientRect().height : 99999);
        }, 40);
      };
      bingkai.srcdoc = bangun(skala, true);
    });
  };
  try {
    let rendah = 0.55, tinggiBatas = 1.3;
    if ((await tinggi(rendah)) > TINGGI_HALAMAN_PX) return { skala: rendah, muat: false };
    if ((await tinggi(tinggiBatas)) <= TINGGI_HALAMAN_PX) return { skala: tinggiBatas, muat: true };
    for (let i = 0; i < 7; i++) {
      const tengah = (rendah + tinggiBatas) / 2;
      if ((await tinggi(tengah)) <= TINGGI_HALAMAN_PX) rendah = tengah; else tinggiBatas = tengah;
    }
    return { skala: rendah, muat: true };
  } finally {
    bingkai.remove();
  }
}

// Menyiapkan HTML LKM final: memuat gambar dari Drive, mengepaskan ke satu halaman.
// mode 'pdf' = gambar berupa penanda yang diisi server, dengan ruang cadangan karena mesin PDF server berbeda dari peramban.
async function htmlLkmSiap(d, s, mode) {
  const peta = {};
  let gagal = 0;
  await Promise.all(daftarGambarLkm(d).filter(function (g) { return g.f; }).map(function (g) {
    return muatDataGambar(g.f).then(function (u) { peta[g.f] = u; }).catch(function () { gagal++; });
  }));
  if (gagal) toast(gagal + ' gambar tidak dapat dimuat dari Drive dan dilewati.', 'info');
  const hasil = await pasKeSatuHalaman(function (sk, ukur) { return htmlDokumenLkm(d, s, { skala: sk, ukur: ukur, gambar: peta }); });
  if (!hasil.muat) toast('Isi terlalu banyak untuk satu halaman walau sudah diperkecil. Kurangi teks, jumlah pertanyaan, atau gambar.', 'galat');
  const pdf = mode === 'pdf';
  return htmlDokumenLkm(d, s, { skala: pdf ? hasil.skala * 0.9 : hasil.skala, gambar: peta, pdf: pdf });
}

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
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Isi dari AI belum diperiksa</h4><p>Periksa agar sesuai kelas dan aman bagi murid, buat gambarnya, isi catatan guru bila perlu, lalu simpan.</p></div></div>' +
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
  jagaPilihanMapel($f('mapel'));
  pasangPetaDokumen({ sebelum: root.querySelector('#w-materi'), mapel: $f('mapel'), kelas: $f('kelas'), isi: function (r) {
    isiIsian($f('materi'), r.topik);
    if (Number(r.jp)) isiIsian($f('alokasi_waktu'), alokasiDariJp(r.jp));
  } });
  const ids = semuaIdLkm();

  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { const el = $f(k); o[k] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
    o.status = $f('status').value;
    o.gambar = bacaGambar();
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

  // ----- Gambar: dibuat AI atau diunggah sendiri -----
  const slot = [];   // 5 slot: kepala + 4 gambar aktivitas, tiap slot {f: ID file Drive, u: data URL lama, k: keterangan, p: deskripsi}
  for (let i = 0; i < SLOT_GAMBAR.length; i++) slot.push({ f: '', u: '', k: '', p: '' });
  (function isiAwalGambar() {
    let n = 1;
    daftarGambarLkm(d).forEach(function (g) {
      const i = g.s === 'header' ? 0 : (n <= 4 ? n++ : -1);
      if (i >= 0 && !slot[i].f && !slot[i].u && !slot[i].p && !slot[i].k) slot[i] = { f: g.f || '', u: g.u || '', k: g.k || '', p: g.p || '' };
    });
  })();
  function bacaGambar() {
    return slot.map(function (g, i) {
      g.p = root.querySelector('#gm-p-' + i).value.trim();
      if (i > 0) g.k = root.querySelector('#gm-k-' + i).value.trim();
      return { s: i === 0 ? 'header' : 'konten', f: g.f, u: g.u, k: g.k, p: g.p };
    }).filter(function (g) { return g.f || g.u || g.k || g.p; });
  }
  function tampilSlot(i) {
    const g = slot[i];
    const src = g.u ? ilustrasiAman(g.u) : (g.f ? GALERI_CACHE[g.f] : '');
    root.querySelector('#gm-pv-' + i).innerHTML = src ? '<img src="' + esc(src) + '" alt="Gambar">' : ikon('image');
    root.querySelector('#gm-p-' + i).value = g.p;
    if (i > 0) root.querySelector('#gm-k-' + i).value = g.k;
    muatIkon();
  }
  function pesanSlot(i, pesan) {
    const p = root.querySelector('#gm-g-' + i);
    p.textContent = pesan || '';
    p.hidden = !pesan;
  }
  slot.forEach(function (g, i) {
    tampilSlot(i);
    if (g.f && !GALERI_CACHE[g.f]) muatDataGambar(g.f).then(function () { tampilSlot(i); }).catch(function () { pesanSlot(i, 'Gambar tidak dapat dimuat dari Drive (mungkin sudah dihapus). Unggah atau buat ulang.'); });
  });

  async function pasangGambar(i, dataUrl) {
    const kecil = await kecilkanGambar(dataUrl);
    slot[i].f = await unggahGambarLkm(kecil);
    slot[i].u = '';
    tampilSlot(i);
    tandaiUbah();
  }
  async function buatGambarAi(i) {
    bacaGambar();
    pesanSlot(i, '');
    if (slot[i].p.length < 5) { pesanSlot(i, 'Tulis deskripsi gambar terlebih dahulu.'); return false; }
    const h = await Api.panggil('aiGambar', { prompt: slot[i].p }, { timeout: 150000 });
    if (!h.ok) { pesanSlot(i, h.pesan); return false; }
    try { await pasangGambar(i, 'data:' + h.data.mime + ';base64,' + h.data.base64); return true; } catch (err) { pesanSlot(i, err.message); return false; }
  }
  function terapkanIdeGambar(x) {
    bacaGambar();
    if (x.header) slot[0].p = x.header;
    (x.konten || []).forEach(function (k, n) { if (n < 4) { slot[n + 1].p = k.p || ''; slot[n + 1].k = k.k || ''; } });
    slot.forEach(function (g, i) { tampilSlot(i); });
    tandaiUbah();
  }

  form.addEventListener('click', async function (e) {
    const b = e.target.closest ? e.target.closest('[data-aksi]') : null;
    if (!b) return;
    const i = Number(b.dataset.i);
    if (b.dataset.aksi === 'unggah') root.querySelector('#gm-f-' + i).click();
    else if (b.dataset.aksi === 'hapus') { bacaGambar(); slot[i].f = ''; slot[i].u = ''; pesanSlot(i, ''); tampilSlot(i); tandaiUbah(); }
    else if (b.dataset.aksi === 'ai') await denganLoading(b, function () { return buatGambarAi(i); });
  });
  form.addEventListener('change', async function (e) {
    const el = e.target;
    if (!el.id || el.id.indexOf('gm-f-') !== 0) return;
    const i = Number(el.id.slice(5));
    const file = el.files[0];
    el.value = '';
    if (!file) return;
    bacaGambar();
    pesanSlot(i, '');
    try { await pasangGambar(i, file); } catch (err) { pesanSlot(i, err.message); }
  });
  root.querySelector('#ai-ide-gambar').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi jenis LKM, mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiLkm', { tugas: 'gambar', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      terapkanIdeGambar(h.data);
      toast('Deskripsi gambar sudah masuk. Periksa, lalu buat gambarnya.', 'sukses');
    });
  });
  root.querySelector('#ai-semua-gambar').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    bacaGambar();
    const antre = [];
    slot.forEach(function (g, i) { if (!g.f && !g.u && g.p) antre.push(i); });
    if (!antre.length) { toast('Tulis dulu deskripsi gambar, atau pakai "Usulkan deskripsi gambar dengan AI". Slot yang sudah bergambar dilewati.', 'info'); return; }
    await denganLoading(tombol, async function () {
      for (let n = 0; n < antre.length; n++) {
        toast('Membuat gambar ' + (n + 1) + ' dari ' + antre.length + '...', 'info');
        if (!(await buatGambarAi(antre[n]))) { toast('Pembuatan gambar dihentikan karena ada kendala. Lihat pesan di bawah slot yang gagal.', 'galat'); return; }
      }
      toast('Semua gambar selesai dibuat.', 'sukses');
    });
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
    const isi = Object.assign({ versi: 2 }, o);
    KOLOM_LKM.forEach(function (k) { delete isi[k]; });
    delete isi.ilustrasi_data;
    if (!isi.gambar || !isi.gambar.length) delete isi.gambar;
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi LKM terlalu panjang untuk disimpan. Ringkas beberapa bagian atau gambar.', 'galat'); return false; }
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

  const htmlSaatIni = function (mode) { return htmlLkmSiap(ambilNilai(), Aplikasi.pengaturan, mode); };

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function (e) {
    denganLoading(e.currentTarget, async function () {
      try { pratinjauDokumen('Pratinjau LKM', await htmlSaatIni('layar')); } catch (err) { toast(err.message, 'galat'); }
    });
  });
  root.querySelector('#b-cetak').addEventListener('click', function (e) {
    denganLoading(e.currentTarget, async function () {
      try { cetakHtml(await htmlSaatIni('layar')); } catch (err) { toast(err.message, 'galat'); }
    });
  });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    await denganLoading(tombol, async function () {
      let html;
      try { html = await htmlSaatIni('pdf'); } catch (err) { toast(err.message, 'galat'); return; }
      if (html.length > 100000) { toast('Dokumen terlalu besar untuk dibuat PDF di server. Ringkas isi, atau gunakan Cetak lalu "Simpan sebagai PDF".', 'galat'); return; }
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
    ['jenis', 'mapel', 'kelas', 'fase', 'materi', 'alokasi_waktu', 'tujuan', 'model', 'arahan', 'jumlah_pertanyaan', 'materi_singkat', 'aktivitas', 'langkah', 'pertanyaan'].forEach(function (k) { m[k] = o[k]; });
    m.konteks_rpm = konteksRpm();
    return m;
  }

  root.querySelector('#ai-draf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await, jadi disimpan dulu
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi jenis LKM, mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    if (ID_ISI_LKM.some(function (k) { return o[k]; }) &&
      !(await konfirmasi({ judul: 'Ganti isi lembar kerja?', pesan: 'Bagian isi lembar kerja yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiLkm', { tugas: 'draf', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      ID_ISI_LKM.forEach(function (k) { $f(k).value = h.data[k] || ''; });
      if (h.data.kolom_tabel && !$f('baris_tabel').value) $f('baris_tabel').value = '3';
      if (h.data.gambar) terapkanIdeGambar(h.data.gambar);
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
  deskripsi: 'Susun Lembar Kerja Murid satu halaman yang ramah anak SD, lengkap dengan gambar dari AI atau unggahan sendiri, lalu cetak atau simpan sebagai PDF.'
});

Halaman.lkm = {
  judul: 'Generator LKM',
  render: function (root, param, param2) {
    if (!param) return daftarLkm.render(root);
    return editorLkm(root, param, param === 'baru' ? param2 : '');
  }
};
