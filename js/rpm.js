/* SMART TEACHER — Generator RPM: daftar, editor, bantuan AI, pratinjau, cetak, dan PDF ke Drive */

const DIMENSI_LULUSAN = [
  'Keimanan dan Ketakwaan terhadap Tuhan YME', 'Kewargaan', 'Penalaran Kritis', 'Kreativitas',
  'Kolaborasi', 'Kemandirian', 'Kesehatan', 'Komunikasi'
];
const SARAN_MODEL = ['Problem Based Learning (PBL)', 'Project Based Learning (PjBL)', 'Discovery Learning', 'Inquiry Learning', 'Cooperative Learning'];
const SARAN_METODE = ['Diskusi kelompok', 'Demonstrasi', 'Eksperimen sederhana', 'Tanya jawab', 'Penugasan', 'Permainan edukatif'];
const SARAN_PENDEKATAN = ['Pembelajaran mendalam (berkesadaran, bermakna, menggembirakan)', 'Kontekstual', 'Berdiferensiasi'];
const FASE_DARI_KELAS = { '1': 'A', '2': 'A', '3': 'B', '4': 'B', '5': 'C', '6': 'C' };
const KOLOM_RPM = ['judul', 'mapel', 'kelas', 'fase', 'semester', 'tahun_pelajaran', 'materi', 'alokasi_waktu', 'status'];

// Definisi formulir: bagian -> isian. Hanya data; tampilan dirakit oleh htmlFormRpm().
const FORM_RPM = [
  { judul: 'Identitas Pembelajaran', ikon: 'file-text', ket: 'Identitas sekolah dan guru diambil otomatis dari menu Pengaturan.', isi: [
    { id: 'judul', label: 'Judul RPM', opsional: true, penuh: true, hint: 'Bila dikosongkan, judul dibuat otomatis dari mata pelajaran, kelas, dan materi.' },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: IPAS' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'alokasi_waktu', label: 'Alokasi waktu', placeholder: 'Contoh: 2 × 35 menit' },
    { id: 'materi', label: 'Materi / topik', wajib: true, penuh: true },
    { id: 'tanggal_dokumen', label: 'Tanggal dokumen', tipe: 'date', opsional: true, hint: 'Dipakai pada tanda tangan. Kosong = tanggal saat dicetak.' }
  ] },
  { judul: 'Karakteristik dan Strategi', ikon: 'users', ket: 'Kondisi murid, model, metode, pendekatan, dan sarana.', isi: [
    { id: 'karakteristik_murid', label: 'Karakteristik murid', tipe: 'textarea', penuh: true, opsional: true, hint: 'Tuliskan kondisi kelas yang Anda amati; AI tidak mengarang bagian ini.' },
    { id: 'model', label: 'Model pembelajaran', saran: SARAN_MODEL },
    { id: 'metode', label: 'Metode', saran: SARAN_METODE },
    { id: 'pendekatan', label: 'Pendekatan', saran: SARAN_PENDEKATAN, penuh: true },
    { id: 'sarana', label: 'Sarana dan prasarana', tipe: 'textarea', penuh: true, baris: 3, opsional: true },
    { id: 'dimensi', tipe: 'dimensi' }
  ] },
  { judul: 'Capaian dan Tujuan Pembelajaran', ikon: 'target', ket: 'Tulis sendiri atau minta AI membantu merumuskan.', ai: 'tp', isi: [
    { id: 'cp', label: 'Capaian Pembelajaran (CP)', tipe: 'textarea', penuh: true, hint: 'Sebaiknya disalin dari dokumen CP resmi.' },
    { id: 'tp', label: 'Tujuan Pembelajaran (TP)', tipe: 'textarea', penuh: true, hint: 'Satu tujuan per baris.' }
  ] },
  { judul: 'Rancangan Pembelajaran', ikon: 'layout-list', ket: 'Praktik pedagogis, pengalaman belajar, langkah kegiatan, asesmen, dan refleksi.', ai: 'draf', isi: [
    { id: 'praktik_pedagogis', label: 'Praktik pedagogis', tipe: 'textarea', penuh: true },
    { id: 'lingkungan', label: 'Lingkungan pembelajaran', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'digital', label: 'Pemanfaatan digital', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'pengalaman_memahami', label: 'Pengalaman belajar: Memahami', tipe: 'textarea', penuh: true },
    { id: 'pengalaman_mengaplikasikan', label: 'Pengalaman belajar: Mengaplikasikan', tipe: 'textarea', penuh: true },
    { id: 'pengalaman_merefleksikan', label: 'Pengalaman belajar: Merefleksikan', tipe: 'textarea', penuh: true },
    { id: 'langkah_pendahuluan', label: 'Langkah kegiatan: Pendahuluan', tipe: 'textarea', penuh: true },
    { id: 'langkah_inti', label: 'Langkah kegiatan: Inti', tipe: 'textarea', penuh: true, baris: 6 },
    { id: 'langkah_penutup', label: 'Langkah kegiatan: Penutup', tipe: 'textarea', penuh: true },
    { id: 'asesmen_awal', label: 'Asesmen awal', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'asesmen_proses', label: 'Asesmen proses', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'asesmen_akhir', label: 'Asesmen akhir', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'refleksi_guru', label: 'Refleksi guru', tipe: 'textarea', penuh: true, baris: 3, hint: 'Pertanyaan refleksi untuk Anda; jawabannya Anda isi setelah pembelajaran.' }
  ] }
];
const ID_DRAF = ['praktik_pedagogis', 'lingkungan', 'digital', 'pengalaman_memahami', 'pengalaman_mengaplikasikan', 'pengalaman_merefleksikan',
  'langkah_pendahuluan', 'langkah_inti', 'langkah_penutup', 'asesmen_awal', 'asesmen_proses', 'asesmen_akhir', 'refleksi_guru'];

function semuaIdRpm() {
  const ids = [];
  FORM_RPM.forEach(function (b) { b.isi.forEach(function (f) { if (f.tipe !== 'dimensi') ids.push(f.id); }); });
  return ids;
}

function htmlFieldRpm(f, nilai) {
  const id = 'f-' + f.id;
  const label = '<label for="' + id + '">' + esc(f.label) + (f.wajib ? ' <span style="color:var(--merah-600)" aria-hidden="true">*</span>' : '') + (f.opsional ? ' <span class="opsional">(opsional)</span>' : '') + '</label>';
  let kontrol;
  if (f.tipe === 'textarea') {
    kontrol = '<textarea class="textarea" id="' + id + '" rows="' + (f.baris || 4) + '" maxlength="3000">' + esc(nilai) + '</textarea>';
  } else if (f.tipe === 'select') {
    kontrol = '<select class="pilih" id="' + id + '"><option value="">Pilih</option>' +
      f.pilihan.map(function (p) { return '<option' + (p === nilai ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select>';
  } else if (f.tipe === 'date') {
    kontrol = '<input class="input" type="date" id="' + id + '" value="' + esc(nilai) + '">';
  } else {
    kontrol = '<input class="input" type="text" id="' + id + '" maxlength="400" value="' + esc(nilai) + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + (f.saran ? ' list="s-' + f.id + '"' : '') + ' autocomplete="off">' +
      (f.saran ? '<datalist id="s-' + f.id + '">' + f.saran.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' : '');
  }
  return '<div class="field ' + (f.penuh ? 'penuh' : '') + '">' + label + kontrol + (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '') + '<p class="galat-field" id="g-' + f.id + '" hidden></p></div>';
}

function htmlFormRpm(d) {
  return FORM_RPM.map(function (b) {
    const isi = b.isi.map(function (f) {
      if (f.tipe === 'dimensi') {
        const dipilih = d.dimensi || [];
        return '<div class="field penuh"><label>Dimensi Profil Lulusan <span class="opsional">(pilih yang relevan)</span></label><div class="pilihan-dimensi">' +
          DIMENSI_LULUSAN.map(function (x, i) {
            return '<label class="centang"><input type="checkbox" name="dimensi" value="' + esc(x) + '"' + (dipilih.indexOf(x) >= 0 ? ' checked' : '') + '> <span>' + esc(x) + '</span></label>';
          }).join('') + '</div></div>';
      }
      return htmlFieldRpm(f, d[f.id] || '');
    }).join('');
    const ai = b.ai === 'tp'
      ? '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-tp">' + ikon('sparkles') + ' Bantu susun TP dengan AI</button><span class="hint">AI hanya memberi usulan. Anda yang memeriksa dan menyimpan.</span></div>'
      : b.ai === 'draf'
        ? '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-draf">' + ikon('sparkles') + ' Susun draf rancangan dengan AI</button><span class="hint">Memakai identitas, CP, dan TP di atas. Bisa memakan waktu hingga satu menit.</span></div>'
        : '';
    return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(b.ikon) + '</div><div><h3>' + esc(b.judul) + '</h3><p>' + esc(b.ket) + '</p></div></div></div><div class="kartu-isi">' + ai + '<div class="form-grid">' + isi + '</div></div></section>';
  }).join('');
}

// ---------- Dokumen cetak ----------

function teksKeHtml(t) {
  const baris = String(t || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  if (!baris.length) return '<p class="kosong">-</p>';
  let h = '', daftar = false;
  baris.forEach(function (b) {
    const m = /^[-•*]\s+(.*)$/.exec(b);
    if (m) { if (!daftar) { h += '<ul>'; daftar = true; } h += '<li>' + esc(m[1]) + '</li>'; }
    else { if (daftar) { h += '</ul>'; daftar = false; } h += '<p>' + esc(b) + '</p>'; }
  });
  return h + (daftar ? '</ul>' : '');
}

function tanggalPanjang(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? Number(m[3]) + ' ' + BULAN_PANJANG[Number(m[2]) - 1] + ' ' + m[1] : '';
}

function hariIniIso() {
  const n = new Date();
  return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
}

const CSS_DOKUMEN = '@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.45;color:#000;background:#fff;margin:0 auto;max-width:210mm;padding:10mm}' +
  '@media print{body{padding:0}}h1{font-size:14pt;text-align:center;margin:12px 0 14px}h2{font-size:11.5pt;margin:16px 0 6px;padding:3px 8px;background:#e8eefc;border-left:4px solid #1e40af;page-break-after:avoid}h3{font-size:11pt;margin:10px 0 3px}' +
  'p{margin:0 0 4px}ul,ol{margin:2px 0 6px;padding-left:20px}.kosong{color:#666}table{border-collapse:collapse;width:100%}table.id td{border:1px solid #000;padding:4px 7px;vertical-align:top}table.id td.l{width:32%;font-weight:bold;background:#f3f4f6}' +
  'table.kop td{border:0;padding:0;vertical-align:middle}table.kop td.logo{width:90px}table.kop img{width:76px;height:76px;object-fit:contain}.kop .nama{font-size:15pt;font-weight:bold;text-transform:uppercase;text-align:center}.kop .alamat{font-size:10pt;text-align:center}' +
  'hr.kop{border:0;border-top:3px double #000;margin:8px 0}table.ttd td{border:0;width:50%;text-align:center;vertical-align:top;padding-top:14px}.ruang{height:62px}';

function htmlDokumenRpm(d, s) {
  s = s || {};
  const v = function (x) { return esc(x || '-'); };
  const bagian = function (judul, isi) { return '<h2>' + esc(judul) + '</h2>' + isi; };
  const baris = function (l, x) { return '<tr><td class="l">' + esc(l) + '</td><td>' + v(x) + '</td></tr>'; };
  const tp = String(d.tp || '').split(/\r?\n/).map(function (x) { return x.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim(); }).filter(Boolean);
  const dimensi = (d.dimensi || []);
  const tgl = tanggalPanjang(d.tanggal_dokumen) || tanggalPanjang(hariIniIso());

  const kop = '<table class="kop"><tr>' + (s.logo_data ? '<td class="logo"><img src="' + esc(s.logo_data) + '" alt=""></td>' : '') +
    '<td><div class="nama">' + esc(s.nama_sekolah || 'Nama Sekolah') + '</div><div class="alamat">' + esc(s.alamat_sekolah || '') + '</div></td>' + (s.logo_data ? '<td class="logo"></td>' : '') + '</tr></table><hr class="kop">';

  const body = kop + '<h1>RENCANA PEMBELAJARAN MENDALAM (RPM)</h1>' +
    bagian('A. Identifikasi', '<table class="id">' +
      baris('Satuan pendidikan', s.nama_sekolah) + baris('Nama guru', s.nama_guru) + baris('Mata pelajaran', d.mapel) +
      baris('Kelas / Fase', d.kelas ? 'Kelas ' + d.kelas + (d.fase ? ' / Fase ' + d.fase : '') : '') + baris('Semester', d.semester) +
      baris('Tahun pelajaran', d.tahun_pelajaran) + baris('Materi / topik', d.materi) + baris('Alokasi waktu', d.alokasi_waktu) +
      baris('Sarana dan prasarana', d.sarana) + '</table><h3>Karakteristik murid</h3>' + teksKeHtml(d.karakteristik_murid)) +
    bagian('B. Capaian Pembelajaran', teksKeHtml(d.cp)) +
    bagian('C. Tujuan Pembelajaran', tp.length ? '<ol>' + tp.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '<p class="kosong">-</p>') +
    bagian('D. Dimensi Profil Lulusan', dimensi.length ? '<ul>' + dimensi.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="kosong">-</p>') +
    bagian('E. Praktik Pedagogis', '<table class="id">' + baris('Model pembelajaran', d.model) + baris('Metode', d.metode) + baris('Pendekatan', d.pendekatan) + '</table>' + teksKeHtml(d.praktik_pedagogis)) +
    bagian('F. Lingkungan Pembelajaran', teksKeHtml(d.lingkungan)) +
    bagian('G. Pemanfaatan Digital', teksKeHtml(d.digital)) +
    bagian('H. Pengalaman Belajar', '<h3>Memahami</h3>' + teksKeHtml(d.pengalaman_memahami) + '<h3>Mengaplikasikan</h3>' + teksKeHtml(d.pengalaman_mengaplikasikan) + '<h3>Merefleksikan</h3>' + teksKeHtml(d.pengalaman_merefleksikan)) +
    bagian('I. Langkah Kegiatan Pembelajaran', '<h3>Pendahuluan</h3>' + teksKeHtml(d.langkah_pendahuluan) + '<h3>Inti</h3>' + teksKeHtml(d.langkah_inti) + '<h3>Penutup</h3>' + teksKeHtml(d.langkah_penutup)) +
    bagian('J. Asesmen', '<h3>Asesmen awal</h3>' + teksKeHtml(d.asesmen_awal) + '<h3>Asesmen proses</h3>' + teksKeHtml(d.asesmen_proses) + '<h3>Asesmen akhir</h3>' + teksKeHtml(d.asesmen_akhir)) +
    bagian('K. Refleksi Guru', teksKeHtml(d.refleksi_guru)) +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah<div class="ruang"></div><b><u>' + esc(s.kepala_sekolah || '..............................') + '</u></b><br>' + (s.nip_kepala ? 'NIP. ' + esc(s.nip_kepala) : '') + '</td>' +
    '<td>' + esc(s.kota_dokumen ? s.kota_dokumen + ', ' : '') + esc(tgl) + '<br>Guru<div class="ruang"></div><b><u>' + esc(s.nama_guru || '..............................') + '</u></b><br>' + (s.nip ? 'NIP. ' + esc(s.nip) : '') + '</td></tr></table>';

  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>RPM ' + esc(d.mapel || '') + '</title><style>' + CSS_DOKUMEN + '</style></head><body>' + body + '</body></html>';
}

// ---------- Editor ----------

async function editorRpm(root, param) {
  let id = param === 'baru' ? '' : param;
  let d = {};
  let dirty = false;
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'rpm', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, isi);
      KOLOM_RPM.forEach(function (k) { d[k] = row[k]; });
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/rpm">Kembali ke daftar RPM</a></p></div>';
      return;
    }
  } else {
    d = { semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', status: 'Draft', tanggal_dokumen: '', dimensi: [] };
  }

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/rpm" class="kecil" style="text-decoration:none">← Daftar RPM</a><h1>' + (id ? 'Edit RPM' : 'Buat RPM baru') + '</h1>' +
    '<p>Isi bagian yang Anda ketahui. Bagian lain dapat dibantu AI, lalu diperiksa sebelum disimpan.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Isi dari AI belum diperiksa</h4><p>Cocokkan CP dengan dokumen resmi, periksa kegiatan agar sesuai kelas Anda, lalu simpan.</p></div></div>' +
    '<form id="form-rpm" novalidate>' + htmlFormRpm(d) +
    '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('flag') + '</div><div><h3>Status dokumen</h3><p>Dokumen Final harus memiliki CP, TP, tahun pelajaran, semester, dan langkah inti.</p></div></div></div>' +
    '<div class="kartu-isi"><div class="form-grid"><div class="field"><label for="f-status">Status</label><select class="pilih" id="f-status"><option' + (d.status !== 'Final' ? ' selected' : '') + '>Draft</option><option' + (d.status === 'Final' ? ' selected' : '') + '>Final</option></select></div></div></div></section>' +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/rpm">Kembali</a>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Unduh PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="b-lkm">' + ikon('clipboard-list') + ' Buat LKM</button><button type="button" class="btn btn-garis" id="b-media">' + ikon('presentation') + ' Buat Media</button><button type="button" class="btn btn-garis" id="b-asesmen">' + ikon('clipboard-check') + ' Buat Asesmen</button><button type="button" class="btn btn-garis" id="b-jurnal">' + ikon('notebook-pen') + ' Buat Jurnal</button><button type="button" class="btn btn-garis" id="b-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="b-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="b-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const $f = function (k) { return root.querySelector('#f-' + k); };
  const ids = semuaIdRpm();

  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { o[k] = $f(k).value.trim(); });
    o.dimensi = Array.prototype.map.call(root.querySelectorAll('input[name="dimensi"]:checked'), function (c) { return c.value; });
    o.status = $f('status').value;
    return o;
  }
  function tampilGalat(peta) {
    ids.forEach(function (k) {
      const g = root.querySelector('#g-' + k);
      if (g) { g.textContent = peta[k] || ''; g.hidden = !peta[k]; }
      $f(k).setAttribute('aria-invalid', peta[k] ? 'true' : 'false');
    });
  }
  function validasi(o) {
    const g = {};
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Materi wajib diisi.';
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!o.cp) g.cp = 'CP wajib diisi untuk dokumen Final.';
      if (!o.tp) g.tp = 'TP wajib diisi untuk dokumen Final.';
      if (!o.langkah_inti) g.langkah_inti = 'Langkah inti wajib diisi untuk dokumen Final.';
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
  root.querySelector('#form-rpm').addEventListener('input', tandaiUbah);
  root.querySelector('#form-rpm').addEventListener('change', tandaiUbah);
  $f('kelas').addEventListener('change', function () {
    if (!$f('fase').value || $f('fase').dataset.otomatis === '1') { $f('fase').value = FASE_DARI_KELAS[$f('kelas').value] || ''; $f('fase').dataset.otomatis = '1'; }
  });
  $f('fase').addEventListener('change', function () { delete $f('fase').dataset.otomatis; });
  if (!d.fase && d.kelas) $f('fase').value = FASE_DARI_KELAS[d.kelas] || '';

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
    if (!o.judul) { o.judul = ('RPM ' + o.mapel + ' Kelas ' + o.kelas + ' - ' + o.materi).slice(0, 200); $f('judul').value = o.judul; }
    if (!o.fase) { o.fase = FASE_DARI_KELAS[o.kelas] || ''; $f('fase').value = o.fase; }
    const isi = Object.assign({ versi: 1 }, o);
    KOLOM_RPM.forEach(function (k) { delete isi[k]; });
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi RPM terlalu panjang untuk disimpan. Ringkas beberapa bagian.', 'galat'); return false; }
    const data = { data_json: json };
    KOLOM_RPM.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'rpm', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/rpm/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'rpm', id: id, data: data });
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
    if (!p.nama_guru || !p.nama_sekolah) toast('Lengkapi identitas guru dan sekolah di Pengaturan agar kop dan tanda tangan terisi.', 'info');
  }
  const htmlSaatIni = function () { return htmlDokumenRpm(ambilNilai(), Aplikasi.pengaturan); };

  root.querySelector('#form-rpm').addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { peringatIdentitas(); pratinjauDokumen('Pratinjau RPM', htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { peringatIdentitas(); cetakHtml(htmlSaatIni()); });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'rpm', id: id, html: htmlSaatIni() }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      unduhBase64(h.data.nama, h.data.base64);
      toast('PDF diunduh dan disimpan di Google Drive.', 'sukses');
    });
  });
  if (id) {
    [['b-lkm', 'lkm'], ['b-media', 'media'], ['b-asesmen', 'asesmen'], ['b-jurnal', 'jurnal']].forEach(function (p) {
      root.querySelector('#' + p[0]).addEventListener('click', async function () {
        if ((dirty || !id) && !(await simpan())) return;
        dirty = false;
        location.hash = '#/' + p[1] + '/baru/' + encodeURIComponent(id);
      });
    });
    root.querySelector('#b-gandakan').addEventListener('click', async function (e) {
      const tombol = e.currentTarget;
      if (dirty && !(await simpan())) return;
      await denganLoading(tombol, async function () {
        try {
          const h = await Api.ambil('duplicate', { kategori: 'rpm', id: id });
          toast(h.pesan, 'sukses');
          dirty = false;
          location.hash = '#/rpm/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('rpm', id, $f('judul').value || 'RPM ini')) { dirty = false; location.hash = '#/rpm'; }
    });
  }

  // ---------- AI ----------
  function masukanAi(o) {
    const m = {};
    ['mapel', 'kelas', 'fase', 'semester', 'tahun_pelajaran', 'materi', 'alokasi_waktu', 'karakteristik_murid', 'model', 'metode', 'pendekatan', 'sarana', 'cp', 'tp'].forEach(function (k) { m[k] = o[k]; });
    m.dimensi = o.dimensi;
    return m;
  }
  function wajibDasar(o) {
    const g = {};
    if (!o.mapel) g.mapel = 'Isi mata pelajaran terlebih dahulu.';
    if (!o.kelas) g.kelas = 'Pilih kelas terlebih dahulu.';
    if (!o.materi) g.materi = 'Isi materi terlebih dahulu.';
    return g;
  }
  function setNilai(k, v) { $f(k).value = v; }

  root.querySelector('#ai-tp').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await, jadi disimpan dulu
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    if (o.tp && !(await konfirmasi({ judul: 'Ganti tujuan pembelajaran?', pesan: 'Tujuan pembelajaran yang sudah Anda tulis akan diganti dengan usulan AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiRpm', { tugas: 'cp_tp', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      setNilai('tp', h.data.tp.join('\n'));
      if (h.data.cp_usulan && !o.cp) setNilai('cp', h.data.cp_usulan);
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Usulan AI sudah masuk. Periksa dan edit sebelum menyimpan.', 'sukses');
    });
  });

  root.querySelector('#ai-draf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const g = wajibDasar(o);
    if (!o.tp) g.tp = 'Isi atau susun Tujuan Pembelajaran terlebih dahulu.';
    tampilGalat(g);
    if (Object.keys(g).length) { toast(g.tp || 'Isi mata pelajaran, kelas, dan materi terlebih dahulu.', 'galat'); return; }
    if (ID_DRAF.some(function (k) { return o[k]; }) && !(await konfirmasi({ judul: 'Ganti rancangan pembelajaran?', pesan: 'Bagian rancangan yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiRpm', { tugas: 'draf', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      ID_DRAF.forEach(function (k) { setNilai(k, h.data[k] || ''); });
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Draf AI sudah masuk. Periksa dan sesuaikan dengan kelas Anda.', 'sukses');
    });
  });
}

const daftarRpm = buatHalamanModul({
  kunci: 'rpm', judul: 'Generator RPM', baru: 'Buat RPM baru',
  deskripsi: 'Susun Rencana Pembelajaran Mendalam, periksa hasil AI, lalu cetak atau simpan sebagai PDF.'
});

Halaman.rpm = {
  judul: 'Generator RPM',
  render: function (root, param) {
    return param ? editorRpm(root, param) : daftarRpm.render(root);
  }
};
