/* SMART TEACHER — Generator Asesmen (Tahap 5): soal, kunci jawaban, dan lembar penilaian */

const JENIS_ASESMEN = ['Diagnostik', 'Formatif', 'Sumatif'];
const BENTUK_SOAL = ['Pilihan Ganda', 'Pilihan Ganda Kompleks', 'Benar/Salah', 'Menjodohkan', 'Isian Singkat', 'Uraian', 'Praktik', 'Proyek'];
const SKOR_BAWAAN = { 'Pilihan Ganda': 1, 'Pilihan Ganda Kompleks': 2, 'Benar/Salah': 2, 'Menjodohkan': 2, 'Isian Singkat': 2, 'Uraian': 4, 'Praktik': 5, 'Proyek': 5 };
const KOLOM_ASESMEN = ['judul', 'jenis', 'mapel', 'kelas', 'materi', 'status', 'sumber_id', 'jumlah_soal'];
const BATCH_SOAL_AI = 8;
const MAKS_SOAL = 60;
const NILAI_AWAL_ASESMEN = { status: 'Draft', kesulitan: 'Campuran', jumlah_ai: '10', tema: 'Biru Ceria' };

const LABEL_SOAL = {
  'Pilihan Ganda': { opsi: 'Pilihan jawaban (satu per baris, tanpa huruf)', kunci: 'Kunci (satu huruf, contoh: B)' },
  'Pilihan Ganda Kompleks': { opsi: 'Pilihan jawaban (satu per baris, tanpa huruf)', kunci: 'Kunci (huruf dipisah koma, contoh: A, C)' },
  'Benar/Salah': { opsi: 'Pernyataan (satu per baris)', kunci: 'Kunci tiap pernyataan (contoh: B, S, B)' },
  'Menjodohkan': { opsi: 'Pasangan yang benar (satu per baris: kiri | kanan)', kunci: '' },
  'Isian Singkat': { opsi: '', kunci: 'Jawaban yang benar' },
  'Uraian': { opsi: '', kunci: 'Pedoman jawaban' },
  'Praktik': { opsi: '', kunci: 'Kriteria keberhasilan' },
  'Proyek': { opsi: '', kunci: 'Kriteria keberhasilan' }
};
const PETUNJUK_BENTUK = {
  'Pilihan Ganda': 'Pilihlah jawaban yang paling tepat dengan memberi tanda silang (X) pada hurufnya!',
  'Pilihan Ganda Kompleks': 'Pilihlah lebih dari satu jawaban yang benar dengan memberi tanda centang.',
  'Benar/Salah': 'Tentukan setiap pernyataan Benar atau Salah dengan memberi tanda centang.',
  'Menjodohkan': 'Jodohkan pernyataan di kiri dengan jawaban di kanan dengan menuliskan huruf yang tepat.',
  'Isian Singkat': 'Isilah titik-titik berikut dengan jawaban yang tepat!',
  'Uraian': 'Jawablah pertanyaan berikut dengan jelas dan benar!',
  'Praktik': 'Kerjakan kegiatan praktik berikut sesuai arahan guru.',
  'Proyek': 'Kerjakan tugas proyek berikut sesuai arahan guru.'
};

const FIELD_ASESMEN = {
  identitas: [
    { id: 'judul', label: 'Judul asesmen', opsional: true, penuh: true, hint: 'Bila dikosongkan, judul dibuat otomatis.' },
    { id: 'jenis', label: 'Jenis asesmen', wajib: true, tipe: 'select', pilihan: JENIS_ASESMEN },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: Matematika' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'alokasi_waktu', label: 'Alokasi waktu', opsional: true, placeholder: 'Contoh: 60 menit' },
    { id: 'materi', label: 'Materi / topik', wajib: true, penuh: true },
    { id: 'tujuan', label: 'Tujuan pembelajaran', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Terisi dari RPM bila dipilih. Satu tujuan per baris.' }
  ],
  ai: [
    { id: 'jumlah_ai', label: 'Jumlah soal yang disusun AI', tipe: 'select', pilihan: ['3', '5', '8', '10', '15', '20', '25', '30'] },
    { id: 'kesulitan', label: 'Tingkat kesulitan', tipe: 'select', pilihan: ['Mudah', 'Sedang', 'Sulit', 'Campuran'] },
    { id: 'arahan', label: 'Arahan tambahan untuk AI', tipe: 'textarea', baris: 2, opsional: true, penuh: true, hint: 'Contoh: "gunakan konteks pasar tradisional".' }
  ],
  instruksi: [
    { id: 'instruksi', label: 'Petunjuk umum pengerjaan', tipe: 'textarea', baris: 3, penuh: true, opsional: true, hint: 'Ditampilkan pada lembar soal murid.' }
  ],
  tampilan: [
    { id: 'tema', label: 'Desain / warna', tipe: 'select', pilihan: Object.keys(TEMA_LKM) }
  ]
};

function idsAsesmen() {
  const ids = ['sumber_id'];
  Object.keys(FIELD_ASESMEN).forEach(function (g) { FIELD_ASESMEN[g].forEach(function (f) { ids.push(f.id); }); });
  return ids;
}

// ---------- Logika soal (murni; tidak menyentuh DOM) ----------

function soalBaru(b) { return { b: b || 'Pilihan Ganda', s: '', o: '', k: '', p: '', n: SKOR_BAWAAN[b || 'Pilihan Ganda'] }; }

function huruf(i) { return String.fromCharCode(65 + i); }

function hurufKunciKlien(k) {
  const t = String(k || '').trim();
  return /^[A-Fa-f]([\s,;]+[A-Fa-f])*$/.test(t) ? t.toUpperCase().match(/[A-F]/g) : [];
}

function tandaBenarSalah(k) {
  return String(k || '').split(/[,;\s]+/).filter(Boolean).map(function (t) { const u = t.toUpperCase(); return u === 'B' || u === 'S' ? u : ''; });
}

// Pesan galat untuk satu soal, atau '' bila sah. final = periksa struktur lengkap.
function galatSoal(x, final) {
  if (!String(x.s || '').trim()) return 'Teks soal belum ditulis.';
  if (!final) return '';
  const opsi = barisLkm(x.o);
  const n = Number(x.n);
  if (!(n >= 1 && n <= 20) || Math.round(n) !== n) return 'Skor harus bilangan bulat 1 sampai 20.';
  if (x.b === 'Pilihan Ganda' || x.b === 'Pilihan Ganda Kompleks') {
    if (opsi.length < 2 || opsi.length > 5) return 'Isi 2 sampai 5 pilihan jawaban.';
    const h = hurufKunciKlien(x.k);
    if (!h.length) return 'Kunci belum berupa huruf pilihan (contoh: B).';
    if (h.some(function (c) { return c.charCodeAt(0) - 65 >= opsi.length; })) return 'Kunci menunjuk pilihan yang tidak ada.';
    if (x.b === 'Pilihan Ganda' && h.length !== 1) return 'Pilihan Ganda hanya boleh memiliki satu kunci.';
  } else if (x.b === 'Benar/Salah') {
    const t = tandaBenarSalah(x.k);
    if (!opsi.length) return 'Isi minimal satu pernyataan.';
    if (t.length !== opsi.length || t.indexOf('') >= 0) return 'Kunci harus berisi B atau S untuk setiap pernyataan.';
  } else if (x.b === 'Menjodohkan') {
    const ok = opsi.filter(function (l) { const p = l.split('|'); return p.length === 2 && p[0].trim() && p[1].trim(); });
    if (opsi.length < 2 || ok.length !== opsi.length) return 'Isi minimal dua pasangan, tiap baris berformat: kiri | kanan.';
  } else if (!String(x.k || '').trim() && !String(x.p || '').trim()) {
    return 'Isi kunci atau pedoman penskoran.';
  }
  return '';
}

// Pasangan menjodohkan diacak secara tetap (bukan acak sungguhan) agar lembar murid dan kunci selalu sama.
function susunJodoh(opsiTeks) {
  const pasang = barisLkm(opsiTeks).map(function (l) { const p = l.split('|'); return [(p[0] || '').trim(), (p.slice(1).join('|') || '').trim()]; });
  const n = pasang.length;
  const geser = n > 1 ? Math.max(1, Math.floor(n / 2)) : 0;
  const kanan = [], kunci = [];
  for (let j = 0; j < n; j++) kanan.push(pasang[(j + geser) % n][1]);
  for (let i = 0; i < n; i++) kunci.push(huruf((i - geser + n) % n));
  return { kiri: pasang.map(function (p) { return p[0]; }), kanan: kanan, kunci: kunci };
}

function skorTotal(soal) { return soal.reduce(function (a, x) { return a + (Number(x.n) || 0); }, 0); }

function soalTerisi(d) { return (d.soal || []).filter(function (x) { return x && String(x.s || '').trim(); }); }

// ---------- Dokumen cetak ----------

function cssAsesmen(d) {
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'];
  return cssLkm({ tema: d.tema, ukuran_huruf: 'Normal' }) +
    'p.grup{font-weight:bold;color:' + t.utama + ';font-size:12pt;margin:14px 0 2px;page-break-after:avoid}p.pet{font-style:italic;margin:0 0 6px;font-size:10.5pt}' +
    'table.opsi{margin:2px 0 0}table.opsi td{border:0;padding:1px 4px;vertical-align:top}table.opsi td.h{width:26px;font-weight:bold}' +
    'table.bs td,table.bs th{border:1px solid #475569;padding:4px 8px}table.bs th{background:' + t.terang + ';color:' + t.utama + '}table.bs td.c{width:60px;text-align:center}' +
    'table.jodoh{width:100%}table.jodoh td{border:0;padding:3px 6px;vertical-align:top}table.jodoh td.k{width:48%}table.jodoh td.t{width:30px;text-align:center}' +
    'table.kunci td,table.kunci th{border:1px solid #475569;padding:5px 8px;vertical-align:top}table.kunci th{background:' + t.utama + ';color:#fff}' +
    'table.nilai td,table.nilai th{border:1px solid #334155;padding:2px 3px;font-size:8.5pt;text-align:center}table.nilai th{background:' + t.terang + ';color:' + t.utama + '}table.nilai td.nm{text-align:left;width:26%}' +
    'div.guru{background:#fee2e2;color:#991b1b;font-weight:bold;text-align:center;padding:5px;margin-bottom:8px}' +
    'td.kecil{font-size:10pt}@page{margin:14mm}';
}

function judulAsesmen(d) {
  return d.judul || ('Asesmen ' + (d.jenis || '') + ' ' + (d.mapel || '') + ' Kelas ' + (d.kelas || '') + ' - ' + (d.materi || ''));
}

function kepalaAsesmen(d, s, label) {
  return htmlKopSekolah(s) + '<table class="judul"><tr><td class="u">' + esc(label) + '</td></tr><tr><td class="j">' + esc(judulAsesmen(d)) + '</td></tr>' +
    '<tr><td class="jn">' + esc(String(d.jenis || 'Asesmen').toUpperCase()) + (d.mapel ? ' · ' + esc(d.mapel) : '') + (d.kelas ? ' · KELAS ' + esc(d.kelas) : '') +
    (d.semester ? ' · SEMESTER ' + esc(String(d.semester).toUpperCase()) : '') + '</td></tr></table>';
}

function bungkusAsesmen(d, isi, tambahCss) {
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Asesmen ' + esc(d.mapel || '') + '</title><style>' + CSS_DOKUMEN + cssAsesmen(d) + (tambahCss || '') + '</style></head><body>' + isi + '</body></html>';
}

// ===== BLOK: LEMBAR_SOAL_1_HALAMAN =====
// Lembar soal murid: TIDAK memuat kunci, pembahasan, maupun rubrik.
// Desain satu lembar A4: banner judul, kotak identitas, bilah bagian berwarna, soal pilihan ganda dua kolom, dan kotak jawaban.
// Ukuran huruf dipilih otomatis dari jumlah dan panjang soal agar seluruh soal muat pada satu halaman.
const TINGKAT_LEMBAR = [
  { f: 10.5, u: 3 }, { f: 10, u: 3 }, { f: 9.5, u: 2 }, { f: 9, u: 2 }, { f: 8.5, u: 2 }, { f: 8, u: 2 }, { f: 7.5, u: 1 }
];
const TINGGI_LEMBAR_PT = 277 * 2.835 * 0.93;  // tinggi isi A4 (margin 10 mm) dikurangi cadangan 7%
const LEBAR_LEMBAR_PT = 190 * 2.835;
const TITIK_ISIAN = '\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026\u2026';

function barisTeksLembar_(t, f, w) { return Math.max(1, Math.ceil(String(t || '').length * f * 0.52 / w)); }
function opsiDuaKolom_(opsi) { return opsi.length > 1 && opsi.every(function (o) { return o.length <= 20; }); }

// Mengelompokkan soal menurut bentuk dengan nomor berurutan.
function kelompokSoalLembar_(d) {
  const soal = soalTerisi(d);
  let no = 0;
  const hasil = [];
  BENTUK_SOAL.forEach(function (b) {
    const items = soal.filter(function (x) { return x.b === b; }).map(function (x) { return { x: x, no: ++no }; });
    if (items.length) hasil.push({ b: b, items: items });
  });
  return hasil;
}

function tinggiSoalLembar_(x, b, tk, w) {
  const f = tk.f, lh = f * 1.38;
  const batang = barisTeksLembar_(x.s, f, w - 18) * lh;
  const opsi = barisLkm(x.o);
  if (b === 'Pilihan Ganda' || b === 'Pilihan Ganda Kompleks') {
    const baris = b === 'Pilihan Ganda' && opsiDuaKolom_(opsi) ? Math.ceil(opsi.length / 2) : opsi.length;
    return batang + baris * lh + f * 0.7 + 2;
  }
  if (b === 'Benar/Salah') return batang + (opsi.length + 1) * (lh + 5) + f * 0.7;
  if (b === 'Menjodohkan') return batang + Math.max(1, opsi.length) * (lh + 3) + f * 0.7;
  if (b === 'Isian Singkat') return barisTeksLembar_(String(x.s || '') + ' ' + TITIK_ISIAN, f, w - 18) * lh + f * 0.8;
  const garis = tk.u + (b === 'Uraian' ? 0 : 1);
  return batang + garis * lh * 1.7 + 10 + f * 0.9;
}

// Membagi daftar tinggi menjadi dua kolom seimbang; mengembalikan jumlah soal di kolom kiri.
function bagiKolomLembar_(tinggi) {
  if (tinggi.length < 2) return tinggi.length;
  const total = tinggi.reduce(function (a, h) { return a + h; }, 0);
  let acc = 0, kiri = 0;
  while (kiri < tinggi.length - 1 && acc < total / 2) { acc += tinggi[kiri]; kiri++; }
  return kiri;
}

function tinggiLembar_(d, tk) {
  const f = tk.f, lh = f * 1.38;
  const W = LEBAR_LEMBAR_PT - 4, kolom = LEBAR_LEMBAR_PT / 2 - 14;
  let h = 62 + 3 * (lh + 6) + 20 + 30; // banner, kotak identitas, footer
  if (d.instruksi) h += barisTeksLembar_(d.instruksi, f - 0.5, W) * lh + 8;
  kelompokSoalLembar_(d).forEach(function (g) {
    h += lh * 2.2 + 12; // bilah bagian
    if (g.b === 'Pilihan Ganda' || g.b === 'Pilihan Ganda Kompleks') {
      const t = g.items.map(function (i) { return tinggiSoalLembar_(i.x, g.b, tk, kolom); });
      const k = bagiKolomLembar_(t);
      const kiri = t.slice(0, k).reduce(function (a, v) { return a + v; }, 0);
      const kanan = t.slice(k).reduce(function (a, v) { return a + v; }, 0);
      h += Math.max(kiri, kanan);
    } else {
      g.items.forEach(function (i) { h += tinggiSoalLembar_(i.x, g.b, tk, W); });
    }
  });
  return h;
}

// Memilih ukuran huruf terbesar yang masih muat satu lembar.
function pilihTingkatLembar_(d) {
  for (let i = 0; i < TINGKAT_LEMBAR.length; i++) {
    if (tinggiLembar_(d, TINGKAT_LEMBAR[i]) * 0.92 <= TINGGI_LEMBAR_PT) return { tk: TINGKAT_LEMBAR[i], muat: true };
  }
  return { tk: TINGKAT_LEMBAR[TINGKAT_LEMBAR.length - 1], muat: false };
}

function muatSatuLembar(d) { return pilihTingkatLembar_(d).muat; }

function cssLembarSoal_(d, tk) {
  const t = TEMA_LKM[d.tema] || TEMA_LKM['Biru Ceria'] || { utama: '#1e40af', terang: '#dbeafe' };
  const f = tk.f;
  return '@page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;font-size:' + f + 'pt;line-height:1.35;color:#111}' +
    'table{border-collapse:collapse;width:99%}td{vertical-align:top;padding:0}' +
    'table.as-banner td{vertical-align:middle}td.as-sisi{width:58pt;text-align:center;font-size:20pt;color:' + t.utama + '}td.as-sisi img{max-height:46pt;max-width:54pt}' +
    'td.as-judul{background:' + t.utama + ';color:#fff;text-align:center;padding:7pt 10pt;border:2.5pt solid #111;border-radius:16px}' +
    'td.as-judul b{display:block;font-size:' + (f + 11) + 'pt;letter-spacing:.3pt}td.as-judul span{display:block;font-size:' + (f - 1.5) + 'pt;margin-top:1pt}' +
    'td.as-nilai{width:58pt;text-align:center}table.as-nilai-k{width:52pt;margin-left:auto;border:1.5pt solid ' + t.utama + ';border-radius:8px}table.as-nilai-k td{text-align:center;font-size:' + (f - 2) + 'pt;color:' + t.utama + ';font-weight:bold}table.as-nilai-k td.n{height:26pt;border-top:1pt solid ' + t.utama + '}' +
    'table.as-idn{margin:7pt 0 6pt;border:1.8pt solid #111;border-radius:10px}table.as-idn>tbody>tr>td{padding:4pt 10pt;width:50%}table.as-idn>tbody>tr>td+td{border-left:1.2pt solid #111}' +
    'table.as-idn table td{padding:1.5pt 0}td.as-l{width:76pt;font-weight:bold}td.as-t{width:10pt}td.as-v{border-bottom:.8pt solid #555}td.as-vp{}' +
    'p.as-umum{margin:0 0 5pt;font-style:italic;font-size:' + (f - 0.5) + 'pt}' +
    'table.as-bar{margin:' + (f * 0.6) + 'pt 0 ' + (f * 0.5) + 'pt;border:1.5pt solid ' + t.utama + ';border-radius:14px;page-break-after:avoid}' +
    'td.as-bl{width:1%;white-space:nowrap;background:' + t.utama + ';color:#fff;font-weight:bold;font-size:' + (f + 2) + 'pt;padding:3pt 14pt 3pt 10pt;border-radius:12px 14px 14px 12px}' +
    'td.as-bi{background:' + t.terang + ';font-style:italic;font-size:' + (f - 0.5) + 'pt;padding:3pt 10pt;vertical-align:middle}' +
    'table.as-dua>tbody>tr>td{width:50%}table.as-dua>tbody>tr>td.k1{padding-right:10pt}table.as-dua>tbody>tr>td.k2{padding-left:10pt;border-left:1.2pt solid #444}' +
    'table.as-it{margin:0 0 ' + (f * 0.55) + 'pt;page-break-inside:avoid}td.as-no{width:19pt;font-weight:bold;color:' + t.utama + '}' +
    'table.as-op{margin-top:1pt}table.as-op td{padding:.4pt 6pt .4pt 0}td.as-h{width:15pt;font-weight:bold}' +
    'table.as-bs{margin-top:2pt}table.as-bs td,table.as-bs th{border:1pt solid #555;padding:2pt 6pt}table.as-bs th{background:' + t.terang + ';color:' + t.utama + '}table.as-bs td.c,table.as-bs th.c{width:46pt;text-align:center}' +
    'table.as-jd td{padding:1.5pt 4pt}table.as-jd td.k{width:46%}table.as-jd td.t{width:34pt;text-align:center}' +
    'table.as-jaw{margin-top:3pt;border:1.2pt solid #111;border-radius:10px}table.as-jaw td{padding:2pt 12pt}div.as-gr{height:' + (f * 1.7) + 'pt;border-bottom:.8pt solid #777}div.as-gr.t{border-bottom:0}' +
    'table.as-kaki{margin-top:' + (f * 0.8) + 'pt}table.as-kaki td{vertical-align:middle}td.as-gs{border-bottom:1.8pt solid #111;height:7pt}td.as-tx{width:1%;white-space:nowrap;padding:0 10pt;font-weight:bold;color:' + t.utama + '}';
}

function opsiLembar_(opsi, b) {
  if (b === 'Pilihan Ganda Kompleks') {
    return '<table class="as-op">' + opsi.map(function (o, i) { return '<tr><td class="as-h">[&nbsp;&nbsp;]</td><td>' + huruf(i) + '. ' + esc(o) + '</td></tr>'; }).join('') + '</table>';
  }
  if (opsiDuaKolom_(opsi)) {
    let tr = '';
    for (let i = 0; i < opsi.length; i += 2) {
      tr += '<tr><td class="as-h">' + huruf(i) + '.</td><td style="width:44%">' + esc(opsi[i]) + '</td>' +
        (opsi[i + 1] !== undefined ? '<td class="as-h">' + huruf(i + 1) + '.</td><td>' + esc(opsi[i + 1]) + '</td>' : '<td></td><td></td>') + '</tr>';
    }
    return '<table class="as-op">' + tr + '</table>';
  }
  return '<table class="as-op">' + opsi.map(function (o, i) { return '<tr><td class="as-h">' + huruf(i) + '.</td><td>' + esc(o) + '</td></tr>'; }).join('') + '</table>';
}

function kotakJawabLembar_(garis, tertutup) {
  let g = '';
  for (let i = 0; i < garis; i++) g += '<div class="as-gr' + (i === garis - 1 ? ' t' : '') + '"></div>';
  return '<table class="as-jaw"><tr><td>' + g + '</td></tr></table>';
}

function soalLembarHtml_(x, no, b, tk) {
  let badan = '';
  if (b === 'Isian Singkat') {
    const aman = esc(x.s);
    badan = /(\.{3,}|_{3,}|\u2026+)/.test(aman) ? aman.replace(/(\.{3,}|_{3,}|\u2026+)/, TITIK_ISIAN) : aman + ' ' + TITIK_ISIAN;
  } else {
    badan = '<div>' + esc(x.s) + '</div>';
    const opsi = barisLkm(x.o);
    if (b === 'Pilihan Ganda' || b === 'Pilihan Ganda Kompleks') {
      badan += opsiLembar_(opsi, b);
    } else if (b === 'Benar/Salah') {
      badan += '<table class="as-bs"><tr><th>Pernyataan</th><th class="c">Benar</th><th class="c">Salah</th></tr>' +
        opsi.map(function (o) { return '<tr><td>' + esc(o) + '</td><td class="c">&nbsp;</td><td class="c">&nbsp;</td></tr>'; }).join('') + '</table>';
    } else if (b === 'Menjodohkan') {
      const j = susunJodoh(x.o);
      let tr = '';
      for (let i = 0; i < j.kiri.length; i++) tr += '<tr><td class="k">' + (i + 1) + '. ' + esc(j.kiri[i]) + '</td><td class="t">(&nbsp;&nbsp;&nbsp;)</td><td>' + huruf(i) + '. ' + esc(j.kanan[i]) + '</td></tr>';
      badan += '<table class="as-jd">' + tr + '</table>';
    } else {
      badan += kotakJawabLembar_(tk.u + (b === 'Uraian' ? 0 : 1));
    }
  }
  return '<table class="as-it"><tr><td class="as-no">' + no + '.</td><td>' + badan + '</td></tr></table>';
}

function htmlLembarSoal(d, s) {
  s = s || {};
  const pilih = pilihTingkatLembar_(d), tk = pilih.tk;
  const kosong = '&nbsp;';
  const baris = function (l, v, garis) { return '<tr><td class="as-l">' + l + '</td><td class="as-t">:</td><td class="' + (garis ? 'as-v' : 'as-vp') + '">' + (v ? esc(v) : kosong) + '</td></tr>'; };
  const subjudul = [s.nama_sekolah, d.kelas ? 'Kelas ' + d.kelas : '', d.semester ? 'Semester ' + d.semester : '', d.tahun_pelajaran].filter(Boolean).map(esc).join(' · ');
  const sisi = s.logo_data && /^data:image\/(png|jpeg);base64,/.test(s.logo_data) ? '<img src="' + s.logo_data + '" alt="">' : '&#9733;';

  let isi = '<table class="as-banner"><tr><td class="as-sisi">' + sisi + '</td>' +
    '<td class="as-judul"><b>Asesmen ' + esc(d.jenis || '') + '</b>' + (subjudul ? '<span>' + subjudul + '</span>' : '') + '</td>' +
    '<td class="as-nilai"><table class="as-nilai-k"><tr><td>NILAI</td></tr><tr><td class="n">&nbsp;</td></tr></table></td></tr></table>' +
    '<table class="as-idn"><tr><td><table>' + baris('Nama', '', true) + baris('Nomor Absen', '', true) + baris('Kelas', d.kelas, false) + '</table></td>' +
    '<td><table>' + baris('Mata Pelajaran', d.mapel, false) + baris('Topik Materi', d.materi, false) + baris('Hari / Tanggal', '', true) + '</table></td></tr></table>';
  if (d.instruksi) isi += '<p class="as-umum">' + teksKeHtml(d.instruksi) + '</p>';

  const kelompok = kelompokSoalLembar_(d);
  kelompok.forEach(function (g, gi) {
    isi += '<table class="as-bar"><tr><td class="as-bl">' + huruf(gi) + '. ' + esc(g.b) + '</td><td class="as-bi">' + esc(PETUNJUK_BENTUK[g.b]) + '</td></tr></table>';
    if (g.b === 'Pilihan Ganda' || g.b === 'Pilihan Ganda Kompleks') {
      const t = g.items.map(function (i) { return tinggiSoalLembar_(i.x, g.b, tk, LEBAR_LEMBAR_PT / 2 - 14); });
      const k = bagiKolomLembar_(t);
      const sisiHtml = function (arr) { return arr.map(function (i) { return soalLembarHtml_(i.x, i.no, g.b, tk); }).join(''); };
      isi += '<table class="as-dua"><tr><td class="k1">' + sisiHtml(g.items.slice(0, k)) + '</td><td class="k2">' + sisiHtml(g.items.slice(k)) + '</td></tr></table>';
    } else {
      g.items.forEach(function (i) { isi += soalLembarHtml_(i.x, i.no, g.b, tk); });
    }
  });
  if (!kelompok.length) isi += '<p>Belum ada soal.</p>';
  isi += '<table class="as-kaki"><tr><td class="as-gs"></td><td class="as-tx">&#9733; Selamat mengerjakan &#9733;</td><td class="as-gs"></td></tr></table>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Asesmen ' + esc(d.mapel || '') + '</title><style>' + cssLembarSoal_(d, tk) + '</style></head><body>' + isi + '</body></html>';
}
// ===== AKHIR BLOK: LEMBAR_SOAL_1_HALAMAN =====

// Kunci jawaban dan pedoman penskoran: dokumen guru, dicetak terpisah dari lembar murid.
function htmlKunciAsesmen(d, s) {
  const soal = soalTerisi(d);
  let isi = kepalaAsesmen(d, s, 'KUNCI JAWABAN DAN PEDOMAN PENSKORAN') + '<div class="guru">DOKUMEN GURU - JANGAN DIBAGIKAN KEPADA MURID</div>';
  let no = 0;
  const urut = [];
  BENTUK_SOAL.forEach(function (b) { soal.filter(function (x) { return x.b === b; }).forEach(function (x) { urut.push(x); }); });
  let tabel = '<table class="kunci"><tr><th style="width:6%">No</th><th style="width:20%">Bentuk</th><th>Kunci / jawaban</th><th style="width:8%">Skor</th></tr>';
  let pedoman = '';
  urut.forEach(function (x) {
    no++;
    const opsi = barisLkm(x.o);
    let kunci;
    if (x.b === 'Pilihan Ganda' || x.b === 'Pilihan Ganda Kompleks') {
      kunci = hurufKunciKlien(x.k).map(function (h) { const o = opsi[h.charCodeAt(0) - 65]; return esc(h + (o ? '. ' + o : '')); }).join('<br>');
    } else if (x.b === 'Benar/Salah') {
      const t = tandaBenarSalah(x.k);
      kunci = opsi.map(function (o, i) { return esc((i + 1) + '. ' + (t[i] === 'B' ? 'Benar' : t[i] === 'S' ? 'Salah' : '?') + ' - ' + o); }).join('<br>');
    } else if (x.b === 'Menjodohkan') {
      const j = susunJodoh(x.o);
      kunci = j.kiri.map(function (k, i) { return esc((i + 1) + ' - ' + j.kunci[i] + ' (' + k + ' = ' + j.kanan[(j.kunci[i].charCodeAt(0) - 65)] + ')'); }).join('<br>');
    } else {
      kunci = teksKeHtml(x.k || '(lihat pedoman penskoran)');
    }
    tabel += '<tr><td>' + no + '</td><td class="kecil">' + esc(x.b) + '</td><td>' + kunci + '</td><td>' + esc(x.n) + '</td></tr>';
    if (String(x.p || '').trim()) pedoman += '<p style="margin:6px 0 0"><b>No ' + no + ' (' + esc(x.b) + ', skor ' + esc(x.n) + ')</b></p>' + teksKeHtml(x.p);
  });
  const total = skorTotal(urut);
  isi += tabel + '<tr><td colspan="3" style="text-align:right"><b>Skor maksimum</b></td><td><b>' + total + '</b></td></tr></table>' +
    (pedoman ? '<p class="grup">Rubrik penskoran dan pembahasan</p>' + pedoman : '') +
    '<p class="grup">Cara menghitung nilai</p><p>Nilai = (jumlah skor yang diperoleh murid &divide; ' + total + ') &times; 100</p>';
  if (!no) isi += '<p>Belum ada soal.</p>';
  return bungkusAsesmen(d, isi);
}

// Lembar penilaian kosong: baris murid dibiarkan kosong untuk diisi guru. Tidak ada nilai yang dibuat otomatis.
function htmlLembarPenilaian(d, s) {
  const soal = soalTerisi(d);
  const urut = [];
  BENTUK_SOAL.forEach(function (b) { soal.filter(function (x) { return x.b === b; }).forEach(function (x) { urut.push(x); }); });
  const total = skorTotal(urut);
  let isi = kepalaAsesmen(d, s, 'LEMBAR PENILAIAN') + '<p>Skor maksimum: <b>' + total + '</b>. Nilai = (jumlah skor &divide; ' + total + ') &times; 100.</p>';
  let t = '<table class="nilai"><tr><th rowspan="2">No</th><th rowspan="2">Nama murid</th><th colspan="' + Math.max(urut.length, 1) + '">Skor per nomor soal</th><th rowspan="2">Jumlah</th><th rowspan="2">Nilai</th></tr><tr>';
  urut.forEach(function (x, i) { t += '<th>' + (i + 1) + '</th>'; });
  if (!urut.length) t += '<th>&nbsp;</th>';
  t += '</tr><tr><td colspan="2" style="text-align:right"><b>Skor maks</b></td>';
  urut.forEach(function (x) { t += '<td>' + esc(x.n) + '</td>'; });
  if (!urut.length) t += '<td>&nbsp;</td>';
  t += '<td><b>' + total + '</b></td><td>100</td></tr>';
  for (let r = 1; r <= 30; r++) {
    t += '<tr><td>' + r + '</td><td class="nm">&nbsp;</td>';
    for (let c = 0; c < Math.max(urut.length, 1); c++) t += '<td>&nbsp;</td>';
    t += '<td>&nbsp;</td><td>&nbsp;</td></tr>';
  }
  return bungkusAsesmen(d, isi + t + '</table>', '@page{size:A4 landscape}');
}

const DOKUMEN_ASESMEN = {
  '': { nama: 'Lembar soal murid', varian: '', buat: htmlLembarSoal },
  kunci: { nama: 'Kunci jawaban dan pedoman penskoran', varian: 'Kunci Jawaban', buat: htmlKunciAsesmen },
  nilai: { nama: 'Lembar penilaian', varian: 'Lembar Penilaian', buat: htmlLembarPenilaian }
};

// ---------- Editor ----------

function htmlKartuSoal(x, i) {
  const lb = LABEL_SOAL[x.b] || LABEL_SOAL['Pilihan Ganda'];
  const nilaiBentuk = BENTUK_SOAL.map(function (b) { return '<option' + (b === x.b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('');
  const butuhRubrik = x.b === 'Uraian' || x.b === 'Praktik' || x.b === 'Proyek';
  return '<div class="item-kartu" data-i="' + i + '"><div class="item-kepala"><strong>Soal ' + (i + 1) + '</strong>' + htmlAksiItem() + '</div><div class="form-grid">' +
    '<div class="field"><label>Bentuk soal</label><select class="pilih" data-k="b" data-ulang="1">' + nilaiBentuk + '</select></div>' +
    '<div class="field"><label>Skor</label><input class="input" type="number" min="1" max="20" step="1" data-k="n" value="' + esc(x.n) + '"></div>' +
    '<div class="field penuh"><label>Teks soal / instruksi</label><textarea class="textarea" data-k="s" rows="2" maxlength="500">' + esc(x.s) + '</textarea></div>' +
    (lb.opsi ? '<div class="field penuh"><label>' + esc(lb.opsi) + '</label><textarea class="textarea" data-k="o" rows="4" maxlength="900">' + esc(x.o) + '</textarea></div>' : '') +
    (lb.kunci ? '<div class="field penuh"><label>' + esc(lb.kunci) + '</label><input class="input" data-k="k" maxlength="400" value="' + esc(x.k) + '"></div>' : '') +
    '<div class="field penuh"><label>' + (butuhRubrik ? 'Rubrik penskoran (satu baris per tingkat skor)' : 'Pembahasan singkat <span class="opsional">(opsional)</span>') + '</label><textarea class="textarea" data-k="p" rows="3" maxlength="800">' + esc(x.p) + '</textarea></div>' +
    '</div></div>';
}

async function editorAsesmen(root, param, rpmAwal) {
  let id = param === 'baru' ? '' : param;
  let d = {};
  let dirty = false;
  let sumberHilang = false;
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'asesmen', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, NILAI_AWAL_ASESMEN, isi);
      KOLOM_ASESMEN.forEach(function (k) { d[k] = row[k]; });
      d.sumber_judul = row.sumber_judul || '';
      if (d.sumber_id && d.sumber_judul === '(RPM sumber sudah dihapus)') { sumberHilang = true; d.sumber_id = ''; d.sumber_judul = ''; }
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/asesmen">Kembali ke daftar asesmen</a></p></div>';
      return;
    }
  } else {
    d = Object.assign({}, NILAI_AWAL_ASESMEN, { semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', sumber_id: rpmAwal || '' });
  }

  const grid = function (arr) { return '<div class="form-grid">' + arr.map(function (f) { return htmlFieldRpm(f, d[f.id] === undefined || d[f.id] === null ? '' : String(d[f.id])); }).join('') + '</div>'; };
  const centangBentuk = '<div class="field penuh"><label>Bentuk soal yang disusun AI</label><div class="kelompok-centang" id="bentuk-ai">' +
    BENTUK_SOAL.map(function (b, i) {
      const aktif = (d.bentuk_ai || ['Pilihan Ganda', 'Uraian']).indexOf(b) >= 0;
      return '<label class="centang"><input type="checkbox" value="' + esc(b) + '"' + (aktif ? ' checked' : '') + '> <span>' + esc(b) + '</span></label>';
    }).join('') + '</div><p class="hint" id="g-bentuk" hidden></p></div>';

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/asesmen" class="kecil" style="text-decoration:none">← Daftar asesmen</a><h1>' + (id ? 'Edit asesmen' : 'Buat asesmen') + '</h1>' +
    '<p>Susun soal sendiri atau dengan bantuan AI. Kunci jawaban dan lembar penilaian dicetak terpisah dari lembar soal murid.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Soal dari AI belum diperiksa</h4><p>Periksa kebenaran soal, kunci, dan tingkat kesulitannya sebelum dipakai di kelas.</p></div></div>' +
    '<form id="form-asesmen" novalidate>' +
    htmlBagianForm('clipboard-check', 'Sumber dan Identitas', 'Pilih RPM agar data terisi otomatis, atau isi manual.',
      '<div class="form-grid">' + htmlSumberRpm(d) + FIELD_ASESMEN.identitas.map(function (f) { return htmlFieldRpm(f, d[f.id] === undefined || d[f.id] === null ? '' : String(d[f.id])); }).join('') + '</div>') +
    htmlBagianForm('sparkles', 'Susun soal dengan AI', 'AI menyusun soal bertahap dari identitas di atas. Anda yang memeriksa, mengubah, dan menyimpan.',
      '<div class="form-grid">' + centangBentuk + FIELD_ASESMEN.ai.map(function (f) { return htmlFieldRpm(f, d[f.id] === undefined || d[f.id] === null ? '' : String(d[f.id])); }).join('') + '</div>',
      '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-soal">' + ikon('sparkles') + ' Susun soal dengan AI</button><span class="hint">Soal dibuat per kelompok; jumlah besar memerlukan beberapa menit.</span></div>') +
    htmlBagianForm('list-checks', 'Soal', 'Atur bentuk, isi, kunci, dan skor setiap soal.',
      grid(FIELD_ASESMEN.instruksi) + '<div class="item-judul"><h4>Daftar soal</h4><span class="hint" id="ringkas-soal"></span></div><div id="daftar-soal"></div>' +
      '<p style="margin:12px 0"><button type="button" class="btn btn-garis" id="tambah-soal">' + ikon('plus') + ' Tambah soal</button></p>') +
    htmlBagianForm('palette', 'Tampilan', 'Warna dokumen cetak.', grid(FIELD_ASESMEN.tampilan)) +
    htmlStatusDokumen(d, 'memiliki minimal satu soal yang lengkap dengan kunci, tahun pelajaran, dan semester') +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/asesmen">Kembali</a>' +
    '<select class="pilih pilih-dok" id="pilih-dok" aria-label="Dokumen yang dicetak">' + Object.keys(DOKUMEN_ASESMEN).map(function (k) { return '<option value="' + k + '">' + esc(DOKUMEN_ASESMEN[k].nama) + '</option>'; }).join('') + '</select>' +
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
  const ids = idsAsesmen();
  const form = root.querySelector('#form-asesmen');

  function tandaiUbah() { dirty = true; const c = root.querySelector('#status-simpan'); c.textContent = 'Belum disimpan'; c.classList.add('kuning'); perbaruiRingkas(); }
  function tandaiTersimpan() { dirty = false; const c = root.querySelector('#status-simpan'); c.textContent = 'Tersimpan'; c.classList.remove('kuning'); }
  Aplikasi.tahan = function () { return dirty; };
  form.addEventListener('input', tandaiUbah);
  form.addEventListener('change', tandaiUbah);

  const daftar = buatDaftarItem({ el: root.querySelector('#daftar-soal'), saatUbah: tandaiUbah, maks: MAKS_SOAL, baru: function () { return soalBaru('Pilihan Ganda'); }, html: htmlKartuSoal });
  daftar.atur((d.soal || []).map(function (x) { return { b: BENTUK_SOAL.indexOf(x.b) >= 0 ? x.b : 'Pilihan Ganda', s: x.s || '', o: x.o || '', k: x.k || '', p: x.p || '', n: x.n || 1 }; }));
  root.querySelector('#tambah-soal').addEventListener('click', function () { daftar.tambah(); });

  function perbaruiRingkas() {
    const a = daftar.ambil();
    root.querySelector('#ringkas-soal').textContent = a.length ? a.length + ' soal · skor maksimum ' + skorTotal(a) + (muatSatuLembar(ambilNilai()) ? ' · muat 1 lembar' : ' · terlalu banyak untuk 1 lembar, kurangi soal') : '';
  }
  perbaruiRingkas();

  $f('kelas').addEventListener('change', function () {
    if (!$f('fase').value || $f('fase').dataset.otomatis === '1') { $f('fase').value = FASE_DARI_KELAS[$f('kelas').value] || ''; $f('fase').dataset.otomatis = '1'; }
  });
  $f('fase').addEventListener('change', function () { delete $f('fase').dataset.otomatis; });
  if (!d.fase && d.kelas) $f('fase').value = FASE_DARI_KELAS[d.kelas] || '';

  const sumber = pasangSumberRpm({
    root: root, $f: $f, d: d, baru: !id, rpmAwal: rpmAwal, tandaiUbah: tandaiUbah,
    peta: function (r) {
      return { mapel: r.mapel, kelas: r.kelas, fase: r.fase || FASE_DARI_KELAS[r.kelas] || '', semester: r.semester, tahun_pelajaran: r.tahun_pelajaran, materi: r.materi,
        alokasi_waktu: r.alokasi_waktu, tujuan: barisLkm(r.tp).map(function (x) { return '- ' + x; }).join('\n') };
    }
  });
  if (sumberHilang) { toast('RPM sumber asesmen ini sudah dihapus. Asesmen tetap dapat diedit tanpa RPM.', 'info'); tandaiUbah(); }

  function bentukAiTerpilih() { return Array.prototype.map.call(root.querySelectorAll('#bentuk-ai input:checked'), function (c) { return c.value; }); }

  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { o[k] = $f(k).value.trim(); });
    o.status = $f('status').value;
    o.bentuk_ai = bentukAiTerpilih();
    o.soal = daftar.ambil().map(function (x) {
      return { b: x.b, s: String(x.s).trim(), o: String(x.o).split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join('\n'), k: String(x.k).trim(), p: String(x.p).trim(), n: Math.round(Number(x.n)) || 0 };
    });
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
    if (!o.jenis) g.jenis = 'Pilih jenis asesmen.';
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Materi wajib diisi.';
    return g;
  }
  function sorotSoal(i, pesan) {
    root.querySelectorAll('.item-galat').forEach(function (e) { e.classList.remove('item-galat'); });
    const kartu = root.querySelector('#daftar-soal [data-i="' + i + '"]');
    if (kartu) { kartu.classList.add('item-galat'); kartu.scrollIntoView({ block: 'center' }); }
    toast('Soal ' + (i + 1) + ': ' + pesan, 'galat');
  }
  // Mengembalikan true bila lolos. Menandai soal bermasalah.
  function validasi(o) {
    const g = wajibDasar(o);
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!o.tahun_pelajaran) g.tahun_pelajaran = 'Tahun pelajaran wajib diisi untuk dokumen Final.';
      if (!o.semester) g.semester = 'Pilih semester untuk dokumen Final.';
    }
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Periksa kembali isian yang ditandai.', 'galat'); const p = root.querySelector('[aria-invalid="true"]'); if (p) { p.scrollIntoView({ block: 'center' }); p.focus(); } return false; }
    if (o.status === 'Final' && !o.soal.length) { toast('Tambahkan minimal satu soal untuk dokumen Final.', 'galat'); return false; }
    for (let i = 0; i < o.soal.length; i++) {
      const pesan = galatSoal(o.soal[i], o.status === 'Final');
      if (pesan) { sorotSoal(i, pesan); return false; }
    }
    return true;
  }

  async function simpan() {
    const o = ambilNilai();
    if (!validasi(o)) return false;
    if (!o.judul) { o.judul = ('Asesmen ' + o.jenis + ' ' + o.mapel + ' Kelas ' + o.kelas + ' - ' + o.materi).slice(0, 200); $f('judul').value = o.judul; }
    if (!o.fase) { o.fase = FASE_DARI_KELAS[o.kelas] || ''; $f('fase').value = o.fase; }
    const isi = Object.assign({ versi: 1 }, o);
    KOLOM_ASESMEN.forEach(function (k) { delete isi[k]; });
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi asesmen terlalu panjang untuk disimpan. Kurangi jumlah soal atau panjang teksnya, atau pecah menjadi dua asesmen.', 'galat'); return false; }
    const data = { data_json: json, jumlah_soal: String(o.soal.length) };
    KOLOM_ASESMEN.forEach(function (k) { if (k !== 'jumlah_soal') data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'asesmen', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/asesmen/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'asesmen', id: id, data: data });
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

  const jenisDok = function () { return root.querySelector('#pilih-dok').value; };
  const htmlSaatIni = function () { return DOKUMEN_ASESMEN[jenisDok()].buat(ambilNilai(), Aplikasi.pengaturan); };
  function peringatIdentitas() { if (!(Aplikasi.pengaturan || {}).nama_sekolah) toast('Lengkapi nama sekolah di Pengaturan agar header terisi.', 'info'); }
  function cekAdaSoal() {
    if (!soalTerisi(ambilNilai()).length) { toast('Tambahkan minimal satu soal terlebih dahulu.', 'galat'); return false; }
    return true;
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { if (!cekAdaSoal()) return; peringatIdentitas(); pratinjauDokumen(DOKUMEN_ASESMEN[jenisDok()].nama, htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { if (!cekAdaSoal()) return; peringatIdentitas(); cetakHtml(htmlSaatIni()); if (jenisDok() === '' && !muatSatuLembar(ambilNilai())) toast('Soal terlalu banyak untuk 1 lembar. Kurangi jumlah soal agar muat.', 'info'); });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (!cekAdaSoal()) return;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    const html = htmlSaatIni();
    if (html.length > 100000) { toast('Dokumen terlalu besar untuk dibuat PDF di server. Gunakan Cetak lalu "Simpan sebagai PDF", atau pecah asesmen.', 'galat'); return; }
    const dok = DOKUMEN_ASESMEN[jenisDok()];
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'asesmen', id: id, html: html, varian: dok.varian }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      unduhBase64(h.data.nama, h.data.base64);
      toast('PDF ' + dok.nama.toLowerCase() + ' diunduh dan disimpan di Google Drive.', 'sukses');
    });
  });
  if (id) {
    root.querySelector('#b-gandakan').addEventListener('click', async function (e) {
      const tombol = e.currentTarget;
      if (dirty && !(await simpan())) return;
      await denganLoading(tombol, async function () {
        try {
          const h = await Api.ambil('duplicate', { kategori: 'asesmen', id: id });
          toast(h.pesan, 'sukses');
          dirty = false;
          location.hash = '#/asesmen/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('asesmen', id, $f('judul').value || 'asesmen ini')) { dirty = false; location.hash = '#/asesmen'; }
    });
  }

  // ----- AI: soal disusun bertahap -----
  root.querySelector('#ai-soal').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    const gb = root.querySelector('#g-bentuk');
    gb.hidden = o.bentuk_ai.length > 0; gb.textContent = o.bentuk_ai.length ? '' : 'Pilih minimal satu bentuk soal.';
    if (Object.keys(g).length || !o.bentuk_ai.length) { toast('Isi jenis, mata pelajaran, kelas, materi, dan pilih bentuk soal terlebih dahulu.', 'galat'); return; }
    const total = Math.min(Number(o.jumlah_ai) || 10, MAKS_SOAL - o.soal.length);
    if (total < 1) { toast('Jumlah soal sudah mencapai batas ' + MAKS_SOAL + '.', 'info'); return; }
    if (o.soal.length && !(await konfirmasi({ judul: 'Tambah soal dari AI?', pesan: 'Soal dari AI akan ditambahkan di bawah ' + o.soal.length + ' soal yang sudah ada. Soal Anda tidak diganti.', ya: 'Tambahkan' }))) return;
    const r = sumber.rpm();
    await denganLoading(tombol, async function () {
      let dapat = 0;
      let pesanGagal = '';
      const sudahAda = o.soal.map(function (x) { return x.s.slice(0, 100); });
      while (dapat < total) {
        const minta = Math.min(BATCH_SOAL_AI, total - dapat);
        const masukan = { jenis: o.jenis, mapel: o.mapel, kelas: o.kelas, fase: o.fase, materi: o.materi, tujuan: o.tujuan, alokasi_waktu: o.alokasi_waktu, arahan: o.arahan,
          kesulitan: o.kesulitan, bentuk: o.bentuk_ai, jumlah_soal: minta, sudah_ada: sudahAda.slice(-30), konteks_rpm: konteksDariRpm(r) };
        const h = await Api.panggil('aiAsesmen', { tugas: 'soal', masukan: masukan }, { timeout: 120000 });
        if (!h.ok) { pesanGagal = h.pesan; break; }
        const baru = h.data.soal || [];
        if (!baru.length) { pesanGagal = 'AI tidak menghasilkan soal yang valid.'; break; }
        baru.forEach(function (x) { daftar.ambil().push({ b: x.b, s: x.s, o: x.o || '', k: x.k || '', p: x.p || '', n: x.n }); sudahAda.push(String(x.s).slice(0, 100)); });
        dapat += baru.length;
        if (h.data.instruksi && !$f('instruksi').value.trim()) $f('instruksi').value = h.data.instruksi;
        daftar.gambar();
        tandaiUbah();
        toast('Soal tersusun: ' + dapat + ' dari ' + total + '.', 'info');
      }
      root.querySelector('#info-ai').hidden = dapat === 0;
      if (pesanGagal) toast((dapat ? dapat + ' soal berhasil ditambahkan. ' : '') + 'Berhenti: ' + pesanGagal, 'galat');
      else toast(dapat + ' soal dari AI sudah masuk. Periksa kunci dan tingkat kesulitannya.', 'sukses');
    });
  });
}

const daftarAsesmen = buatHalamanModul({
  kunci: 'asesmen', judul: 'Generator Asesmen', baru: 'Buat asesmen baru',
  deskripsi: 'Susun asesmen diagnostik, formatif, dan sumatif dengan berbagai bentuk soal, lengkap dengan kunci jawaban dan lembar penilaian.'
});

Halaman.asesmen = {
  judul: 'Generator Asesmen',
  render: function (root, param, param2) {
    if (!param) return daftarAsesmen.render(root);
    return editorAsesmen(root, param, param === 'baru' ? param2 : '');
  }
};
