/* SMART TEACHER — Perangkat Ajar: Generator CP, ATP, dan KKTP.
   CP diambil apa adanya dari perangkat-data.js (tanpa AI). ATP memakai CP + Pemetaan Materi. KKTP memakai ATP + CP. */

const KATA_KELAS = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam'];
const POLA_CP = [[/agama islam/i, 0], [/pancasila/i, 1], [/bahasa indonesia/i, 2], [/matematika/i, 3], [/\(ipas\)/i, 4], [/\(pjok\)/i, 5], [/seni rupa/i, 6], [/bahasa jawa/i, 7], [/bahasa inggris/i, 8], [/koding/i, 9]];

// Salinan asli disimpan agar suntingan CP bisa diterapkan ulang atau dibatalkan.
let CP_ASLI = null, CP_KUSTOM = null;
function teksCpAsli(html) { const d = document.createElement('div'); d.innerHTML = String(html).replace(/<\/p>|<br>|<\/li>/g, '$&\n'); return d.textContent.split('\n').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join('\n'); }
const htmlDariTeks = function (t) { return String(t).split(/\r?\n/).filter(function (x) { return x.trim(); }).map(function (x) { return '<p>' + esc(x.trim()) + '</p>'; }).join(''); };
function barisCpAsli(fase, mapel) {
  const m = CP_ASLI[fase].mapel.filter(function (x) { return namaMapelCp(x) === mapel; })[0];
  return m ? m.tabel.baris : [];
}
function terapkanCp(items) {
  if (!CP_ASLI) CP_ASLI = JSON.parse(JSON.stringify(CP_DATA.fase));
  Object.keys(CP_ASLI).forEach(function (fase) { CP_DATA.fase[fase] = JSON.parse(JSON.stringify(CP_ASLI[fase])); });
  items.forEach(function (x) {
    const daftar = CP_DATA.fase[x.fase].mapel, i = daftar.map(namaMapelCp).indexOf(x.mapel);
    if (x.hapus) { if (i >= 0) daftar.splice(i, 1); return; }
    const asli = barisCpAsli(x.fase, x.mapel);
    // Elemen yang tidak diubah tetap memakai format dokumen asli (cetak miring, daftar, dsb.).
    const baris = x.elemen.map(function (e) {
      const a = e.asal === null ? null : asli[e.asal];
      return a && polosCp(a[0]) === e.nama && teksCpAsli(a[1]) === e.teks ? a : ['<p>' + esc(e.nama) + '</p>', htmlDariTeks(e.teks)];
    });
    if (i >= 0) daftar[i].tabel.baris = baris;
    else daftar.push({ judul: x.mapel, rasional: [], tabel: { kepala: ['Elemen', 'Capaian Pembelajaran Fase ' + x.fase], baris: baris } });
  });
}
async function muatCp(paksa) {
  if (CP_KUSTOM && !paksa) return;
  try {
    CP_KUSTOM = (await Api.ambil('cpSemua', {})).data.items;
    terapkanCp(CP_KUSTOM);
  } catch (err) { toast('Suntingan CP tidak termuat, memakai dokumen asli: ' + err.message, 'galat'); }
}

function faseKelas(k) { return Number(k) <= 2 ? 'A' : Number(k) <= 4 ? 'B' : 'C'; }
function namaMapelCp(m) { const p = POLA_CP.filter(function (x) { return x[0].test(m.judul); })[0]; return p ? DAFTAR_MAPEL[p[1]] : m.judul; }
function mapelFase(fase) { return CP_DATA.fase[fase].mapel; }
function cpMapel(fase, mapel) { return mapelFase(fase).filter(function (m) { return namaMapelCp(m) === normalMapel(mapel); })[0] || null; }
function polosCp(h) { const d = document.createElement('div'); d.innerHTML = h.replace(/<\/p>|<br>/g, '$& '); return d.textContent.replace(/\s+/g, ' ').trim(); }
// Elemen CP satu mapel: {nama, cpHtml, cp}
function elemenCp(fase, mapel) {
  const m = cpMapel(fase, mapel);
  return m ? m.tabel.baris.map(function (r) { return { nama: polosCp(r[0]), cpHtml: r[1], cp: polosCp(r[1]) }; }) : [];
}

function htmlTtdPerangkat(s, kelas, tanggal) {
  const nama = function (n) { return '<div class="nm">' + (n ? esc(n) : '……………………………') + '</div>'; };
  return '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah<div class="ruang"></div>' + nama(s.kepala_sekolah) + '<div>NIP. ' + esc(s.nip_kepala || '-') + '</div></td>' +
    '<td class="kanan"><div class="blok">' + esc(s.kota_dokumen || '……………') + ', ' + esc(tanggal ? tanggalPanjang(tanggal) : '………………') + '<br>Guru Kelas ' + (ROMAWI_KELAS[kelas] || '') +
    '<div class="ruang"></div>' + nama(s.nama_guru) + '<div>NIP. ' + esc(s.nip || '-') + '</div></div></td></tr></table>';
}
const CSS_PA = '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0 auto;color:#000;background:#fff;line-height:1.3;padding:8mm}@media print{body{padding:0}}' +
  'table{border-collapse:collapse;width:100%}thead{display:table-header-group}' +
  'table.ttd{break-before:avoid;page-break-before:avoid;break-inside:avoid;page-break-inside:avoid;margin-top:22px}table.ttd td{border:0;width:50%;vertical-align:top;padding:0 6px}table.ttd td.kanan{text-align:right}table.ttd .blok{display:inline-block;text-align:left;min-width:220px}.ttd .ruang{height:66px}.ttd .nm{font-weight:bold;text-decoration:underline}';
function dokumenPa(judul, css, badan) {
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>' + CSS_PA + css + '</style></head><body>' + badan + '</body></html>';
}

// ---------- Dokumen CP (mengikuti tata letak file Word) ----------

function htmlDokumenCp(o, s) {
  const fase = faseKelas(o.kelas);
  const daftar = mapelFase(fase).filter(function (m) { return !o.mapel || namaMapelCp(m) === o.mapel; });
  const isi = daftar.map(function (m) {
    return '<h2>' + esc(m.judul) + '</h2><p class="r">Rasional</p>' + m.rasional.map(function (t) { return '<p class="j">' + t + '</p>'; }).join('') +
      '<table class="cp"><thead><tr><th style="width:23.5%">' + m.tabel.kepala[0] + '</th><th>' + m.tabel.kepala[1] + '</th></tr></thead><tbody>' +
      m.tabel.baris.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }).join('');
  return dokumenPa('CP Fase ' + fase + (o.mapel ? ' ' + o.mapel : ''),
    '@page{size:A4;margin:20mm;@bottom-center{content:counter(page);font:11pt Calibri,Carlito,Arial,sans-serif}}body{font-family:Calibri,Carlito,Arial,sans-serif;font-size:11pt;max-width:210mm}' +
    'h1{font-size:16pt;text-align:center;white-space:pre-line;margin:0 0 10px;padding-bottom:6px;border-bottom:1.5px solid #4f81bd}h1 b{font-weight:bold}p{margin:0 0 4px}h2{font-size:12pt;margin:12px 0 4px;break-after:avoid;page-break-after:avoid}' +
    'h3{font-size:14pt;margin:18px 0 0;break-after:avoid}.r{font-weight:bold;break-after:avoid}.j{text-align:justify;break-after:avoid}table.cp{table-layout:fixed;margin-top:6px}.cp th,.cp td{border:1px solid #000;padding:2px 5px;vertical-align:top}.cp th{background:#d9e2f3;text-align:center}.cp td p{margin:0 0 3px}.cp tr{break-inside:avoid;page-break-inside:avoid}.cp img{display:block;max-width:100%}',
    '<h1>' + CP_DATA.judul + '</h1><p>' + CP_DATA.sumber + '</p><h3>' + esc(CP_DATA.fase[fase].judul) + '</h3>' + isi + htmlTtdPerangkat(s, Number(o.kelas), o.tanggal));
}

// ---------- Tabel cetak tanpa rowspan ----------
// Sel "gabungan" dibuat dari baris-baris kecil tanpa garis antara, sehingga tabel tidak terpotong saat pindah halaman.

const CSS_ALIR = 'table.b{width:calc(100% - 2px);table-layout:fixed;border-collapse:separate;border-spacing:0}.b th,.b td{border:0;border-right:1px solid #000;padding:2px 5px;vertical-align:top;overflow-wrap:break-word}.b th:first-child,.b td:first-child{border-left:1px solid #000}' +
  '.b th{border-top:1px solid #000;border-bottom:1px solid #000;vertical-align:middle;padding:3px}.b tbody td{border-top:1px solid #000}.b tbody td.s,.b tbody tr:first-child td{border-top:0}.b tbody tr{break-inside:avoid;page-break-inside:avoid}' +
  '.b tfoot{display:table-footer-group}.b tfoot td{height:0;padding:0;line-height:0;font-size:0;border:0;border-top:1px solid #000}.b p{margin:0 0 3px}.b img{max-width:100%}.b td.c{text-align:center}' +
  // Baris penutup: garis bawah tabel digambar sendiri, garis tfoot di bawah tanda tangan ditutup putih.
  '.b tbody tr.ekor>td{border:0;padding:0;position:relative}table.dalam{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;border-bottom:1px solid #000}' +
  '.b .dalam td:first-child{border-left:1px solid #000}.b .dalam td{border-right:1px solid #000}.b tbody .dalam tr:first-child td{border-top:1px solid #000}.b tbody .dalam tr:first-child td.s{border-top:0}' +
  '.b .ttd td,.b .ttd td:first-child{border:0}.tutup{position:absolute;left:0;right:0;bottom:-3px;height:3px;background:#fff}';

// Dua baris terakhir dan tanda tangan dibuat satu kesatuan agar tanda tangan tidak sendirian di halaman baru.
function tabelAlir(kelas, lebar, kepala, badan, ttd) {
  const kol = '<colgroup>' + lebar.map(function (l) { return '<col style="width:' + l + '%">'; }).join('') + '</colgroup>';
  const baris = badan.match(/<tr>[\s\S]*?<\/tr>/g) || [];
  const ekor = baris.splice(-2).join('');
  return '<table class="b ' + kelas + '">' + kol + '<thead>' + kepala + '</thead><tbody>' + baris.join('') +
    '<tr class="ekor"><td colspan="' + lebar.length + '"><table class="dalam">' + kol + ekor + '</table>' + ttd + '<div class="tutup"></div></td></tr>' +
    '</tbody><tfoot><tr>' + lebar.map(function () { return '<td></td>'; }).join('') + '</tr></tfoot></table>';
}
function sel(isi, sambung, kelas) {
  const k = ((kelas || '') + (sambung ? ' s' : '')).trim();
  return '<td' + (k ? ' class="' + k + '"' : '') + '>' + isi + '</td>';
}

const KANVAS_PA = document.createElement('canvas').getContext('2d');
// Jumlah baris teks bila dibungkus pada lebar tertentu (piksel).
function hitungBaris(teks, lebar, ukuran) {
  KANVAS_PA.font = ukuran + 'px Arial, Helvetica, sans-serif';
  const spasi = KANVAS_PA.measureText(' ').width;
  return String(teks || '').split('\n').reduce(function (jumlah, paragraf) {
    let n = 1, x = 0;
    paragraf.split(/\s+/).filter(Boolean).forEach(function (kata) {
      const w = KANVAS_PA.measureText(kata).width;
      if (x && x + spasi + w > lebar) { n++; x = w; } else x += (x ? spasi : 0) + w;
    });
    return jumlah + n;
  }, 0);
}
// Potong CP menjadi baris-baris teks selebar kolom, lalu bagikan sebanyak tinggi tiap baris tabel.
function alirCp(html, tinggi, lebar, ukuran) {
  KANVAS_PA.font = ukuran + 'px Arial, Helvetica, sans-serif';
  const spasi = KANVAS_PA.measureText(' ').width, garis = [];
  (String(html).match(/<p[\s\S]*?<\/p>|<li[\s\S]*?<\/li>/g) || (html ? [html] : [])).forEach(function (p) {
    let kini = [], x = 0, buka = [];
    const tutup = function (akhirP) {
      if (kini.length) garis.push({ h: kini.join(' ') + buka.slice().reverse().map(function (t) { return '</' + t + '>'; }).join(''), akhirP: akhirP });
      kini = []; x = 0;
    };
    p.replace(/<\/?(p|li|ul|ol|span|div)[^>]*>/g, ' ').replace(/<br\s*\/?>/g, ' ').split(/\s+/).filter(Boolean).forEach(function (kata) {
      const w = KANVAS_PA.measureText(kata.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, 'x')).width;
      if (x && x + spasi + w > lebar) tutup(false);
      // Tag miring/tebal yang masih terbuka diulang di baris berikutnya.
      kini.push((kini.length ? '' : buka.map(function (t) { return '<' + t + '>'; }).join('')) + kata);
      x += (x ? spasi : 0) + w;
      (kata.match(/<\/?(i|b|em|strong)>/g) || []).forEach(function (t) { if (t[1] === '/') buka.pop(); else buka.push(t.slice(1, -1)); });
    });
    tutup(true);
  });
  const hasil = [];
  for (let i = 0; i < tinggi.length || garis.length; i++) {
    const ambil = garis.splice(0, i < tinggi.length ? tinggi[i] : 6);
    hasil.push(ambil.map(function (g, k) { return '<div class="gr">' + g.h + '</div>' + (g.akhirP && k < ambil.length - 1 ? '<span class="jeda"></span>' : ''); }).join(''));
  }
  return hasil;
}

// ---------- Dokumen ATP ----------

// Membagi JP satu BAB rata ke tiap TP (sisa diberikan ke TP awal).
function bagiJp(total, n) {
  total = Number(total) || 0;
  return Array.from({ length: n }, function (_, i) { return total ? Math.floor(total / n) + (i < total % n ? 1 : 0) : 0; });
}
function barisTp(t) { return String(t || '').split(/\r?\n/).map(function (x) { return x.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '').trim(); }).filter(Boolean); }
// JP tiap TP: pakai isian guru bila jumlahnya cocok, selain itu dibagi otomatis.
function jpTp(b) {
  const n = barisTp(b.tp).length, manual = (String(b.jp_tp || '').match(/\d+/g) || []).map(Number);
  return manual.length === n ? manual : bagiJp(b.jp, n);
}

function htmlDokumenAtp(d, s) {
  const fase = faseKelas(d.kelas), elemen = elemenCp(fase, d.mapel);
  const kelompok = elemen.map(function (e) { return { e: e, bab: d.bab.filter(function (b) { return b.elemen === e.nama; }) }; });
  const lain = d.bab.filter(function (b) { return !elemen.some(function (e) { return e.nama === b.elemen; }); });
  if (lain.length) kelompok.push({ e: { nama: '', cpHtml: '' }, bab: lain });
  let badan = '';
  kelompok.forEach(function (k, n) {
    const baris = [];
    (k.bab.length ? k.bab : [{}]).forEach(function (b) {
      const tp = barisTp(b.tp), jp = tp.length ? jpTp(b) : [];
      (tp.length ? tp : ['']).forEach(function (t, i) {
        baris.push({ b: b, awal: i === 0, t: t, jp: jp[i] || (i === 0 && !tp.length ? Number(b.jp) || 0 : 0) });
      });
    });
    // Lebar isi kolom (px) pada A4 lanskap: TP 29%, CP 25%, Materi 12%, Elemen 10%.
    const cp = alirCp(k.e.cpHtml, baris.map(function (r, i) {
      return Math.max(r.t ? hitungBaris(r.t, 276, 13.33) : 1, r.awal && r.b.materi ? hitungBaris(r.b.materi, 112, 13.33) : 1);
    }), 246, 13.33);
    // Nama elemen yang panjang ikut dialirkan agar tidak meninggikan baris pertama.
    const nama = alirCp(esc(k.e.nama), cp.map(function (c, i) {
      const r = baris[i];
      return r ? Math.max(r.t ? hitungBaris(r.t, 276, 13.33) : 1, r.awal && r.b.materi ? hitungBaris(r.b.materi, 112, 13.33) : 1) : 6;
    }), 90, 13.33);
    while (cp.length < nama.length) cp.push('');
    cp.forEach(function (c, i) {
      const r = baris[i] || { b: {}, t: '', jp: 0 }, b = r.awal ? r.b : {};
      badan += '<tr>' + sel(i ? '' : (n + 1) + '.', i) + sel(nama[i] || '', i) + sel(c, i) +
        sel(r.t ? '<span>•</span>' + esc(r.t) : '', i && !r.awal, 'tp') + sel(esc(b.materi || ''), i && !r.awal) + sel(esc(b.smt || ''), i && !r.awal, 'c') +
        sel(r.jp ? r.jp + ' JP' : '', i && !r.awal, 'c') + sel(esc(b.ket || ''), i && !r.awal) + '</tr>';
    });
  });
  return dokumenPa('ATP ' + d.mapel + ' Kelas ' + d.kelas,
    '@page{size:A4 landscape;margin:14mm 12mm}body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;max-width:297mm}h1{font-size:11.5pt;text-align:center;margin:0 0 18px}table.id{width:auto;margin-bottom:12px}table.id td{border:0;padding:0 8px 2px 0}' +
    CSS_ALIR + '.atp th{background:#bfbfbf}.jeda{display:block;height:0}.gr{white-space:nowrap}.atp td.tp{padding-left:16px}.tp span{float:left;margin-left:-11px}',
    '<h1>ALUR TUJUAN PEMBELAJARAN</h1><table class="id"><tr><td>Satuan Pendidikan</td><td>: ' + esc(s.nama_sekolah || '……………') + '</td></tr><tr><td>Fase/ Kelas</td><td>: ' + fase + ' / ' + ROMAWI_KELAS[d.kelas] + ' (' + KATA_KELAS[d.kelas] + ')</td></tr>' +
    '<tr><td>Mata Pelajaran</td><td>: ' + esc(d.mapel) + '</td></tr><tr><td>Tahun Pelajaran</td><td>: ' + esc(d.tahun || '') + '</td></tr></table>' +
    tabelAlir('atp', [4, 10, 25, 29, 12, 5, 7, 8], '<tr><th>No.</th><th>Elemen</th><th>Capaian Pembelajaran</th><th>Tujuan Pembelajaran</th><th>Materi Pokok</th><th>Smt</th><th>Alokasi Waktu</th><th>Keterangan</th></tr>', badan, htmlTtdPerangkat(s, Number(d.kelas), d.tanggal)));
}

// ---------- Dokumen KKTP ----------

function nilaiKktp(b) {
  const a = [b.k, b.i].map(Number).filter(function (x) { return x > 0; });
  return a.length === 2 ? Math.round((a[0] + a[1]) / 2) : '';
}
function htmlDokumenKktp(d, s) {
  const fase = faseKelas(d.kelas);
  const bab = d.bab.filter(function (b) { return d.smt === '1-2' || String(b.smt) === d.smt; });
  const cp = [];
  elemenCp(fase, d.mapel).forEach(function (e) {
    const p = e.cpHtml.match(/<p[\s\S]*?<\/p>|<li[\s\S]*?<\/li>/g) || [e.cpHtml];
    cp.push('<p><b>' + esc(e.nama) + '</b></p>');
    cp.push.apply(cp, p);
  });
  const baris = [];
  bab.forEach(function (b) {
    (barisTp(b.tp).length ? barisTp(b.tp) : ['']).forEach(function (t, i) { baris.push({ b: b, awal: i === 0, t: t }); });
  });
  const badan = alirCp(cp.join(''), baris.map(function (r) {
    return Math.max(1, r.t ? Math.floor(hitungBaris(r.t, 262, 13.33) * 13.33 / 11.33) : 1, r.awal ? Math.floor(hitungBaris(String(r.b.materi || '').replace(' / ', '\n'), 100, 13.33) * 13.33 / 11.33) : 1);
  }), 350, 11.33).map(function (c, i) {
    const r = baris[i] || { b: {}, t: '' }, b = r.awal ? r.b : null, sambung = i && !r.awal;
    return '<tr>' + sel(c, i, 'cp') + sel(r.t ? '<span>•</span>' + esc(r.t) : '', sambung, 'tp') + sel(b ? esc(b.materi).replace(/ \/ /, '<br>') : '', sambung) +
      sel(b ? esc(b.k || '') : '', sambung, 'c') + sel(b ? esc(b.i || '') : '', sambung, 'c') + sel(b ? String(nilaiKktp(b)) : '', sambung, 'c') + '</tr>';
  }).join('');
  const id = function (a, b) { return '<tr><td>' + a + '</td><td>:</td><td>' + esc(b) + '</td></tr>'; };
  return dokumenPa('KKTP ' + d.mapel + ' Kelas ' + d.kelas,
    '@page{size:A4 landscape;margin:14mm 14mm}body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;max-width:297mm}h1{font-size:11.5pt;text-align:center;margin:0 0 20px}table.id{width:auto;font-weight:bold;margin-bottom:22px}table.id td{border:0;padding:0 8px 0 0}p.jd{font-weight:bold;margin:0}' +
    CSS_ALIR + '.kk th{background:#deeaf6}.kk th.kecil{font-size:8pt}.kk th.or{background:#ffc000;font-weight:normal}.kk thead tr+tr th{border-top:0}.kk thead tr+tr th:first-child{border-left:0}.kk td.cp{font-size:8.5pt}.gr{white-space:nowrap}.el{display:block;margin-top:4px}.jeda{display:block;height:0}.kk td.tp{padding-left:16px}.tp span{float:left;margin-left:-11px}',
    '<h1>KRITERIA KETUNTASAN TUJUAN PEMBELAJARAN<br>( KKTP )</h1><table class="id">' + id('Mata Pelajaran', d.mapel.toUpperCase()) + id('Kelas', ROMAWI_KELAS[d.kelas]) + id('Fase', fase) + id('Semester', d.smt) + id('Tahun pelajaran', d.tahun || '') + '</table>' +
    '<p class="jd">Fase ' + fase + ' Berdasarkan Elemen</p>' +
    tabelAlir('kk', [36, 28, 11, 10, 9, 6], '<tr><th rowspan="2">Capaian pembelajaran</th><th rowspan="2">Tujuan Pembelajaran</th><th rowspan="2">Materi Pokok</th><th class="kecil">Karakteristik Muatan Pelajaran (Kompleksitas)</th><th class="kecil">Karakteristik Peserta Didik (Intake)</th><th rowspan="2">Nilai</th></tr><tr><th class="or">0-100</th><th class="or">0-100</th></tr>', badan, htmlTtdPerangkat(s, Number(d.kelas), d.tanggal)));
}

// ---------- Unsur halaman bersama ----------

const opsiKelasPa = function (k) { return '<option value="">Pilih kelas</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (String(n) === String(k) ? ' selected' : '') + '>Kelas ' + n + ' (Fase ' + faseKelas(n) + ')</option>'; }).join(''); };
const tombolPa = function (id, kelas, ik, label) { return '<button type="button" class="btn ' + kelas + '" id="' + id + '">' + ikon(ik) + ' ' + label + '</button>'; };
const fieldPa = function (id, label, isi, penuh) { return '<div class="field' + (penuh ? ' penuh' : '') + '"><label for="' + id + '">' + label + '</label>' + isi + '</div>'; };
const kepalaPa = function (judul, ket, balik) { return '<div class="judul-halaman"><div>' + (balik ? '<a href="#/' + balik + '" class="kecil" style="text-decoration:none">← Daftar</a>' : '') + '<h1>' + judul + '</h1><p>' + ket + '</p></div></div>'; };

// ---------- Halaman CP ----------

async function halamanCp(root) {
  root.innerHTML = htmlSkeleton(4);
  await muatCp(true);
  const s = Aplikasi.pengaturan || {};
  root.innerHTML = kepalaPa('Generator CP', 'Capaian Pembelajaran disalin persis dari dokumen acuan, ditambah tanda tangan guru dan kepala sekolah.') +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    fieldPa('cp-kelas', 'Kelas', '<select class="pilih" id="cp-kelas">' + opsiKelasPa('') + '</select>') +
    fieldPa('cp-mapel', 'Mata pelajaran', '<select class="pilih" id="cp-mapel"><option value="">Semua mata pelajaran</option></select>') +
    fieldPa('cp-tanggal', 'Tanggal tanda tangan', '<input class="input" type="date" id="cp-tanggal" value="' + hariIniIso() + '">') +
    '</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + tombolPa('cp-pratinjau', 'btn-garis', 'eye', 'Pratinjau') + tombolPa('cp-cetak', 'btn-utama', 'printer', 'Cetak / Simpan PDF') + '</div></div></section><div id="cp-edit"></div>';
  const $ = function (k) { return root.querySelector('#cp-' + k); };
  $('kelas').addEventListener('change', function () {
    const lama = $('mapel').value;
    const daftar = $('kelas').value ? DAFTAR_MAPEL : [];
    $('mapel').innerHTML = '<option value="">Semua mata pelajaran</option>' + daftar.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('');
    if (daftar.indexOf(lama) >= 0) $('mapel').value = lama;
    muatEditor();
  });
  $('mapel').addEventListener('change', muatEditor);

  // Penyunting elemen CP untuk satu mapel dan fase.
  let elemen = [], dirty = false;
  Aplikasi.tahan = function () { return dirty; };
  function gambarEditor() {
    const w = $('edit'), kelas = $('kelas').value, mapel = $('mapel').value;
    if (!kelas || !mapel) { w.innerHTML = '<p class="hint">Pilih kelas dan satu mata pelajaran untuk mengedit, menambah, atau menghapus CP.</p>'; return; }
    const fase = faseKelas(kelas), diubah = (CP_KUSTOM || []).some(function (x) { return x.fase === fase && x.mapel === mapel; });
    w.innerHTML = '<section class="kartu bagian-form"><div class="kartu-isi"><h3 style="margin:0 0 4px">Edit CP ' + esc(mapel) + ' Fase ' + fase + '</h3><p class="hint">Berlaku untuk semua kelas pada Fase ' + fase + ', dan dipakai juga oleh ATP serta KKTP. Satu paragraf per baris.' + (diubah ? ' <strong>CP ini sudah pernah disunting.</strong>' : '') + '</p>' +
      (elemen.length ? elemen.map(function (e, i) {
        return '<div data-i="' + i + '" style="border-top:1px solid #e2e8f0;padding:10px 0"><div class="field"><label>Elemen</label><input class="input" data-k="nama" maxlength="150" value="' + esc(e.nama) + '"></div>' +
          '<div class="field"><label>Capaian Pembelajaran</label><textarea class="textarea" data-k="teks" rows="5" maxlength="6000">' + esc(e.teks) + '</textarea></div>' +
          '<button type="button" class="btn btn-garis btn-kecil" data-aksi="buang">' + ikon('trash-2') + ' Hapus elemen</button></div>';
      }).join('') : '<p>Belum ada CP untuk mata pelajaran ini pada Fase ' + fase + '.</p>') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-garis" data-aksi="tambah">' + ikon('plus') + ' Tambah elemen</button>' +
      '<button type="button" class="btn btn-utama" data-aksi="simpan">' + ikon('save') + ' Simpan CP</button>' +
      '<button type="button" class="btn btn-garis" data-aksi="hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus CP mapel ini</button>' +
      (diubah ? '<button type="button" class="btn btn-garis" data-aksi="pulih">' + ikon('refresh-cw') + ' Kembalikan ke dokumen asli</button>' : '') + '</div></div></section>';
    muatIkon();
  }
  function muatEditor() {
    const kelas = $('kelas').value, mapel = $('mapel').value;
    dirty = false;
    elemen = [];
    if (kelas && mapel) {
      const fase = faseKelas(kelas), simpanan = (CP_KUSTOM || []).filter(function (x) { return x.fase === fase && x.mapel === mapel; })[0];
      if (!simpanan) elemen = barisCpAsli(fase, mapel).map(function (r, i) { return { nama: polosCp(r[0]), teks: teksCpAsli(r[1]), asal: i }; });
      else if (!simpanan.hapus) elemen = simpanan.elemen.map(function (e) { return Object.assign({}, e); });
    }
    gambarEditor();
  }
  $('edit').addEventListener('input', function (e) {
    const k = e.target.dataset.k, b = e.target.closest('[data-i]');
    if (k && b) { elemen[Number(b.dataset.i)][k] = e.target.value; dirty = true; }
  });
  $('edit').addEventListener('click', async function (e) {
    const t = e.target.closest('[data-aksi]');
    if (!t) return;
    const aksi = t.dataset.aksi, fase = faseKelas($('kelas').value), mapel = $('mapel').value;
    if (aksi === 'tambah') { elemen.push({ nama: '', teks: '', asal: null }); dirty = true; gambarEditor(); return; }
    if (aksi === 'buang') { elemen.splice(Number(t.closest('[data-i]').dataset.i), 1); dirty = true; gambarEditor(); return; }
    if (aksi === 'hapus' && !(await konfirmasi({ judul: 'Hapus CP?', pesan: 'CP ' + mapel + ' Fase ' + fase + ' dihapus dari aplikasi. Bisa dikembalikan ke dokumen asli kapan saja.', ya: 'Hapus', bahaya: true }))) return;
    if (aksi === 'pulih' && !(await konfirmasi({ judul: 'Kembalikan CP asli?', pesan: 'Suntingan Anda untuk CP ' + mapel + ' Fase ' + fase + ' akan dibuang.', ya: 'Kembalikan' }))) return;
    await denganLoading(t, async function () {
      try {
        const h = aksi === 'pulih' ? await Api.ambil('cpPulihkan', { fase: fase, mapel: mapel })
          : await Api.ambil('cpSimpan', { fase: fase, mapel: mapel, hapus: aksi === 'hapus', elemen: elemen });
        dirty = false;
        toast(h.pesan, 'sukses');
        await muatCp(true);
        muatEditor();
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  const html = function () {
    if (!$('kelas').value) { toast('Pilih kelas terlebih dahulu.', 'galat'); return ''; }
    if (dirty) toast('Suntingan CP belum disimpan; cetakan memakai CP tersimpan.', 'info');
    return htmlDokumenCp({ kelas: $('kelas').value, mapel: $('mapel').value, tanggal: $('tanggal').value }, s);
  };
  $('pratinjau').addEventListener('click', function () { const h = html(); if (h) pratinjauDokumen('Pratinjau CP', h); });
  $('cetak').addEventListener('click', function () { const h = html(); if (h) cetakHtml(h); });
  gambarEditor();
  muatIkon();
}

// ---------- Daftar ATP / KKTP tersimpan ----------

async function daftarPa(root, jenis, judul, ket) {
  root.innerHTML = htmlSkeleton(4);
  let items;
  try { items = (await Api.ambil('paDaftar', { jenis: jenis })).data.items; } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  root.innerHTML = kepalaPa(judul, ket) + '<p><a class="btn btn-utama" href="#/' + jenis + '/baru">' + ikon('plus') + ' Buat ' + jenis.toUpperCase() + ' baru</a></p>' +
    (items.length ? kelompokMapel(items).map(function (f) {
      return htmlFolder(f[0], f[1].length + ' dokumen', f[1].map(function (x) {
        const label = 'Kelas ' + x.kelas + (x.tahun ? ' · ' + x.tahun : '');
        return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px"><strong style="min-width:180px">' + esc(label) + '</strong><a class="btn btn-garis btn-kecil" href="#/' + jenis + '/' + encodeURIComponent(x.id) + '">' + ikon('pencil-line') + ' Edit</a>' +
          '<button type="button" class="btn btn-garis btn-kecil" data-hapus="' + esc(x.id) + '" data-label="' + esc(f[0] + ' ' + label) + '" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button></div>';
      }).join(''), true);
    }).join('') : '<div class="kartu">' + htmlKosong('folder-open', 'Belum ada ' + jenis.toUpperCase(), 'Buat dokumen pertama Anda.') + '</div>');
  muatIkon();
  root.onclick = async function (e) {
    const t = e.target.closest('[data-hapus]');
    if (!t || location.hash !== '#/' + jenis) return;
    if (!(await konfirmasi({ judul: 'Hapus ' + jenis.toUpperCase() + '?', pesan: t.dataset.label + ' akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
    try { const h = await Api.ambil('paHapus', { jenis: jenis, id: t.dataset.hapus }); toast(h.pesan, 'sukses'); daftarPa(root, jenis, judul, ket); } catch (err) { toast(err.message, 'galat'); }
  };
}

// Tombol simpan / pratinjau / cetak / hapus yang sama untuk ATP dan KKTP.
function aksiPa(cfg) {
  const root = cfg.root;
  let id = cfg.id, dirty = false;
  Aplikasi.tahan = function () { return dirty; };
  const ubah = function () { dirty = true; };
  root.addEventListener('input', ubah);
  root.addEventListener('change', ubah);
  async function simpan(tombol) {
    const d = cfg.ambil();
    const salah = cfg.periksa(d);
    if (salah) { toast(salah, 'galat'); return; }
    await denganLoading(tombol, async function () {
      try {
        const h = await Api.ambil('paSimpan', { jenis: cfg.jenis, id: id, data: d });
        id = h.data.id;
        dirty = false;
        history.replaceState(null, '', '#/' + cfg.jenis + '/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
        root.querySelector('#pa-hapus').hidden = false;
        toast(h.pesan, 'sukses');
      } catch (err) { toast(err.message, 'galat'); }
    });
  }
  const dok = function () {
    const d = cfg.ambil(), salah = cfg.periksa(d);
    if (salah) { toast(salah, 'galat'); return ''; }
    return cfg.dokumen(d, Aplikasi.pengaturan || {});
  };
  root.querySelector('#pa-simpan').addEventListener('click', function (e) { simpan(e.currentTarget); });
  root.querySelector('#pa-pratinjau').addEventListener('click', function () { const h = dok(); if (h) pratinjauDokumen('Pratinjau ' + cfg.jenis.toUpperCase(), h); });
  root.querySelector('#pa-cetak').addEventListener('click', function () { const h = dok(); if (h) cetakHtml(h); });
  root.querySelector('#pa-hapus').hidden = !id;
  root.querySelector('#pa-hapus').addEventListener('click', async function () {
    if (!(await konfirmasi({ judul: 'Hapus ' + cfg.jenis.toUpperCase() + '?', pesan: 'Dokumen ini akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
    try { const h = await Api.ambil('paHapus', { jenis: cfg.jenis, id: id }); dirty = false; toast(h.pesan, 'sukses'); location.hash = '#/' + cfg.jenis; } catch (err) { toast(err.message, 'galat'); }
  });
  return { ubah: ubah };
}
const htmlAksiPa = function () {
  return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">' + tombolPa('pa-pratinjau', 'btn-garis', 'eye', 'Pratinjau') + tombolPa('pa-cetak', 'btn-garis', 'printer', 'Cetak / Simpan PDF') +
    tombolPa('pa-hapus', 'btn-garis', 'trash-2', 'Hapus') + tombolPa('pa-simpan', 'btn-utama', 'save', 'Simpan') + '</div>';
};

// ---------- Halaman ATP ----------

// Satu entri per BAB dari Pemetaan Materi; JP = jumlah JP semua pertemuan di BAB itu.
function babDariPemetaan(baris) {
  const urut = [], peta = {};
  baris.forEach(function (r) {
    if (!peta[r.bab]) { peta[r.bab] = { materi: r.bab, topik: [], jp: 0 }; urut.push(peta[r.bab]); }
    peta[r.bab].topik.push(r.topik);
    peta[r.bab].jp += Number(r.jp) || 0;
  });
  urut.forEach(function (b, i) { b.smt = i < Math.ceil(urut.length / 2) ? '1' : '2'; });
  return urut;
}

async function editorAtp(root, id) {
  root.innerHTML = htmlSkeleton(4);
  await muatCp();
  const s = Aplikasi.pengaturan || {};
  let d = { mapel: '', kelas: '', tahun: s.tahun_pelajaran || '', tanggal: hariIniIso(), bab: [] };
  if (id) {
    root.innerHTML = htmlSkeleton(4);
    try { d = (await Api.ambil('paAmbil', { jenis: 'atp', id: id })).data.data; } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  }
  root.innerHTML = kepalaPa('Alur Tujuan Pembelajaran', 'Elemen dan CP terisi otomatis; materi pokok dan JP dari Pemetaan Materi; TP dibuat AI lalu Anda periksa.', 'atp') +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    fieldPa('at-mapel', 'Mata pelajaran', '<select class="pilih" id="at-mapel">' + htmlOpsiMapel(d.mapel) + '</select>') +
    fieldPa('at-kelas', 'Kelas', '<select class="pilih" id="at-kelas">' + opsiKelasPa(d.kelas) + '</select>') +
    fieldPa('at-tahun', 'Tahun pelajaran', '<input class="input" id="at-tahun" maxlength="9" value="' + esc(d.tahun) + '">') +
    fieldPa('at-tanggal', 'Tanggal tanda tangan', '<input class="input" type="date" id="at-tanggal" value="' + esc(d.tanggal) + '">') +
    '</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + tombolPa('at-ambil', 'btn-garis', 'map', 'Ambil dari Pemetaan Materi') + tombolPa('at-ai', 'btn-utama', 'sparkles', 'Buat TP dengan AI') + '</div></div></section>' +
    '<div id="at-bab"></div><p>' + tombolPa('at-tambah', 'btn-garis', 'plus', 'Tambah materi') + '</p>' + htmlAksiPa();
  const $ = function (k) { return root.querySelector('#at-' + k); };
  const wadah = $('bab');
  const elemen = function () { return $('mapel').value && $('kelas').value ? elemenCp(faseKelas($('kelas').value), $('mapel').value) : []; };

  function gambar() {
    const el = elemen();
    wadah.innerHTML = d.bab.length ? d.bab.map(function (b, i) {
      const inp = function (k, label, maks, tambahan) { return '<div class="field"><label>' + label + '</label><input class="input" data-k="' + k + '" maxlength="' + maks + '" value="' + esc(b[k] || '') + '"' + (tambahan || '') + '></div>'; };
      return '<section class="kartu bagian-form" data-i="' + i + '"><div class="kartu-isi"><div class="form-grid">' +
        inp('materi', 'Materi pokok (BAB)', 160) +
        '<div class="field"><label>Elemen CP</label><select class="pilih" data-k="elemen"><option value="">Pilih elemen</option>' + el.map(function (e) { return '<option' + (e.nama === b.elemen ? ' selected' : '') + '>' + esc(e.nama) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Semester</label><select class="pilih" data-k="smt"><option' + (b.smt === '1' ? ' selected' : '') + '>1</option><option' + (b.smt === '2' ? ' selected' : '') + '>2</option></select></div>' +
        inp('jp', 'Total JP BAB', 3, ' inputmode="numeric"') +
        '<div class="field penuh"><label>Tujuan pembelajaran (satu per baris)</label><textarea class="textarea" data-k="tp" rows="4" maxlength="1500">' + esc(b.tp || '') + '</textarea></div>' +
        inp('jp_tp', 'JP tiap TP <span class="opsional">(kosong = dibagi rata)</span>', 60, ' placeholder="' + esc(bagiJp(b.jp, barisTp(b.tp).length).join(', ')) + '"') +
        inp('ket', 'Keterangan', 100) +
        '</div><p style="margin:8px 0 0"><button type="button" class="btn btn-garis btn-kecil" data-buang>' + ikon('trash-2') + ' Hapus materi ini</button></p></div></section>';
    }).join('') : '<div class="kartu">' + htmlKosong('map', 'Belum ada materi', 'Pilih mata pelajaran dan kelas, lalu klik "Ambil dari Pemetaan Materi".') + '</div>';
    muatIkon();
  }

  let aksi = null;
  wadah.addEventListener('input', function (e) {
    const k = e.target.dataset.k, kartu = e.target.closest('[data-i]');
    if (!k || !kartu) return;
    const b = d.bab[Number(kartu.dataset.i)];
    b[k] = e.target.value;
    if (k === 'tp' || k === 'jp') kartu.querySelector('[data-k="jp_tp"]').placeholder = bagiJp(b.jp, barisTp(b.tp).length).join(', ');
  });
  wadah.addEventListener('change', function (e) {
    const k = e.target.dataset.k, kartu = e.target.closest('[data-i]');
    if (k && kartu) d.bab[Number(kartu.dataset.i)][k] = e.target.value;
  });
  wadah.addEventListener('click', function (e) {
    const b = e.target.closest('[data-buang]');
    if (!b) return;
    d.bab.splice(Number(b.closest('[data-i]').dataset.i), 1);
    gambar(); aksi.ubah();
  });
  $('mapel').addEventListener('change', gambar);
  $('kelas').addEventListener('change', gambar);
  $('tambah').addEventListener('click', function () { d.bab.push({ materi: '', elemen: '', smt: '1', jp: '', tp: '', jp_tp: '', ket: '', topik: [] }); gambar(); aksi.ubah(); });

  async function ambilPemetaan() {
    const mapel = $('mapel').value, kelas = $('kelas').value;
    if (!mapel || !kelas) { toast('Pilih mata pelajaran dan kelas.', 'galat'); return false; }
    if (!elemen().length) { toast('CP ' + mapel + ' tidak tersedia untuk kelas ini.', 'galat'); return false; }
    let baris;
    try { baris = saringPemetaan(await muatPemetaan(), mapel, kelas); } catch (err) { toast(err.message, 'galat'); return false; }
    if (!baris.length) { toast('Belum ada Pemetaan Materi untuk ' + mapel + ' kelas ' + kelas + '.', 'galat'); return false; }
    if (d.bab.length && !(await konfirmasi({ judul: 'Ambil ulang dari pemetaan?', pesan: 'Daftar materi disusun ulang. TP pada BAB yang namanya sama tetap disimpan.', ya: 'Ambil' }))) return false;
    const lama = d.bab;
    d.bab = babDariPemetaan(baris).map(function (b) {
      const x = lama.filter(function (y) { return y.materi === b.materi; })[0] || {};
      return { materi: b.materi, topik: b.topik, jp: b.jp || '', smt: x.smt || b.smt, elemen: x.elemen || (elemen().length === 1 ? elemen()[0].nama : ''), tp: x.tp || '', jp_tp: '', ket: x.ket || '' };
    });
    gambar(); aksi.ubah();
    if (d.bab.some(function (b) { return !b.jp; })) toast('Ada BAB tanpa JP di Pemetaan Materi. Isi kolom waktu di pemetaan atau isi "Total JP BAB".', 'info');
    return true;
  }
  $('ambil').addEventListener('click', ambilPemetaan);
  $('ai').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (!d.bab.length && !(await ambilPemetaan())) return;
    const mapel = $('mapel').value, kelas = $('kelas').value;
    if (!mapel || !kelas || !elemen().length) { toast('Pilih mata pelajaran dan kelas yang memiliki CP.', 'galat'); return; }
    if (d.bab.length > 20) { toast('Maksimal 20 BAB sekali proses.', 'galat'); return; }
    if (d.bab.some(function (b) { return b.tp; }) && !(await konfirmasi({ judul: 'Ganti TP?', pesan: 'TP yang sudah ada akan diganti dengan buatan AI.', ya: 'Ganti' }))) return;
    const kunci = normalMapel(mapel).indexOf('PAI') === 0 ? 'PAI' : normalMapel(mapel).indexOf('KKA') === 0 ? 'KKA' : normalMapel(mapel);
    const masukan = { mapel: mapel, kelas: kelas, fase: faseKelas(kelas), elemen: elemen().map(function (x) { return { nama: x.nama, cp: x.cp }; }),
      bab: d.bab.map(function (b) { return { materi: b.materi, topik: (b.topik || []).join('; '), jp: b.jp, semester: b.smt }; }),
      bank: (((BANK_TP[kelas] || {})[kunci]) || []).map(function (x) { return 'Smt ' + x[0] + ' | ' + x[1] + ' | ' + x[2]; }) };
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiAtp', { masukan: masukan }, { timeout: 150000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      h.data.bab.forEach(function (x) {
        const b = d.bab[x.no - 1];
        if (b) { b.tp = x.tp.join('\n'); b.elemen = x.elemen || b.elemen; b.jp_tp = ''; }
      });
      gambar(); aksi.ubah();
      toast('TP sudah dibuat. Periksa elemen dan TP sebelum menyimpan.', 'sukses');
    });
  });

  aksi = aksiPa({
    root: root, jenis: 'atp', id: id, dokumen: htmlDokumenAtp,
    ambil: function () { return { mapel: $('mapel').value, kelas: $('kelas').value, tahun: $('tahun').value.trim(), tanggal: $('tanggal').value, bab: d.bab }; },
    periksa: function (o) {
      if (!o.mapel || !o.kelas) return 'Pilih mata pelajaran dan kelas.';
      if (!elemenCp(faseKelas(o.kelas), o.mapel).length) return 'CP tidak tersedia untuk mata pelajaran dan kelas ini.';
      if (!o.bab.length) return 'Belum ada materi.';
      if (o.bab.some(function (b) { return !b.materi || !b.elemen; })) return 'Setiap materi harus punya nama BAB dan elemen CP.';
      return '';
    }
  });
  gambar();
}

// ---------- Halaman KKTP ----------

async function editorKktp(root, id) {
  const s = Aplikasi.pengaturan || {};
  let d = { atp_id: '', mapel: '', kelas: '', tahun: s.tahun_pelajaran || '', tanggal: hariIniIso(), smt: '1-2', bab: [] };
  let atp = [];
  root.innerHTML = htmlSkeleton(4);
  await muatCp();
  try {
    atp = (await Api.ambil('paDaftar', { jenis: 'atp' })).data.items;
    if (id) d = (await Api.ambil('paAmbil', { jenis: 'kktp', id: id })).data.data;
  } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  root.innerHTML = kepalaPa('Kriteria Ketuntasan Tujuan Pembelajaran', 'CP, TP, dan materi pokok mengikuti ATP. Isi nilai kompleksitas dan intake; Nilai = rata-rata keduanya.', 'kktp') +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    fieldPa('kk-atp', 'Sumber ATP', '<select class="pilih" id="kk-atp"><option value="">Pilih ATP</option>' + atp.map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === d.atp_id ? ' selected' : '') + '>' + esc(a.mapel + ' · Kelas ' + a.kelas + (a.tahun ? ' · ' + a.tahun : '')) + '</option>'; }).join('') + '</select>', true) +
    fieldPa('kk-smt', 'Semester', '<select class="pilih" id="kk-smt">' + ['1-2', '1', '2'].map(function (x) { return '<option' + (x === d.smt ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>') +
    fieldPa('kk-tanggal', 'Tanggal tanda tangan', '<input class="input" type="date" id="kk-tanggal" value="' + esc(d.tanggal) + '">') +
    fieldPa('kk-k', 'Isi semua kompleksitas', '<input class="input" type="number" min="0" max="100" id="kk-k">') +
    fieldPa('kk-i', 'Isi semua intake', '<input class="input" type="number" min="0" max="100" id="kk-i">') +
    '</div>' + (atp.length ? '' : '<p class="hint">Belum ada ATP tersimpan. Buat dan simpan ATP terlebih dahulu.</p>') +
    '<p style="margin:10px 0 0">' + tombolPa('kk-ulang', 'btn-garis', 'refresh-cw', 'Ambil ulang dari ATP') + '</p></div></section>' +
    '<div class="kartu" style="overflow-x:auto;padding:12px"><table style="width:100%;border-collapse:collapse;min-width:620px"><thead><tr style="text-align:left"><th style="padding:6px">Materi pokok dan TP</th><th style="padding:6px;width:120px">Kompleksitas</th><th style="padding:6px;width:120px">Intake</th><th style="padding:6px;width:60px">Nilai</th></tr></thead><tbody id="kk-isi"></tbody></table></div>' + htmlAksiPa();
  const $ = function (k) { return root.querySelector('#kk-' + k); };
  const tampil = function () { return d.bab.filter(function (b) { return d.smt === '1-2' || String(b.smt) === d.smt; }); };
  function gambar() {
    $('isi').innerHTML = d.bab.map(function (b, i) {
      if (tampil().indexOf(b) < 0) return '';
      const inp = function (k) { return '<td style="padding:6px;vertical-align:top"><input class="input" type="number" min="0" max="100" data-k="' + k + '" value="' + esc(b[k] || '') + '"></td>'; };
      return '<tr data-i="' + i + '" style="border-top:1px solid #e2e8f0"><td style="padding:6px"><strong>' + esc(b.materi) + '</strong><ul style="margin:4px 0 0;padding-left:18px">' + barisTp(b.tp).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></td>' +
        inp('k') + inp('i') + '<td style="padding:6px;vertical-align:top;font-weight:700">' + nilaiKktp(b) + '</td></tr>';
    }).join('') || '<tr><td colspan="4" style="padding:12px">Pilih sumber ATP.</td></tr>';
  }
  async function dariAtp() {
    const pilih = $('atp').value;
    if (!pilih) { toast('Pilih ATP.', 'galat'); return; }
    try {
      const a = (await Api.ambil('paAmbil', { jenis: 'atp', id: pilih })).data.data;
      const lama = d.atp_id === pilih || (d.mapel === a.mapel && d.kelas === a.kelas) ? d.bab : [];
      d.atp_id = pilih; d.mapel = a.mapel; d.kelas = a.kelas; d.tahun = a.tahun;
      d.bab = a.bab.map(function (b) {
        const x = lama.filter(function (y) { return y.materi === b.materi; })[0] || {};
        return { materi: b.materi, tp: b.tp, smt: b.smt, k: x.k || $('k').value, i: x.i || $('i').value };
      }).sort(function (x, y) { return x.materi.localeCompare(y.materi, 'id', { numeric: true }); });
      gambar();
    } catch (err) { toast(err.message, 'galat'); }
  }
  $('atp').addEventListener('change', dariAtp);
  $('ulang').addEventListener('click', dariAtp);
  $('smt').addEventListener('change', function () { d.smt = $('smt').value; gambar(); });
  ['k', 'i'].forEach(function (k) { $(k).addEventListener('input', function () { tampil().forEach(function (b) { b[k] = $(k).value; }); gambar(); }); });
  $('isi').addEventListener('input', function (e) {
    const tr = e.target.closest('[data-i]');
    if (!tr) return;
    const b = d.bab[Number(tr.dataset.i)];
    b[e.target.dataset.k] = e.target.value;
    tr.lastElementChild.textContent = nilaiKktp(b);
  });
  aksiPa({
    root: root, jenis: 'kktp', id: id, dokumen: htmlDokumenKktp,
    ambil: function () { return Object.assign({}, d, { smt: $('smt').value, tanggal: $('tanggal').value }); },
    periksa: function (o) {
      if (!o.bab.length) return 'Pilih sumber ATP.';
      if (o.bab.some(function (b) { return [b.k, b.i].some(function (x) { return x !== '' && x !== undefined && !(Number(x) >= 0 && Number(x) <= 100); }); })) return 'Nilai harus 0 sampai 100.';
      return '';
    }
  });
  gambar();
  muatIkon();
}

Halaman.cp = { judul: 'Generator CP', render: halamanCp };
Halaman.atp = {
  judul: 'Generator ATP',
  render: function (root, param) { return param ? editorAtp(root, param === 'baru' ? '' : param) : daftarPa(root, 'atp', 'Generator ATP', 'Alur Tujuan Pembelajaran per mata pelajaran dan kelas.'); }
};
Halaman.kktp = {
  judul: 'Generator KKTP',
  render: function (root, param) { return param ? editorKktp(root, param === 'baru' ? '' : param) : daftarPa(root, 'kktp', 'Generator KKTP', 'Kriteria Ketuntasan Tujuan Pembelajaran berdasarkan ATP.'); }
};
