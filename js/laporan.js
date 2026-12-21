/* SMART TEACHER — Laporan Pembelajaran (Tahap 7): rekap dari data tersimpan, grafik, ringkasan, cetak, dan PDF */

const KOLOM_LAPORAN = ['judul', 'periode_awal', 'periode_akhir', 'semester', 'tahun_pelajaran', 'kelas', 'mapel', 'status'];
const ID_FILTER_LAPORAN = ['periode_awal', 'periode_akhir', 'semester', 'tahun_pelajaran', 'kelas', 'mapel'];
const JENIS_REKAP = ['rpm', 'lkm', 'media', 'asesmen', 'jurnal'];
const WARNA_REKAP = { rpm: '#2563eb', lkm: '#16a34a', media: '#eab308', asesmen: '#0d9488', jurnal: '#4f46e5' };

const FIELD_LAPORAN = {
  filter: [
    { id: 'judul', label: 'Judul laporan', opsional: true, penuh: true, hint: 'Bila dikosongkan, judul dibuat otomatis dari periode dan filter.' },
    { id: 'periode_awal', label: 'Periode dari tanggal', tipe: 'date', opsional: true },
    { id: 'periode_akhir', label: 'Periode sampai tanggal', tipe: 'date', opsional: true },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'], opsional: true },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027', opsional: true },
    { id: 'kelas', label: 'Kelas', tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'], opsional: true },
    { id: 'mapel', label: 'Mata pelajaran', opsional: true, placeholder: 'Kosong = semua mata pelajaran' }
  ],
  narasi: [
    { id: 'ringkasan', label: 'Ringkasan', tipe: 'textarea', penuh: true, baris: 4, hint: 'Ringkas isi laporan dengan kata-kata Anda. Boleh disusun AI dari data, lalu Anda periksa.' },
    { id: 'rekomendasi', label: 'Tindak lanjut / rekomendasi', tipe: 'textarea', penuh: true, baris: 4, opsional: true, hint: 'Satu butir per baris.' }
  ]
};

function idsLaporan() {
  const ids = [];
  Object.keys(FIELD_LAPORAN).forEach(function (g) { FIELD_LAPORAN[g].forEach(function (f) { ids.push(f.id); }); });
  return ids;
}

function labelBulan(ym) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(ym));
  return m && BULAN_PANJANG[Number(m[2]) - 1] ? BULAN_PANJANG[Number(m[2]) - 1] + ' ' + m[1] : String(ym);
}

function persenTeks(v) { return v === null || v === undefined || v === '' ? '-' : String(v).replace('.', ',') + '%'; }

function teksPeriode(f) {
  f = f || {};
  if (f.periode_awal && f.periode_akhir) return tanggalPanjang(f.periode_awal) + ' s.d. ' + tanggalPanjang(f.periode_akhir);
  if (f.periode_awal) return 'sejak ' + tanggalPanjang(f.periode_awal);
  if (f.periode_akhir) return 'sampai ' + tanggalPanjang(f.periode_akhir);
  return 'Semua periode';
}

function judulOtomatisLaporan(f) {
  const bagian = [teksPeriode(f), f.semester ? 'Semester ' + f.semester : '', f.tahun_pelajaran, f.kelas ? 'Kelas ' + f.kelas : '', f.mapel].filter(function (x) { return x && x !== 'Semua periode'; });
  return ('Laporan Pembelajaran' + (bagian.length ? ' ' + bagian.join(' · ') : '')).slice(0, 200);
}

// ---------- Panel hasil di editor (grafik batang bergaya dashboard) ----------

function htmlBatang(label, n, maks, warna) {
  return '<div class="batang-baris"><span>' + esc(label) + '</span><div class="batang-jalur"><div class="batang-isi" style="width:' + (maks ? n / maks * 100 : 0) + '%;background:' + warna + '"></div></div><span class="batang-angka">' + n + '</span></div>';
}

function htmlPanelRekap(h) {
  const dok = h.dokumen;
  const maks = Math.max(1, Math.max.apply(null, JENIS_REKAP.map(function (k) { return dok[k].total; })));
  const bulan = h.jurnal.per_bulan;
  const maksBulan = Math.max(1, Math.max.apply(null, bulan.map(function (b) { return b.jumlah; }).concat([1])));
  const kartu = function (judul, nilai, ket) { return '<div class="stat-mini"><span>' + esc(judul) + '</span><strong>' + esc(nilai) + '</strong>' + (ket ? '<small>' + esc(ket) + '</small>' : '') + '</div>'; };
  return '<div class="stat-mini-grid">' +
    kartu('Dokumen tersimpan', JENIS_REKAP.reduce(function (a, k) { return a + dok[k].total; }, 0), 'RPM, LKM, media, asesmen, jurnal') +
    kartu('Pertemuan (jurnal)', h.jurnal.pertemuan, h.jurnal.ada_refleksi + ' memuat refleksi') +
    kartu('Rata-rata kehadiran', persenTeks(h.jurnal.persen_hadir), h.jurnal.berisi_kehadiran ? 'dari ' + h.jurnal.berisi_kehadiran + ' jurnal yang kehadirannya terisi' : 'belum ada jurnal dengan kehadiran terisi') +
    kartu('Jumlah soal asesmen', h.jumlah_soal, '') + '</div>' +
    '<h4 class="sub-rekap">Dokumen per jenis</h4><div class="batang batang-rapat">' +
    JENIS_REKAP.map(function (k) { return htmlBatang(KATEGORI_UI[k].label + ' (Final ' + dok[k].final + ')', dok[k].total, maks, WARNA_REKAP[k]); }).join('') + '</div>' +
    '<h4 class="sub-rekap">Keterkaitan RPM</h4><p class="hint">Dari ' + h.turunan.rpm + ' RPM: ' + h.turunan.punya_lkm + ' punya LKM, ' + h.turunan.punya_media + ' punya media, ' + h.turunan.punya_asesmen + ' punya asesmen, ' + h.turunan.punya_jurnal + ' punya jurnal.</p>' +
    '<h4 class="sub-rekap">Jurnal per bulan</h4>' + (bulan.length ? '<div class="batang batang-rapat">' + bulan.map(function (b) { return htmlBatang(labelBulan(b.bulan), b.jumlah, maksBulan, WARNA_REKAP.jurnal); }).join('') + '</div>' : '<p class="hint">Belum ada jurnal pada filter ini.</p>') +
    (h.jurnal.per_mapel.length ? '<h4 class="sub-rekap">Pertemuan per mata pelajaran</h4><ul class="daftar-rapat">' + h.jurnal.per_mapel.map(function (m) { return '<li>' + esc(m.mapel + ' · Kelas ' + m.kelas) + ': <strong>' + m.pertemuan + '</strong> pertemuan</li>'; }).join('') + '</ul>' : '') +
    (h.jurnal.kendala.length ? '<h4 class="sub-rekap">Kendala yang tercatat di jurnal</h4><ul class="daftar-rapat">' + h.jurnal.kendala.map(function (x) { return '<li>' + esc(tanggalIndo(x.tanggal) + ' · ' + x.mapel + ': ' + x.teks) + '</li>'; }).join('') + '</ul>' : '') +
    (h.jurnal.tindak_lanjut.length ? '<h4 class="sub-rekap">Tindak lanjut yang tercatat di jurnal</h4><ul class="daftar-rapat">' + h.jurnal.tindak_lanjut.map(function (x) { return '<li>' + esc(tanggalIndo(x.tanggal) + ' · ' + x.mapel + ': ' + x.teks) + '</li>'; }).join('') + '</ul>' : '') +
    '<p class="hint">Data dihitung ' + esc(waktuLengkap(h.dibuat)) + '. Dokumen dihitung menurut tanggal dibuat, jurnal menurut tanggal pembelajaran.</p>';
}

// ---------- Dokumen cetak ----------

function cssLaporan() {
  return cssLkm({ tema: 'Biru Ceria', ukuran_huruf: 'Normal' }).replace(/body\{[^}]*\}/, 'body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.45}') +
    'table.data td,table.data th{border:1px solid #475569;padding:4px 7px;vertical-align:top}table.data th{background:#dbeafe;color:#1e3a8a}td.c{text-align:center}td.k{width:30%;font-weight:bold;background:#eff6ff;color:#1e3a8a}' +
    'table.bar td{border:0;padding:3px 4px;vertical-align:middle}table.bar td.n{width:34px;text-align:right;font-weight:bold}table.bar td.l{width:34%}table.bar table td{height:11px;padding:0;border:0}p.kosong{color:#64748b;font-style:italic;margin:2px 0}';
}

function htmlBarDok(label, n, maks, warna) {
  const lebar = maks ? Math.max(0, Math.round(n / maks * 100)) : 0;
  return '<tr><td class="l">' + esc(label) + '</td><td>' + (lebar ? '<table style="width:' + lebar + '%"><tr><td style="background:' + warna + '">&nbsp;</td></tr></table>' : '') + '</td><td class="n">' + n + '</td></tr>';
}

function htmlDokumenLaporan(d, s) {
  s = s || {};
  const h = d.hasil;
  const judul = d.judul || judulOtomatisLaporan(d);
  const filter = [['Periode', teksPeriode(d)], ['Semester / tahun pelajaran', [d.semester, d.tahun_pelajaran].filter(Boolean).join(' / ') || 'Semua'], ['Kelas', d.kelas ? 'Kelas ' + d.kelas : 'Semua kelas'], ['Mata pelajaran', d.mapel || 'Semua mata pelajaran']];
  let isi = htmlKopSekolah(s) + '<h1>LAPORAN PEMBELAJARAN</h1><p style="text-align:center;margin-top:-8px"><b>' + esc(judul) + '</b></p>' +
    '<table class="data">' + [['Satuan pendidikan', s.nama_sekolah], ['Nama guru', s.nama_guru]].concat(filter).map(function (b) { return '<tr><td class="k">' + esc(b[0]) + '</td><td>' + (b[1] ? esc(b[1]) : '-') + '</td></tr>'; }).join('') + '</table>';
  if (!h) {
    isi += '<h2>Data laporan</h2><p class="kosong">Data belum dihitung. Buka editor laporan lalu pilih "Hitung dari data tersimpan".</p>';
  } else {
    const dok = h.dokumen;
    const maks = Math.max(1, Math.max.apply(null, JENIS_REKAP.map(function (k) { return dok[k].total; })));
    isi += '<h2>Dokumen pembelajaran</h2><table class="data"><tr><th>Jenis</th><th>Total</th><th>Final</th><th>Draft</th></tr>' +
      JENIS_REKAP.map(function (k) { return '<tr><td>' + esc(KATEGORI_UI[k].nama) + '</td><td class="c">' + dok[k].total + '</td><td class="c">' + dok[k].final + '</td><td class="c">' + dok[k].draft + '</td></tr>'; }).join('') + '</table>' +
      '<table class="bar" style="margin-top:6px">' + JENIS_REKAP.map(function (k) { return htmlBarDok(KATEGORI_UI[k].label, dok[k].total, maks, WARNA_REKAP[k]); }).join('') + '</table>' +
      '<p>Keterkaitan RPM: dari ' + h.turunan.rpm + ' RPM, ' + h.turunan.punya_lkm + ' memiliki LKM, ' + h.turunan.punya_media + ' memiliki media, ' + h.turunan.punya_asesmen + ' memiliki asesmen, dan ' + h.turunan.punya_jurnal + ' memiliki jurnal. Jumlah soal asesmen tersimpan: ' + h.jumlah_soal + '.</p>' +
      '<h2>Jurnal pembelajaran</h2><table class="data"><tr><td class="k">Jumlah pertemuan</td><td>' + h.jurnal.pertemuan + '</td></tr><tr><td class="k">Rata-rata kehadiran murid</td><td>' + esc(persenTeks(h.jurnal.persen_hadir)) +
      (h.jurnal.berisi_kehadiran ? ' (hadir ' + h.jurnal.hadir + ', tidak hadir ' + h.jurnal.tidak_hadir + '; dari ' + h.jurnal.berisi_kehadiran + ' jurnal yang kehadirannya terisi)' : '') + '</td></tr></table>';
    if (h.jurnal.per_bulan.length) {
      const mb = Math.max.apply(null, h.jurnal.per_bulan.map(function (b) { return b.jumlah; }));
      isi += '<table class="bar" style="margin-top:6px">' + h.jurnal.per_bulan.map(function (b) { return htmlBarDok(labelBulan(b.bulan), b.jumlah, mb, WARNA_REKAP.jurnal); }).join('') + '</table>';
    }
    if (h.jurnal.per_mapel.length) isi += '<table class="data" style="margin-top:6px"><tr><th>Mata pelajaran</th><th>Kelas</th><th>Pertemuan</th></tr>' + h.jurnal.per_mapel.map(function (m) { return '<tr><td>' + esc(m.mapel) + '</td><td class="c">' + esc(m.kelas) + '</td><td class="c">' + m.pertemuan + '</td></tr>'; }).join('') + '</table>';
    const daftar = function (arr) { return arr.length ? '<ul>' + arr.map(function (x) { return '<li>' + esc(tanggalIndo(x.tanggal) + ' (' + x.mapel + (x.kelas ? ', kelas ' + x.kelas : '') + '): ' + x.teks) + '</li>'; }).join('') + '</ul>' : '<p class="kosong">Tidak ada catatan.</p>'; };
    isi += '<h2>Kendala yang tercatat di jurnal</h2>' + daftar(h.jurnal.kendala) + '<h2>Tindak lanjut yang tercatat di jurnal</h2>' + daftar(h.jurnal.tindak_lanjut);
    if (h.aktivitas.per_aksi.length) isi += '<h2>Aktivitas penyusunan dokumen</h2><table class="data"><tr><th>Aktivitas</th><th>Jumlah</th></tr>' + h.aktivitas.per_aksi.map(function (a) { return '<tr><td>' + esc(a.aksi) + '</td><td class="c">' + a.jumlah + '</td></tr>'; }).join('') + '</table>' +
      (h.aktivitas.terfilter_periode_saja ? '<p class="kosong">Aktivitas hanya difilter menurut periode.</p>' : '');
  }
  isi += '<h2>Ringkasan</h2>' + (String(d.ringkasan || '').trim() ? teksKeHtml(d.ringkasan) : '<p class="kosong">-</p>') +
    '<h2>Tindak lanjut / rekomendasi</h2>' + (String(d.rekomendasi || '').trim() ? teksKeHtml(d.rekomendasi) : '<p class="kosong">-</p>') +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah<div class="ruang"></div><b><u>' + esc(s.kepala_sekolah || '..............................') + '</u></b><br>' + (s.nip_kepala ? 'NIP. ' + esc(s.nip_kepala) : '') + '</td>' +
    '<td>' + esc(s.kota_dokumen ? s.kota_dokumen + ', ' : '') + esc(tanggalPanjang(h && h.dibuat ? String(h.dibuat).slice(0, 10) : hariIniJurnal())) + '<br>Guru<div class="ruang"></div><b><u>' + esc(s.nama_guru || '..............................') + '</u></b><br>' + (s.nip ? 'NIP. ' + esc(s.nip) : '') + '</td></tr></table>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Laporan pembelajaran</title><style>' + CSS_DOKUMEN + cssLaporan() + '</style></head><body>' + isi + '</body></html>';
}

// ---------- Editor ----------

async function editorLaporan(root, param) {
  let id = param === 'baru' ? '' : param;
  let d = {};
  let dirty = false;
  let hasil = null;
  let basi = false;
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'laporan', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, isi);
      KOLOM_LAPORAN.forEach(function (k) { d[k] = row[k]; });
      hasil = isi.hasil || null;
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/laporan">Kembali ke daftar laporan</a></p></div>';
      return;
    }
  } else {
    d = { status: 'Draft', semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '' };
  }

  const nilai = function (f) { return d[f.id] === undefined || d[f.id] === null ? '' : String(d[f.id]); };
  const grid = function (arr) { return '<div class="form-grid">' + arr.map(function (f) { return htmlFieldRpm(f, nilai(f)); }).join('') + '</div>'; };

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/laporan" class="kecil" style="text-decoration:none">← Daftar laporan</a><h1>' + (id ? 'Edit laporan' : 'Buat laporan') + '</h1>' +
    '<p>Pilih filter, hitung dari data tersimpan, lalu tulis atau periksa ringkasannya. Semua angka berasal dari database, bukan dari AI.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Ringkasan dari AI belum diperiksa</h4><p>AI hanya menarasikan angka dari database. Periksa kalimatnya sebelum disimpan.</p></div></div>' +
    '<form id="form-laporan" novalidate>' +
    htmlBagianForm('filter', 'Filter Laporan', 'Kosongkan filter yang tidak dipakai. Semester dan tahun pelajaran dibaca dari isi dokumen.', grid(FIELD_LAPORAN.filter),
      '<div class="ai-bar"><button type="button" class="btn btn-utama btn-kecil" id="b-hitung">' + ikon('calculator') + ' Hitung dari data tersimpan</button><span class="hint" id="info-hitung"></span></div>') +
    htmlBagianForm('bar-chart-3', 'Hasil Rekap', 'Statistik dan grafik sederhana dari data yang tersimpan.', '<div id="panel-rekap"></div>') +
    htmlBagianForm('pencil-line', 'Ringkasan dan Tindak Lanjut', 'Tulis sendiri, atau susun dengan AI dari angka di atas lalu periksa.', grid(FIELD_LAPORAN.narasi),
      '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-narasi">' + ikon('sparkles') + ' Susun ringkasan dengan AI</button><span class="hint">AI hanya memakai data hasil hitung dan tidak menambah angka.</span></div>') +
    htmlStatusDokumen(d, 'memiliki rekap yang sudah dihitung sesuai filter terbaru dan ringkasan') +
    '<div class="aksi-form"><a class="btn btn-garis" href="#/laporan">Kembali</a>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Unduh PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="b-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="b-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="b-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const $f = function (k) { return root.querySelector('#f-' + k); };
  const ids = idsLaporan();
  const form = root.querySelector('#form-laporan');
  const panel = root.querySelector('#panel-rekap');

  function tandaiUbah() { dirty = true; const c = root.querySelector('#status-simpan'); c.textContent = 'Belum disimpan'; c.classList.add('kuning'); }
  function tandaiTersimpan() { dirty = false; const c = root.querySelector('#status-simpan'); c.textContent = 'Tersimpan'; c.classList.remove('kuning'); }
  Aplikasi.tahan = function () { return dirty; };
  form.addEventListener('input', tandaiUbah);
  form.addEventListener('change', tandaiUbah);

  function gambarPanel() {
    const info = root.querySelector('#info-hitung');
    if (!hasil) { panel.innerHTML = '<p class="hint daftar-kosong">Belum ada hasil. Atur filter lalu pilih "Hitung dari data tersimpan".</p>'; info.textContent = ''; return; }
    panel.innerHTML = (basi ? '<div class="status-kotak peringatan" style="margin-bottom:14px">' + ikon('triangle-alert') + '<span>Filter sudah diubah setelah penghitungan terakhir. Hitung ulang agar hasilnya sesuai.</span></div>' : '') + htmlPanelRekap(hasil);
    info.textContent = basi ? 'Filter berubah: hitung ulang.' : 'Dihitung ' + waktuLengkap(hasil.dibuat) + '.';
    muatIkon();
  }
  gambarPanel();
  ID_FILTER_LAPORAN.forEach(function (k) {
    const tandai = function () { if (hasil && !basi) { basi = true; gambarPanel(); } };
    $f(k).addEventListener('input', tandai); $f(k).addEventListener('change', tandai);
  });

  function ambilFilter() { const o = {}; ID_FILTER_LAPORAN.forEach(function (k) { o[k] = $f(k).value.trim(); }); return o; }
  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { o[k] = $f(k).value.trim(); });
    o.status = $f('status').value;
    o.hasil = hasil;
    return o;
  }
  function tampilGalat(peta) {
    ids.forEach(function (k) {
      const g = root.querySelector('#g-' + k);
      if (g) { g.textContent = peta[k] || ''; g.hidden = !peta[k]; }
      $f(k).setAttribute('aria-invalid', peta[k] ? 'true' : 'false');
    });
  }
  function validasiFilter(o) {
    const g = {};
    if (o.periode_awal && !tanggalAsli(o.periode_awal)) g.periode_awal = 'Tanggal tidak valid.';
    if (o.periode_akhir && !tanggalAsli(o.periode_akhir)) g.periode_akhir = 'Tanggal tidak valid.';
    if (o.periode_awal && o.periode_akhir && o.periode_awal > o.periode_akhir) g.periode_akhir = 'Tanggal akhir tidak boleh sebelum tanggal awal.';
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    return g;
  }

  root.querySelector('#b-hitung').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const f = ambilFilter();
    const g = validasiFilter(f);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Periksa kembali filter yang ditandai.', 'galat'); return; }
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('rekapLaporan', { filter: f }, { timeout: 60000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      hasil = h.data; basi = false;
      gambarPanel(); tandaiUbah();
      toast('Rekap dihitung dari data tersimpan.', 'sukses');
    });
  });

  root.querySelector('#ai-narasi').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const f = ambilFilter();
    const g = validasiFilter(f);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Periksa kembali filter yang ditandai.', 'galat'); return; }
    if ((!hasil || basi) && !(await konfirmasi({ judul: 'Hasil belum dihitung ulang', pesan: 'AI akan memakai data terbaru sesuai filter saat ini, tetapi panel hasil belum diperbarui. Tekan "Hitung dari data tersimpan" lebih dulu agar tampilannya sama. Tetap lanjutkan?', ya: 'Tetap lanjutkan' }))) return;
    if (($f('ringkasan').value.trim() || $f('rekomendasi').value.trim()) && !(await konfirmasi({ judul: 'Ganti ringkasan?', pesan: 'Ringkasan dan rekomendasi yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiLaporan', { tugas: 'narasi', filter: f }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      $f('ringkasan').value = h.data.ringkasan || '';
      $f('rekomendasi').value = h.data.rekomendasi || '';
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Draf ringkasan sudah masuk. Periksa dan sesuaikan.', 'sukses');
    });
  });

  async function simpan() {
    const o = ambilNilai();
    const g = validasiFilter(o);
    if (o.status === 'Final') {
      if (!hasil) g.ringkasan = 'Hitung rekap dari data tersimpan terlebih dahulu untuk dokumen Final.';
      else if (basi) g.ringkasan = 'Filter berubah setelah penghitungan terakhir. Hitung ulang untuk dokumen Final.';
      else if (!o.ringkasan) g.ringkasan = 'Tulis ringkasan untuk dokumen Final.';
    }
    tampilGalat(g);
    if (Object.keys(g).length) {
      toast(g.ringkasan || 'Periksa kembali isian yang ditandai.', 'galat');
      const p = root.querySelector('[aria-invalid="true"]');
      if (p) { p.scrollIntoView({ block: 'center' }); p.focus(); }
      return false;
    }
    if (!o.judul) { o.judul = judulOtomatisLaporan(o); $f('judul').value = o.judul; }
    const isi = { versi: 1, ringkasan: o.ringkasan, rekomendasi: o.rekomendasi, hasil: o.hasil };
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi laporan terlalu panjang untuk disimpan. Persempit filter laporan.', 'galat'); return false; }
    const data = { data_json: json };
    KOLOM_LAPORAN.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'laporan', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/laporan/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'laporan', id: id, data: data });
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
    if (hasil && basi) toast('Perhatian: filter berubah setelah penghitungan terakhir, angka pada dokumen masih hasil lama.', 'info');
  }
  const htmlSaatIni = function () { return htmlDokumenLaporan(ambilNilai(), Aplikasi.pengaturan); };

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { peringatIdentitas(); pratinjauDokumen('Pratinjau laporan', htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { peringatIdentitas(); cetakHtml(htmlSaatIni()); });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    const html = htmlSaatIni();
    if (html.length > 100000) { toast('Dokumen terlalu besar untuk dibuat PDF di server. Gunakan Cetak lalu "Simpan sebagai PDF".', 'galat'); return; }
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'laporan', id: id, html: html }, { timeout: 120000 });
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
          const h = await Api.ambil('duplicate', { kategori: 'laporan', id: id });
          toast(h.pesan, 'sukses');
          dirty = false;
          location.hash = '#/laporan/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('laporan', id, $f('judul').value || 'laporan ini')) { dirty = false; location.hash = '#/laporan'; }
    });
  }
}

const daftarLaporan = buatHalamanModul({
  kunci: 'laporan', judul: 'Laporan Pembelajaran', baru: 'Buat laporan baru',
  deskripsi: 'Rekap RPM, LKM, media, asesmen, dan jurnal dari data yang tersimpan, lengkap dengan grafik dan PDF.'
});

Halaman.laporan = {
  judul: 'Laporan Pembelajaran',
  render: function (root, param) {
    if (!param) return daftarLaporan.render(root);
    return editorLaporan(root, param);
  }
};
