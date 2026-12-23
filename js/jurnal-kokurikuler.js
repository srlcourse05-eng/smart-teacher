/* SMART TEACHER — Jurnal Kokurikuler: diisi dari Program Kokurikuler, per kegiatan/tema. */

const TAHAP_JK = ['Tahap Pengenalan', 'Tahap Kontekstualisasi', 'Tahap Aksi', 'Tahap Refleksi & Tindak Lanjut'];
const NAMA_INTEGRASI_JK = { '7 KAIH': '7 Kebiasaan Anak Indonesia Hebat (7 KAIH)', 'BSAN': 'Budaya Sekolah Aman dan Nyaman (BSAN)', 'UKS': 'Usaha Kesehatan Sekolah (UKS)',
  'BNN (Anti Narkoba)': 'Anti Narkoba (BNN)', 'Adiwiyata': 'Program Adiwiyata', 'Kepanduan': 'Kepanduan' };
const HARI_JK = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function sesiKosongJk_(i) { return { tanggal: '', tahap: TAHAP_JK[i] || 'Tahap ' + (i + 1), aktivitas: '', dimensi: '', luaran: '', siswa: '', guru: '' }; }

function subjudulJk_(integrasi) {
  const t = String(integrasi || '').trim();
  if (!t) return '';
  const bagian = t.split(/\s*(?:,|&)\s*/);
  return bagian.every(function (x) { return NAMA_INTEGRASI_JK[x]; }) ? 'Integrasi ' + bagian.map(function (x) { return NAMA_INTEGRASI_JK[x]; }).join(' & ') : 'Integrasi Lintas Disiplin Ilmu: ' + t;
}

function tambahHariJk_(iso, n) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Membagi uraian "bentuk kegiatan" program ke sejumlah sesi, sebagai isian awal tanpa AI.
function bagiAktivitasJk_(bentuk, n) {
  const bagian = String(bentuk || '').replace(/^[^:]{2,90}:\s*/, '').split(/\s*[,;]\s*(?:dan\s+)?/).filter(String);
  return Array.from({ length: n }, function (_, i) {
    const t = bagian.slice(Math.floor(i * bagian.length / n), Math.floor((i + 1) * bagian.length / n)).join(', ');
    return t ? t.charAt(0).toUpperCase() + t.slice(1).replace(/\.?$/, '.') : '';
  });
}

// Sinkron dari RPM Kokurikuler: satu baris jurnal per tahap kegiatan, pada hari yang sama.
function ringkasJk_(butir) {
  const t = butir.map(function (x) { return tanpaButirRk_(x).replace(/^[^:"]{3,40}:\s*/, ''); }).join(' ');
  if (t.length <= 220) return t;
  const potong = t.slice(0, 220), titik = potong.lastIndexOf('. ');
  return titik > 60 ? potong.slice(0, titik + 1) : potong.slice(0, potong.lastIndexOf(' ')) + '…';
}
function dariRpmJk_(r) {
  const dimensi = barisRk_(r.dimensi).map(function (x) { return tanpaButirRk_(x).split(':')[0].trim(); });
  const n = jumlahRk_(r);
  // Satu pertemuan: satu baris per tahap. Beberapa pertemuan: satu baris per pertemuan.
  const tahap = n > 1 ? Array.from({ length: n }, function (_, i) {
    const inti = tahapIntiRk_(r[kunciRk_('inti', i)]);
    const nama = inti.map(function (t) { return t.judul.replace(/\s*\([^)]*\)/, '').replace(/^tahap\s*\d+\s*[–:-]\s*/i, ''); }).filter(function (x) { return x && x !== 'Kegiatan'; });
    return { tahap: 'Pertemuan ' + (i + 1) + (nama.length ? ' – ' + nama[0] : ''), butir: [].concat.apply([], inti.map(function (t) { return t.butir; })) };
  }) : [{ tahap: 'Kegiatan Awal', butir: barisRk_(r.awal) }]
    .concat(tahapIntiRk_(r.inti).map(function (t) { return { tahap: t.judul.replace(/\s*\([^)]*\)/, '') || 'Kegiatan Inti', butir: t.butir }; }))
    .concat([{ tahap: 'Penutup & Refleksi', butir: barisRk_(r.penutup) }]).filter(function (x) { return x.butir.length; }).slice(0, 8);
  const jp = parseInt(r.jp, 10);
  return {
    jeda: n > 1 ? 7 : 0,
    identitas: { kelas: String(r.kelas), semester: String(r.semester), tahun: r.tahun, judul: r.topik || r.tema, integrasi: r.integrasi, subjudul: subjudulJk_(r.integrasi),
      alokasi: jp ? jp + ' JP (' + jp + ' x 35 mnt)' + (n > 1 ? ' / pertemuan' : '') : '', target_luaran: r.produk || '', tujuan: barisRk_(r.tp).join(' '), bentuk: tahap.map(function (x) { return x.tahap; }).join(', '), dimensi: dimensi.join(', '), mulai: r.tanggal },
    sesi: tahap.map(function (x, i) {
      return { tanggal: n > 1 ? tambahHariJk_(r.tanggal, 7 * i) : r.tanggal, tahap: x.tahap, aktivitas: ringkasJk_(x.butir), dimensi: dimensi.slice(0, 2).join(' & '),
        luaran: i === tahap.length - (n > 1 ? 1 : 2) ? r.produk || '' : '' };
    })
  };
}

// ---------- Dokumen cetak ----------
const CSS_JK =
  '@page{size:A4 portrait;margin:12mm 14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'body{margin:0;font-family:Calibri,Carlito,Arial,sans-serif;font-size:9pt;line-height:1.35;color:#1e293b}' +
  'h1{font-size:13.5pt;text-align:center;color:#1e3a8a;margin:0 0 4pt}.sub{text-align:center;font-style:italic;color:#475569;font-size:9.5pt;margin:0 0 9pt}' +
  'table{width:calc(100% - 2px);border-collapse:separate;border-spacing:0;table-layout:fixed}' +
  '.idn td{padding:1.5pt 0;vertical-align:top;overflow-wrap:break-word}.idn .l{font-weight:bold}' +
  // Garis tabel seperti RPM pembelajaran: sel hanya punya garis tegak, garis mendatar digambar isi sel (.i),
  // dan tfoot yang berulang menutup bagian bawah tabel di setiap halaman.
  '.g th,.g td{border:0;border-right:1px solid #000;padding:0;vertical-align:top;overflow-wrap:break-word}.g tr>:first-child{border-left:1px solid #000}' +
  '.i{border-top:1px solid #000;padding:5pt;min-height:1.35em}' +
  // Garis atas baris ditumpuk (margin -1px) pada garis bawah judul kolom agar tetap satu garis.
  '.g thead+tbody .i{margin-top:-1px}.g thead th{border-bottom:1px solid #000!important}' +
  '.g thead{display:table-header-group}.g thead th{border-top:1px solid #000;background:#1e3a8a;color:#fff;padding:5pt;vertical-align:middle}' +
  '.g tfoot{display:table-footer-group}.g tfoot td{height:0;line-height:0;font-size:0;border:0!important;border-top:1px solid #000!important}' +
  'tr{break-inside:avoid;page-break-inside:avoid}.utama{margin-top:11pt}.utama tbody tr:nth-child(even) td{background:#f8fafc}' +
  '.c{text-align:center}.tahap{font-weight:bold;color:#1e3a8a}.akhir{break-inside:avoid;page-break-inside:avoid}' +
  'h2{font-size:9.5pt;color:#1e3a8a;margin:8pt 0 4pt}.rekap td.l{background:#eff6ff;font-weight:bold}' +
  '.ttd{margin-top:20pt;text-align:center}.ttd td{width:50%;vertical-align:top}.ruang{height:40pt}';

function htmlDokumenJk(j, s) {
  const titik = '..........................................';
  const col = function (a) { return '<colgroup>' + a.map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup>'; };
  const teks = function (t) { return esc(t).replace(/\n/g, '<br>'); };
  const idn = function (a, b, c, d) { return '<tr><td class="l">' + a + '</td><td>: ' + esc(b || '-') + '</td><td class="l">' + c + '</td><td>: ' + esc(d || '-') + '</td></tr>'; };
  const tanggal = function (iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
    return HARI_JK[new Date(iso + 'T00:00:00Z').getUTCDay()] + ',<br>' + esc(tanggalIndo(iso));
  };
  const butir = function (label, isi) { return isi ? '<div><b>' + label + ':</b> ' + teks(isi) + '</div>' : ''; };
  const sel = function (kelas, isi) { return '<td' + (kelas ? ' class="' + kelas + '"' : '') + '><div class="i">' + (isi || '') + '</div></td>'; };
  const kaki = function (n) { return '<tfoot><tr>' + new Array(n + 1).join('<td></td>') + '</tr></tfoot>'; };
  const baris = j.sesi.map(function (x, i) {
    return '<tr>' + sel('c', '<b>' + (i + 1) + '</b>') + sel('c', tanggal(x.tanggal)) + sel('', (x.tahap ? '<div class="tahap">' + esc(x.tahap) + ':</div>' : '') + teks(x.aktivitas)) +
      sel('', butir('Dimensi', x.dimensi) + butir('Luaran', x.luaran)) + sel('', butir('Siswa', x.siswa) + butir('Guru', x.guru)) + sel('', '') + '</tr>';
  }).join('');
  const kelas = ANGKA_ROMAWI_KOKU[j.kelas] || j.kelas;
  const nama = function (n, nip) { return '<div class="ruang"></div><b><u>' + esc(n || titik) + '</u></b><br>NIP. ' + esc(nip || '-'); };
  const body = '<h1>JURNAL PELAKSANAAN KEGIATAN KOKURIKULER</h1><div class="sub">' + esc(j.subjudul) + '</div>' +
    '<table class="idn">' + col([19, 33, 17, 31]) +
    idn('Satuan Pendidikan', s.nama_sekolah, 'Fokus Integrasi', j.integrasi) +
    idn('Fase / Kelas', 'Fase ' + (FASE_DARI_KELAS[j.kelas] || '-') + ' / Kelas ' + kelas, 'Judul Kegiatan', j.judul) +
    idn('Semester / TA', 'Semester ' + j.semester + ' / ' + j.tahun, 'Alokasi Waktu', j.alokasi) +
    idn('Guru Pendamping', j.pendamping, 'Target Luaran', j.target_luaran) + '</table>' +
    '<table class="g utama">' + col([5.5, 12.5, 27, 23, 23, 9]) + '<thead><tr><th>No</th><th>Hari, Tgl</th><th>Tahapan &amp; Rincian Aktivitas</th><th>Dimensi Profil &amp; Luaran</th><th>Refleksi &amp; Catatan Guru</th><th>Paraf</th></tr></thead><tbody>' +
    baris + '</tbody>' + kaki(6) + '</table>' +
    '<div class="akhir"><h2>REKAPITULASI CAPAIAN &amp; TINDAK LANJUT (BAHAN DESKRIPSI RAPOR)</h2><table class="g rekap">' + col([50, 50]) +
    '<tbody><tr>' + sel('l', 'Capaian Umum Kelas') + sel('', teks(j.capaian)) + '</tr><tr>' + sel('l', 'Rencana Tindak Lanjut') + sel('', teks(j.tindak_lanjut)) + '</tr></tbody>' + kaki(2) + '</table>' +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah' + nama(s.kepala_sekolah, s.nip_kepala) + '</td><td>' + esc(s.kota_dokumen || '..................') + ', ' + esc(tanggalPanjang(j.tanggal_ttd) || '........................') +
    '<br>Guru Pendamping / Wali Kelas ' + esc(kelas) + nama(j.pendamping, j.pendamping === s.nama_guru ? s.nip : '') + '</td></tr></table></div>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Jurnal Kokurikuler ' + esc(j.judul) + '</title><style>' + CSS_JK + '</style></head><body>' + body + '</body></html>';
}

// ---------- Daftar ----------
async function daftarJk(root) {
  root.innerHTML = htmlSkeleton();
  let items;
  try { items = (await Api.ambil('jkDaftar', {})).data.items || []; } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  const kelas = items.map(function (x) { return x.kelas; }).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort();
  root.innerHTML = '<div class="judul-halaman"><div><h1>Jurnal Kokurikuler</h1><p>Jurnal pelaksanaan per kegiatan atau tema, diisi dari Program Kokurikuler.</p></div>' +
    '<a class="btn btn-utama" href="#/jurnalkoku/baru">' + ikon('plus') + ' Tulis jurnal</a></div>' +
    (items.length ? kelas.map(function (k) {
      const isi = items.filter(function (x) { return x.kelas === k; });
      return htmlFolder('Kelas ' + k, isi.length, isi.map(function (x) {
        return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid #e2e8f0;padding:10px 4px">' +
          '<div style="flex:1;min-width:200px"><b>' + esc(x.judul) + '</b><div class="hint">Semester ' + esc(x.semester) + ' · ' + esc(x.tahun) + ' · ' + esc(x.sesi) + ' sesi · diubah ' + esc(waktuLengkap(x.diperbarui)) + '</div></div>' +
          '<a class="btn btn-garis" href="#/jurnalkoku/' + encodeURIComponent(x.id) + '">' + ikon('pencil') + ' Edit</a>' +
          '<button type="button" class="btn btn-garis" data-hapus="' + esc(x.id) + '" data-nama="' + esc(x.judul) + '">' + ikon('trash-2') + ' Hapus</button></div>';
      }).join(''), kelas.length === 1);
    }).join('') : '<div class="kartu">' + htmlKosong('book-check', 'Belum ada jurnal', 'Klik "Tulis jurnal" untuk memulai.') + '</div>');
  root.querySelectorAll('[data-hapus]').forEach(function (tbl) {
    tbl.addEventListener('click', async function () {
      if (!(await konfirmasi({ judul: 'Hapus jurnal', pesan: 'Hapus jurnal "' + tbl.dataset.nama + '"? Data tidak bisa dikembalikan.', ya: 'Hapus', bahaya: true }))) return;
      try { toast((await Api.ambil('jkHapus', { id: tbl.dataset.hapus })).pesan, 'sukses'); if (root.isConnected) await daftarJk(root); } catch (err) { toast(err.message, 'galat'); }
    });
  });
  muatIkon();
}

// ---------- Editor ----------
async function editorJk(root, param) {
  root.innerHTML = htmlSkeleton();
  const set = Aplikasi.pengaturan || {};
  let id = param === 'baru' ? '' : param, dirty = false, programs = [], program = null, j, galatProgram = '';
  try {
    j = id ? (await Api.ambil('jkAmbil', { id: id })).data.data : {
      program_id: '', minggu: '', kelas: '', semester: '1', tahun: set.tahun_pelajaran || '', judul: '', subjudul: '', integrasi: '', alokasi: '', pendamping: set.nama_guru || '', target_luaran: '',
      rpm_id: '', jeda: 7, tujuan: '', bentuk: '', dimensi: '', mulai: hariIniIso(), catatan: '', capaian: '', tindak_lanjut: '', tanggal_ttd: '', sesi: [0, 1, 2, 3].map(sesiKosongJk_)
    };
  } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  try { programs = (await Api.ambil('kokurikulerDaftar', {})).data.items || []; } catch (err) { galatProgram = err.message; }
  let rpms = [], galatRpm = '';
  try { rpms = (await Api.ambil('rkDaftar', {})).data.items || []; } catch (err) { galatRpm = err.message; }
  Aplikasi.tahan = function () { return dirty; };

  const f = function (k, label, isi, penuh) { return '<div class="field' + (penuh ? ' penuh' : '') + '"><label for="jk-' + k + '">' + label + '</label>' + isi + '</div>'; };
  const inp = function (k, label, tipe, penuh) { return f(k, label, '<input class="input" id="jk-' + k + '" data-j="' + k + '" type="' + (tipe || 'text') + '" value="' + esc(j[k] || '') + '">', penuh); };
  const area = function (k, label, baris) { return f(k, label, '<textarea class="textarea" id="jk-' + k + '" data-j="' + k + '" rows="' + (baris || 3) + '">' + esc(j[k] || '') + '</textarea>', true); };
  const tombol = function (id2, kelas, ik, teks) { return '<button type="button" class="btn ' + kelas + '" id="' + id2 + '">' + ikon(ik) + ' ' + teks + '</button>'; };
  const kartu = function (ik, judul, ket, isi) { return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(ik) + '</div><div><h3>' + judul + '</h3><p>' + ket + '</p></div></div></div><div class="kartu-isi">' + isi + '</div></section>'; };
  const deret = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';
  const namaProgram = function (x) { return 'Kelas ' + x.kelas + ' · Semester ' + x.semester + ' · ' + x.tahun; };

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/jurnalkoku" class="kecil" style="text-decoration:none">← Daftar jurnal kokurikuler</a><h1>' + (id ? 'Edit jurnal kokurikuler' : 'Isi jurnal kokurikuler') + '</h1></div></div>' +
    kartu('notebook-pen', 'Sinkron dengan RPM Kokurikuler', 'Identitas dan tahapan mengikuti isi RPM. Refleksi yang sudah ditulis tidak dihapus.', '<div class="form-grid">' +
      f('rpm', 'RPM Kokurikuler', '<select class="pilih" id="jk-rpm"><option value="">Pilih RPM Kokurikuler</option>' + rpms.map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (x.id === j.rpm_id ? ' selected' : '') + '>Kelas ' + esc(x.kelas) + ' · ' + esc(x.judul) + '</option>';
      }).join('') + '</select>', true) + '</div>' + (galatRpm || !rpms.length ? '<p class="hint">' + esc(galatRpm || 'Belum ada RPM Kokurikuler tersimpan.') + '</p>' : '') +
      '<div style="' + deret + '">' + tombol('jk-sinkron', 'btn-garis', 'refresh-cw', 'Sinkronkan ulang dari RPM') + '</div>') +
    kartu('sprout', 'Atau langsung dari Program Kokurikuler', 'Dipakai bila belum ada RPM.', '<div class="form-grid">' +
      f('program', 'Program kokurikuler', '<select class="pilih" id="jk-program"><option value="">Pilih program</option>' + programs.map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (x.id === j.program_id ? ' selected' : '') + '>' + esc(namaProgram(x)) + '</option>';
      }).join('') + '</select>', true) +
      f('minggu', 'Kegiatan / tema', '<select class="pilih" id="jk-minggu"><option value="">Pilih program dulu</option></select>', true) +
      f('jumlah', 'Jumlah sesi (baris jurnal)', '<select class="pilih" id="jk-jumlah">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<option' + (n === j.sesi.length ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>') +
      inp('mulai', 'Tanggal sesi pertama', 'date') + '</div>' +
      (galatProgram || !programs.length ? '<p class="hint">' + esc(galatProgram || 'Belum ada program kokurikuler tersimpan. Buat dulu di Generator Kokurikuler.') + '</p>' : '')) +
    kartu('file-text', 'Identitas jurnal', 'Terisi dari program, boleh diubah.', '<div class="form-grid">' +
      inp('judul', 'Judul kegiatan', 'text', true) + inp('subjudul', 'Keterangan di bawah judul', 'text', true) +
      f('kelas', 'Kelas', '<select class="pilih" id="jk-kelas" data-j="kelas"><option value="">Pilih</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option' + (String(n) === String(j.kelas) ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>') +
      f('semester', 'Semester', '<select class="pilih" id="jk-semester" data-j="semester">' + ['1', '2'].map(function (n) { return '<option' + (n === j.semester ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>') +
      inp('tahun', 'Tahun ajaran') + inp('alokasi', 'Alokasi waktu') + inp('integrasi', 'Fokus integrasi') + inp('target_luaran', 'Target luaran') + inp('pendamping', 'Guru pendamping') + '</div>') +
    kartu('list-checks', 'Tahapan dan refleksi per sesi', 'Hasil AI adalah draf. Sesuaikan dengan kejadian di kelas.', area('catatan', 'Catatan pengamatan Anda (opsional, dipakai AI untuk refleksi)', 2) +
      '<div style="' + deret + '">' + tombol('jk-ai-tahap', 'btn-garis', 'sparkles', 'Susun tahapan dengan AI') + tombol('jk-ai-refleksi', 'btn-garis', 'sparkles', 'Susun refleksi dan tindak lanjut dengan AI') + '</div><div id="jk-sesi"></div>') +
    kartu('flag', 'Rekapitulasi dan tanda tangan', 'Bahan deskripsi rapor.', '<div class="form-grid">' + area('capaian', 'Capaian umum kelas') + area('tindak_lanjut', 'Rencana tindak lanjut') +
      inp('tanggal_ttd', 'Tanggal tanda tangan (kosong = sesi terakhir)', 'date') + '</div>') +
    '<div style="' + deret + '">' + tombol('jk-simpan', 'btn-utama', 'save', 'Simpan') + tombol('jk-pratinjau', 'btn-garis', 'eye', 'Pratinjau') + tombol('jk-cetak', 'btn-garis', 'printer', 'Cetak / Simpan PDF') +
    tombol('jk-hapus', 'btn-garis', 'trash-2', 'Hapus') + '</div>';

  const q = function (s) { return root.querySelector(s); };
  const ubah = function () { dirty = true; };
  q('#jk-hapus').style.display = id ? '' : 'none';

  function gambarSesi() {
    q('#jk-sesi').innerHTML = j.sesi.map(function (s, i) {
      const isi = function (k, label, tipe) {
        return '<div class="field' + (tipe === 'area' ? ' penuh' : '') + '"><label>' + label + '</label>' + (tipe === 'area' ? '<textarea class="textarea" rows="2" data-s="' + k + '">' + esc(s[k]) + '</textarea>'
          : '<input class="input" type="' + (tipe || 'text') + '" data-s="' + k + '" value="' + esc(s[k]) + '">') + '</div>';
      };
      return '<div data-i="' + i + '" style="border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin-top:10px"><b>Sesi ' + (i + 1) + '</b><div class="form-grid" style="margin-top:8px">' +
        isi('tanggal', 'Tanggal', 'date') + isi('tahap', 'Tahapan') + isi('aktivitas', 'Rincian aktivitas', 'area') + isi('dimensi', 'Dimensi profil') + isi('luaran', 'Luaran') +
        isi('siswa', 'Refleksi siswa', 'area') + isi('guru', 'Catatan guru', 'area') + '</div></div>';
    }).join('');
  }
  function isiKotak(k, v) { j[k] = v; const el = q('#jk-' + k); if (el) el.value = v; }
  function tanggalOtomatis() { j.sesi.forEach(function (s, i) { s.tanggal = tambahHariJk_(j.mulai, (j.jeda === 0 ? 0 : 7) * i); }); }
  function aturJumlah(n) {
    while (j.sesi.length < n) { const s = sesiKosongJk_(j.sesi.length); s.tanggal = tambahHariJk_(j.mulai, (j.jeda === 0 ? 0 : 7) * j.sesi.length); j.sesi.push(s); }
    j.sesi.length = n;
    q('#jk-jumlah').value = n;
  }

  async function muatProgram(pid) {
    program = null;
    q('#jk-minggu').innerHTML = '<option value="">' + (pid ? 'Memuat…' : 'Pilih program dulu') + '</option>';
    if (!pid) return;
    try { program = (await Api.ambil('kokurikulerAmbil', { id: pid })).data.data; } catch (err) { toast(err.message, 'galat'); return; }
    q('#jk-minggu').innerHTML = opsiTemaKoku_(program, j.minggu);
  }

  async function sinkronRpm(rid) {
    let r;
    try { r = (await Api.ambil('rkAmbil', { id: rid })).data.data; } catch (err) { toast(err.message, 'galat'); return false; }
    if (!root.isConnected) return false;
    const h = dariRpmJk_(r);
    if (!h.sesi.length) { toast('RPM itu belum berisi kegiatan.', 'galat'); return false; }
    const lama = j.sesi;
    j.rpm_id = rid; j.jeda = h.jeda; j.program_id = ''; j.minggu = '';
    q('#jk-program').value = '';
    q('#jk-minggu').innerHTML = '<option value="">Pilih program dulu</option>';
    Object.keys(h.identitas).forEach(function (k) { isiKotak(k, h.identitas[k]); });
    j.sesi = h.sesi.map(function (s, k) { return Object.assign({ siswa: lama[k] ? lama[k].siswa : '', guru: lama[k] ? lama[k].guru : '' }, s); });
    q('#jk-jumlah').value = j.sesi.length;
    gambarSesi();
    ubah();
    return true;
  }
  const tombolSinkron = function () { q('#jk-sinkron').style.display = j.rpm_id ? '' : 'none'; };
  tombolSinkron();
  q('#jk-rpm').addEventListener('change', async function () {
    const v = this.value;
    if (!v) { j.rpm_id = ''; ubah(); tombolSinkron(); return; }
    if (adaIsian() && !(await konfirmasi({ judul: 'Ambil dari RPM?', pesan: 'Identitas dan tahapan akan diganti. Periksa kembali refleksi tiap sesi.', ya: 'Ganti' }))) { this.value = j.rpm_id || ''; return; }
    if (!(await sinkronRpm(v))) this.value = j.rpm_id || '';
    tombolSinkron();
  });
  q('#jk-sinkron').addEventListener('click', async function (e) {
    const tbl = e.currentTarget;
    if (!(await konfirmasi({ judul: 'Sinkronkan ulang?', pesan: 'Identitas dan tahapan diganti sesuai RPM terbaru.', ya: 'Sinkronkan' }))) return;
    await denganLoading(tbl, async function () { if (await sinkronRpm(j.rpm_id)) toast('Jurnal sudah sesuai RPM.', 'sukses'); });
  });

  function isiDariProgram(i) {
    j.rpm_id = ''; j.jeda = 7; q('#jk-rpm').value = ''; q('#jk-sinkron').style.display = 'none';
    const m = program.minggu[i];
    // Tema yang dipakai beberapa pertemuan menjadi satu jurnal, satu baris per pertemuan.
    const sama = grupDariKoku_(program.minggu, i).map(function (n) { return program.minggu[n]; });
    aturJumlah(sama.length > 1 ? Math.min(sama.length, 8) : j.sesi.length);
    const jp = parseInt(program.jp, 10);
    j.kelas = String(program.kelas);
    isiKotak('kelas', j.kelas); isiKotak('semester', String(program.semester)); isiKotak('tahun', program.tahun);
    isiKotak('judul', m.tema); isiKotak('integrasi', m.integrasi); isiKotak('subjudul', subjudulJk_(m.integrasi));
    isiKotak('alokasi', jp ? jp + ' JP (' + jp + ' x 35 mnt) / sesi' : '');
    j.tujuan = m.tp; j.bentuk = m.bentuk; j.dimensi = m.dimensi.join(', ');
    const produk = bacaRincian(m.rincian).produk;
    const judulBentuk = /^([^:]{2,90}):/.exec(m.bentuk || '');
    isiKotak('target_luaran', produk.length ? produk.join(', ').replace(/\./g, '') : judulBentuk ? 'Hasil ' + judulBentuk[1] : '');
    const bagi = bagiAktivitasJk_(m.bentuk, j.sesi.length);
    j.sesi = j.sesi.map(function (s, k) {
      return Object.assign(sesiKosongJk_(k), { tanggal: s.tanggal, aktivitas: sama.length > 1 ? bagiAktivitasJk_((sama[k] || m).bentuk, 1)[0] : bagi[k], dimensi: m.dimensi.join(' & ') });
    });
    j.capaian = ''; j.tindak_lanjut = ''; isiKotak('capaian', ''); isiKotak('tindak_lanjut', '');
    tanggalOtomatis();
    gambarSesi();
    ubah();
  }

  const adaIsian = function () { return j.sesi.some(function (s) { return s.siswa || s.guru; }) || !!j.capaian; };

  root.addEventListener('input', function (e) {
    const t = e.target, baris = t.closest('[data-i]');
    if (t.dataset.j) {
      j[t.dataset.j] = t.value; ubah();
      if (t.dataset.j === 'mulai') { tanggalOtomatis(); gambarSesi(); }
      if (t.dataset.j === 'integrasi') isiKotak('subjudul', subjudulJk_(t.value));
    } else if (baris && t.dataset.s) { j.sesi[baris.dataset.i][t.dataset.s] = t.value; ubah(); }
  });
  q('#jk-program').addEventListener('change', async function () { j.program_id = this.value; j.minggu = ''; ubah(); await muatProgram(j.program_id); });
  q('#jk-minggu').addEventListener('change', async function () {
    const v = this.value;
    if (v === '' || !program) return;
    if (adaIsian() && !(await konfirmasi({ judul: 'Ganti kegiatan?', pesan: 'Tahapan, refleksi, dan rekapitulasi akan diganti.', ya: 'Ganti' }))) { this.value = j.minggu; return; }
    j.minggu = v;
    isiDariProgram(Number(v));
  });
  q('#jk-jumlah').addEventListener('change', function () { aturJumlah(Number(this.value)); gambarSesi(); ubah(); });

  async function ai(tbl, tugas) {
    if (!j.judul.trim()) { toast('Pilih kegiatan atau isi judul kegiatan.', 'galat'); return; }
    const sudah = j.sesi.some(function (s) { return tugas === 'tahapan' ? s.aktivitas.trim() : s.siswa.trim() || s.guru.trim(); });
    if (sudah && !(await konfirmasi({ judul: 'Ganti dengan hasil AI?', pesan: (tugas === 'tahapan' ? 'Tahapan dan aktivitas' : 'Refleksi dan tindak lanjut') + ' yang sudah ada akan diganti.', ya: 'Ganti' }))) return;
    await denganLoading(tbl, async function () {
      try {
        const n = j.sesi.length;
        const h = (await Api.ambil('aiJurnalKoku', { tugas: tugas, masukan: j }, { timeout: 150000 })).data;
        if (!root.isConnected || j.sesi.length !== n) return;
        h.sesi.forEach(function (x, i) { Object.assign(j.sesi[i], x); });
        if (tugas === 'tahapan') { if (h.target_luaran) isiKotak('target_luaran', h.target_luaran); }
        else { isiKotak('capaian', h.capaian); isiKotak('tindak_lanjut', h.tindak_lanjut); }
        gambarSesi();
        ubah();
        toast('Draf AI terisi. Periksa sebelum menyimpan.', 'sukses');
      } catch (err) { toast(err.message, 'galat'); }
    });
  }
  q('#jk-ai-tahap').addEventListener('click', function (e) { ai(e.currentTarget, 'tahapan'); });
  q('#jk-ai-refleksi').addEventListener('click', function (e) { ai(e.currentTarget, 'refleksi'); });

  q('#jk-simpan').addEventListener('click', function (e) {
    if (!j.kelas || !j.judul.trim()) { toast('Isi kelas dan judul kegiatan.', 'galat'); return; }
    denganLoading(e.currentTarget, async function () {
      try {
        const h = await Api.ambil('jkSimpan', { id: id, data: j });
        dirty = false;
        toast(h.pesan, 'sukses');
        if (!id) {
          id = h.data.id;
          q('#jk-hapus').style.display = '';
          history.replaceState(null, '', '#/jurnalkoku/' + encodeURIComponent(id));
          Aplikasi.hashSaatIni = location.hash;
        }
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  const dokumen = function () {
    const terakhir = j.sesi.map(function (s) { return s.tanggal; }).filter(String).sort().pop() || '';
    return htmlDokumenJk(Object.assign({}, j, { tanggal_ttd: j.tanggal_ttd || terakhir }), set);
  };
  q('#jk-pratinjau').addEventListener('click', function () { pratinjauDokumen('Pratinjau Jurnal Kokurikuler', dokumen()); });
  q('#jk-cetak').addEventListener('click', function () { cetakHtml(dokumen()); });
  q('#jk-hapus').addEventListener('click', async function () {
    if (!(await konfirmasi({ judul: 'Hapus jurnal', pesan: 'Jurnal ini akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
    try { await Api.ambil('jkHapus', { id: id }); dirty = false; location.hash = '#/jurnalkoku'; } catch (err) { toast(err.message, 'galat'); }
  });

  if (!j.sesi[0].tanggal && !id) tanggalOtomatis();
  gambarSesi();
  muatIkon();
  await muatProgram(j.program_id);
}

Halaman.jurnalkoku = {
  judul: 'Jurnal Kokurikuler',
  render: function (root, param) { return param ? editorJk(root, param) : daftarJk(root); }
};
