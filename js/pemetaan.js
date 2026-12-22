/* SMART TEACHER — Pemetaan Materi: input di web, template/ekspor Excel, impor Excel.
   Berkas .xlsx dibuat dan dibaca langsung di browser, tanpa pustaka tambahan. */

// ---------- Pembuat berkas .xlsx ----------

const CRC_TABEL = (function () {
  const t = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); }
  return t;
})();

function crc32_(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABEL[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ZIP tanpa kompresi.
function buatZip(berkas) {
  const enc = new TextEncoder(), isi = [], daftar = [];
  let posisi = 0;
  const angka = function (n, p) { const a = []; for (let i = 0; i < p; i++) a.push((n >>> (8 * i)) & 255); return a; };
  berkas.forEach(function (f) {
    const nama = enc.encode(f[0]), data = enc.encode(f[1]);
    const umum = [].concat(angka(20, 2), angka(0x0800, 2), angka(0, 2), angka(0, 2), angka(33, 2), angka(crc32_(data), 4), angka(data.length, 4), angka(data.length, 4), angka(nama.length, 2), angka(0, 2));
    const lokal = new Uint8Array([].concat(angka(0x04034b50, 4), umum));
    isi.push(lokal, nama, data);
    daftar.push(new Uint8Array([].concat(angka(0x02014b50, 4), angka(20, 2), umum, angka(0, 2), angka(0, 2), angka(0, 2), angka(0, 4), angka(posisi, 4))), nama);
    posisi += lokal.length + nama.length + data.length;
  });
  const ukuran = daftar.reduce(function (n, x) { return n + x.length; }, 0);
  const akhir = new Uint8Array([].concat(angka(0x06054b50, 4), angka(0, 4), angka(berkas.length, 2), angka(berkas.length, 2), angka(ukuran, 4), angka(posisi, 4), angka(0, 2)));
  return new Blob(isi.concat(daftar, [akhir]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

function amanXml_(s) {
  return String(s === undefined || s === null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Penulisan BAB yang baku: "BAB 5 / Sudut".
function pecahBab(teks) {
  const t = String(teks || '').trim();
  const m = /^bab\s*(\d+|[ivxl]+\b)?\s*[:\/\-–.]?\s*(.*)$/i.exec(t);
  return m ? { ke: (m[1] || '').toUpperCase(), materi: m[2].trim() } : { ke: '', materi: t };
}

function gabungBab(ke, materi) {
  const k = String(ke || '').trim(), m = String(materi || '').trim();
  return k ? 'BAB ' + k + (m ? ' / ' + m : '') : m;
}

function rapikanBab(teks) { const b = pecahBab(teks); return gabungBab(b.ke, b.materi); }

// Susunan mengikuti contoh guru: judul, mata pelajaran, kelas, lalu satu blok per BAB (Pertemuan | Topik Materi).
function buatExcelPemetaan(mapel, kelas, blok) {
  const baris = [], gabung = [];
  const tambah = function (sel, tinggi) {
    const n = baris.length + 1;
    baris.push('<row r="' + n + '"' + (tinggi ? ' ht="' + tinggi + '" customHeight="1"' : '') + '>' + sel.map(function (s, i) {
      if (!s) return '';
      const r = 'ABC'.charAt(i) + n;
      if (typeof s[0] === 'number') return '<c r="' + r + '" s="' + s[1] + '"><v>' + s[0] + '</v></c>';
      return '<c r="' + r + '" s="' + s[1] + '" t="inlineStr"><is><t xml:space="preserve">' + amanXml_(s[0]) + '</t></is></c>';
    }).join('') + '</row>');
    return n;
  };
  const satukan = function (n) { gabung.push('A' + n + ':C' + n); };
  satukan(tambah([['PEMETAAN MATERI', 1], ['', 1], ['', 1]], 30));
  tambah([['Mata Pelajaran', 2], [mapel || '', 3]], 20);
  tambah([['Kelas', 2], [kelas ? Number(kelas) : '', 3]], 20);
  satukan(tambah([['Isi nama bab di baris biru dengan pola "BAB 5 / Sudut", lalu tulis topik dan waktu (angka JP) tiap pertemuan. Untuk bab tambahan, salin satu blok ke bawah.', 8]], 30));
  blok.forEach(function (b) {
    tambah([]);
    satukan(tambah([[b.bab, 4], ['', 4], ['', 4]], 22));
    tambah([['Pertemuan', 5], ['Topik Materi', 5], ['Waktu (JP)', 5]], 20);
    b.baris.forEach(function (r) { tambah([[r[0] === '' ? '' : Number(r[0]), 6], [r[1], 7], [r[2] ? Number(r[2]) : '', 6]]); });
  });
  const x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const sheet = x + '<worksheet xmlns="' + ns + '"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/>' +
    '<cols><col min="1" max="1" width="18" customWidth="1"/><col min="2" max="2" width="62" customWidth="1"/><col min="3" max="3" width="14" customWidth="1"/></cols><sheetData>' + baris.join('') + '</sheetData>' +
    '<mergeCells count="' + gabung.length + '">' + gabung.map(function (g) { return '<mergeCell ref="' + g + '"/>'; }).join('') + '</mergeCells>' +
    '<dataValidations count="1"><dataValidation type="list" allowBlank="1" sqref="B2"><formula1>"' + amanXml_(DAFTAR_MAPEL.join(',')) + '"</formula1></dataValidation></dataValidations>' +
    '<pageMargins left="0.6" right="0.6" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToHeight="0"/></worksheet>';
  const font = function (ukuran, warna, gaya) { return '<font>' + (gaya || '') + '<sz val="' + ukuran + '"/><color rgb="' + warna + '"/><name val="Calibri"/><family val="2"/></font>'; };
  const isian = function (w) { return '<fill><patternFill patternType="solid"><fgColor rgb="' + w + '"/><bgColor indexed="64"/></patternFill></fill>'; };
  const xf = function (f, i, g, rata) { return '<xf numFmtId="0" fontId="' + f + '" fillId="' + i + '" borderId="' + g + '" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"' + (rata ? ' horizontal="' + rata + '"' : '') + '/></xf>'; };
  const garis = '<left style="thin"><color rgb="FF64748B"/></left><right style="thin"><color rgb="FF64748B"/></right><top style="thin"><color rgb="FF64748B"/></top><bottom style="thin"><color rgb="FF64748B"/></bottom><diagonal/>';
  const styles = x + '<styleSheet xmlns="' + ns + '"><fonts count="5">' + font(11, 'FF000000') + font(16, 'FFFFFFFF', '<b/>') + font(11, 'FF000000', '<b/>') + font(12, 'FF1E3A8A', '<b/>') + font(10, 'FF64748B', '<i/>') + '</fonts>' +
    '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' + isian('FF1E40AF') + isian('FFDBEAFE') + isian('FFD1D1D1') + '</fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' + garis + '</border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">' +
    xf(0, 0, 0) + xf(1, 2, 0, 'center') + xf(2, 0, 1) + xf(0, 0, 1, 'left') + xf(3, 3, 1) + xf(2, 4, 1, 'center') + xf(0, 0, 1, 'center') + xf(0, 0, 1) + xf(4, 0, 0) +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  return buatZip([
    ['[Content_Types].xml', x + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', x + '<workbook xmlns="' + ns + '" xmlns:r="' + rel + '"><sheets><sheet name="Pemetaan" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + rel + '/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', styles],
    ['xl/worksheets/sheet1.xml', sheet]
  ]);
}

// ---------- Pembaca berkas .xlsx ----------

async function bukaZip(buffer) {
  const b = new Uint8Array(buffer), v = new DataView(buffer), hasil = {};
  let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Berkas bukan Excel .xlsx.');
  let p = v.getUint32(e + 16, true);
  for (let i = 0, n = v.getUint16(e + 10, true); i < n; i++) {
    const cara = v.getUint16(p + 10, true), ukuran = v.getUint32(p + 20, true), pn = v.getUint16(p + 28, true), lokal = v.getUint32(p + 42, true);
    const nama = new TextDecoder().decode(b.subarray(p + 46, p + 46 + pn));
    const awal = lokal + 30 + v.getUint16(lokal + 26, true) + v.getUint16(lokal + 28, true);
    hasil[nama] = { cara: cara, data: b.subarray(awal, awal + ukuran) };
    p += 46 + pn + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return async function (nama) {
    const f = hasil[nama];
    if (!f) return '';
    if (f.cara === 0) return new TextDecoder().decode(f.data);
    return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
}

// Mengembalikan baris-baris lembar pertama sebagai larik teks.
async function bacaExcel(buffer) {
  const ambil = await bukaZip(buffer);
  const xml = function (t) { return new DOMParser().parseFromString(t || '<x/>', 'application/xml'); };
  const semua = function (el, nama) { return Array.prototype.slice.call(el.getElementsByTagNameNS('*', nama)); };
  const teks = function (el) { return semua(el, 't').filter(function (t) { return t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''); };
  const bersama = semua(xml(await ambil('xl/sharedStrings.xml')), 'si').map(teks);
  const lembar = semua(xml(await ambil('xl/workbook.xml')), 'sheet')[0];
  const rid = lembar && (lembar.getAttribute('r:id') || lembar.getAttribute('id'));
  const rel = semua(xml(await ambil('xl/_rels/workbook.xml.rels')), 'Relationship').filter(function (r) { return r.getAttribute('Id') === rid; })[0];
  let jalur = rel ? rel.getAttribute('Target') : 'worksheets/sheet1.xml';
  jalur = jalur.charAt(0) === '/' ? jalur.slice(1) : 'xl/' + jalur;
  const isi = await ambil(jalur);
  if (!isi) throw new Error('Lembar kerja tidak ditemukan di dalam berkas.');
  return semua(xml(isi), 'row').map(function (row) {
    const hasil = [];
    semua(row, 'c').forEach(function (c, i) {
      const huruf = (/^[A-Z]+/.exec(c.getAttribute('r') || '') || [''])[0];
      const kolom = huruf ? huruf.split('').reduce(function (n, h) { return n * 26 + h.charCodeAt(0) - 64; }, 0) - 1 : i;
      const jenis = c.getAttribute('t'), nilai = semua(c, 'v')[0];
      if (kolom > 50) return;
      hasil[kolom] = jenis === 's' ? (bersama[Number(nilai && nilai.textContent)] || '') : jenis === 'inlineStr' ? teks(c) : nilai ? nilai.textContent : '';
    });
    return Array.from(hasil, function (x) { return String(x || '').trim(); });
  });
}

// Menerima format template ini, format contoh sederhana, maupun tabel berkolom BAB | Pertemuan | Topik.
function uraikanPemetaan(rows) {
  const hasil = { mapel: '', kelas: '', baris: [] };
  let bab = '', kolom = null;
  rows.forEach(function (t) {
    const ada = t.filter(Boolean);
    if (!ada.length || /^(pemetaan materi|isi nama bab|petunjuk|catatan)/i.test(ada[0])) return;
    if (/^mata pelajaran\s*:?$/i.test(t[0] || '')) { hasil.mapel = t[1] || ''; return; }
    if (/^kelas\s*:?$/i.test(t[0] || '')) { hasil.kelas = (/[1-6]/.exec(t[1] || '') || [''])[0]; return; }
    const ip = t.findIndex(function (x) { return /^pertemuan/i.test(x); }), it = t.findIndex(function (x) { return /topik/i.test(x); });
    if (ip >= 0 && it >= 0) { kolom = { p: ip, t: it, j: t.findIndex(function (x) { return /\bjp\b|waktu/i.test(x); }), b: t.findIndex(function (x) { return /^bab$/i.test(x); }) }; return; }
    if (ada.length === 1 && /^bab\b/i.test(ada[0])) { bab = rapikanBab(ada[0]); return; }
    if (!kolom) { if (ada.length === 1 && !hasil.mapel && !bab) hasil.mapel = ada[0]; return; }
    if (kolom.b >= 0 && t[kolom.b]) bab = rapikanBab(t[kolom.b]);
    const topik = t[kolom.t];
    if (!topik) return;
    let ke = parseInt(String(t[kolom.p] || '').replace(/[^\d]/g, ''), 10);
    if (!ke) { const sebelum = hasil.baris[hasil.baris.length - 1]; ke = sebelum && sebelum.bab === bab ? Number(sebelum.pertemuan) + 1 : 1; }
    const jp = kolom.j >= 0 ? (/\d+/.exec(t[kolom.j] || '') || [''])[0] : '';
    hasil.baris.push({ bab: bab, pertemuan: String(ke), topik: topik, jp: jp });
  });
  return hasil;
}

// ---------- Data bersama (dipakai juga oleh formulir RPM) ----------

async function muatPemetaan() { return (await Api.ambil('pemetaanDaftar', {})).data.items || []; }

function samaMapel_(a, b) { return normalMapel(a).toLowerCase() === normalMapel(b).toLowerCase(); }

function saringPemetaan(semua, mapel, kelas) {
  return semua.filter(function (r) { return samaMapel_(r.mapel, mapel) && String(r.kelas) === String(kelas); })
    .map(function (r) { return Object.assign({}, r, { bab: rapikanBab(r.bab) }); })
    .sort(function (a, b) { return a.bab.localeCompare(b.bab, 'id', { numeric: true }) || Number(a.pertemuan) - Number(b.pertemuan); });
}

function unduhBlob_(blob, nama) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
}

// ---------- Halaman ----------

async function halamanPemetaan(root) {
  root.innerHTML = htmlSkeleton(4);
  let semua;
  try { semua = await muatPemetaan(); } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  let asal = null, dirty = false;
  const tombol = function (id, kelas, ik, label) { return '<button type="button" class="btn ' + kelas + '" id="' + id + '">' + ikon(ik) + ' ' + label + '</button>'; };
  root.innerHTML =
    '<div class="judul-halaman"><div><h1>Pemetaan Materi</h1><p>Susun BAB, pertemuan, dan topik materi sebagai acuan saat membuat RPM.</p></div></div>' +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    '<div class="field penuh"><label>Pemetaan tersimpan</label><div id="p-peta"></div></div>' +
    '<div class="field"><label for="p-mapel">Mata pelajaran</label><select class="pilih" id="p-mapel">' + htmlOpsiMapel('') + '</select></div>' +
    '<div class="field"><label for="p-kelas">Kelas</label><select class="pilih" id="p-kelas"><option value="">Pilih</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option>' + n + '</option>'; }).join('') + '</select></div>' +
    '</div><div style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0">' +
    tombol('p-template', 'btn-garis', 'file-down', 'Unduh template Excel') + tombol('p-impor', 'btn-garis', 'upload', 'Impor Excel') + tombol('p-ekspor', 'btn-garis', 'download', 'Ekspor Excel') +
    '<input type="file" id="p-berkas" accept=".xlsx" hidden></div>' +
    '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;min-width:640px"><thead><tr style="text-align:left"><th style="padding:6px;width:80px">BAB ke</th><th style="padding:6px;width:26%">Materi BAB</th><th style="padding:6px;width:110px">Pertemuan ke</th><th style="padding:6px">Topik Materi</th><th style="padding:6px;width:100px">Waktu (JP)</th><th style="width:48px"></th></tr></thead><tbody id="p-isi"></tbody></table></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' + tombol('p-tambah', 'btn-garis', 'plus', 'Tambah pertemuan') + tombol('p-hapus', 'btn-garis', 'trash-2', 'Hapus pemetaan') + tombol('p-simpan', 'btn-utama', 'save', 'Simpan') + '</div></div></section>';
  const $p = function (k) { return root.querySelector('#p-' + k); };
  Aplikasi.tahan = function () { return dirty; };
  jagaPilihanMapel($p('mapel'));
  const terbuka = {};
  ingatFolder($p('peta'), terbuka);

  function daftarPeta() {
    const peta = {};
    semua.forEach(function (r) { peta[r.mapel.toLowerCase() + '|' + r.kelas] = { mapel: r.mapel, kelas: r.kelas }; });
    return Object.keys(peta).sort().map(function (k) { return peta[k]; });
  }
  function isiPilihan() {
    const d = daftarPeta();
    $p('peta').innerHTML = '<button type="button" class="btn btn-garis" data-peta="" style="margin-bottom:10px">' + ikon('plus') + ' Pemetaan baru</button>' +
      kelompokMapel(d.map(function (x, i) { return { mapel: x.mapel, kelas: x.kelas, i: i }; })).map(function (f) {
        const aktif = asal && samaMapel_(f[0], asal.mapel);
        return htmlFolder(f[0], f[1].length + ' kelas', '<div style="display:flex;flex-wrap:wrap;gap:8px">' + f[1].map(function (x) {
          return '<button type="button" class="btn ' + (aktif && x.kelas === asal.kelas ? 'btn-utama' : 'btn-garis') + '" data-peta="' + x.i + '">' + ikon('file-text') + ' Kelas ' + esc(x.kelas) + '</button>';
        }).join('') + '</div>', aktif || terbuka[f[0]]);
      }).join('');
    muatIkon();
  }
  function tambahBaris(r) {
    const tr = document.createElement('tr');
    const b = pecahBab(r.bab);
    tr.innerHTML = '<td style="padding:4px"><input class="input p-babke" maxlength="5" placeholder="5" value="' + esc(b.ke) + '"></td>' +
      '<td style="padding:4px"><input class="input p-babmateri" maxlength="140" placeholder="Sudut" value="' + esc(b.materi) + '"></td>' +
      '<td style="padding:4px"><input class="input p-ke" type="number" min="1" max="200" value="' + esc(r.pertemuan || '') + '"></td>' +
      '<td style="padding:4px"><input class="input p-topik" maxlength="300" value="' + esc(r.topik || '') + '"></td>' +
      '<td style="padding:4px"><input class="input p-jp" type="number" min="1" max="12" value="' + esc(r.jp || '') + '"></td>' +
      '<td style="padding:4px"><button type="button" class="btn-ikon p-buang" aria-label="Hapus baris">' + ikon('x') + '</button></td>';
    $p('isi').appendChild(tr);
  }
  function tampil(baris) {
    $p('isi').innerHTML = '';
    (baris.length ? baris : [{ pertemuan: 1 }]).forEach(tambahBaris);
    muatIkon();
  }
  function bacaBaris() {
    return Array.prototype.map.call($p('isi').querySelectorAll('tr'), function (tr) {
      const ke = tr.querySelector('.p-babke').value.replace(/^\s*bab\s*/i, '').trim(), materi = tr.querySelector('.p-babmateri').value.trim();
      return { bab: gabungBab(ke, materi), lengkap: !!(ke && materi), pertemuan: tr.querySelector('.p-ke').value.trim(), topik: tr.querySelector('.p-topik').value.trim(), jp: tr.querySelector('.p-jp').value.trim() };
    }).filter(function (r) { return r.topik; });
  }
  async function bolehBuang() {
    return !dirty || konfirmasi({ judul: 'Perubahan belum disimpan', pesan: 'Isian yang belum disimpan akan hilang. Lanjutkan?', ya: 'Lanjutkan', bahaya: true });
  }
  function buka(x) {
    asal = x;
    $p('mapel').value = x ? x.mapel : '';
    $p('kelas').value = x ? x.kelas : '';
    tampil(x ? saringPemetaan(semua, x.mapel, x.kelas) : []);
    isiPilihan();
    dirty = false;
  }

  $p('peta').addEventListener('click', async function (e) {
    const b = e.target.closest('[data-peta]');
    if (!b) return;
    const x = daftarPeta()[b.dataset.peta] || null;
    if (await bolehBuang()) buka(x);
  });
  ['mapel', 'kelas'].forEach(function (k) { $p(k).addEventListener('change', function () { dirty = true; }); });
  $p('isi').addEventListener('input', function () { dirty = true; });
  $p('isi').addEventListener('click', function (e) {
    const b = e.target.closest('.p-buang');
    if (!b) return;
    b.closest('tr').remove();
    dirty = true;
  });
  $p('tambah').addEventListener('click', function () {
    const t = $p('isi').querySelector('tr:last-child');
    tambahBaris(t ? { bab: gabungBab(t.querySelector('.p-babke').value, t.querySelector('.p-babmateri').value), pertemuan: (Number(t.querySelector('.p-ke').value) || 0) + 1, jp: t.querySelector('.p-jp').value } : { pertemuan: 1 });
    muatIkon();
    dirty = true;
  });

  const namaBerkas = function (awal) { return (awal + ' ' + ($p('mapel').value.trim() || '') + ($p('kelas').value ? ' Kelas ' + $p('kelas').value : '')).replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim() + '.xlsx'; };
  $p('template').addEventListener('click', function () {
    const kosong = [1, 2, 3].map(function (n) {
      return { bab: 'BAB ' + n + ' / ', baris: Array.from({ length: 15 }, function (_, i) { return [i + 1, '', '']; }) };
    });
    unduhBlob_(buatExcelPemetaan($p('mapel').value.trim(), $p('kelas').value, kosong), namaBerkas('Template Pemetaan Materi'));
  });
  $p('ekspor').addEventListener('click', function () {
    const baris = bacaBaris();
    if (!baris.length) { toast('Belum ada topik untuk diekspor.', 'galat'); return; }
    const blok = [];
    baris.forEach(function (r) {
      let b = blok.filter(function (x) { return x.bab === (r.bab || 'BAB'); })[0];
      if (!b) { b = { bab: r.bab || 'BAB', baris: [] }; blok.push(b); }
      b.baris.push([r.pertemuan, r.topik, r.jp]);
    });
    unduhBlob_(buatExcelPemetaan($p('mapel').value.trim(), $p('kelas').value, blok), namaBerkas('Pemetaan Materi'));
  });
  $p('impor').addEventListener('click', function () { $p('berkas').click(); });
  $p('berkas').addEventListener('change', async function () {
    const f = $p('berkas').files[0];
    $p('berkas').value = '';
    if (!f) return;
    try {
      if (f.size > 2000000) throw new Error('Berkas terlalu besar (maksimal 2 MB).');
      const h = uraikanPemetaan(await bacaExcel(await f.arrayBuffer()));
      if (!h.baris.length) throw new Error('Tidak ada topik yang terbaca. Gunakan template Excel dari halaman ini.');
      if (bacaBaris().length && !(await konfirmasi({ judul: 'Ganti isi tabel?', pesan: 'Isi tabel akan diganti dengan ' + h.baris.length + ' baris dari berkas.', ya: 'Ganti' }))) return;
      if (h.mapel) $p('mapel').value = h.mapel;
      if (h.kelas) $p('kelas').value = h.kelas;
      // Bila mapel dan kelasnya sudah ada, simpan akan memperbarui pemetaan itu.
      asal = daftarPeta().filter(function (x) { return samaMapel_(x.mapel, $p('mapel').value) && x.kelas === $p('kelas').value; })[0] || null;
      isiPilihan();
      tampil(h.baris);
      dirty = true;
      toast(h.baris.length + ' baris terbaca. Periksa lalu klik Simpan.', 'sukses');
    } catch (err) { toast(err.message, 'galat'); }
  });

  async function kirim(mapel, kelas, baris) {
    const h = await Api.ambil('pemetaanSimpan', { mapel: mapel, kelas: kelas, asal: asal, baris: baris });
    semua = h.data.items;
    return h;
  }
  $p('simpan').addEventListener('click', async function () {
    const mapel = $p('mapel').value.trim(), kelas = $p('kelas').value, baris = bacaBaris();
    if (!mapel || !kelas) { toast('Isi mata pelajaran dan kelas.', 'galat'); return; }
    if (!baris.length) { toast('Isi minimal satu topik materi.', 'galat'); return; }
    if (baris.some(function (r) { return r.jp && !(Number(r.jp) >= 1 && Number(r.jp) <= 12); })) { toast('Waktu diisi angka 1 sampai 12 JP.', 'galat'); return; }
    if (baris.some(function (r) { return !r.lengkap || !(Number(r.pertemuan) >= 1); })) { toast('Setiap topik harus punya BAB ke, materi BAB, dan nomor pertemuan.', 'galat'); return; }
    const lain = daftarPeta().filter(function (x) { return samaMapel_(x.mapel, mapel) && x.kelas === kelas; })[0];
    if (lain && !(asal && samaMapel_(asal.mapel, mapel) && asal.kelas === kelas) && !(await konfirmasi({ judul: 'Ganti pemetaan?', pesan: 'Pemetaan ' + mapel + ' Kelas ' + kelas + ' sudah ada dan akan diganti.', ya: 'Ganti' }))) return;
    await denganLoading($p('simpan'), async function () {
      try {
        const h = await kirim(mapel, kelas, baris);
        buka({ mapel: mapel, kelas: kelas });
        toast(h.pesan, 'sukses');
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  $p('hapus').addEventListener('click', async function () {
    if (!asal) { toast('Pilih pemetaan tersimpan yang akan dihapus.', 'galat'); return; }
    if (!(await konfirmasi({ judul: 'Hapus pemetaan?', pesan: asal.mapel + ' Kelas ' + asal.kelas + ' akan dihapus.', ya: 'Hapus', bahaya: true }))) return;
    try {
      const h = await kirim(asal.mapel, asal.kelas, []);
      buka(null);
      toast(h.pesan, 'sukses');
    } catch (err) { toast(err.message, 'galat'); }
  });

  const pertama = daftarPeta()[0];
  buka(pertama || null);
}

Halaman.pemetaan = { judul: 'Pemetaan Materi', render: halamanPemetaan };
