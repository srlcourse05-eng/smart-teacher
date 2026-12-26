/* SMART TEACHER — Jurnal Mengajar Harian (Pembelajaran Mendalam): isian, isi otomatis dari RPM, rekap mingguan dan bulanan */

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const KOLOM_JURNAL = ['tanggal', 'mapel', 'kelas', 'materi', 'status', 'sumber_id', 'hadir', 'tidak_hadir'];
const ID_CATATAN_JURNAL = ['kegiatan_nyata', 'kendala', 'pengamatan', 'refleksi', 'tindak_lanjut'];
const KATEGORI_TERKAIT = [['lkm', 'LKM'], ['media', 'Media'], ['asesmen', 'Asesmen']];

const DIMENSI_JURNAL = ['Keimanan & Takwa', 'Kewargaan', 'Penalaran Kritis', 'Kreativitas', 'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'];
const POLA_DIMENSI = [/keimanan|ketakwaan|takwa/i, /kewarga/i, /penalaran/i, /kreativ/i, /kolaborasi|gotong/i, /mandiri/i, /sehat/i, /komunikasi/i];
const ROMAWI_KELAS = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV', '5': 'V', '6': 'VI' };
const FASE_JURNAL = { '1': 'A', '2': 'A', '3': 'B', '4': 'B', '5': 'C', '6': 'C' };
const HARI_JURNAL = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// Isian yang diambil dari RPM (diganti saat RPM atau pertemuan dipilih ulang).
const ISIAN_RPM = ['bab', 'materi', 'tujuan', 'memahami', 'mengaplikasi', 'merefleksi', 'asesmen_jenis', 'asesmen', 'digital', 'lingkungan', 'kemitraan'];

// ---------- Tanggal ----------

function tanggalAsli(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const t = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return t.getFullYear() === Number(m[1]) && t.getMonth() === Number(m[2]) - 1 && t.getDate() === Number(m[3]) ? t : null;
}

function hariTanggalPanjang(iso) {
  const t = tanggalAsli(iso);
  return t ? NAMA_HARI[t.getDay()] + ', ' + tanggalPanjang(iso) : '';
}

function hariIniJurnal() {
  const a = Aplikasi.dashboardAwal;
  return (a && /^\d{4}-\d{2}-\d{2}$/.test(a.hariIni || '') ? a.hariIni : '') || hariIniIso();
}

function persenHadir(hadir, tidak) {
  if (!/^\d+$/.test(String(hadir)) || !/^\d+$/.test(String(tidak))) return '';
  const total = Number(hadir) + Number(tidak);
  if (!total) return '';
  return (Math.round(Number(hadir) / total * 1000) / 10).toString().replace('.', ',') + '%';
}

// ---------- Fungsi bantu (tidak menyentuh DOM) ----------

function barisJurnal_(v) {
  return String(v === undefined || v === null ? '' : v).split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
}
function tanpaTanda_(x) { return x.replace(/^\s*(\d+[.)]|[-•*])\s*/, ''); }

// Memendekkan teks pada batas kalimat (atau kata) agar satu baris tabel tidak melebihi satu halaman.
function ringkasJurnal_(teks, maks) {
  const t = String(teks || '').trim();
  if (t.length <= maks) return t;
  const potong = t.slice(0, maks);
  const titik = Math.max(potong.lastIndexOf('. '), potong.lastIndexOf('.\n'));
  if (titik > maks * 0.5) return potong.slice(0, titik + 1);
  return potong.slice(0, potong.lastIndexOf(' ')) + ' …';
}

function semuaTeks_(v, hasil) {
  if (typeof v === 'string') hasil.push(v);
  else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { semuaTeks_(v[k], hasil); });
  return hasil;
}

// Mencari teks pengalaman belajar per pertemuan di isi RPM ("Materi: ..." lalu "== Kegiatan | menit").
function pertemuanDariRpm_(r) {
  const hasil = [];
  semuaTeks_(r, []).forEach(function (t) {
    if (!/(^|\n)==\s*/.test(t)) return;
    t.split(/(?=^Materi:)/m).forEach(function (bagian) {
      if (!/(^|\n)==\s*/.test(bagian)) return;
      const p = { materi: '', Memahami: [], Mengaplikasikan: [], Merefleksikan: [] };
      let fase = 'Memahami';
      barisJurnal_(bagian).forEach(function (b) {
        let m;
        if ((m = /^Materi:\s*(.*)$/i.exec(b))) { p.materi = m[1]; return; }
        if (/^==/.test(b)) { fase = /inti/i.test(b) ? 'Mengaplikasikan' : /penutup/i.test(b) ? 'Merefleksikan' : 'Memahami'; return; }
        if (/^--/.test(b)) return;
        let tahap = fase;
        if ((m = /^\((Memahami|Mengaplikasikan|Merefleksikan)\)\s*(.*)$/i.exec(b))) {
          tahap = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
          b = m[2];
        }
        b = tanpaTanda_(b);
        if (/\b(salam|berdoa|doa|presensi|mengabsen)\b/i.test(b)) return;
        p[tahap].push(b);
      });
      hasil.push(p);
    });
  });
  return hasil;
}

// Cadangan untuk RPM lama yang menyimpan langkah per bagian, bukan per pertemuan.
function pertemuanLama_(r) {
  const ambil = function (v) { return barisJurnal_(v).map(tanpaTanda_); };
  const p = { materi: '', Memahami: ambil(r.langkah_pendahuluan), Mengaplikasikan: ambil(r.langkah_inti), Merefleksikan: ambil(r.langkah_penutup) };
  return p.Memahami.length || p.Mengaplikasikan.length || p.Merefleksikan.length ? [p] : [];
}

function nilaiKunci_(r, pola) {
  const hasil = [];
  Object.keys(r).forEach(function (k) { if (pola.test(k)) semuaTeks_(r[k], hasil); });
  return hasil.join('\n');
}

// Menyusun isian jurnal dari satu RPM untuk pertemuan ke-n.
function isiDariRpm_(r, ke) {
  const baru = pertemuanDariRpm_(r);
  const semua = baru.length ? baru : pertemuanLama_(r);
  // "ke" boleh nomor pertemuan sebenarnya (mis. 3) untuk RPM yang memuat pertemuan 3 dan 4.
  const urut = daftarNomorRpm(r.nomor_pertemuan).indexOf(ke) + 1 || ke;
  const nomorAkhir = ke;
  ke = urut;
  const p = semua[ke - 1] || { materi: '', Memahami: [], Mengaplikasikan: [], Merefleksikan: [] };
  const jumlah = Math.max(semua.length, Number(r.jumlah_pertemuan) || 1);

  // Tujuan dibagi berurutan ke setiap pertemuan.
  const tp = barisJurnal_(r.tp).map(tanpaTanda_);
  const per = Math.max(1, Math.ceil(tp.length / jumlah));
  let tujuan = tp.slice((ke - 1) * per, ke * per);
  if (!tujuan.length) tujuan = tp.slice(-per);

  const teksDimensi = nilaiKunci_(r, /dimensi|profil|^dpl/i);
  const dimensi = DIMENSI_JURNAL.filter(function (d, i) { return POLA_DIMENSI[i].test(teksDimensi); });

  const bentuk = barisJurnal_(r.asesmen_formatif).filter(function (b) { return /^[-•*]/.test(b); }).map(tanpaTanda_);
  let asesmen = bentuk.length ? bentuk : barisJurnal_(r.asesmen_formatif).map(tanpaTanda_).filter(function (b) { return !/^(dilakukan|bentuk)/i.test(b); });
  asesmen = asesmen.slice(0, 3);
  const akhir = ke >= jumlah && !!String(r.asesmen_sumatif || '').trim();
  if (akhir) {
    const teknik = /Teknik:\s*(.+)/i.exec(String(r.asesmen_sumatif));
    if (teknik) asesmen.push('Sumatif: ' + teknik[1].trim());
  }
  const satuBaris = function (v, maks) { return ringkasJurnal_(barisJurnal_(v).map(tanpaTanda_).join('; '), maks); };

  return {
    bab: String(r.materi || ''),
    materi: ringkasJurnal_(p.materi || r.materi, 200),
    tujuan: ringkasJurnal_(tujuan.join('\n'), 400),
    memahami: ringkasJurnal_(p.Memahami.join(' '), 450),
    mengaplikasi: ringkasJurnal_(p.Mengaplikasikan.join(' '), 600),
    merefleksi: ringkasJurnal_(p.Merefleksikan.join(' '), 400),
    dimensi: dimensi,
    asesmen_jenis: akhir ? 'Formatif & Sumatif' : 'Formatif',
    asesmen: ringkasJurnal_(asesmen.join('\n'), 300),
    digital: satuBaris(r.digital, 160),
    lingkungan: satuBaris(nilaiKunci_(r, /lingkungan|budaya/i), 160),
    kemitraan: satuBaris(r.kemitraan, 160),
    jumlah_pertemuan: jumlah,
    pertemuan_ke: nomorAkhir,
    ada_kegiatan: semua.length >= ke
  };
}

function tanggalUtc_(iso) {
  const p = String(iso || '').split('-').map(Number);
  return p.length === 3 && p[0] ? new Date(Date.UTC(p[0], p[1] - 1, p[2])) : null;
}
function isoUtc_(d) { return d.toISOString().slice(0, 10); }
// Senin sampai Minggu dari tanggal yang dipilih.
function rentangMinggu_(iso) {
  const d = tanggalUtc_(iso);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const dari = isoUtc_(d);
  d.setUTCDate(d.getUTCDate() + 6);
  return { dari: dari, sampai: isoUtc_(d) };
}
// ---------- Dokumen cetak ----------

function cssJurnal() {
  return cssLkm({ tema: 'Biru Ceria', ukuran_huruf: 'Normal' }).replace(/body\{[^}]*\}/, 'body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.45}') +
    'table.data td,table.data th{border:1px solid #475569;padding:4px 7px;vertical-align:top}table.data th{background:#dbeafe;color:#1e3a8a}' +
    'td.c{text-align:center}td.k{width:30%;font-weight:bold;background:#eff6ff;color:#1e3a8a}p.kosong{color:#64748b;font-style:italic;margin:2px 0}';
}

function bagianJurnal(judul, teks) {
  const isi = String(teks || '').trim();
  return '<h2>' + esc(judul) + '</h2>' + (isi ? teksKeHtml(isi) : '<p class="kosong">-</p>');
}

// ---------- Dokumen cetak ----------

// Garis memakai border-collapse:separate supaya tidak hilang atau terpotong di pergantian halaman.
const CSS_JURNAL =
  '@page{size:A4 landscape;margin:9mm 11mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'body{margin:0;font-family:Calibri,Carlito,Arial,sans-serif;font-size:9.5pt;line-height:1.28;color:#1e293b}' +
  'section+section{break-before:page;page-break-before:always}' +
  '.judul{background:#1e3a5f;color:#fff;text-align:center;font-weight:bold;font-size:13pt;padding:6pt;margin-bottom:6pt}' +
  'table{width:calc(100% - 2px);border-collapse:separate;border-spacing:0;table-layout:fixed}' +
  'table.idn{margin-bottom:6pt;font-size:9pt}table.idn td{border-right:.75pt solid #cbd5e1;border-bottom:.75pt solid #cbd5e1;padding:1.5pt 6pt;vertical-align:top}' +
  'table.idn td:first-child{border-left:.75pt solid #cbd5e1}table.idn tr:first-child td{border-top:.75pt solid #cbd5e1}table.idn td.l{background:#f1f5f9;font-weight:bold}' +
  'table.jur thead{display:table-header-group}table.jur tr,table.jur tbody.akhir{break-inside:avoid;page-break-inside:avoid}' +
  'table.jur th,table.jur td{border-right:.75pt solid #94a3b8;border-bottom:.75pt solid #94a3b8;padding:4pt 5pt;vertical-align:top;overflow-wrap:break-word}' +
  'table.jur th:first-child,table.jur td:first-child{border-left:.75pt solid #94a3b8}' +
  'table.jur th{background:#1e3a5f;color:#fff;border-top:.75pt solid #94a3b8;text-align:center;vertical-align:middle;font-size:9.5pt}' +
  'table.jur tbody tr.genap td{background:#f8fafc}td.tengah{text-align:center;font-weight:bold}' +
  '.sub{font-weight:bold;color:#1e3a5f;margin-top:2pt}.tahap{margin-top:2pt}.tahap b,.dim{color:#0f766e}.titik{padding-left:8pt;text-indent:-8pt}' +
  'table.jur td.ttd,table.jur td.ttd:first-child{border:0;background:none;padding-top:10pt;font-size:9pt}table.t2 td{border:0!important;background:none!important;text-align:center;width:50%}';

function teksCetak_(v) { return esc(v).replace(/\r?\n/g, '<br>'); }
function butirCetak_(v) { return barisJurnal_(v).map(function (b) { return '<div class="titik">• ' + esc(tanpaTanda_(b)) + '</div>'; }).join(''); }

// Huruf diperkecil hanya untuk baris yang isinya sangat panjang, agar satu pertemuan tetap utuh dalam satu halaman.
function ukuranBaris_(d) {
  const lebar = function (teks, perBaris) { return barisJurnal_(teks).reduce(function (a, b) { return a + Math.ceil(b.length / perBaris); }, 0); };
  const pengalaman = lebar([d.materi, d.bab, d.memahami, d.mengaplikasi, d.merefleksi].join('\n'), 60);
  const catatan = lebar([d.ket_tidak_hadir, d.digital, d.lingkungan, d.kemitraan, d.refleksi, d.tindak_lanjut].join('\n'), 24) + 7;
  const n = Math.max(pengalaman, catatan, lebar(d.tujuan, 24));
  return n > 48 ? 7 : n > 42 ? 7.8 : n > 36 ? 8.2 : 8.6;
}

function barisTabelJurnal_(d, i) {
  const tgl = tanggalUtc_(d.tanggal);
  const hadir = String(d.hadir || ''), tidak = String(d.tidak_hadir || '');
  const total = hadir !== '' && tidak !== '' ? Number(hadir) + Number(tidak) : '....';
  const tahap = function (no, judul, isi) { return '<div class="tahap"><b>' + no + '. ' + judul + ':</b> ' + teksCetak_(isi) + '</div>'; };
  const kerangka = [['Digital', d.digital], ['Lingkungan', d.lingkungan], ['Kemitraan', d.kemitraan]]
    .filter(function (x) { return x[1]; }).map(function (x) { return '<div>' + x[0] + ': ' + teksCetak_(x[1]) + '</div>'; }).join('');
  // Jurnal lama belum punya tiga tahapan: kegiatan yang dulu ditulis tetap tercetak.
  const pengalaman = d.memahami || d.mengaplikasi || d.merefleksi
    ? tahap(1, 'Memahami (Berkesadaran)', d.memahami) + tahap(2, 'Mengaplikasi (Bermakna &amp; Menggembirakan)', d.mengaplikasi) + tahap(3, 'Merefleksi (Berkesadaran)', d.merefleksi)
    : '<div class="tahap">' + teksCetak_(ringkasJurnal_(d.kegiatan_nyata, 1500)) + '</div>';
  return '<tr class="' + (i % 2 ? 'genap' : '') + '" style="font-size:' + ukuranBaris_(d) + 'pt">' +
    '<td><b>' + (tgl ? NAMA_HARI[tgl.getUTCDay()] + ',<br>' + esc(tanggalIndo(d.tanggal)) : '-') + '</b><br><br><b>JP: ' + esc(d.jam_pelajaran || '-') + '</b></td>' +
    '<td class="tengah">' + esc((ROMAWI_KELAS[d.kelas] || d.kelas || '') + (d.rombel ? '-' + d.rombel : '')) + '</td>' +
    '<td>' + teksCetak_(ringkasJurnal_(d.tujuan, 500)) + '</td>' +
    '<td class="dim">' + (d.dimensi || []).map(function (x) { return '<div class="titik">• ' + esc(x) + '</div>'; }).join('') + '</td>' +
    '<td>' + (d.bab ? '<div><b>Bab: ' + esc(d.bab) + (d.pertemuan_ke ? ' · Pertemuan ke-' + esc(d.pertemuan_ke) : '') + '</b></div>' : '') +
    '<div><b>Materi Pokok: ' + esc(String(d.materi || '').replace(/^\s*Pertemuan\s*\d+\s*:\s*/i, '')) + '</b></div>' +
    pengalaman + '</td>' +
    '<td><div class="sub">' + esc(d.asesmen_jenis || 'Formatif') + ':</div>' + butirCetak_(d.asesmen) + '<div class="sub">Umpan Balik:</div>' + butirCetak_(d.umpan_balik) + '</td>' +
    '<td><b>Hadir: ' + esc(hadir === '' ? '....' : hadir) + '/' + total + ' siswa<br>Absen: ' + esc(d.ket_tidak_hadir || (tidak === '0' ? 'Nihil' : tidak ? tidak + ' siswa' : '....')) + '</b>' +
    '<div class="sub">Kerangka Pembelajaran:</div>' + kerangka +
    '<div class="sub">Refleksi &amp; Tindak Lanjut:</div><div>' + teksCetak_(ringkasJurnal_(d.refleksi, 500)) + '</div>' + (d.tindak_lanjut ? '<div>Tindak lanjut: ' + teksCetak_(ringkasJurnal_(d.tindak_lanjut, 350)) + '</div>' : '') + '</td></tr>';
}

// Satu bagian cetak untuk satu mata pelajaran dan kelas.
function bagianJurnal_(daftar, s, minggu) {
  const d0 = daftar[0];
  const unik = function (arr) { return arr.filter(function (x, i) { return x && arr.indexOf(x) === i; }); };
  const kelas = ROMAWI_KELAS[d0.kelas] || d0.kelas || '';
  const titik = '..........................................';
  const idn = function (a, b, c, d) { return '<tr><td class="l">' + a + '</td><td>: ' + esc(b || '-') + '</td><td class="l">' + c + '</td><td>: ' + esc(d || '-') + '</td></tr>'; };
  const bab = unik(daftar.map(function (d) { return d.bab; })).map(function (b) {
    const ke = unik(daftar.filter(function (d) { return d.bab === b; }).map(function (d) { return String(d.pertemuan_ke || ''); })).sort(function (x, y) { return x - y; });
    return b + (ke.length ? ' (pertemuan ke-' + ke.join(', ') + ')' : '');
  }).join('; ');
  const tahun = String(d0.tahun_pelajaran || s.tahun_pelajaran || '').replace('/', ' / ');
  const baris = daftar.map(barisTabelJurnal_);
  const ttd = '<tr><td class="ttd" colspan="7"><table class="t2"><tr>' +
    '<td>Mengetahui,<br>Kepala ' + esc(s.nama_sekolah || 'Sekolah') + '<br><br><br><br><b>' + esc(s.kepala_sekolah || titik) + '</b><br><b>NIP. ' + esc(s.nip_kepala || titik) + '</b></td>' +
    '<td>' + esc(s.kota_dokumen || '..................') + ', ' + (minggu ? esc(tanggalPanjang(minggu.sampaiSekolah)) : '.............................. ' + esc(String(d0.tanggal || '').slice(0, 4))) +
    '<br>Guru Kelas ' + esc(kelas) + ' / Guru Mata Pelajaran<br><br><br><br><b>' + esc(s.nama_guru || titik) + '</b><br><b>NIP. ' + esc(s.nip || titik) + '</b></td></tr></table></td></tr>';
  // Tanda tangan diikat dengan baris terakhir agar tidak terlempar sendirian ke halaman baru.
  const terakhir = baris.pop();

  return '<section><div class="judul">JURNAL MENGAJAR HARIAN GURU (PEMBELAJARAN MENDALAM)</div>' +
    '<table class="idn"><colgroup><col style="width:17%"><col style="width:35.4%"><col style="width:13.2%"><col style="width:34.4%"></colgroup>' +
    idn('Nama Satuan Pendidikan', s.nama_sekolah, 'Fase / Kelas', 'Fase ' + (FASE_JURNAL[d0.kelas] || '-') + ' / Kelas ' + kelas + ' (SD)') +
    idn('Nama Guru', s.nama_guru, 'Semester', d0.semester || s.semester) +
    idn('Mata Pelajaran', d0.mapel, 'Tahun Ajaran', tahun) +
    (minggu ? idn('Rekap Minggu', tanggalPanjang(minggu.dari) + ' – ' + tanggalPanjang(minggu.sampaiSekolah), 'Bab / Pertemuan', bab) : '') + '</table>' +
    '<table class="jur"><colgroup>' + [9.4, 5.2, 13.7, 10.9, 30.6, 14.6, 15.6].map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup>' +
    '<thead><tr><th>Hari / Tanggal<br>&amp; Jam Ke-</th><th>Kelas</th><th>Tujuan Pembelajaran<br>(TP)</th><th>Dimensi Profil<br>Lulusan</th>' +
    '<th>Pengalaman &amp; Prinsip Pembelajaran<br>(Memahami, Mengaplikasi, Merefleksi)</th><th>Asesmen &amp;<br>Umpan Balik</th><th>Kehadiran, Kerangka &amp;<br>Refleksi Guru</th></tr></thead>' +
    '<tbody>' + baris.join('') + '</tbody><tbody class="akhir">' + terakhir + ttd + '</tbody></table></section>';
}

// Mengukur hasil cetak (A4 lanskap) lalu mengecilkan huruf baris yang terlalu tinggi, sehingga baris pertama
// selalu muat di bawah judul (tidak ada halaman yang hanya berisi judul) dan tidak ada baris yang terbelah.
function paskanJurnal_(html) {
  const bingkai = document.createElement('iframe');
  bingkai.setAttribute('aria-hidden', 'true');
  bingkai.style.cssText = 'position:absolute;left:-10000px;top:0;width:275mm;height:200mm;border:0;visibility:hidden';
  document.body.appendChild(bingkai);
  try {
    const dok = bingkai.contentDocument;
    dok.open(); dok.write(html); dok.close();
    const PX = 96 / 25.4, HALAMAN = (210 - 18) * PX, MUAT = HALAMAN * 0.95;   // cadangan 5% untuk beda printer
    const tinggi = function (el) { return el.getBoundingClientRect().height; };
    Array.prototype.forEach.call(dok.querySelectorAll('section'), function (bagian) {
      const tabel = bagian.querySelector('table.jur'), kepala = tinggi(tabel.tHead);
      const atas = tabel.getBoundingClientRect().top - bagian.getBoundingClientRect().top;
      const akhir = tabel.querySelector('tbody.akhir'), ttd = akhir.querySelector('td.ttd').parentNode;
      const baris = Array.prototype.filter.call(tabel.querySelectorAll('tbody > tr'), function (tr) { return tr.parentNode.parentNode === tabel && tr !== ttd; });
      baris.forEach(function (tr, i) {
        const batas = function () { return MUAT - kepala - (i === 0 ? atas : 0) - (i === baris.length - 1 ? tinggi(ttd) : 0); };
        let ukuran = parseFloat(tr.style.fontSize) || 8.6;
        while (tinggi(tr) > batas() && ukuran > 6) { ukuran -= 0.2; tr.style.fontSize = ukuran.toFixed(1) + 'pt'; }
      });
      // Bila tetap tidak muat bersama, tanda tangan dilepas dari baris terakhir.
      if (tinggi(akhir) + kepala + (baris.length === 1 ? atas : 0) > HALAMAN) akhir.className = '';
    });
    return '<!DOCTYPE html>' + dok.documentElement.outerHTML;
  } finally {
    bingkai.remove();
  }
}

function bungkusJurnal_(isi) {
  return paskanJurnal_('<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Jurnal Mengajar</title><style>' + CSS_JURNAL + '</style></head><body>' + isi + '</body></html>');
}

// Dipakai juga oleh Arsip untuk mencetak satu jurnal.
function htmlDokumenJurnal(d, s) { return bungkusJurnal_(bagianJurnal_([d], s || {}, null)); }

// Rekap mingguan: tiap mata pelajaran + kelas mendapat halaman sendiri.
function htmlRekapMingguJurnal(daftar, s, rentang) {
  const kelompok = {};
  daftar.slice().sort(function (a, b) {
    return (a.tanggal + String(a.jam_pelajaran || '')).localeCompare(b.tanggal + String(b.jam_pelajaran || ''), 'id', { numeric: true });
  }).forEach(function (d) {
    const k = String(d.mapel || '').toLowerCase() + '|' + d.kelas;
    (kelompok[k] = kelompok[k] || []).push(d);
  });
  const sabtu = tanggalUtc_(rentang.dari); sabtu.setUTCDate(sabtu.getUTCDate() + 5);
  return bungkusJurnal_(Object.keys(kelompok).sort().map(function (k) {
    const terakhir = kelompok[k][kelompok[k].length - 1].tanggal;
    const akhir = terakhir > isoUtc_(sabtu) ? terakhir : isoUtc_(sabtu);
    return bagianJurnal_(kelompok[k], s || {}, { dari: rentang.dari, sampaiSekolah: akhir });
  }).join(''));
}

// Rekap bulanan dari data jurnal yang tersimpan. Hanya menghitung angka yang memang diisi guru.
function htmlRekapJurnal(items, bulan, s) {
  s = s || {};
  const m = /^(\d{4})-(\d{2})$/.exec(bulan || '');
  const nama = m ? BULAN_PANJANG[Number(m[2]) - 1] + ' ' + m[1] : '';
  const daftar = items.filter(function (x) { return x.tanggal && x.tanggal.slice(0, 7) === bulan; }).sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : a.tanggal > b.tanggal ? 1 : 0; });
  const per = {};
  daftar.forEach(function (x) { const k = (x.mapel || '-') + '|' + (x.kelas || '-'); per[k] = (per[k] || 0) + 1; });
  let h = 0, t = 0, lengkap = 0;
  daftar.forEach(function (x) { if (/^\d+$/.test(String(x.hadir)) && /^\d+$/.test(String(x.tidak_hadir))) { h += Number(x.hadir); t += Number(x.tidak_hadir); lengkap++; } });
  const rata = persenHadir(h, t);
  const final = daftar.filter(function (x) { return x.status === 'Final'; }).length;
  const body = htmlKopSekolah(s) + '<h1>REKAP JURNAL PEMBELAJARAN<br>' + esc(nama.toUpperCase()) + '</h1>' +
    '<table class="data"><tr><td class="k">Jumlah jurnal</td><td>' + daftar.length + ' (Final ' + final + ', Draft ' + (daftar.length - final) + ')</td></tr>' +
    '<tr><td class="k">Rata-rata kehadiran murid</td><td>' + esc(rata || '-') + (rata ? ' (dari ' + lengkap + ' jurnal yang kehadirannya terisi)' : '') + '</td></tr></table>' +
    '<h2>Jumlah pertemuan per mata pelajaran</h2>' +
    (Object.keys(per).length ? '<table class="data"><tr><th>Mata pelajaran</th><th>Kelas</th><th>Pertemuan</th></tr>' + Object.keys(per).sort().map(function (k) { const p = k.split('|'); return '<tr><td>' + esc(p[0]) + '</td><td class="c">' + esc(p[1]) + '</td><td class="c">' + per[k] + '</td></tr>'; }).join('') + '</table>' : '<p class="kosong">Belum ada jurnal pada bulan ini.</p>') +
    '<h2>Daftar jurnal</h2>' +
    (daftar.length ? '<table class="data"><tr><th>No</th><th>Tanggal</th><th>Mata pelajaran</th><th>Kelas</th><th>Materi</th><th>Hadir</th><th>Tidak hadir</th><th>Status</th></tr>' +
      daftar.map(function (x, i) { return '<tr><td class="c">' + (i + 1) + '</td><td>' + esc(tanggalIndo(x.tanggal)) + '</td><td>' + esc(x.mapel) + '</td><td class="c">' + esc(x.kelas) + '</td><td>' + esc(x.materi || '') + '</td><td class="c">' + esc(x.hadir === '' || x.hadir === undefined ? '-' : x.hadir) + '</td><td class="c">' + esc(x.tidak_hadir === '' || x.tidak_hadir === undefined ? '-' : x.tidak_hadir) + '</td><td class="c">' + esc(x.status) + '</td></tr>'; }).join('') + '</table>' : '<p class="kosong">-</p>') +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah<div class="ruang"></div><b><u>' + esc(s.kepala_sekolah || '..............................') + '</u></b></td>' +
    '<td>' + esc(s.kota_dokumen ? s.kota_dokumen + ', ' : '') + '..............................<br>Guru<div class="ruang"></div><b><u>' + esc(s.nama_guru || '..............................') + '</u></b></td></tr></table>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Rekap jurnal</title><style>' + CSS_DOKUMEN + cssJurnal() + '</style></head><body>' + body + '</body></html>';
}

function barisKeJurnal_(row) {
  let isi = {};
  try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
  const d = Object.assign({}, isi);
  KOLOM_JURNAL.forEach(function (k) { d[k] = row[k]; });
  d.id = row.id;
  return d;
}

// ---------- Editor ----------

function htmlTerkait(daftar, terpilih, adaRpm) {
  const ada = {};
  const semua = daftar.slice();
  semua.forEach(function (x) { ada[x.id] = true; });
  terpilih.forEach(function (x) { if (!ada[x.id]) semua.push({ k: x.k, id: x.id, judul: x.judul, luar: true }); });
  if (!semua.length) return '<p class="hint">' + (adaRpm ? 'RPM ini belum punya LKM, media, atau asesmen.' : 'Pilih RPM sumber untuk melihat LKM, media, dan asesmen turunannya.') + '</p>';
  const pilih = {};
  terpilih.forEach(function (x) { pilih[x.id] = true; });
  return '<div class="kelompok-centang">' + semua.map(function (x) {
    return '<label class="centang"><input type="checkbox" data-id="' + esc(x.id) + '" data-k="' + esc(x.k) + '" data-judul="' + esc(x.judul) + '"' + (pilih[x.id] ? ' checked' : '') + '> <span>' + esc(x.k + ': ' + x.judul) + (x.luar ? ' (tidak tertaut RPM ini)' : '') + '</span></label>';
  }).join('') + '</div>';
}

async function editorJurnal(root, param, rpmAwal) {
  let id = param === 'baru' ? '' : param;
  const s = Aplikasi.pengaturan || {};
  let d, daftarRpm = [], rpm = null, tersedia = [], terkait = [];
  let dirty = false;
  root.innerHTML = htmlSkeleton(6);
  try {
    daftarRpm = (await Api.ambil('list', { kategori: 'rpm' })).data.items;
    d = id ? barisKeJurnal_((await Api.ambil('get', { kategori: 'jurnal', id: id })).data)
      : { status: 'Draft', tanggal: hariIniJurnal(), semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', sumber_id: '', dimensi: [], asesmen_jenis: 'Formatif', pertemuan_ke: '1' };
  } catch (err) {
    root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/jurnal">Kembali ke daftar jurnal</a></p></div>';
    muatIkon();
    return;
  }
  terkait = Array.isArray(d.dokumen_terkait) ? d.dokumen_terkait.filter(function (x) { return x && x.id; }) : [];
  if (d.sumber_id && !daftarRpm.some(function (r) { return r.id === d.sumber_id; })) {
    d.sumber_id = '';
    toast('RPM sumber jurnal ini sudah dihapus. Jurnal tetap dapat diedit tanpa RPM.', 'info');
  }

  const nilai = function (k) { return d[k] === undefined || d[k] === null ? '' : String(d[k]); };
  const bungkus = function (k, label, isi, o) {
    return '<div class="field' + (o.penuh ? ' penuh' : '') + '"><label for="j-' + k + '">' + label + '</label>' + isi +
      (o.hint ? '<p class="hint">' + o.hint + '</p>' : '') + '<p class="galat-field" id="gj-' + k + '" hidden></p></div>';
  };
  const teks = function (k, label, o) {
    o = o || {};
    return bungkus(k, label, '<input class="input" id="j-' + k + '" type="' + (o.tipe || 'text') + '" maxlength="' + (o.maks || 200) + '"' + (o.tipe === 'number' ? ' min="0" max="999"' : '') +
      ' placeholder="' + esc(o.contoh || '') + '" value="' + esc(nilai(k)) + '">', o);
  };
  const area = function (k, label, maks, o) {
    o = o || {};
    return bungkus(k, label, '<textarea class="textarea" id="j-' + k + '" rows="' + (o.baris || 3) + '" maxlength="' + maks + '" placeholder="' + esc(o.contoh || '') + '">' + esc(nilai(k)) + '</textarea>',
      Object.assign({ penuh: true }, o));
  };
  const pilih = function (k, label, daftar, o) {
    return bungkus(k, label, '<select class="pilih" id="j-' + k + '">' + daftar.map(function (x) {
      const v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x || 'Pilih';
      return '<option value="' + esc(v) + '"' + (nilai(k) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') + '</select>', o || {});
  };
  const bagian = function (ikonNama, judul, ket, isi) {
    return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(ikonNama) + '</div><div><h3>' + judul + '</h3><p>' + ket + '</p></div></div></div><div class="kartu-isi"><div class="form-grid">' + isi + '</div></div></section>';
  };

  const opsiRpm = [['', 'Tanpa RPM (isi manual)']].concat(daftarRpm.map(function (r) { return [r.id, r.judul + ' · Kelas ' + r.kelas]; }));
  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/jurnal" class="kecil" style="text-decoration:none">← Daftar jurnal</a><h1>' + (id ? 'Edit jurnal' : 'Isi jurnal') + '</h1>' +
    '<p>Pilih RPM dan pertemuan ke berapa: tujuan, dimensi, kegiatan, asesmen, dan kerangka terisi otomatis. Kehadiran dan refleksi diisi sesuai kejadian di kelas.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<form id="form-jurnal" novalidate>' +
    bagian('file-text', 'Sumber RPM', 'Isian di bawah mengikuti RPM dan pertemuan yang dipilih.',
      pilih('sumber_id', 'RPM', opsiRpm, { penuh: true }) + teks('pertemuan_ke', 'Pertemuan ke', { tipe: 'number' }) +
      '<div class="field"><label>&nbsp;</label><button type="button" class="btn btn-garis" id="j-isi-ulang">' + ikon('refresh-cw') + ' Isi ulang dari RPM</button></div>') +
    bagian('calendar-days', 'Hari, Kelas, dan Materi', 'Identitas baris jurnal.',
      teks('tanggal', 'Tanggal', { tipe: 'date' }) + teks('jam_pelajaran', 'Jam ke- (JP)', { contoh: '1-3', maks: 60 }) +
      bungkus('mapel', 'Mata pelajaran', '<select class="pilih" id="j-mapel">' + htmlOpsiMapel(nilai('mapel')) + '</select>', {}) + pilih('kelas', 'Kelas', ['', '1', '2', '3', '4', '5', '6']) +
      teks('rombel', 'Rombel (opsional)', { contoh: 'A', maks: 5 }) + pilih('semester', 'Semester', ['', 'Ganjil', 'Genap']) +
      teks('tahun_pelajaran', 'Tahun ajaran', { contoh: '2026/2027', maks: 9 }) + teks('bab', 'Bab', { contoh: 'Daerahku dan Kekayaan Alamnya' }) +
      teks('materi', 'Materi pokok', { penuh: true })) +
    bagian('target', 'Tujuan Pembelajaran dan Dimensi Profil Lulusan', 'Dimensi yang dicentang akan tercetak.',
      area('tujuan', 'Tujuan pembelajaran (TP)', 400) +
      '<div class="field penuh"><label>Dimensi profil lulusan</label><div class="kelompok-centang" id="j-dimensi">' + DIMENSI_JURNAL.map(function (x) {
        return '<label class="centang"><input type="checkbox" value="' + esc(x) + '"' + ((d.dimensi || []).indexOf(x) >= 0 ? ' checked' : '') + '> <span>' + esc(x) + '</span></label>';
      }).join('') + '</div></div>') +
    bagian('list-checks', 'Pengalaman & Prinsip Pembelajaran', 'Sesuaikan bila pelaksanaan berbeda dari rencana.',
      area('memahami', '1. Memahami (Berkesadaran)', 450) + area('mengaplikasi', '2. Mengaplikasi (Bermakna & Menggembirakan)', 600, { baris: 4 }) + area('merefleksi', '3. Merefleksi (Berkesadaran)', 400)) +
    bagian('clipboard-check', 'Asesmen & Umpan Balik', 'Satu butir per baris.',
      pilih('asesmen_jenis', 'Jenis asesmen', ['Formatif', 'Sumatif', 'Formatif & Sumatif'], { penuh: true }) +
      area('asesmen', 'Bentuk asesmen', 300) + area('umpan_balik', 'Umpan balik', 250, { contoh: 'Penguatan langsung pada kelompok ...' })) +
    bagian('notebook-pen', 'Kehadiran, Kerangka & Refleksi Guru', 'Bagian ini catatan nyata Anda; tidak diisi otomatis kecuali kerangka.',
      teks('hadir', 'Jumlah hadir', { tipe: 'number' }) + teks('tidak_hadir', 'Jumlah tidak hadir', { tipe: 'number' }) +
      teks('ket_tidak_hadir', 'Keterangan absen', { penuh: true, maks: 100, contoh: 'Sakit: 1 (nama). Kosongkan bila nihil.' }) +
      area('digital', 'Kerangka: Digital', 160, { baris: 2 }) + area('lingkungan', 'Kerangka: Lingkungan belajar', 160, { baris: 2 }) + area('kemitraan', 'Kerangka: Kemitraan', 160, { baris: 2 }) +
      area('refleksi', 'Refleksi guru', 350) + area('tindak_lanjut', 'Tindak lanjut', 250) +
      area('kendala', 'Kendala (untuk Laporan, tidak dicetak di jurnal harian)', 1500, { baris: 2 }) +
      area('pengamatan', 'Hasil pengamatan (tidak dicetak)', 1500, { baris: 2 }) +
      '<div class="field penuh"><button type="button" class="btn btn-garis btn-kecil" id="j-ai">' + ikon('sparkles') + ' Rapikan catatan saya</button> ' +
      '<button type="button" class="btn btn-garis btn-kecil" id="j-ai-refleksi">' + ikon('sparkles') + ' Bantu susun refleksi dan tindak lanjut</button></div>' +
      pilih('status', 'Status', ['Draft', 'Final'], { penuh: true })) +
    '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('link') + '</div><div><h3>Dokumen Terkait</h3><p>Tandai LKM, media, atau asesmen yang digunakan pada pertemuan ini.</p></div></div></div><div class="kartu-isi" id="daftar-terkait"></div></section>' +
    '<div class="aksi-form"><a class="btn btn-garis" href="#/jurnal">Kembali</a>' +
    '<button type="button" class="btn btn-garis" id="j-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="j-cetak">' + ikon('printer') + ' Cetak / Simpan PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="j-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="j-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="j-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const form = root.querySelector('#form-jurnal');
  const $j = function (k) { return root.querySelector('#j-' + k); };
  const semuaId = ['sumber_id', 'pertemuan_ke', 'tanggal', 'jam_pelajaran', 'mapel', 'kelas', 'rombel', 'semester', 'tahun_pelajaran', 'bab', 'materi', 'tujuan', 'memahami', 'mengaplikasi', 'merefleksi',
    'asesmen_jenis', 'asesmen', 'umpan_balik', 'hadir', 'tidak_hadir', 'ket_tidak_hadir', 'digital', 'lingkungan', 'kemitraan', 'refleksi', 'tindak_lanjut', 'kendala', 'pengamatan', 'status'];

  function tandaiUbah() { dirty = true; const c = root.querySelector('#status-simpan'); c.textContent = 'Belum disimpan'; c.classList.add('kuning'); }
  Aplikasi.tahan = function () { return dirty; };
  form.addEventListener('input', tandaiUbah);
  form.addEventListener('change', tandaiUbah);

  function ambilNilai() {
    const o = {};
    semuaId.forEach(function (k) { o[k] = $j(k).value.trim(); });
    o.dimensi = Array.prototype.map.call(root.querySelectorAll('#j-dimensi input:checked'), function (c) { return c.value; });
    o.dokumen_terkait = terkait.slice();
    return o;
  }

  jagaPilihanMapel($j('mapel'));
  pasangPetaDokumen({ sebelum: $j('bab').closest('.field'), mapel: $j('mapel'), kelas: $j('kelas'), isi: function (r) {
    isiIsian($j('bab'), r.bab);
    isiIsian($j('materi'), r.topik);
    if (Number(r.jp) && !$j('jam_pelajaran').value.trim()) isiIsian($j('jam_pelajaran'), Number(r.jp) > 1 ? '1-' + r.jp : '1');
  } });

  const wadahTerkait = root.querySelector('#daftar-terkait');
  function gambarTerkait() { wadahTerkait.innerHTML = htmlTerkait(tersedia, terkait, !!$j('sumber_id').value); }
  async function muatTerkait(rid) {
    const hasil = [];
    if (rid) {
      for (let i = 0; i < KATEGORI_TERKAIT.length; i++) {
        const h = await Api.panggil('list', { kategori: KATEGORI_TERKAIT[i][0] });
        if (h.ok) h.data.items.forEach(function (x) { if (x.sumber_id === rid) hasil.push({ k: KATEGORI_TERKAIT[i][1], id: x.id, judul: x.judul }); });
      }
    }
    if ($j('sumber_id').value === rid) { tersedia = hasil; gambarTerkait(); }
  }
  wadahTerkait.addEventListener('change', function (e) {
    const c = e.target.closest('input[type="checkbox"]');
    if (!c) return;
    terkait = terkait.filter(function (x) { return x.id !== c.dataset.id; });
    if (c.checked) terkait.push({ k: c.dataset.k, id: c.dataset.id, judul: c.dataset.judul });
  });
  gambarTerkait();
  muatTerkait($j('sumber_id').value);

  async function muatRpm(rid) {
    if (!rid) { rpm = null; return; }
    if (rpm && rpm.id === rid) return;
    const row = (await Api.ambil('get', { kategori: 'rpm', id: rid })).data;
    let isi = {};
    try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
    rpm = Object.assign({}, isi, row);
    delete rpm.data_json;
  }

  // timpa = true mengganti isian yang sudah ada dengan data RPM.
  async function isiOtomatis(timpa) {
    const rid = $j('sumber_id').value;
    if (!rid) return;
    try {
      await muatRpm(rid);
      const ke = Math.max(1, Number($j('pertemuan_ke').value) || 1);
      const h = isiDariRpm_(rpm, ke);
      ['mapel', 'kelas', 'semester', 'tahun_pelajaran'].forEach(function (k) { if (rpm[k]) $j(k).value = rpm[k]; });
      ISIAN_RPM.forEach(function (k) { if (timpa || !$j(k).value.trim()) $j(k).value = h[k]; });
      root.querySelectorAll('#j-dimensi input').forEach(function (c) { c.checked = h.dimensi.indexOf(c.value) >= 0; });
      const jp = jpDariAlokasi(rpm.alokasi_waktu);
      if (jp && !$j('jam_pelajaran').value.trim()) $j('jam_pelajaran').value = jp > 1 ? '1-' + jp : '1';
      tandaiUbah();
      if (!h.ada_kegiatan) toast('RPM ini belum memiliki pengalaman belajar untuk pertemuan ke-' + ke + '. Isi kegiatannya manual atau lengkapi RPM.', 'info');
      else toast('Terisi dari RPM, pertemuan ke-' + ke + '. Periksa sebelum menyimpan.', 'sukses');
    } catch (err) { toast(err.message, 'galat'); }
  }

  // Pertemuan berikutnya = jumlah jurnal yang sudah memakai RPM itu + 1.
  async function sarankanPertemuan() {
    try {
      const rid = $j('sumber_id').value;
      const items = (await Api.ambil('list', { kategori: 'jurnal' })).data.items;
      const urut = items.filter(function (x) { return x.sumber_id === rid && x.id !== id; }).length + 1;
      await muatRpm(rid);
      $j('pertemuan_ke').value = nomorPertemuanRpm(rpm, urut);
    } catch (e) { /* biarkan angka yang ada */ }
  }

  async function timpaDenganIzin() {
    const ada = ['tujuan', 'memahami', 'mengaplikasi', 'merefleksi'].some(function (k) { return $j(k).value.trim(); });
    if (ada && !(await konfirmasi({ judul: 'Isi ulang dari RPM?', pesan: 'Materi, tujuan, dimensi, kegiatan, asesmen, dan kerangka akan diganti. Kehadiran dan refleksi tetap.', ya: 'Ganti' }))) return;
    await isiOtomatis(true);
  }
  $j('sumber_id').addEventListener('change', async function () { terkait = []; tersedia = []; gambarTerkait(); muatTerkait($j('sumber_id').value); if (!$j('sumber_id').value) return; await sarankanPertemuan(); await timpaDenganIzin(); });
  $j('pertemuan_ke').addEventListener('change', function () { if ($j('sumber_id').value) timpaDenganIzin(); });
  root.querySelector('#j-isi-ulang').addEventListener('click', function () {
    if (!$j('sumber_id').value) { toast('Pilih RPM terlebih dahulu.', 'info'); return; }
    timpaDenganIzin();
  });

  if (!id && rpmAwal && daftarRpm.some(function (r) { return r.id === rpmAwal; })) {
    $j('sumber_id').value = rpmAwal;
    await sarankanPertemuan();
    await isiOtomatis(true);
    muatTerkait(rpmAwal);
  }

  function validasi(o) {
    const g = {};
    if (!o.tanggal) g.tanggal = 'Tanggal wajib diisi.';
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Materi pokok wajib diisi.';
    ['hadir', 'tidak_hadir'].forEach(function (k) {
      if (o[k] && !/^\d{1,3}$/.test(o[k])) g[k] = 'Isi angka bulat.';
      else if (o.status === 'Final' && o[k] === '') g[k] = 'Wajib diisi untuk jurnal Final.';
    });
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!(o.memahami || o.mengaplikasi || o.merefleksi || d.kegiatan_nyata)) g.memahami = 'Isi pengalaman belajar untuk jurnal Final.';
      if (!o.tahun_pelajaran) g.tahun_pelajaran = 'Tahun ajaran wajib diisi untuk jurnal Final.';
      if (!o.semester) g.semester = 'Pilih semester untuk jurnal Final.';
      if (o.tanggal > hariIniJurnal()) g.tanggal = 'Jurnal Final tidak boleh bertanggal setelah hari ini.';
    }
    semuaId.forEach(function (k) {
      const el = root.querySelector('#gj-' + k);
      if (el) { el.textContent = g[k] || ''; el.hidden = !g[k]; }
      $j(k).setAttribute('aria-invalid', g[k] ? 'true' : 'false');
    });
    const salah = Object.keys(g)[0];
    if (salah) { toast('Periksa kembali isian yang ditandai.', 'galat'); $j(salah).focus(); return false; }
    return true;
  }

  async function simpan() {
    const o = ambilNilai();
    if (!validasi(o)) return false;
    // Kunci lain dari jurnal lama (mis. kegiatan_nyata, pengamatan) tetap dipertahankan.
    const isi = Object.assign({}, d, o, { versi: 2 });
    KOLOM_JURNAL.concat(['id']).forEach(function (k) { delete isi[k]; });
    const data = { data_json: JSON.stringify(isi) };
    KOLOM_JURNAL.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#j-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'jurnal', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/jurnal/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'jurnal', id: id, data: data });
      }
      d = Object.assign({}, isi, o, { id: id });
      dirty = false;
      const c = root.querySelector('#status-simpan'); c.textContent = 'Tersimpan'; c.classList.remove('kuning');
      toast(h.pesan, 'sukses');
      return true;
    } catch (err) { toast(err.message, 'galat'); return false; } finally { tombol.disabled = false; }
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#j-pratinjau').addEventListener('click', function () { pratinjauDokumen('Pratinjau jurnal', htmlDokumenJurnal(ambilNilai(), Aplikasi.pengaturan)); });
  root.querySelector('#j-cetak').addEventListener('click', function () { cetakHtml(htmlDokumenJurnal(ambilNilai(), Aplikasi.pengaturan)); });
  if (id) {
    root.querySelector('#j-gandakan').addEventListener('click', async function (e) {
      const tombol = e.currentTarget;
      if (dirty && !(await simpan())) return;
      await denganLoading(tombol, async function () {
        try {
          const h = await Api.ambil('duplicate', { kategori: 'jurnal', id: id });
          toast(h.pesan + ' Ubah tanggal, pertemuan, dan kehadirannya.', 'sukses');
          dirty = false;
          location.hash = '#/jurnal/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#j-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('jurnal', id, 'jurnal ini')) { dirty = false; location.hash = '#/jurnal'; }
    });
  }
  // AI hanya bekerja dari catatan guru.
  async function jalankanAi(tombol, tugas, catatan) {
    const o = ambilNilai();
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiJurnal', { tugas: tugas, masukan: { mapel: o.mapel, kelas: o.kelas, materi: o.materi, tujuan: o.tujuan, catatan: catatan } }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      Object.keys(h.data).forEach(function (k) {
        if (h.data[k] && $j(k)) $j(k).value = h.data[k].slice(0, $j(k).maxLength);
      });
      tandaiUbah();
      toast('Teks dari AI sudah masuk. Periksa kesesuaiannya dengan kejadian di kelas.', 'sukses');
    });
  }
  root.querySelector('#j-ai').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const catatan = { kendala: o.kendala, pengamatan: o.pengamatan, refleksi: o.refleksi, tindak_lanjut: o.tindak_lanjut };
    if (!Object.keys(catatan).some(function (k) { return catatan[k]; })) { toast('Tulis dulu catatan refleksi, kendala, atau pengamatan.', 'info'); return; }
    if (!(await konfirmasi({ judul: 'Rapikan catatan?', pesan: 'Catatan Anda akan diganti dengan versi yang dirapikan AI.', ya: 'Rapikan' }))) return;
    await jalankanAi(tombol, 'rapikan', catatan);
  });
  root.querySelector('#j-ai-refleksi').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    if (!o.kendala && !o.pengamatan) { toast('Tulis dulu kendala atau hasil pengamatan sebagai dasar refleksi.', 'info'); return; }
    if ((o.refleksi || o.tindak_lanjut) && !(await konfirmasi({ judul: 'Ganti refleksi?', pesan: 'Refleksi dan tindak lanjut Anda akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await jalankanAi(tombol, 'refleksi', { kendala: o.kendala, pengamatan: o.pengamatan });
  });
}

// ---------- Rekap mingguan ----------

function pasangRekapJurnal_(wadah) {
  wadah.innerHTML =
    '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('printer') + '</div><div><h3>Cetak rekap mingguan</h3>' +
    '<p>Pilih satu tanggal; jurnal Senin–Minggu pada pekan itu dicetak per mata pelajaran, lengkap dengan Bab dan pertemuan ke berapa.</p></div></div></div>' +
    '<div class="kartu-isi"><div class="form-grid">' +
    '<div class="field"><label for="rk-tanggal">Tanggal dalam minggu</label><input class="input" type="date" id="rk-tanggal" value="' + hariIniJurnal() + '"></div>' +
    '<div class="field"><label for="rk-mapel">Mata pelajaran</label><select class="pilih" id="rk-mapel"><option value="">Semua mata pelajaran</option></select></div>' +
    '<div class="field penuh"><p class="hint" id="rk-info"></p><button type="button" class="btn btn-garis" id="rk-pratinjau">' + ikon('eye') + ' Pratinjau rekap</button> ' +
    '<button type="button" class="btn btn-utama" id="rk-cetak">' + ikon('printer') + ' Cetak / Simpan PDF</button></div></div></div></section>';
  const q = function (s) { return wadah.querySelector(s); };
  let daftar = [], rentang = null, nomor = 0;
  const kunci = function (d) { return d.mapel + '|' + d.kelas; };

  async function muat() {
    const ini = ++nomor;
    daftar = []; rentang = null;
    if (!q('#rk-tanggal').value) { q('#rk-info').textContent = 'Pilih tanggal.'; return; }
    const r = rentangMinggu_(q('#rk-tanggal').value);
    q('#rk-info').textContent = 'Memuat jurnal…';
    try {
      const h = await Api.ambil('jurnalMinggu', r);
      if (ini !== nomor) return;
      daftar = h.data.items.map(barisKeJurnal_); rentang = r;
      const pilihan = daftar.map(kunci).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
      q('#rk-mapel').innerHTML = '<option value="">Semua mata pelajaran</option>' + pilihan.map(function (k) {
        const p = k.split('|');
        return '<option value="' + esc(k) + '">' + esc(p[0] + ' · Kelas ' + p[1]) + '</option>';
      }).join('');
      q('#rk-info').textContent = tanggalIndo(r.dari) + ' – ' + tanggalIndo(r.sampai) + ': ' + daftar.length + ' jurnal.';
    } catch (err) {
      if (ini === nomor) q('#rk-info').textContent = err.message;
    }
  }
  const html = function () {
    const k = q('#rk-mapel').value;
    const pilih = k ? daftar.filter(function (d) { return kunci(d) === k; }) : daftar;
    if (!rentang || !pilih.length) { toast('Belum ada jurnal pada minggu ini.', 'info'); return ''; }
    return htmlRekapMingguJurnal(pilih, Aplikasi.pengaturan, rentang);
  };
  q('#rk-tanggal').addEventListener('change', muat);
  q('#rk-pratinjau').addEventListener('click', function () { const h = html(); if (h) pratinjauDokumen('Rekap jurnal mingguan', h); });
  q('#rk-cetak').addEventListener('click', function () { const h = html(); if (h) cetakHtml(h); });
  muat();
}

// ---------- Daftar, filter, dan rekap bulanan ----------

async function daftarJurnal(root) {
  const bulanIni = hariIniJurnal().slice(0, 7);
  root.innerHTML =
    '<div class="judul-halaman"><div><h1>Jurnal Pembelajaran</h1><p>Catat pelaksanaan pembelajaran harian berdasarkan RPM dan hasil pengamatan Anda.</p></div>' +
    '<a class="btn btn-utama" href="#/jurnal/baru">' + ikon('plus') + ' Tulis jurnal baru</a></div>' +
    '<div id="rekap-minggu"></div>' +
    '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('calendar-days') + '</div><div><h3>Rekap bulanan</h3><p>Dihitung dari jurnal yang tersimpan. Angka kehadiran hanya dari jurnal yang Anda isi.</p></div></div></div>' +
    '<div class="kartu-isi"><div class="toolbar"><input class="input" type="month" id="bulan" value="' + bulanIni + '" aria-label="Bulan rekap" style="width:auto">' +
    '<button type="button" class="btn btn-garis" id="b-rekap">' + ikon('printer') + ' Cetak rekap bulan ini</button></div><div id="ringkas-rekap"></div></div></section>' +
    '<div class="toolbar"><div class="cari">' + ikon('search') + '<input class="input" type="search" id="cari" placeholder="Cari jurnal…" aria-label="Cari jurnal"></div>' +
    '<label class="kecil" for="dari">Dari</label><input class="input tanggal" type="date" id="dari"><label class="kecil" for="sampai">Sampai</label><input class="input tanggal" type="date" id="sampai">' +
    '<select class="pilih" id="f-kelas-daftar" aria-label="Filter kelas"><option value="">Semua kelas</option>' + [1, 2, 3, 4, 5, 6].map(function (k) { return '<option>' + k + '</option>'; }).join('') + '</select>' +
    '<select class="pilih" id="f-mapel-daftar" aria-label="Filter mata pelajaran"><option value="">Semua mapel</option></select>' +
    '<select class="pilih" id="status" aria-label="Filter status"><option value="">Semua status</option><option>Draft</option><option>Final</option></select>' +
    '<button type="button" class="btn btn-garis" id="muat">' + ikon('refresh-cw') + ' Muat ulang</button></div>' +
    '<div id="hasil">' + htmlSkeleton(5) + '</div>';
  pasangRekapJurnal_(root.querySelector('#rekap-minggu'));
  muatIkon();

  const hasil = root.querySelector('#hasil');
  let semua = [];
  const terbuka = {};
  ingatFolder(hasil, terbuka);
  const $ = function (k) { return root.querySelector('#' + k); };

  function ringkasRekap() {
    const bulan = $('bulan').value;
    const bln = semua.filter(function (x) { return x.tanggal && x.tanggal.slice(0, 7) === bulan; });
    let h = 0, t = 0;
    bln.forEach(function (x) { if (/^\d+$/.test(String(x.hadir)) && /^\d+$/.test(String(x.tidak_hadir))) { h += Number(x.hadir); t += Number(x.tidak_hadir); } });
    const rata = persenHadir(h, t);
    $('ringkas-rekap').innerHTML = bln.length ? '<p><strong>' + bln.length + '</strong> jurnal pada bulan ini' + (rata ? ' · rata-rata kehadiran <strong>' + esc(rata) + '</strong>' : '') + '.</p>' : '<p class="hint">Belum ada jurnal pada bulan ini.</p>';
  }

  function tampil() {
    const dari = $('dari').value, sampai = $('sampai').value, kelas = $('f-kelas-daftar').value, mapel = $('f-mapel-daftar').value;
    const items = semua.filter(function (x) {
      return (!dari || (x.tanggal && x.tanggal >= dari)) && (!sampai || (x.tanggal && x.tanggal <= sampai)) && (!kelas || x.kelas === kelas) && (!mapel || normalMapel(x.mapel) === mapel);
    }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0; })
      .map(function (x) { return Object.assign({}, x, { jenis: x.materi || '' }); });
    if (!items.length) {
      const disaring = $('cari').value || $('status').value || dari || sampai || kelas || mapel;
      hasil.innerHTML = '<div class="kartu">' + htmlKosong('notebook-pen', disaring ? 'Tidak ada hasil' : 'Belum ada jurnal', disaring ? 'Ubah kata kunci atau filter pencarian.' : 'Jurnal yang Anda simpan akan muncul di sini.') + '</div>';
    } else {
      const folder = kelompokMapel(items);
      const disaring = $('cari').value || $('status').value || dari || sampai || kelas || mapel;
      hasil.innerHTML = '<p class="jumlah-hasil">' + items.length + ' jurnal</p>' + folder.map(function (f) {
        return htmlFolder(f[0], f[1].length, tabelDokumen(f[1]), disaring || folder.length === 1 || terbuka[f[0]]);
      }).join('');
    }
    muatIkon();
  }

  async function muat() {
    hasil.innerHTML = htmlSkeleton(5);
    try {
      const h = await Api.ambil('list', { kategori: 'jurnal', q: $('cari').value, status: $('status').value });
      semua = h.data.items;
      const pilihan = $('f-mapel-daftar');
      const dipilih = pilihan.value;
      const daftarMapel = semua.map(function (x) { return normalMapel(x.mapel); }).filter(function (m, i, a) { return m && a.indexOf(m) === i; }).sort();
      pilihan.innerHTML = '<option value="">Semua mapel</option>' + daftarMapel.map(function (m) { return '<option' + (m === dipilih ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('');
      ringkasRekap();
      tampil();
    } catch (err) {
      hasil.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
      muatIkon();
    }
  }
  $('cari').addEventListener('input', debounce(muat, 300));
  $('status').addEventListener('change', muat);
  $('muat').addEventListener('click', muat);
  ['dari', 'sampai', 'f-kelas-daftar', 'f-mapel-daftar'].forEach(function (k) { $(k).addEventListener('change', tampil); });
  $('bulan').addEventListener('change', ringkasRekap);
  $('b-rekap').addEventListener('click', function () {
    if (!$('bulan').value) { toast('Pilih bulan rekap terlebih dahulu.', 'galat'); return; }
    pratinjauDokumen('Rekap jurnal ' + $('bulan').value, htmlRekapJurnal(semua, $('bulan').value, Aplikasi.pengaturan));
  });
  root.addEventListener('click', function (e) { if (e.target.closest('[data-muat-ulang]')) muat(); });
  pasangAksiDokumen(hasil, muat);
  await muat();
}

Halaman.jurnal = {
  judul: 'Jurnal Pembelajaran',
  render: function (root, param, param2) {
    if (!param) return daftarJurnal(root);
    return editorJurnal(root, param, param === 'baru' ? param2 : '');
  }
};
