/* SMART TEACHER — Kesiswaan: Data Siswa (template, impor, ekspor Excel, cetak) dan Absensi Siswa. */

// [kunci, judul kolom, lebar Excel, rata tengah, panjang maksimal]
const KOLOM_SISWA = [
  ['induk', 'No. Induk', 10, true, 20], ['nama', 'Nama', 32, false, 80], ['jk', 'L/P', 5, true, 1], ['ttl', 'TTL', 24, false, 60], ['kwg', 'Kwg', 7, true, 10],
  ['agama', 'Agama', 14, true, 20], ['alamat', 'Alamat Murid', 34, false, 120], ['ortu', 'Nama Ortu', 20, false, 80], ['umur', 'Umur', 7, true, 10],
  ['agama_ortu', 'Agama', 14, true, 20], ['pendidikan', 'Pendidikan', 12, true, 20], ['pekerjaan', 'Pekerjaan', 18, false, 40], ['penghasilan', 'Penghasilan', 15, true, 30], ['alamat_ortu', 'Alamat', 34, false, 120]
];
const BULAN_KS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI_KS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const STATUS_KS = [['H', 'Hadir', '#15803d'], ['S', 'Sakit', '#b45309'], ['I', 'Izin', '#1d4ed8'], ['A', 'Alpa', '#b91c1c']];

function isoKs(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function tglKs(iso) { const a = iso.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); }
function mingguKs(iso) { return tglKs(iso).getDay() === 0; }
function panjangKs(iso) { const d = tglKs(iso); return HARI_KS[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN_KS[d.getMonth()] + ' ' + d.getFullYear(); }
function periodeKs(bulan) {
  const y = Number(bulan.slice(0, 4)), m = Number(bulan.slice(5, 7)), awal = m >= 7 ? y : y - 1;
  return { tahun: awal + '/' + (awal + 1), semester: m >= 7 ? '1 (Ganjil)' : '2 (Genap)', bulan: BULAN_KS[m - 1] + ' ' + y, hari: new Date(y, m, 0).getDate() };
}
const opsiKelasKs = function (k) { return '<option value="">Pilih kelas</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (String(n) === String(k) ? ' selected' : '') + '>Kelas ' + n + '</option>'; }).join(''); };
const tombolKs = function (id, kelas, ik, label) { return '<button type="button" class="btn ' + kelas + '" id="' + id + '">' + ikon(ik) + ' ' + label + '</button>'; };
function kelasTerakhirKs(v) {
  try { if (v) localStorage.setItem('st_kelas_siswa', v); return localStorage.getItem('st_kelas_siswa') || ''; } catch (e) { return v || ''; }
}

// ---------- Excel Data Siswa ----------

function hurufKs(i) { return String.fromCharCode(65 + i); }

function buatExcelSiswa(siswa, kosong) {
  const x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const kol = [['no', 'No.', 5, true]].concat(KOLOM_SISWA);
  const baris = [];
  const tambah = function (nilai, gaya, tinggi) {
    const n = baris.length + 1;
    baris.push('<row r="' + n + '"' + (tinggi ? ' ht="' + tinggi + '" customHeight="1"' : '') + '>' + nilai.map(function (v, i) {
      return '<c r="' + hurufKs(i) + n + '" s="' + gaya(i) + '" t="inlineStr"><is><t xml:space="preserve">' + amanXml_(v) + '</t></is></c>';
    }).join('') + '</row>');
  };
  tambah(kol.map(function (k) { return k[1]; }), function () { return 1; }, 22);
  const isi = siswa.concat(Array.from({ length: kosong || 0 }, function () { return {}; }));
  isi.forEach(function (s, n) {
    const p = s.jk === 'P';
    tambah(kol.map(function (k) { return k[0] === 'no' ? n + 1 : s[k[0]] || ''; }), function (i) { return (kol[i][3] ? 3 : 2) + (p ? 2 : 0); });
  });
  const sheet = x + '<worksheet xmlns="' + ns + '"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/>' +
    '<cols>' + kol.map(function (k, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + k[2] + '" style="2" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + baris.join('') + '</sheetData>' +
    '<dataValidations count="1"><dataValidation type="list" allowBlank="1" sqref="D2:D200"><formula1>"L,P"</formula1></dataValidation></dataValidations>' +
    '<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>';
  const garis = '<left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/>';
  const xf = function (font, isian, rata) { return '<xf numFmtId="49" fontId="' + font + '" fillId="' + isian + '" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"' + (rata ? ' horizontal="center"' : '') + '/></xf>'; };
  const styles = x + '<styleSheet xmlns="' + ns + '"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2CFEE"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' + garis + '</border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    xf(1, 0, true) + xf(0, 0, false) + xf(0, 0, true) + xf(0, 2, false) + xf(0, 2, true) +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  return buatZip([
    ['[Content_Types].xml', x + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', x + '<workbook xmlns="' + ns + '" xmlns:r="' + rel + '"><sheets><sheet name="Data Siswa" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + rel + '/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', styles],
    ['xl/worksheets/sheet1.xml', sheet]
  ]);
}

// Membaca template ini maupun file data kelas milik guru (urutan kolom dikenali dari judulnya).
function uraikanSiswa(rows) {
  const bersih = function (t) { return String(t || '').toLowerCase().replace(/\s+/g, ' ').trim(); };
  const kepala = rows.findIndex(function (r) { return r.map(bersih).indexOf('nama') >= 0; });
  if (kepala < 0) throw new Error('Judul kolom "Nama" tidak ditemukan. Gunakan template Excel dari halaman ini.');
  const peta = {};
  rows[kepala].map(bersih).forEach(function (j, i) {
    const k = /induk|nis/.test(j) ? 'induk' : j === 'nama' ? 'nama' : /^l ?\/ ?p$|kelamin/.test(j) ? 'jk' : /ttl|lahir/.test(j) ? 'ttl' : /kwg|warga/.test(j) ? 'kwg' :
      j === 'agama' ? (peta.agama === undefined ? 'agama' : 'agama_ortu') : /alamat (murid|siswa)/.test(j) ? 'alamat' : /ortu|orang tua/.test(j) && !/alamat/.test(j) ? 'ortu' : /umur/.test(j) ? 'umur' :
      /pendidikan/.test(j) ? 'pendidikan' : /pekerjaan/.test(j) ? 'pekerjaan' : /hasilan/.test(j) ? 'penghasilan' : /^alamat/.test(j) ? 'alamat_ortu' : '';
    if (k && peta[k] === undefined) peta[k] = i;
  });
  return rows.slice(kepala + 1).map(function (r) {
    const s = {};
    KOLOM_SISWA.forEach(function (k) { s[k[0]] = String((peta[k[0]] === undefined ? '' : r[peta[k[0]]]) || '').trim().slice(0, k[4]); });
    s.jk = /^p/i.test(s.jk) ? 'P' : /^l/i.test(s.jk) ? 'L' : '';
    return s;
  }).filter(function (s) { return s.nama; });
}

// ---------- Cetak Data Siswa ----------

function htmlDataSiswa(kelas, siswa, s) {
  const lebar = [2.8, 4.4, 11.8, 2.6, 8.8, 3.4, 7.3, 10.7, 8, 3.6, 7.3, 6.9, 6.8, 6.4, 9.2];
  const jumlah = function (j) { return siswa.filter(function (x) { return x.jk === j; }).length; };
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Data Siswa Kelas ' + esc(kelas) + '</title><style>@page{size:A4 landscape;margin:10mm 8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{font-family:Arial,Helvetica,sans-serif;font-size:7.5pt;color:#000;background:#fff;margin:0 auto;max-width:297mm;padding:8mm}@media print{body{padding:0}}h1{font-size:12pt;text-align:center;margin:0 0 2px}p{text-align:center;margin:0 0 10px;font-size:9pt}' +
    'table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}th,td{border:1px solid #000;padding:3px;vertical-align:middle;overflow-wrap:break-word}th{text-align:center}td.c{text-align:center}tr.p td{background:#f2cfee}.j{text-align:left;margin-top:8px;font-size:8.5pt}</style></head><body>' +
    '<h1>DATA SISWA KELAS ' + esc(ROMAWI_KELAS[kelas] || kelas) + '</h1><p>' + esc(s.nama_sekolah || '') + (s.tahun_pelajaran ? ' · Tahun Pelajaran ' + esc(s.tahun_pelajaran) : '') + '</p>' +
    '<table><colgroup>' + lebar.map(function (l) { return '<col style="width:' + l + '%">'; }).join('') + '</colgroup><thead><tr><th>No.</th>' + KOLOM_SISWA.map(function (k) { return '<th>' + k[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
    siswa.map(function (x, i) { return '<tr' + (x.jk === 'P' ? ' class="p"' : '') + '><td class="c">' + (i + 1) + '</td>' + KOLOM_SISWA.map(function (k) { return '<td' + (k[3] ? ' class="c"' : '') + '>' + esc(x[k[0]] || '') + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</tbody></table><p class="j">Laki-laki: ' + jumlah('L') + ' · Perempuan: ' + jumlah('P') + ' · Jumlah: ' + siswa.length + ' siswa</p></body></html>';
}

// ---------- Halaman Data Siswa ----------

async function halamanSiswa(root) {
  const s = Aplikasi.pengaturan || {};
  let kelas = kelasTerakhirKs(), siswa = [], dirty = false;
  Aplikasi.tahan = function () { return dirty; };
  root.innerHTML = '<div class="judul-halaman"><div><h1>Data Siswa</h1><p>Isi langsung di tabel atau impor dari Excel, lalu klik Simpan.</p></div></div>' +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid"><div class="field"><label for="ds-kelas">Kelas</label><select class="pilih" id="ds-kelas">' + opsiKelasKs(kelas) + '</select></div></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0">' + tombolKs('ds-template', 'btn-garis', 'file-down', 'Unduh template Excel') + tombolKs('ds-impor', 'btn-garis', 'upload', 'Impor Excel') + tombolKs('ds-ekspor', 'btn-garis', 'download', 'Ekspor Excel') +
    tombolKs('ds-pratinjau', 'btn-garis', 'eye', 'Pratinjau') + tombolKs('ds-cetak', 'btn-garis', 'printer', 'Cetak') + tombolKs('ds-kartu', 'btn-garis', 'scan-barcode', 'Cetak kartu barcode') + '<input type="file" id="ds-berkas" accept=".xlsx" hidden></div>' +
    '<label style="display:flex;gap:8px;align-items:center;margin:0 0 10px"><input type="checkbox" id="ds-garis"> Kartu juga memuat barcode garis (untuk alat scanner 1D)</label>' +
    '<p class="hint" id="ds-jumlah"></p><div style="overflow:auto;max-height:65vh"><table style="border-collapse:collapse;width:max-content"><thead><tr style="text-align:left"><th style="padding:4px">No.</th>' +
    KOLOM_SISWA.map(function (k, i) { return '<th style="padding:4px;white-space:nowrap">' + k[1] + (i > 7 && k[0] !== 'penghasilan' ? ' <span class="opsional">(ortu)</span>' : '') + '</th>'; }).join('') + '<th></th></tr></thead><tbody id="ds-isi"></tbody></table></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' + tombolKs('ds-tambah', 'btn-garis', 'plus', 'Tambah siswa') + tombolKs('ds-simpan', 'btn-utama', 'save', 'Simpan') + '</div></div></section>';
  const $ = function (k) { return root.querySelector('#ds-' + k); };

  function gambar() {
    $('isi').innerHTML = siswa.map(function (x, i) {
      return '<tr data-i="' + i + '"><td style="padding:2px 6px">' + (i + 1) + '</td>' + KOLOM_SISWA.map(function (k) {
        const lebar = 'width:' + Math.max(k[2] * 8, 64) + 'px';
        if (k[0] === 'jk') return '<td style="padding:2px"><select class="pilih" data-k="jk" style="width:72px"><option value=""></option><option' + (x.jk === 'L' ? ' selected' : '') + '>L</option><option' + (x.jk === 'P' ? ' selected' : '') + '>P</option></select></td>';
        return '<td style="padding:2px"><input class="input" data-k="' + k[0] + '" maxlength="' + k[4] + '" value="' + esc(x[k[0]] || '') + '" style="' + lebar + '" aria-label="' + k[1] + '"></td>';
      }).join('') + '<td><button type="button" class="btn-ikon" data-buang aria-label="Hapus siswa">' + ikon('x') + '</button></td></tr>';
    }).join('') || '<tr><td colspan="16" style="padding:12px">' + (kelas ? 'Belum ada siswa. Tambah siswa atau impor Excel.' : 'Pilih kelas terlebih dahulu.') + '</td></tr>';
    $('jumlah').textContent = siswa.length ? siswa.length + ' siswa' : '';
    muatIkon();
  }
  async function muat() {
    siswa = [];
    if (kelas) {
      $('isi').innerHTML = '<tr><td colspan="16" style="padding:12px">Memuat…</td></tr>';
      try { siswa = (await Api.ambil('siswaDaftar', { kelas: kelas })).data.items; } catch (err) { toast(err.message, 'galat'); }
    }
    dirty = false;
    gambar();
  }
  const terisi = function () { return siswa.filter(function (x) { return String(x.nama || '').trim(); }); };
  const perluKelas = function () { if (!kelas) toast('Pilih kelas terlebih dahulu.', 'galat'); return !kelas; };

  $('kelas').addEventListener('change', async function () {
    if (dirty && !(await konfirmasi({ judul: 'Perubahan belum disimpan', pesan: 'Isian yang belum disimpan akan hilang. Lanjutkan?', ya: 'Lanjutkan', bahaya: true }))) { $('kelas').value = kelas; return; }
    kelas = $('kelas').value; kelasTerakhirKs(kelas); muat();
  });
  const catat = function (e) {
    const k = e.target.dataset.k, tr = e.target.closest('[data-i]');
    if (k && tr) { siswa[Number(tr.dataset.i)][k] = e.target.value; dirty = true; }
  };
  $('isi').addEventListener('input', catat);
  $('isi').addEventListener('change', catat);
  $('isi').addEventListener('click', function (e) {
    const b = e.target.closest('[data-buang]');
    if (b) { siswa.splice(Number(b.closest('[data-i]').dataset.i), 1); dirty = true; gambar(); }
  });
  $('tambah').addEventListener('click', function () {
    if (perluKelas()) return;
    siswa.push({ kwg: 'WNI' }); dirty = true; gambar();
    $('isi').querySelector('tr:last-child [data-k="induk"]').focus();
  });
  const nama = function (awal) { return awal + (kelas ? ' Kelas ' + kelas : '') + '.xlsx'; };
  $('template').addEventListener('click', function () { unduhBlob_(buatExcelSiswa([], 36), nama('Template Data Siswa')); });
  $('ekspor').addEventListener('click', function () {
    if (!terisi().length) { toast('Belum ada data siswa.', 'galat'); return; }
    unduhBlob_(buatExcelSiswa(terisi()), nama('Data Siswa'));
  });
  $('impor').addEventListener('click', function () { if (!perluKelas()) $('berkas').click(); });
  $('berkas').addEventListener('change', async function () {
    const f = $('berkas').files[0];
    $('berkas').value = '';
    if (!f) return;
    try {
      if (f.size > 2000000) throw new Error('Berkas terlalu besar (maksimal 2 MB).');
      const baru = uraikanSiswa(await bacaExcel(await f.arrayBuffer()));
      if (!baru.length) throw new Error('Tidak ada nama siswa yang terbaca.');
      if (siswa.length && !(await konfirmasi({ judul: 'Ganti data siswa?', pesan: 'Daftar kelas ' + kelas + ' akan diganti dengan ' + baru.length + ' siswa dari berkas.', ya: 'Ganti' }))) return;
      // Siswa yang sama tetap memakai id lama agar riwayat absensinya tidak hilang.
      baru.forEach(function (b) {
        const lama = siswa.filter(function (x) { return (b.induk && x.induk === b.induk) || String(x.nama).toLowerCase() === b.nama.toLowerCase(); })[0];
        if (lama) b.id = lama.id;
      });
      siswa = baru; dirty = true; gambar();
      toast(baru.length + ' siswa terbaca. Periksa lalu klik Simpan.', 'sukses');
    } catch (err) { toast(err.message, 'galat'); }
  });
  $('simpan').addEventListener('click', async function (e) {
    if (perluKelas()) return;
    if (siswa.some(function (x) { return !String(x.nama || '').trim() && KOLOM_SISWA.some(function (k) { return k[0] !== 'kwg' && x[k[0]]; }); })) { toast('Ada baris berisi data tetapi namanya kosong.', 'galat'); return; }
    if (!terisi().length && !(await konfirmasi({ judul: 'Kosongkan kelas?', pesan: 'Semua data siswa kelas ' + kelas + ' akan dihapus.', ya: 'Hapus', bahaya: true }))) return;
    await denganLoading(e.currentTarget, async function () {
      try {
        const h = await Api.ambil('siswaSimpan', { kelas: kelas, items: terisi() });
        siswa = h.data.items; dirty = false; gambar(); toast(h.pesan, 'sukses');
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  const dok = function () {
    if (perluKelas()) return '';
    if (!terisi().length) { toast('Belum ada data siswa.', 'galat'); return ''; }
    return htmlDataSiswa(kelas, terisi(), s);
  };
  $('pratinjau').addEventListener('click', function () { const h = dok(); if (h) pratinjauDokumen('Data Siswa', h); });
  $('cetak').addEventListener('click', function () { const h = dok(); if (h) cetakHtml(h); });
  $('kartu').addEventListener('click', function () {
    if (perluKelas()) return;
    if (dirty || terisi().some(function (x) { return !x.id; })) { toast('Simpan data siswa terlebih dahulu.', 'galat'); return; }
    if (!terisi().length) { toast('Belum ada data siswa.', 'galat'); return; }
    pratinjauDokumen('Kartu Barcode Siswa', htmlKartuSiswa(kelas, terisi(), s, { garis: $('garis').checked }));
  });
  await muat();
}

// ---------- Cetak Absensi ----------

function htmlAbsensi(kelas, bulan, siswa, hari, s) {
  const p = periodeKs(bulan);
  const tanggal = Array.from({ length: p.hari }, function (_, i) { return bulan + '-' + ('0' + (i + 1)).slice(-2); });
  const warna = function (t) { return mingguKs(t) ? ' class="mg"' : hari[t] && hari[t].libur ? ' class="lb"' : ''; };
  const total = function (id, st) { return tanggal.filter(function (t) { return !mingguKs(t) && hari[t] && !hari[t].libur && hari[t].isi[id] === st; }).length; };
  const baris = siswa.map(function (x, i) {
    return '<tr><th class="no">' + (i + 1) + '</th><td class="nm">' + esc(x.nama) + '</td>' + tanggal.map(function (t) {
      const st = !mingguKs(t) && hari[t] && !hari[t].libur ? hari[t].isi[x.id] : '';
      return '<td' + warna(t) + '>' + (st === 'H' ? '✓' : st ? '<b class="' + st + '">' + st + '</b>' : '') + '</td>';
    }).join('') + ['S', 'I', 'A'].map(function (st) { return '<td class="kt">' + (total(x.id, st) || '') + '</td>'; }).join('') + '</tr>';
  }).join('');
  const libur = tanggal.filter(function (t) { return !mingguKs(t) && hari[t] && hari[t].libur; });
  const kotak = function (l, v) { return '<div class="isian"><b>' + l + ':</b><span>' + esc(v) + '</span></div>'; };
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Absensi Kelas ' + esc(kelas) + ' ' + esc(p.bulan) + '</title><style>@page{size:A4 landscape;margin:7mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{font-family:Poppins,"Segoe UI",Arial,Helvetica,sans-serif;font-size:8.5pt;color:#000;background:#fff;margin:0 auto;max-width:297mm;padding:6mm}@media print{body{padding:0}}' +
    'header{background:#004aad;color:#fff;text-align:center;padding:12px 8px}h1{font-size:24pt;margin:0;line-height:1.2}header div{font-size:11pt;font-weight:bold;margin-top:2px}' +
    '.bar{display:flex;gap:26px;background:#eaf4ff;padding:9px 12px;margin-bottom:9px}.isian{flex:1;display:flex;align-items:center;gap:8px;color:#004aad;font-size:11.5pt}.isian span{flex:1;background:#fff;border:1px solid #004aad;border-radius:20px;padding:3px 14px;color:#000;min-height:24px}' +
    'table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}th,td{border:1px solid #1b4f9c;text-align:center;padding:0;height:6.4mm;overflow:hidden}thead th{background:#e9ebf0;color:#004aad}tbody th{color:#004aad}' +
    'td.nm{text-align:left;padding:1px 5px;line-height:1.1;overflow-wrap:break-word}td.kt{background:#f2f7ff;font-weight:bold}td.mg,thead th.mg{background:#b8bcc4}td.lb,thead th.lb{background:#f59e0b}thead th.lb,thead th.mg{color:#000}b.S{color:#b45309}b.I{color:#1d4ed8}b.A{color:#b91c1c}' +
    '.ket{margin-top:7px;font-size:8.5pt;break-inside:avoid}.ket p{margin:0 0 3px}.ket i{display:inline-block;width:11px;height:11px;border:1px solid #555;vertical-align:-1px;margin:0 4px 0 0}.ket ul{margin:2px 0;padding-left:18px;columns:2}</style></head><body>' +
    '<header><h1>ABSENSI KEHADIRAN SISWA</h1><div>Tahun Ajaran ' + p.tahun + (s.nama_sekolah ? ' · ' + esc(s.nama_sekolah) : '') + '</div></header>' +
    '<div class="bar">' + kotak('Kelas', ROMAWI_KELAS[kelas] || kelas) + kotak('Bulan', p.bulan) + kotak('Semester', p.semester) + '</div>' +
    '<table><colgroup><col style="width:3.4%"><col style="width:19%">' + tanggal.map(function () { return '<col>'; }).join('') + '<col style="width:2.4%"><col style="width:2.4%"><col style="width:2.4%"></colgroup>' +
    '<thead><tr><th rowspan="2">NO</th><th rowspan="2">NAMA SISWA</th><th colspan="' + p.hari + '">TANGGAL</th><th colspan="3">KET</th></tr><tr>' +
    tanggal.map(function (t, i) { return '<th' + warna(t) + '>' + (i + 1) + '</th>'; }).join('') + '<th>S</th><th>I</th><th>A</th></tr></thead><tbody>' + baris + '</tbody></table>' +
    '<div class="ket"><p>✓ Hadir &nbsp; S Sakit &nbsp; I Izin &nbsp; A Alpa &nbsp;&nbsp; <i style="background:#b8bcc4"></i>Hari Minggu &nbsp; <i style="background:#f59e0b"></i>Libur</p>' +
    (libur.length ? '<b>Keterangan libur:</b><ul>' + libur.map(function (t) { return '<li>' + esc(panjangKs(t)) + ' — ' + esc(hari[t].libur) + '</li>'; }).join('') + '</ul>' : '') + '</div></body></html>';
}

// ---------- Halaman Absensi ----------

async function halamanAbsensi(root) {
  const s = Aplikasi.pengaturan || {};
  let hariIni = isoKs(new Date()), tanggal = hariIni, kelas = kelasTerakhirKs(), siswa = [], hari = {}, isi = {}, libur = false, dirty = false, muatan = 0, pindai = null, kunciPindai = '', tunda = 0;
  Aplikasi.tahan = function () { return dirty; };
  root.innerHTML = '<div class="judul-halaman"><div><h1>Absensi Siswa</h1><p>Hari ini <strong id="ab-hariini"></strong> · <span id="ab-jam"></span></p></div></div>' +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    '<div class="field"><label for="ab-kelas">Kelas</label><select class="pilih" id="ab-kelas">' + opsiKelasKs(kelas) + '</select></div>' +
    '<div class="field"><label for="ab-tanggal">Tanggal</label><input class="input" type="date" id="ab-tanggal" value="' + tanggal + '"></div></div>' +
    '<div id="ab-pindai" style="margin-top:12px"></div><div id="ab-isi" style="margin-top:12px"></div></div></section>' +
    '<section class="kartu bagian-form"><div class="kartu-isi"><h2 style="margin:0 0 4px">Rekap bulanan</h2><p class="hint" id="ab-rekap"></p><div style="display:flex;flex-wrap:wrap;gap:8px">' +
    tombolKs('ab-pratinjau', 'btn-garis', 'eye', 'Pratinjau rekap') + tombolKs('ab-cetak', 'btn-utama', 'printer', 'Cetak / Simpan PDF') + '</div></div></section>';
  const $ = function (k) { return root.querySelector('#ab-' + k); };

  // Jam berjalan; bila hari berganti saat halaman terbuka, tanggal "hari ini" ikut berganti.
  function detak() {
    const d = new Date(), baru = isoKs(d);
    $('hariini').textContent = panjangKs(baru);
    $('jam').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
    if (baru !== hariIni) {
      const ikut = tanggal === hariIni && !dirty;
      hariIni = baru;
      if (ikut) { $('tanggal').value = baru; muat(); }
    }
  }
  detak();
  const jam = setInterval(function () { if (!root.isConnected) clearInterval(jam); else detak(); }, 1000);

  function gambar() {
    const wadah = $('isi');
    if (!kelas) { wadah.innerHTML = '<p>Pilih kelas terlebih dahulu.</p>'; return; }
    if (!siswa.length) { wadah.innerHTML = '<p>Belum ada data siswa kelas ' + esc(kelas) + '. <a href="#/siswa">Isi Data Siswa</a> terlebih dahulu.</p>'; return; }
    const minggu = mingguKs(tanggal), simpanan = hari[tanggal], besok = tanggal > hariIni;
    const pilih = function (nilai, label, aktif, mati) { return '<button type="button" class="btn ' + (aktif ? 'btn-utama' : 'btn-garis') + '" data-hari="' + nilai + '" aria-pressed="' + aktif + '"' + (mati ? ' disabled' : '') + '>' + label + '</button>'; };
    let h = '<p style="margin:0 0 8px"><strong>' + esc(panjangKs(tanggal)) + '</strong> · ' + (simpanan ? 'sudah disimpan' : minggu ? 'hari Minggu' : 'belum disimpan') + '</p>';
    if (minggu) { wadah.innerHTML = h + '<div style="background:#e5e7eb;color:#111;padding:14px;border-radius:10px">Hari Minggu otomatis libur. Tidak perlu mengisi absensi.</div>'; return; }
    h += '<div style="display:flex;gap:8px;margin-bottom:12px">' + pilih('masuk', 'Masuk', !libur, false) + pilih('libur', 'Libur', libur, false) + '</div>';
    if (libur) {
      h += '<div class="field"><label for="ab-alasan">Keterangan libur</label><input class="input" id="ab-alasan" maxlength="150" placeholder="Contoh: Libur Hari Raya Natal" value="' + esc(isi._libur || '') + '"></div>';
    } else if (besok) {
      h += '<p>Tanggal ini belum tiba, jadi kehadiran belum bisa diisi. Anda tetap bisa menandainya sebagai libur.</p>';
    } else {
      h += '<p style="margin:0 0 8px;display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="btn btn-garis btn-kecil" id="ab-semua">Semua hadir</button>' +
        (siswa.some(function (x) { return !isi[x.id]; }) ? '<button type="button" class="btn btn-garis btn-kecil" id="ab-sisa">Yang belum ditandai = Alpa</button>' : '') + '<span id="ab-hitung" class="hint"></span></p>' +
        siswa.map(function (x, i) {
          return '<div data-id="' + esc(x.id) + '" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-top:1px solid #e2e8f0"><span>' + (i + 1) + '. ' + esc(x.nama) + '</span><span role="group" aria-label="Kehadiran ' + esc(x.nama) + '" style="display:flex;gap:4px">' +
            STATUS_KS.map(function (st) {
              const aktif = isi[x.id] === st[0];
              return '<button type="button" data-st="' + st[0] + '" aria-pressed="' + aktif + '" title="' + st[1] + '" style="min-width:58px;padding:7px 6px;border-radius:8px;cursor:pointer;font-weight:600;border:1.5px solid ' + st[2] + ';background:' + (aktif ? st[2] : 'transparent') + ';color:' + (aktif ? '#fff' : st[2]) + '">' + st[1] + '</button>';
            }).join('') + '</span></div>';
        }).join('');
    }
    h += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">' + (libur || !besok ? tombolKs('ab-simpan', 'btn-utama', 'save', libur ? 'Simpan hari libur' : 'Simpan absensi') : '') + (simpanan ? tombolKs('ab-hapus', 'btn-garis', 'trash-2', 'Hapus catatan tanggal ini') : '') + '</div>';
    wadah.innerHTML = h;
    hitung();
    muatIkon();
    aturPemindai();
  }
  // Pemindaian hanya untuk hari ini, hari masuk. Panelnya terpisah agar kamera tidak mati saat daftar digambar ulang.
  function aturPemindai() {
    const boleh = !!(kelas && siswa.length && tanggal === hariIni && !mingguKs(tanggal) && !libur);
    const kunci = boleh ? kelas + '|' + tanggal : '';
    if (kunci === kunciPindai) return;
    kunciPindai = kunci;
    if (pindai) pindai.tutup();
    pindai = null;
    $('pindai').innerHTML = '';
    if (boleh) pindai = pasangPemindai($('pindai'), { mulai: mulaiPindai, kode: terimaKode });
  }
  // Saat mulai memindai pada hari yang belum dicatat, semua siswa dikosongkan dulu.
  function mulaiPindai() {
    if (hari[tanggal] && !hari[tanggal].libur) return;
    if (dirty) return;
    siswa.forEach(function (x) { isi[x.id] = ''; });
    gambar();
  }
  function terimaKode(teks) {
    const x = cariSiswaKode(siswa, teks);
    if (!x) return { ok: false, pesan: 'Kartu tidak dikenal di kelas ' + kelas + ': ' + teks };
    if (isi[x.id] === 'H') return { ok: true, ulang: true, pesan: x.nama + ' sudah tercatat hadir.' };
    isi[x.id] = 'H'; dirty = true;
    gambar();
    clearTimeout(tunda);
    tunda = setTimeout(simpanOtomatis, 2500);
    return { ok: true, pesan: x.nama + ' — Hadir' };
  }
  // Hasil pindai disimpan sendiri, beberapa detik setelah kartu terakhir.
  async function simpanOtomatis() {
    const k = kelas, t = tanggal, kirim = {};
    siswa.forEach(function (x) { if (isi[x.id]) kirim[x.id] = isi[x.id]; });
    const h = await Api.panggil('absenSimpan', { kelas: k, tanggal: t, libur: '', isi: kirim });
    if (!h.ok) { toast('Belum tersimpan: ' + h.pesan + ' Klik "Simpan absensi".', 'galat'); return; }
    if (k !== kelas || t !== tanggal) return;
    hari[t] = { libur: '', isi: kirim };
    dirty = siswa.some(function (x) { return (isi[x.id] || '') !== (kirim[x.id] || ''); });
  }
  function hitung() {
    const el = $('hitung');
    const kosong = siswa.filter(function (x) { return !isi[x.id]; }).length;
    if (el) el.textContent = STATUS_KS.map(function (st) { return st[1] + ' ' + siswa.filter(function (x) { return isi[x.id] === st[0]; }).length; }).join(' · ') + (kosong ? ' · Belum ' + kosong : '');
  }
  function siapkanHari() {
    const x = hari[tanggal];
    libur = !!(x && x.libur);
    isi = {};
    // Hari yang belum dicatat diawali "Hadir" semua; guru tinggal mengubah yang tidak hadir.
    siswa.forEach(function (m) { isi[m.id] = x && !x.libur ? x.isi[m.id] || '' : 'H'; });
    isi._libur = x ? x.libur : '';
    dirty = false;
    const p = periodeKs(tanggal.slice(0, 7)), semua = Object.keys(hari);
    $('rekap').textContent = p.bulan + ': ' + semua.filter(function (t) { return !hari[t].libur; }).length + ' hari masuk tercatat, ' + semua.filter(function (t) { return hari[t].libur; }).length + ' hari libur (di luar Minggu).';
    gambar();
  }
  async function muat() {
    clearTimeout(tunda);
    kunciPindai = '-'; if (pindai) pindai.tutup();
    pindai = null; $('pindai').innerHTML = '';
    tanggal = $('tanggal').value || hariIni;
    $('tanggal').value = tanggal;
    const n = ++muatan;
    siswa = []; hari = {};
    if (kelas) {
      $('isi').innerHTML = '<p>Memuat…</p>';
      try {
        const h = await Promise.all([Api.ambil('siswaDaftar', { kelas: kelas }), Api.ambil('absenBulan', { kelas: kelas, bulan: tanggal.slice(0, 7) })]);
        if (n !== muatan) return;
        siswa = h[0].data.items; hari = h[1].data.hari;
      } catch (err) { if (n === muatan) $('isi').innerHTML = htmlGalat(err.message); return; }
    }
    siapkanHari();
  }
  const bolehBuang = function () { return !dirty || konfirmasi({ judul: 'Absensi belum disimpan', pesan: 'Perubahan akan hilang. Lanjutkan?', ya: 'Lanjutkan', bahaya: true }); };
  $('kelas').addEventListener('change', async function () {
    if (!(await bolehBuang())) { $('kelas').value = kelas; return; }
    kelas = $('kelas').value; kelasTerakhirKs(kelas); muat();
  });
  $('tanggal').addEventListener('change', async function () {
    if (!(await bolehBuang())) { $('tanggal').value = tanggal; return; }
    muat();
  });
  $('isi').addEventListener('input', function (e) { if (e.target.id === 'ab-alasan') { isi._libur = e.target.value; dirty = true; } });
  $('isi').addEventListener('click', async function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.hari) { libur = b.dataset.hari === 'libur'; dirty = true; gambar(); return; }
    if (b.dataset.st) {
      const id = b.closest('[data-id]').dataset.id;
      isi[id] = b.dataset.st; dirty = true;
      b.parentNode.querySelectorAll('button').forEach(function (x) {
        const aktif = x === b, w = STATUS_KS.filter(function (st) { return st[0] === x.dataset.st; })[0][2];
        x.setAttribute('aria-pressed', aktif); x.style.background = aktif ? w : 'transparent'; x.style.color = aktif ? '#fff' : w;
      });
      hitung(); return;
    }
    if (b.id === 'ab-sisa') { siswa.forEach(function (x) { if (!isi[x.id]) isi[x.id] = 'A'; }); dirty = true; gambar(); return; }
    if (b.id === 'ab-semua') { siswa.forEach(function (x) { isi[x.id] = 'H'; }); dirty = true; gambar(); return; }
    if (b.id === 'ab-simpan') {
      const alasan = String(isi._libur || '').trim();
      if (libur && !alasan) { toast('Tuliskan keterangan kenapa libur.', 'galat'); return; }
      const kirim = {};
      siswa.forEach(function (x) { if (isi[x.id]) kirim[x.id] = isi[x.id]; });
      if (!libur && Object.keys(kirim).length < siswa.length) { toast('Masih ada siswa yang belum ditandai.', 'galat'); return; }
      await denganLoading(b, async function () {
        try {
          const h = await Api.ambil('absenSimpan', { kelas: kelas, tanggal: tanggal, libur: libur ? alasan : '', isi: libur ? {} : kirim });
          hari[tanggal] = { libur: libur ? alasan : '', isi: libur ? {} : kirim };
          toast(h.pesan, 'sukses'); siapkanHari();
        } catch (err) { toast(err.message, 'galat'); }
      });
      return;
    }
    if (b.id === 'ab-hapus') {
      if (!(await konfirmasi({ judul: 'Hapus catatan?', pesan: 'Catatan ' + panjangKs(tanggal) + ' akan dihapus.', ya: 'Hapus', bahaya: true }))) return;
      try { const h = await Api.ambil('absenHapus', { kelas: kelas, tanggal: tanggal }); delete hari[tanggal]; toast(h.pesan, 'sukses'); siapkanHari(); } catch (err) { toast(err.message, 'galat'); }
    }
  });
  const dok = function () {
    if (!kelas || !siswa.length) { toast('Pilih kelas yang sudah memiliki data siswa.', 'galat'); return ''; }
    if (dirty) toast('Perubahan yang belum disimpan tidak ikut tercetak.', 'info');
    return htmlAbsensi(kelas, tanggal.slice(0, 7), siswa, hari, s);
  };
  $('pratinjau').addEventListener('click', function () { const h = dok(); if (h) pratinjauDokumen('Rekap Absensi', h); });
  $('cetak').addEventListener('click', function () { const h = dok(); if (h) cetakHtml(h); });
  await muat();
}

Halaman.siswa = { judul: 'Data Siswa', render: halamanSiswa };
Halaman.absensi = { judul: 'Absensi Siswa', render: halamanAbsensi };
