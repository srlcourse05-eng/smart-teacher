/* SMART TEACHER — Generator Kokurikuler: daftar, editor, bank tema, bantuan AI, dan cetak. */

const DIMENSI_KOKU = ['Keimanan dan Ketakwaan terhadap Tuhan YME', 'Kewargaan', 'Penalaran Kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'];
const MIN_KOKU = 18, MAKS_KOKU = 20;
const HARI_KE = ['PERTAMA', 'KEDUA', 'KETIGA', 'KEEMPAT', 'KELIMA', 'KEENAM', 'KETUJUH', 'KEDELAPAN', 'KESEMBILAN', 'KESEPULUH', 'KESEBELAS', 'KEDUA BELAS',
  'KETIGA BELAS', 'KEEMPAT BELAS', 'KELIMA BELAS', 'KEENAM BELAS', 'KETUJUH BELAS', 'KEDELAPAN BELAS', 'KESEMBILAN BELAS', 'KEDUA PULUH'];
const ANGKA_ROMAWI_KOKU = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV', '5': 'V', '6': 'VI' };
const ASESMEN_KOKU = 'Observasi sikap selama kegiatan.\nPenilaian proses kerja kelompok.\nPenilaian produk/karya.\nPresentasi dan refleksi murid.';

const MAKS_PER_TEMA = 6;

// Kelompok pertemuan bertema sama (indeks berurutan). lanjut = true berarti meneruskan tema pertemuan sebelumnya.
function lanjutKoku_(minggu, i) {
  const m = minggu[i];
  if (!i) return false;
  return m.lanjut === true || (m.lanjut === undefined && !!m.tema && m.tema === minggu[i - 1].tema);
}
function grupKoku_(minggu) {
  const hasil = [];
  minggu.forEach(function (m, i) {
    if (lanjutKoku_(minggu, i) && hasil[hasil.length - 1].length < MAKS_PER_TEMA) hasil[hasil.length - 1].push(i); else hasil.push([i]);
  });
  return hasil;
}
function grupDariKoku_(minggu, i) { return grupKoku_(minggu).filter(function (g) { return g.indexOf(i) >= 0; })[0]; }
function bagianKoku_(minggu, i) { const g = grupDariKoku_(minggu, i); return g.length > 1 ? 'Pertemuan ' + (g.indexOf(i) + 1) + ' dari ' + g.length : ''; }

function mingguKosong_() { return { lanjut: false, sumber: 'sendiri', ringkasan: '', tema: '', dimensi: [], tp: '', bentuk: '', integrasi: '', rincian: '' }; }

// ---------- Rincian harian: teks yang bisa diedit <-> struktur ----------
const BAGIAN_RINCIAN = [['produk', 'PRODUK'], ['sikap', 'ASESMEN SIKAP'], ['pengetahuan', 'ASESMEN PENGETAHUAN'], ['keterampilan', 'ASESMEN KETERAMPILAN']];

function tulisRincian(r) {
  const butir = function (a) { return (a || []).map(function (x) { return '- ' + x; }); };
  let t = [];
  (r.jp || []).forEach(function (j, i) { t = t.concat(['JP ' + (i + 1) + ' | ' + j.judul], butir(j.poin), ['']); });
  BAGIAN_RINCIAN.forEach(function (b) { t = t.concat([b[1]], butir(r[b[0]]), ['']); });
  return t.join('\n').trim();
}

function bacaRincian(teks) {
  const r = { jp: [], produk: [], sikap: [], pengetahuan: [], keterampilan: [] };
  let tuju = null;
  String(teks || '').split('\n').forEach(function (baris) {
    const s = baris.trim();
    if (!s) return;
    const jp = /^JP\s*\d+\s*(?:\|\s*(.*))?$/i.exec(s);
    if (jp) { const j = { judul: jp[1] || '', poin: [] }; r.jp.push(j); tuju = j.poin; return; }
    const b = BAGIAN_RINCIAN.filter(function (x) { return x[1] === s.toUpperCase(); })[0];
    if (b) { tuju = r[b[0]]; return; }
    if (tuju) tuju.push(s.replace(/^[-•]\s*/, ''));
  });
  return r;
}

// Pilihan tema untuk RPM dan Jurnal: satu tema tampil sekali dengan rentang pertemuannya.
function opsiTemaKoku_(program, terpilih) {
  return '<option value="">Pilih kegiatan / tema</option>' + grupKoku_(program.minggu).map(function (g) {
    const i = g[0], m = program.minggu[i];
    if (!m.tema) return '';
    const dipilih = terpilih !== '' && g.indexOf(Number(terpilih)) >= 0;
    return '<option value="' + i + '"' + (dipilih ? ' selected' : '') + '>Pertemuan ' + (i + 1) + (g.length > 1 ? '–' + (g[g.length - 1] + 1) : '') + ': ' + esc(m.tema) + '</option>';
  }).join('');
}

// ---------- Dokumen cetak ----------
const CSS_KOKU =
  '@page{size:A4 landscape;margin:12mm}@page tegak{size:A4 portrait;margin:15mm}' +
  '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'body{margin:0;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;line-height:1.25;color:#000}' +
  'section+section{break-before:page;page-break-before:always}section.tegak{page:tegak;font-size:10pt;line-height:1.22}.dua{columns:2;column-gap:28pt}.tiga{columns:3;column-gap:28pt}' +
  'h1{font-size:12pt;text-align:center;margin:0 0 12pt;line-height:1.35}p{margin:2pt 0}' +
  // Garis memakai border-collapse:separate supaya tidak hilang atau terpotong di pergantian halaman.
  'table.g{width:calc(100% - 2px);border-collapse:separate;border-spacing:0;table-layout:fixed}' +
  'table.g th,table.g td{border-right:1px solid #000;border-bottom:1px solid #000;padding:2.5pt 3.5pt;vertical-align:middle;overflow-wrap:break-word}' +
  'table.g tr>:first-child{border-left:1px solid #000}table.g thead th{border-top:1px solid #000;background:#BDD6EE}' +
  'table.g thead{display:table-header-group}tr,tbody.akhir{break-inside:avoid;page-break-inside:avoid}.c{text-align:center}' +
  'table.ttd{width:100%;border-collapse:collapse;margin-top:14pt}table.g table.ttd td,table.ttd td{border:0;padding:0 40pt;vertical-align:top;width:50%}' +
  'table.g td.ttd{border:0}.ruang{height:48pt}' +
  'ul,ol{margin:2pt 0 4pt;padding-left:18pt}li{margin:1pt 0}.sub{font-weight:bold;margin-top:10pt}';

function teksBentuk_(t) {
  const m = /^([^:]{2,90}):\s*([\s\S]*)$/.exec(t || '');
  return m ? '<b>' + esc(m[1]) + ':</b> ' + esc(m[2]) : esc(t || '');
}

function pembagianJp_(n) {
  if (!(n >= 4)) return ['', '', '', '', ''];
  const sisa = n - 2, eks = Math.floor(sisa * 0.4);
  return ['±1 JP', '±' + eks + ' JP', '±' + (sisa - eks) + ' JP', '±½ JP', '±½ JP'];
}

function htmlDokumenKoku(p, s) {
  const jp = parseInt(p.jp, 10) || 0;
  const butir = function (a, kelas) { return a.length ? '<ul' + (kelas ? ' class="' + kelas + '"' : '') + '>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; };
  const garis = function (t) { return String(t || '').split('\n').map(function (x) { return x.replace(/^[-•]\s*/, '').trim(); }).filter(String); };
  const titik = '..........................................';
  const col = function (a) { return '<colgroup>' + a.map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup>'; };
  const baris = p.minggu.map(function (m, i) {
    const bagian = bagianKoku_(p.minggu, i);
    return '<tr><td class="c">' + (i + 1) + '</td><td>' + esc(m.dimensi.join(', ')) + '</td><td>' + esc(m.tema) + (bagian ? '<div><i>(' + bagian + ')</i></div>' : '') + '</td><td>' + esc(m.tp) + '</td><td>' + teksBentuk_(m.bentuk) +
      '</td><td>' + esc(m.integrasi) + '</td><td class="c">' + (jp ? jp + ' JP' : '') + '</td></tr>';
  });
  const ttd = '<tr><td class="ttd" colspan="7"><table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah<div class="ruang"></div><b><u>' + esc(s.kepala_sekolah || titik) + '</u></b><br>NIP. ' + esc(s.nip_kepala || '-') +
    '</td><td style="padding-left:120pt">' + esc(s.kota_dokumen || '..................') + ', ' + esc(tanggalPanjang(p.tanggal_ttd) || '........................') + '<br>Guru Kelas ' + esc(ANGKA_ROMAWI_KOKU[p.kelas] || '') +
    '<div class="ruang"></div><b><u>' + esc(s.nama_guru || titik) + '</u></b><br>NIP. ' + esc(s.nip || '-') + '</td></tr></table></td></tr>';
  const terakhir = baris.pop();

  let html = '<section><h1>PROGRAM KOKURIKULER SEMESTER ' + esc(p.semester) + '<br>KELAS ' + esc(p.kelas) + ' FASE ' + esc(FASE_DARI_KELAS[p.kelas] || '') + '<br>' +
    esc(String(s.nama_sekolah || '').toUpperCase()) + '<br>TAHUN ' + esc(p.tahun) + '</h1>' +
    '<table class="g">' + col([6, 12.5, 11.5, 21, 28, 15, 6]) + '<thead><tr><th>Minggu</th><th>Dimensi Profil Lulusan</th><th>Tema</th><th>Tujuan Pembelajaran</th><th>Bentuk Kegiatan</th><th>Terintegrasi</th><th>Waktu</th></tr></thead>' +
    '<tbody>' + baris.join('') + '</tbody><tbody class="akhir">' + terakhir + ttd + '</tbody></table></section>';

  const bagi = pembagianJp_(jp);
  const tahapan = [['Apersepsi', 'Guru menghubungkan kegiatan dengan pengalaman siswa, nilai Pancasila, dan rasa syukur kepada Tuhan YME'],
    ['Eksplorasi', 'Siswa mengamati, mencari informasi, berdiskusi, melakukan pengamatan lingkungan atau sumber belajar'],
    ['Pembuatan Karya/Praktik', 'Siswa bekerja secara individu/kelompok membuat produk, menyelesaikan proyek, atau melakukan aktivitas kontekstual'],
    ['Presentasi', 'Kelompok mempresentasikan hasil karya dan memberikan tanggapan'],
    ['Refleksi', 'Siswa menuliskan pengalaman, nilai yang diperoleh, serta sikap yang diterapkan']];
  const dipakai = DIMENSI_KOKU.filter(function (n) { return p.minggu.some(function (m) { return m.dimensi.indexOf(n) >= 0; }); });
  const nilai = garis(p.nilai).length ? garis(p.nilai) : dipakai;
  const produkOtomatis = p.minggu.map(function (m) { const x = /^([^:]{2,90}):/.exec(m.bentuk || ''); return x ? 'Hasil ' + x[1] + '.' : ''; })
    .filter(function (x, i, a) { return x && a.indexOf(x) === i; });
  const produk = garis(p.produk).length ? garis(p.produk) : produkOtomatis;
  html += '<section><h1>ALUR DAN CATATAN IMPLEMENTASI KOKURIKULER</h1><table class="g">' + col([25, 75]) + '<thead><tr><th>Tahapan</th><th>Kegiatan</th></tr></thead><tbody>' +
    tahapan.map(function (t, i) { return '<tr><td>' + t[0] + (bagi[i] ? ' (' + bagi[i] + ')' : '') + '</td><td>' + t[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
    '<p class="sub">Catatan Implementasi</p><ol><li>Program kokurikuler dilaksanakan setiap hari ' + esc(p.hari || 'Sabtu') + ' selama ' + p.minggu.length +
    ' minggu dengan pendekatan <b>Project Based Learning (PjBL)</b> dan kegiatan berbasis pengalaman nyata siswa.</li>' +
    '<li>Setiap kegiatan menguatkan nilai:' + butir(nilai, nilai.length > 4 && nilai.join('').length < 260 ? 'dua' : '') + '</li><li>Produk akhir kegiatan berupa:' + butir(produk, produk.length > 5 ? 'tiga' : '') + '</li>' +
    '<li>Guru melakukan asesmen melalui:' + butir(garis(p.asesmen || ASESMEN_KOKU)) + '</li></ol></section>';

  p.minggu.forEach(function (m, i) {
    const r = bacaRincian(m.rincian);
    if (!r.jp.length) return;
    html += '<section class="tegak"><h1>RINCIAN KEGIATAN KOKURIKULER<br>HARI ' + HARI_KE[i] + '</h1><p><b>Tema:</b> ' + esc(m.tema) + (bagianKoku_(p.minggu, i) ? ' <i>(' + bagianKoku_(p.minggu, i) + ')</i>' : '') + '</p><p><b>Tujuan Pembelajaran:</b></p><p>' + esc(m.tp) +
      '</p><p><b>Pengalaman Pembelajaran:</b></p><table class="g">' + col([8, 13, 79]) + '<thead><tr><th>JP</th><th>Alokasi Waktu</th><th>Rincian Kegiatan</th></tr></thead><tbody>' +
      r.jp.map(function (j, k) {
        return '<tr><td><b>JP ' + (k + 1) + '</b></td><td>35 menit</td><td><b>' + esc(j.judul) + '</b>' + j.poin.map(function (x) { return '<div>• ' + esc(x) + '</div>'; }).join('') + '</td></tr>';
      }).join('') + '</tbody></table>' +
      (r.produk.length ? '<p class="sub">Produk yang Dihasilkan</p>' + butir(r.produk) : '') +
      ['sikap:Asesmen Sikap', 'pengetahuan:Asesmen Pengetahuan', 'keterampilan:Asesmen Keterampilan'].map(function (x, k) {
        const q = x.split(':');
        return r[q[0]].length ? (k === 0 ? '<p class="sub">Asesmen</p>' : '') + '<p><b>' + q[1] + '</b></p>' + butir(r[q[0]]) : '';
      }).join('') + '</section>';
  });
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Program Kokurikuler Kelas ' + esc(p.kelas) + '</title><style>' + CSS_KOKU + '</style></head><body>' + html + '</body></html>';
}

// ---------- Daftar ----------
async function daftarKoku(root) {
  root.innerHTML = htmlSkeleton();
  let items;
  try { items = (await Api.ambil('kokurikulerDaftar', {})).data.items || []; } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  root.innerHTML = '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('sprout') + '</div><div><h3>Program Kokurikuler</h3>' +
    '<p>Program satu semester, ' + MIN_KOKU + '–' + MAKS_KOKU + ' pertemuan.</p></div></div><a class="btn btn-utama" href="#/kokurikuler/baru">' + ikon('plus') + ' Buat program</a></div><div class="kartu-isi">' +
    (items.length ? items.map(function (x) {
      const nama = 'Kelas ' + x.kelas + ' · Semester ' + x.semester + ' · ' + x.tahun;
      return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin-bottom:8px">' +
        '<div style="flex:1;min-width:200px"><b>' + esc(nama) + '</b><div class="hint">' + esc(x.jumlah) + ' pertemuan · diubah ' + esc(waktuLengkap(x.diperbarui)) + '</div></div>' +
        '<a class="btn btn-garis" href="#/kokurikuler/' + encodeURIComponent(x.id) + '">' + ikon('pencil') + ' Edit</a>' +
        '<button type="button" class="btn btn-garis" data-hapus="' + esc(x.id) + '" data-nama="' + esc(nama) + '">' + ikon('trash-2') + ' Hapus</button></div>';
    }).join('') : htmlKosong('sprout', 'Belum ada program', 'Klik "Buat program" untuk memulai.')) + '</div></section>';
  root.querySelectorAll('[data-hapus]').forEach(function (tbl) {
    tbl.addEventListener('click', async function () {
      if (!(await konfirmasi({ judul: 'Hapus program', pesan: 'Hapus program ' + tbl.dataset.nama + '? Data tidak bisa dikembalikan.', ya: 'Hapus', bahaya: true }))) return;
      await denganLoading(tbl, async function () {
        try {
          const h = await Api.ambil('kokurikulerHapus', { id: tbl.dataset.hapus });
          toast(h.pesan, 'sukses');
          if (root.isConnected) await daftarKoku(root);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
  });
  muatIkon();
}

// ---------- Editor ----------
async function editorKoku(root, param) {
  root.innerHTML = htmlSkeleton();
  const set = Aplikasi.pengaturan || {};
  let id = param === 'baru' ? '' : param, dirty = false, pemetaan = [], p;
  try {
    p = id ? (await Api.ambil('kokurikulerAmbil', { id: id })).data.data : {
      kelas: '', tahun: set.tahun_pelajaran || '', semester: /genap|2/i.test(set.semester || '') ? '2' : '1', tanggal_ttd: hariIniIso(),
      jp: '', hari: 'Sabtu', mapel: [], nilai: '', produk: '', asesmen: ASESMEN_KOKU, minggu: []
    };
  } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  try { pemetaan = await muatPemetaan(); } catch (err) { toast('Pemetaan Materi belum dapat dimuat: ' + err.message, 'info'); }
  while (p.minggu.length < MIN_KOKU) p.minggu.push(mingguKosong_());
  p.minggu.forEach(function (m, i) { m.lanjut = lanjutKoku_(p.minggu, i); });
  Aplikasi.tahan = function () { return dirty; };

  const f = function (id2, label, isi, hint) { return '<div class="field"><label for="k-' + id2 + '">' + label + '</label>' + isi + (hint ? '<small class="hint">' + hint + '</small>' : '') + '</div>'; };
  const inp = function (k, tipe, ph) { return '<input class="input" id="k-' + k + '" data-p="' + k + '" type="' + (tipe || 'text') + '" placeholder="' + esc(ph || '') + '" value="' + esc(p[k] || '') + '">'; };
  const sel = function (k, pilihan) {
    return '<select class="pilih" id="k-' + k + '" data-p="' + k + '">' + pilihan.map(function (o) { return '<option value="' + o[0] + '"' + (String(p[k]) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
  };
  const area = function (k, label, hint) { return '<div class="field" style="grid-column:1/-1"><label for="k-' + k + '">' + label + '</label><textarea class="textarea" id="k-' + k + '" data-p="' + k + '" rows="4">' + esc(p[k] || '') + '</textarea><small class="hint">' + hint + '</small></div>'; };
  const tombol = function (id2, kelas, ik, teks) { return '<button type="button" class="btn ' + kelas + '" id="' + id2 + '">' + ikon(ik) + ' ' + teks + '</button>'; };
  const kartu = function (ik, judul, ket, isi) { return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(ik) + '</div><div><h3>' + judul + '</h3><p>' + ket + '</p></div></div></div><div class="kartu-isi">' + isi + '</div></section>'; };
  const deret = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';

  root.innerHTML =
    kartu('school', 'Identitas program', 'Nama sekolah, guru, dan kepala sekolah diambil dari Pengaturan.', '<div class="form-grid">' +
      f('kelas', 'Kelas', sel('kelas', [['', 'Pilih kelas'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']])) +
      f('fase', 'Fase', '<input class="input" id="k-fase" readonly>') +
      f('tahun', 'Tahun ajaran', inp('tahun', 'text', '2026/2027')) +
      f('semester', 'Semester', sel('semester', [['1', 'Semester 1'], ['2', 'Semester 2']])) +
      f('tanggal_ttd', 'Tanggal tanda tangan', inp('tanggal_ttd', 'date')) + '</div>') +
    kartu('calendar-range', 'Rincian kegiatan kokurikuler', 'Waktu diisi sekali dan berlaku untuk semua pertemuan.', '<div class="form-grid">' +
      f('jp', 'Waktu per pertemuan (JP)', inp('jp', 'number', '7'), '1 JP = 35 menit') +
      f('per_tema', 'Pertemuan per tema (untuk isi otomatis)', sel('per_tema', [1, 2, 3, 4, 5, 6].map(function (n) { return [String(n), n + ' pertemuan']; })), 'Tiap tema juga bisa diatur sendiri di bawah.') +
      '<div class="field" style="grid-column:1/-1"><label>Mata pelajaran dari Pemetaan Materi (maksimal 3)</label><div id="k-mapel" style="display:flex;flex-wrap:wrap;gap:12px"></div></div></div>' +
      '<div style="' + deret + '">' + tombol('k-bank', 'btn-garis', 'library', 'Isi tema kosong dari Bank Tema') + tombol('k-peta', 'btn-garis', 'sparkles', 'Isi tema kosong dari Pemetaan (AI)') +
      tombol('k-semua', 'btn-utama', 'sparkles', 'Buat semua kegiatan (AI)') + tombol('k-semuarinci', 'btn-garis', 'list-tree', 'Buat semua rincian harian (AI)') + '</div>' +
      '<p id="k-status" class="hint" role="status" style="margin-top:8px"></p><div id="k-minggu"></div><div style="' + deret + '">' + tombol('k-tambah', 'btn-garis', 'plus', 'Tambah pertemuan') + '</div>') +
    kartu('notebook-pen', 'Catatan implementasi', 'Dicetak setelah tabel program. Kosongkan untuk diisi otomatis.', '<div class="form-grid">' +
      f('hari', 'Hari pelaksanaan', inp('hari')) + area('nilai', 'Nilai yang dikuatkan', 'Satu baris per nilai. Kosong = dimensi yang dipakai.') +
      area('produk', 'Produk akhir', 'Satu baris per produk. Kosong = dari nama kegiatan.') + area('asesmen', 'Asesmen', 'Satu baris per cara asesmen.') + '</div>') +
    '<div style="' + deret + '">' + tombol('k-simpan', 'btn-utama', 'save', 'Simpan') + tombol('k-pratinjau', 'btn-garis', 'eye', 'Pratinjau') + tombol('k-cetak', 'btn-garis', 'printer', 'Cetak / Simpan PDF') +
    tombol('k-hapus', 'btn-garis', 'trash-2', 'Hapus') + '<a class="btn btn-garis" href="#/kokurikuler">Kembali</a></div>';

  const q = function (s) { return root.querySelector(s); };
  const status = function (t) { q('#k-status').textContent = t || ''; };
  const terbuka = {};

  function bankKelas() { return BANK_KOKURIKULER[p.kelas] || []; }

  function pilihanTema(m) {
    const grup = {};
    bankKelas().forEach(function (t, i) { (grup[t[0]] = grup[t[0]] || []).push('<option value="b' + i + '"' + (m.sumber === 'bank' && m.tema === t[1] ? ' selected' : '') + '>' + esc(t[1]) + '</option>'); });
    return '<option value="sendiri">Ketik tema sendiri</option><option value="pemetaan"' + (m.sumber === 'pemetaan' ? ' selected' : '') + '>Dari Pemetaan Materi (AI)</option>' +
      Object.keys(grup).map(function (g) { return '<optgroup label="' + esc(g) + '">' + grup[g].join('') + '</optgroup>'; }).join('');
  }

  function judulBaris(m, i) {
    const g = grupDariKoku_(p.minggu, i);
    return 'Pertemuan ' + (i + 1) + ' — ' + (m.tema || 'belum ada tema') + (g.length > 1 ? ' (' + (g.indexOf(i) + 1) + '/' + g.length + ')' : '') + (m.bentuk ? ' ✓' : '') + (m.rincian ? ' · ada rincian' : '');
  }

  // Menyalin tema pertemuan pertama ke pertemuan lanjutannya. kosongkan = buang kegiatan lama karena temanya berganti.
  function salinTema(i, kosongkan) {
    const g = grupDariKoku_(p.minggu, i), k = p.minggu[g[0]];
    g.slice(1).forEach(function (n) {
      const m = p.minggu[n];
      Object.assign(m, { lanjut: true, sumber: k.sumber, ringkasan: k.ringkasan, tema: k.tema, dimensi: k.dimensi.slice(), integrasi: k.integrasi });
      if (kosongkan) Object.assign(m, { tp: '', bentuk: '', rincian: '' });
    });
  }

  async function aturPerTema(i, n) {
    const lama = grupDariKoku_(p.minggu, i), k = p.minggu[i];
    const kena = [];
    for (let x = i + 1; x < i + Math.max(n, lama.length) && x < p.minggu.length; x++) kena.push(x);
    const hilang = kena.filter(function (x) {
      const m = p.minggu[x], isi = m.tema || m.bentuk || m.rincian;
      return isi && (x >= i + n ? lama.indexOf(x) >= 0 : m.tema !== k.tema);
    });
    if (hilang.length && !(await konfirmasi({ judul: 'Ubah jumlah pertemuan?', pesan: 'Isi pertemuan ' + hilang.map(function (x) { return x + 1; }).join(', ') + ' akan diganti.', ya: 'Ubah' }))) { gambarMinggu(); return; }
    kena.forEach(function (x) {
      const m = p.minggu[x];
      if (x < i + n) { if (m.tema !== k.tema) Object.assign(m, mingguKosong_()); m.lanjut = true; }
      else if (lama.indexOf(x) >= 0) Object.assign(m, mingguKosong_());
      else m.lanjut = false;
    });
    if (p.minggu[i + n]) p.minggu[i + n].lanjut = false;
    salinTema(i);
    dirty = true;
    gambarMinggu();
  }

  // Menggabungkan pertemuan kosong yang berurutan menjadi satu tema sesuai "Pertemuan per tema".
  function kelompokkanKosong() {
    const n = parseInt(p.per_tema, 10) || 1;
    if (n < 2) return;
    const kosong = grupKoku_(p.minggu).map(function (g) { return g.length === 1 && !p.minggu[g[0]].tema.trim() && !p.minggu[g[0]].bentuk.trim() ? g[0] : -1; });
    let sebelum = -2, isi = 0;
    kosong.filter(function (i) { return i >= 0; }).forEach(function (i) {
      if (i === sebelum + 1 && isi < n) { p.minggu[i].lanjut = true; isi++; } else isi = 1;
      sebelum = i;
    });
  }

  function gambarMinggu() {
    q('#k-fase').value = FASE_DARI_KELAS[p.kelas] || '';
    q('#k-minggu').innerHTML = p.minggu.map(function (m, i) {
      const isi = function (k, label, baris) { return '<div class="field" style="grid-column:1/-1"><label>' + label + '</label><textarea class="textarea" data-m="' + k + '" rows="' + baris + '">' + esc(m[k]) + '</textarea></div>'; };
      const g = grupDariKoku_(p.minggu, i), ikut = g[0] !== i;
      const opsiJumlah = [1, 2, 3, 4, 5, 6].filter(function (n) { return i + n <= p.minggu.length; }).map(function (n) { return '<option value="' + n + '"' + (n === g.length ? ' selected' : '') + '>' + n + ' pertemuan</option>'; }).join('');
      return '<details data-i="' + i + '"' + (terbuka[i] ? ' open' : '') + ' style="border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin-top:8px' + (ikut ? ';margin-left:18px;margin-top:4px' : '') + '"><summary style="cursor:pointer;font-weight:600">' + esc(judulBaris(m, i)) + '</summary>' +
        '<div class="form-grid" style="margin-top:10px">' +
        '<div class="field" style="grid-column:1/-1"><label>Pilih tema' + (p.kelas ? ' (kelas ' + esc(p.kelas) + ')' : ' — pilih kelas dulu') + '</label><select class="pilih" data-pilih' + (ikut ? ' disabled' : '') + '>' + pilihanTema(m) + '</select></div>' +
        (ikut ? '<p class="hint" style="grid-column:1/-1">Lanjutan tema dari Pertemuan ' + (g[0] + 1) + '. Tema, dimensi, dan integrasi diubah di sana.</p>'
          : '<div class="field" style="grid-column:1/-1"><label>Tema ini dipakai untuk</label><select class="pilih" data-jumlah>' + opsiJumlah + '</select></div>') +
        '<div class="field" style="grid-column:1/-1"><label>Tema</label><input class="input" data-m="tema" maxlength="150" value="' + esc(m.tema) + '"' + (ikut ? ' readonly' : '') + '></div>' +
        '<div class="field" style="grid-column:1/-1"><label>Dimensi Profil Lulusan</label><div style="display:flex;flex-wrap:wrap;gap:6px 14px">' + DIMENSI_KOKU.map(function (n) {
          return '<label style="font-weight:400"><input type="checkbox" data-dim value="' + esc(n) + '"' + (m.dimensi.indexOf(n) >= 0 ? ' checked' : '') + (ikut ? ' disabled' : '') + '> ' + esc(n) + '</label>';
        }).join('') + '</div></div>' +
        '<div class="field" style="grid-column:1/-1"><label>Terintegrasi</label><input class="input" data-m="integrasi" maxlength="150" value="' + esc(m.integrasi) + '"' + (ikut ? ' readonly' : '') + '></div>' +
        isi('tp', 'Tujuan Pembelajaran', 2) + isi('bentuk', 'Bentuk Kegiatan (Judul: uraian)', 3) + isi('rincian', 'Rincian harian per JP (opsional)', m.rincian ? 12 : 2) + '</div>' +
        '<div style="' + deret + '"><button type="button" class="btn btn-garis" data-aksi="kegiatan">' + ikon('sparkles') + ' Buat kegiatan (AI)</button>' +
        '<button type="button" class="btn btn-garis" data-aksi="rincian">' + ikon('list-tree') + ' Buat rincian harian (AI)</button>' +
        (p.minggu.length > MIN_KOKU ? '<button type="button" class="btn btn-garis" data-aksi="buang">' + ikon('trash-2') + ' Hapus pertemuan</button>' : '') + '</div></details>';
    }).join('');
    q('#k-tambah').disabled = p.minggu.length >= MAKS_KOKU;
    muatIkon();
  }

  function gambarMapel() {
    const nama = [];
    pemetaan.forEach(function (r) { if (String(r.kelas) === String(p.kelas) && nama.indexOf(r.mapel) < 0) nama.push(r.mapel); });
    p.mapel = (p.mapel || []).filter(function (x) { return nama.indexOf(x) >= 0; });
    q('#k-mapel').innerHTML = nama.length ? nama.map(function (n) { return '<label><input type="checkbox" value="' + esc(n) + '"' + (p.mapel.indexOf(n) >= 0 ? ' checked' : '') + '> ' + esc(n) + '</label>'; }).join('')
      : '<small class="hint">' + (p.kelas ? 'Belum ada pemetaan untuk kelas ini. Isi di menu Pemetaan Materi.' : 'Pilih kelas terlebih dahulu.') + '</small>';
  }

  function pakaiBank(m, t) {
    m.sumber = 'bank'; m.tema = t[1]; m.ringkasan = t[2]; m.dimensi = t[3].slice(); m.integrasi = t[4];
    m.tp = ''; m.bentuk = ''; m.rincian = '';
  }

  // ----- AI -----
  function siapAi(perluMapel) {
    if (!p.kelas) { toast('Pilih kelas terlebih dahulu.', 'galat'); return false; }
    if (!(parseInt(p.jp, 10) >= 1 && parseInt(p.jp, 10) <= 10)) { toast('Isi waktu per pertemuan (1–10 JP).', 'galat'); return false; }
    if (perluMapel && !p.mapel.length) { toast('Centang 1–3 mata pelajaran dari Pemetaan Materi.', 'galat'); return false; }
    return true;
  }

  async function panggilKoku(data) {
    for (let coba = 0; ; coba++) {
      const h = await Api.panggil('aiKokurikuler', Object.assign({ kelas: p.kelas, semester: p.semester, jp: p.jp }, data), { timeout: 150000 });
      if (h.ok) return h.data;
      if (h.kode !== 'LIMIT' || coba >= 3) throw new Error(h.pesan);
      status('Menunggu batas permintaan AI…');
      await new Promise(function (r) { setTimeout(r, 20000); });
    }
  }

  async function buatKegiatan(daftar) {
    const materi = pemetaan.filter(function (r) { return String(r.kelas) === String(p.kelas) && p.mapel.indexOf(r.mapel) >= 0; });
    // Satu tema dikirim utuh agar kegiatannya bertahap; yang diisi hanya pertemuan yang diminta.
    const antre = [];
    grupKoku_(p.minggu).filter(function (g) { return g.some(function (i) { return daftar.indexOf(i) >= 0; }); }).forEach(function (g) {
      const akhir = antre[antre.length - 1];
      if (akhir && akhir.length + g.length <= MAKS_PER_TEMA) Array.prototype.push.apply(akhir, g); else antre.push(g.slice());
    });
    for (let a = 0; a < antre.length; a++) {
      const kelompok = antre[a];
      status('Menyusun kegiatan pertemuan ' + (kelompok[0] + 1) + '–' + (kelompok[kelompok.length - 1] + 1) + '…');
      const hasil = await panggilKoku({
        tugas: 'rencana', total: p.minggu.length,
        materi: kelompok.some(function (i) { return p.minggu[i].sumber === 'pemetaan'; }) ? materi : [],
        tema_terpakai: p.minggu.map(function (m) { return m.tema; }).filter(String).slice(-20),
        minggu: kelompok.map(function (i) {
          const m = p.minggu[i], g = grupDariKoku_(p.minggu, i);
          return { no: i + 1, sumber: m.sumber, tema: m.tema, ringkasan: m.ringkasan, dimensi: m.dimensi, integrasi: m.integrasi,
            grup: g[0] + 1, bagian: g.indexOf(i) + 1, jumlah: g.length, sudah: daftar.indexOf(i) < 0 ? m.bentuk : '' };
        })
      });
      hasil.minggu.slice().sort(function (a, b) { return a.no - b.no; }).forEach(function (x) {
        const m = p.minggu[x.no - 1];
        if (!m || daftar.indexOf(x.no - 1) < 0) return;
        const kepala = p.minggu[grupDariKoku_(p.minggu, x.no - 1)[0]];
        if (m !== kepala) Object.assign(x, { tema: kepala.tema, dimensi: kepala.dimensi.slice(), mapel: [] });
        if (m.sumber === 'pemetaan') { m.tema = x.tema; m.dimensi = x.dimensi; m.integrasi = x.mapel.join(', '); }
        if (!m.dimensi.length) m.dimensi = x.dimensi;
        if (!m.integrasi) m.integrasi = x.mapel.join(', ');
        m.tp = x.tp;
        m.bentuk = (x.bentuk_judul ? x.bentuk_judul + ': ' : '') + x.bentuk;
        m.rincian = '';
        if (m === kepala) salinTema(x.no - 1);
      });
      dirty = true;
      gambarMinggu();
    }
  }

  async function buatRincian(daftar) {
    for (let a = 0; a < daftar.length; a++) {
      const m = p.minggu[daftar[a]];
      status('Menyusun rincian pertemuan ' + (daftar[a] + 1) + ' (' + (a + 1) + '/' + daftar.length + ')…');
      const g = grupDariKoku_(p.minggu, daftar[a]);
      m.rincian = tulisRincian(await panggilKoku({ tugas: 'rincian', pertemuan: Object.assign({ bagian: g.indexOf(daftar[a]) + 1, jumlah: g.length }, m) }));
      dirty = true;
      gambarMinggu();
    }
  }

  let sibuk = false;
  async function jalankan(tbl, fn) {
    if (sibuk) { toast('Tunggu proses AI selesai.', 'info'); return; }
    sibuk = true;
    q('#k-simpan').disabled = true;
    await denganLoading(tbl, async function () {
      try { await fn(); toast('Selesai. Periksa hasilnya sebelum menyimpan.', 'sukses'); } catch (err) { toast(err.message, 'galat'); }
    });
    sibuk = false;
    if (!root.isConnected) return;
    q('#k-simpan').disabled = false;
    status('');
    gambarMinggu();
  }
  const indeks = function (syarat) { return p.minggu.map(function (m, i) { return syarat(m) ? i : -1; }).filter(function (i) { return i >= 0; }); };

  // ----- Peristiwa -----
  root.addEventListener('input', function (e) {
    const t = e.target, kartuM = t.closest('details[data-i]');
    if (t.dataset.p) {
      p[t.dataset.p] = t.value; dirty = true;
      if (t.dataset.p === 'kelas') { gambarMapel(); gambarMinggu(); }
    } else if (kartuM && t.dataset.m) {
      const i = Number(kartuM.dataset.i), m = p.minggu[i];
      m[t.dataset.m] = t.value; dirty = true;
      kartuM.querySelector('summary').textContent = judulBaris(m, i);
      if (t.dataset.m === 'tema' || t.dataset.m === 'integrasi') {
        salinTema(i);
        grupDariKoku_(p.minggu, i).slice(1).forEach(function (n) {
          const d = q('#k-minggu details[data-i="' + n + '"]');
          d.querySelector('summary').textContent = judulBaris(p.minggu[n], n);
          d.querySelector('[data-m="' + t.dataset.m + '"]').value = t.value;
        });
      }
    }
  });
  root.addEventListener('change', function (e) {
    const t = e.target, kartuM = t.closest('details[data-i]');
    if (kartuM && t.hasAttribute('data-dim')) {
      p.minggu[kartuM.dataset.i].dimensi = Array.prototype.map.call(kartuM.querySelectorAll('[data-dim]:checked'), function (c) { return c.value; });
      salinTema(Number(kartuM.dataset.i));
      dirty = true;
      gambarMinggu();
    } else if (kartuM && t.hasAttribute('data-jumlah')) {
      aturPerTema(Number(kartuM.dataset.i), Number(t.value));
    } else if (kartuM && t.hasAttribute('data-pilih')) {
      const m = p.minggu[kartuM.dataset.i];
      if (t.value.charAt(0) === 'b') pakaiBank(m, bankKelas()[t.value.slice(1)]);
      else { m.sumber = t.value; m.ringkasan = ''; if (t.value === 'pemetaan') Object.assign(m, { tema: '', dimensi: [], integrasi: '', tp: '', bentuk: '', rincian: '' }); }
      salinTema(Number(kartuM.dataset.i), t.value !== 'sendiri');
      dirty = true;
      gambarMinggu();
    } else if (t.closest('#k-mapel')) {
      const pilih = Array.prototype.map.call(q('#k-mapel').querySelectorAll('input:checked'), function (c) { return c.value; });
      if (pilih.length > 3) { t.checked = false; toast('Maksimal 3 mata pelajaran.', 'info'); return; }
      p.mapel = pilih; dirty = true;
    }
  });
  root.addEventListener('toggle', function (e) { const d = e.target; if (d.dataset && d.dataset.i !== undefined) terbuka[d.dataset.i] = d.open; }, true);
  q('#k-minggu').addEventListener('click', function (e) {
    const b = e.target.closest('[data-aksi]');
    if (!b) return;
    const i = Number(b.closest('details').dataset.i), m = p.minggu[i];
    if (b.dataset.aksi === 'buang') {
      if (sibuk) return;
      konfirmasi({ judul: 'Hapus pertemuan', pesan: 'Hapus pertemuan ' + (i + 1) + '?', ya: 'Hapus', bahaya: true }).then(function (ya) {
        if (ya) { if (p.minggu[i + 1] && !p.minggu[i].lanjut) p.minggu[i + 1].lanjut = false; p.minggu.splice(i, 1); Object.keys(terbuka).forEach(function (k) { delete terbuka[k]; }); dirty = true; gambarMinggu(); }
      });
    } else if (b.dataset.aksi === 'kegiatan') {
      if (!siapAi(m.sumber === 'pemetaan')) return;
      if (m.sumber !== 'pemetaan' && !m.tema.trim()) { toast('Isi atau pilih tema terlebih dahulu.', 'galat'); return; }
      terbuka[i] = true;
      // Dari pertemuan pertama: seluruh pertemuan tema itu disusun; dari lanjutan: hanya pertemuan itu.
      const g = grupDariKoku_(p.minggu, i);
      jalankan(b, function () { return buatKegiatan(g[0] === i ? g : [i]); });
    } else {
      if (!siapAi(false)) return;
      if (!m.tema.trim() || !m.bentuk.trim()) { toast('Buat tema dan bentuk kegiatan terlebih dahulu.', 'galat'); return; }
      terbuka[i] = true;
      jalankan(b, function () { return buatRincian([i]); });
    }
  });

  q('#k-tambah').addEventListener('click', function () { if (p.minggu.length < MAKS_KOKU) { p.minggu.push(mingguKosong_()); dirty = true; gambarMinggu(); } });
  q('#k-bank').addEventListener('click', function () {
    if (!p.kelas) { toast('Pilih kelas terlebih dahulu.', 'galat'); return; }
    // Bergiliran antarpilar supaya temanya bervariasi.
    const grup = {};
    const terpakai = p.minggu.map(function (m) { return m.tema; });
    kelompokkanKosong();
    bankKelas().forEach(function (t) { if (terpakai.indexOf(t[1]) < 0) (grup[t[0]] = grup[t[0]] || []).push(t); });
    const antre = [];
    for (let k = 0; k < 7; k++) Object.keys(grup).forEach(function (g) { if (grup[g][k]) antre.push(grup[g][k]); });
    const kosong = grupKoku_(p.minggu).map(function (g) { return g[0]; }).filter(function (i) { return !p.minggu[i].tema.trim() && p.minggu[i].sumber !== 'pemetaan'; });
    kosong.forEach(function (i, n) { if (antre[n]) { pakaiBank(p.minggu[i], antre[n]); salinTema(i, true); } });
    dirty = true;
    gambarMinggu();
    toast(kosong.length ? Math.min(kosong.length, antre.length) + ' tema diisi dari Bank Tema.' : 'Semua pertemuan sudah punya tema.', 'info');
  });
  q('#k-peta').addEventListener('click', function (e) {
    if (!siapAi(true)) return;
    kelompokkanKosong();
    gambarMinggu();
    const kosong = indeks(function (m) { return !m.tema.trim(); });
    if (!kosong.length) { toast('Semua pertemuan sudah punya tema. Pilih "Dari Pemetaan Materi" pada pertemuan yang ingin diganti.', 'info'); return; }
    kosong.forEach(function (i) { p.minggu[i].sumber = 'pemetaan'; });
    kosong.forEach(function (i) { salinTema(i); });
    jalankan(e.currentTarget, function () { return buatKegiatan(kosong); });
  });
  q('#k-semua').addEventListener('click', function (e) {
    const sasaran = indeks(function (m) { return !m.bentuk.trim() && (m.tema.trim() || m.sumber === 'pemetaan'); });
    if (!sasaran.length) { toast('Tidak ada pertemuan bertema yang belum punya kegiatan.', 'info'); return; }
    if (!siapAi(sasaran.some(function (i) { return p.minggu[i].sumber === 'pemetaan'; }))) return;
    jalankan(e.currentTarget, function () { return buatKegiatan(sasaran); });
  });
  q('#k-semuarinci').addEventListener('click', function (e) {
    if (!siapAi(false)) return;
    const sasaran = indeks(function (m) { return m.tema.trim() && m.bentuk.trim() && !m.rincian.trim(); });
    if (!sasaran.length) { toast('Tidak ada pertemuan yang perlu dibuatkan rincian. Buat kegiatannya dulu.', 'info'); return; }
    jalankan(e.currentTarget, function () { return buatRincian(sasaran); });
  });

  q('#k-simpan').addEventListener('click', function (e) {
    if (!p.kelas) { toast('Pilih kelas terlebih dahulu.', 'galat'); return; }
    denganLoading(e.currentTarget, async function () {
      try {
        const h = await Api.ambil('kokurikulerSimpan', { id: id, data: p });
        dirty = false;
        toast(h.pesan, 'sukses');
        if (!id) {
          id = h.data.id;
          q('#k-hapus').style.display = '';
          history.replaceState(null, '', '#/kokurikuler/' + encodeURIComponent(id));
          Aplikasi.hashSaatIni = location.hash;
        }
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  function dokumen() {
    if (!p.kelas) { toast('Pilih kelas terlebih dahulu.', 'galat'); return ''; }
    const kurang = indeks(function (m) { return !m.tema.trim() || !m.tp.trim() || !m.bentuk.trim(); }).length;
    if (kurang) toast(kurang + ' pertemuan belum lengkap; kolomnya tercetak kosong.', 'info');
    if (!set.nama_guru || !set.nama_sekolah) toast('Lengkapi identitas guru dan sekolah di Pengaturan.', 'info');
    return htmlDokumenKoku(p, set);
  }
  q('#k-pratinjau').addEventListener('click', function () { const h = dokumen(); if (h) pratinjauDokumen('Pratinjau Program Kokurikuler', h); });
  q('#k-cetak').addEventListener('click', function () { const h = dokumen(); if (h) cetakHtml(h); });
  q('#k-hapus').style.display = id ? '' : 'none';   // tombol .btn bisa mengabaikan atribut hidden
  q('#k-hapus').addEventListener('click', async function () {
    if (!(await konfirmasi({ judul: 'Hapus program', pesan: 'Program kokurikuler ini akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
    try { await Api.ambil('kokurikulerHapus', { id: id }); dirty = false; location.hash = '#/kokurikuler'; } catch (err) { toast(err.message, 'galat'); }
  });

  gambarMapel();
  gambarMinggu();
}

Halaman.kokurikuler = {
  judul: 'Generator Kokurikuler',
  render: function (root, param) { return param ? editorKoku(root, param) : daftarKoku(root); }
};
