/* SMART TEACHER — Jurnal Pembelajaran (Tahap 6): jurnal harian, integrasi RPM, dan rekap bulanan */

const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const KOLOM_JURNAL = ['tanggal', 'mapel', 'kelas', 'materi', 'status', 'sumber_id', 'hadir', 'tidak_hadir'];
const ID_CATATAN_JURNAL = ['kegiatan_nyata', 'kendala', 'pengamatan', 'refleksi', 'tindak_lanjut'];
const KATEGORI_TERKAIT = [['lkm', 'LKM'], ['media', 'Media'], ['asesmen', 'Asesmen']];

const FIELD_JURNAL = {
  identitas: [
    { id: 'tanggal', label: 'Tanggal pembelajaran', wajib: true, tipe: 'date' },
    { id: 'jam_pelajaran', label: 'Jam pelajaran', opsional: true, placeholder: 'Contoh: jam ke-1 sampai 2' },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: IPAS' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'alokasi_waktu', label: 'Alokasi waktu', opsional: true, placeholder: 'Contoh: 2 × 35 menit' },
    { id: 'materi', label: 'Materi / topik', wajib: true, penuh: true },
    { id: 'tujuan', label: 'Tujuan pembelajaran', tipe: 'textarea', penuh: true, baris: 3, opsional: true, hint: 'Terisi dari RPM bila dipilih. Satu tujuan per baris.' }
  ],
  rencana: [
    { id: 'rencana_kegiatan', label: 'Rencana kegiatan', tipe: 'textarea', penuh: true, baris: 6, opsional: true, hint: 'Terisi dari langkah kegiatan RPM bila dipilih. Anda dapat mengubahnya tanpa mengubah RPM.' }
  ],
  pelaksanaan: [
    { id: 'kegiatan_nyata', label: 'Kegiatan yang benar-benar dilaksanakan', tipe: 'textarea', penuh: true, baris: 5, hint: 'Tuliskan apa yang terjadi di kelas hari ini.' },
    { id: 'hadir', label: 'Jumlah murid hadir', tipe: 'angka', hint: 'Isi sesuai daftar hadir. Tidak pernah diisi oleh AI.' },
    { id: 'tidak_hadir', label: 'Jumlah murid tidak hadir', tipe: 'angka', hint: 'Isi 0 bila semua hadir.' },
    { id: 'ket_tidak_hadir', label: 'Keterangan ketidakhadiran', opsional: true, penuh: true, placeholder: 'Contoh: sakit 1, izin 1' },
    { id: 'kendala', label: 'Kendala', tipe: 'textarea', penuh: true, baris: 3, opsional: true },
    { id: 'pengamatan', label: 'Hasil pengamatan', tipe: 'textarea', penuh: true, baris: 4, opsional: true, hint: 'Pengamatan Anda tentang keaktifan, pemahaman, atau sikap murid.' },
    { id: 'refleksi', label: 'Refleksi guru', tipe: 'textarea', penuh: true, baris: 4, opsional: true },
    { id: 'tindak_lanjut', label: 'Tindak lanjut', tipe: 'textarea', penuh: true, baris: 3, opsional: true }
  ]
};

function idsJurnal() {
  const ids = ['sumber_id'];
  Object.keys(FIELD_JURNAL).forEach(function (g) { FIELD_JURNAL[g].forEach(function (f) { ids.push(f.id); }); });
  return ids;
}

function htmlFieldJurnal(f, nilai) {
  const v = nilai === undefined || nilai === null ? '' : String(nilai);
  if (f.tipe === 'angka') {
    return '<div class="field"><label for="f-' + f.id + '">' + esc(f.label) + '</label><input class="input" type="number" inputmode="numeric" min="0" max="999" step="1" id="f-' + f.id + '" value="' + esc(v) + '">' +
      (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '') + '<p class="galat-field" id="g-' + f.id + '" hidden></p></div>';
  }
  return htmlFieldRpm(f, v);
}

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

function htmlDokumenJurnal(d, s) {
  s = s || {};
  const tgl = hariTanggalPanjang(d.tanggal);
  const terkait = (d.dokumen_terkait || []).filter(function (x) { return x && x.judul; });
  const persen = persenHadir(d.hadir, d.tidak_hadir);
  const jumlah = /^\d+$/.test(String(d.hadir)) && /^\d+$/.test(String(d.tidak_hadir)) ? Number(d.hadir) + Number(d.tidak_hadir) : '';
  const baris = function (k, v) { return '<tr><td class="k">' + esc(k) + '</td><td>' + (v ? esc(v) : '-') + '</td></tr>'; };
  const body = htmlKopSekolah(s) + '<h1>JURNAL PEMBELAJARAN HARIAN</h1>' +
    '<table class="data">' + baris('Satuan pendidikan', s.nama_sekolah) + baris('Nama guru', s.nama_guru) + baris('Hari / tanggal', tgl) + baris('Jam pelajaran', d.jam_pelajaran) +
    baris('Mata pelajaran', d.mapel) + baris('Kelas / fase', [d.kelas ? 'Kelas ' + d.kelas : '', d.fase ? 'Fase ' + d.fase : ''].filter(Boolean).join(' / ')) +
    baris('Semester / tahun pelajaran', [d.semester, d.tahun_pelajaran].filter(Boolean).join(' / ')) + baris('Materi', d.materi) + baris('Alokasi waktu', d.alokasi_waktu) + '</table>' +
    bagianJurnal('Tujuan pembelajaran', d.tujuan) + bagianJurnal('Rencana kegiatan', d.rencana_kegiatan) + bagianJurnal('Kegiatan yang dilaksanakan', d.kegiatan_nyata) +
    '<h2>Kehadiran murid</h2><table class="data"><tr><th>Hadir</th><th>Tidak hadir</th><th>Jumlah murid</th><th>Persentase hadir</th></tr>' +
    '<tr><td class="c">' + esc(d.hadir === '' || d.hadir === undefined ? '-' : d.hadir) + '</td><td class="c">' + esc(d.tidak_hadir === '' || d.tidak_hadir === undefined ? '-' : d.tidak_hadir) + '</td><td class="c">' + esc(jumlah === '' ? '-' : jumlah) + '</td><td class="c">' + esc(persen || '-') + '</td></tr></table>' +
    (d.ket_tidak_hadir ? '<p>Keterangan: ' + esc(d.ket_tidak_hadir) + '</p>' : '') +
    bagianJurnal('Kendala', d.kendala) + bagianJurnal('Hasil pengamatan', d.pengamatan) + bagianJurnal('Refleksi guru', d.refleksi) + bagianJurnal('Tindak lanjut', d.tindak_lanjut) +
    (terkait.length ? '<h2>Dokumen yang digunakan</h2><ul>' + terkait.map(function (x) { return '<li>' + esc(x.k) + ': ' + esc(x.judul) + '</li>'; }).join('') + '</ul>' : '') +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah<div class="ruang"></div><b><u>' + esc(s.kepala_sekolah || '..............................') + '</u></b><br>' + (s.nip_kepala ? 'NIP. ' + esc(s.nip_kepala) : '') + '</td>' +
    '<td>' + esc(s.kota_dokumen ? s.kota_dokumen + ', ' : '') + esc(tanggalPanjang(d.tanggal)) + '<br>Guru<div class="ruang"></div><b><u>' + esc(s.nama_guru || '..............................') + '</u></b><br>' + (s.nip ? 'NIP. ' + esc(s.nip) : '') + '</td></tr></table>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Jurnal ' + esc(d.tanggal || '') + '</title><style>' + CSS_DOKUMEN + cssJurnal() + '</style></head><body>' + body + '</body></html>';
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
  let d = {};
  let dirty = false;
  let sumberHilang = false;
  let terkait = [];
  let tersedia = [];
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'jurnal', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, isi);
      KOLOM_JURNAL.forEach(function (k) { d[k] = row[k]; });
      d.sumber_judul = row.sumber_judul || '';
      if (d.sumber_id && d.sumber_judul === '(RPM sumber sudah dihapus)') { sumberHilang = true; d.sumber_id = ''; d.sumber_judul = ''; }
      terkait = Array.isArray(d.dokumen_terkait) ? d.dokumen_terkait.filter(function (x) { return x && x.id; }) : [];
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/jurnal">Kembali ke daftar jurnal</a></p></div>';
      return;
    }
  } else {
    d = { status: 'Draft', tanggal: hariIniJurnal(), semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', sumber_id: rpmAwal || '' };
  }

  const nilai = function (f) { return d[f.id] === undefined || d[f.id] === null ? '' : String(d[f.id]); };
  const grid = function (arr, awal) { return '<div class="form-grid">' + (awal || '') + arr.map(function (f) { return htmlFieldJurnal(f, nilai(f)); }).join('') + '</div>'; };

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/jurnal" class="kecil" style="text-decoration:none">← Daftar jurnal</a><h1>' + (id ? 'Edit jurnal pembelajaran' : 'Tulis jurnal pembelajaran') + '</h1>' +
    '<p>Catat pelaksanaan pembelajaran hari ini. Rencana diambil dari RPM; kehadiran, kendala, dan pengamatan Anda isi sendiri.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Teks dari AI belum diperiksa</h4><p>Pastikan isinya sesuai kejadian sebenarnya di kelas, lalu simpan.</p></div></div>' +
    '<form id="form-jurnal" novalidate>' +
    htmlBagianForm('notebook-pen', 'Sumber dan Identitas', 'Pilih RPM agar identitas, tujuan, dan rencana kegiatan terisi otomatis, atau isi manual.', grid(FIELD_JURNAL.identitas, htmlSumberRpm(d))) +
    htmlBagianForm('list-checks', 'Rencana Kegiatan', 'Rencana dari RPM. Mengubahnya di sini tidak mengubah RPM.', grid(FIELD_JURNAL.rencana)) +
    htmlBagianForm('pencil-line', 'Pelaksanaan dan Pengamatan', 'Isi berdasarkan kejadian sebenarnya. AI hanya merapikan tulisan Anda.', grid(FIELD_JURNAL.pelaksanaan),
      '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="ai-rapikan">' + ikon('sparkles') + ' Rapikan catatan saya</button>' +
      '<button type="button" class="btn btn-garis btn-kecil" id="ai-refleksi">' + ikon('sparkles') + ' Bantu susun refleksi dan tindak lanjut</button>' +
      '<span class="hint">AI tidak mengisi kehadiran dan tidak menambah kejadian yang belum Anda tulis.</span></div>') +
    htmlBagianForm('link', 'Dokumen Terkait', 'Tandai LKM, media, atau asesmen yang digunakan pada pertemuan ini.', '<div id="daftar-terkait"></div>') +
    htmlStatusDokumen(d, 'memiliki kegiatan yang dilaksanakan, jumlah murid hadir dan tidak hadir, tahun pelajaran, dan semester, serta tidak bertanggal setelah hari ini') +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/jurnal">Kembali</a>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Unduh PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="b-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="b-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="b-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const $f = function (k) { return root.querySelector('#f-' + k); };
  const ids = idsJurnal();
  const form = root.querySelector('#form-jurnal');

  function tandaiUbah() { dirty = true; const c = root.querySelector('#status-simpan'); c.textContent = 'Belum disimpan'; c.classList.add('kuning'); }
  function tandaiTersimpan() { dirty = false; const c = root.querySelector('#status-simpan'); c.textContent = 'Tersimpan'; c.classList.remove('kuning'); }
  Aplikasi.tahan = function () { return dirty; };
  form.addEventListener('input', tandaiUbah);
  form.addEventListener('change', tandaiUbah);

  $f('kelas').addEventListener('change', function () {
    if (!$f('fase').value || $f('fase').dataset.otomatis === '1') { $f('fase').value = FASE_DARI_KELAS[$f('kelas').value] || ''; $f('fase').dataset.otomatis = '1'; }
  });
  $f('fase').addEventListener('change', function () { delete $f('fase').dataset.otomatis; });
  if (!d.fase && d.kelas) $f('fase').value = FASE_DARI_KELAS[d.kelas] || '';

  // ----- Dokumen terkait -----
  const wadahTerkait = root.querySelector('#daftar-terkait');
  function gambarTerkait() { wadahTerkait.innerHTML = htmlTerkait(tersedia, terkait, !!$f('sumber_id').value); }
  async function muatTerkait(rid) {
    tersedia = [];
    if (rid) {
      for (let i = 0; i < KATEGORI_TERKAIT.length; i++) {
        try {
          const h = await Api.panggil('list', { kategori: KATEGORI_TERKAIT[i][0] });
          if (h.ok) h.data.items.forEach(function (x) { if (x.sumber_id === rid) tersedia.push({ k: KATEGORI_TERKAIT[i][1], id: x.id, judul: x.judul }); });
        } catch (e) { /* daftar terkait boleh kosong bila gagal dimuat */ }
      }
    }
    if ($f('sumber_id').value === rid) gambarTerkait();
  }
  wadahTerkait.addEventListener('change', function (e) {
    const c = e.target.closest('input[type="checkbox"]');
    if (!c) return;
    terkait = terkait.filter(function (x) { return x.id !== c.dataset.id; });
    if (c.checked) terkait.push({ k: c.dataset.k, id: c.dataset.id, judul: c.dataset.judul });
  });
  gambarTerkait();
  $f('sumber_id').addEventListener('change', function () { terkait = []; gambarTerkait(); muatTerkait(this.value); });

  // ----- Sumber RPM -----
  const sumber = pasangSumberRpm({
    root: root, $f: $f, d: d, baru: !id, rpmAwal: rpmAwal, tandaiUbah: tandaiUbah,
    peta: function (r) {
      const langkah = [['Pendahuluan', r.langkah_pendahuluan], ['Inti', r.langkah_inti], ['Penutup', r.langkah_penutup]]
        .filter(function (x) { return x[1] && String(x[1]).trim(); }).map(function (x) { return x[0] + ':\n' + String(x[1]).trim(); }).join('\n\n');
      return { mapel: r.mapel, kelas: r.kelas, fase: r.fase || FASE_DARI_KELAS[r.kelas] || '', semester: r.semester, tahun_pelajaran: r.tahun_pelajaran, materi: r.materi,
        alokasi_waktu: r.alokasi_waktu, tujuan: barisLkm(r.tp).map(function (x) { return '- ' + x; }).join('\n'), rencana_kegiatan: langkah };
    }
  });
  if (d.sumber_id) muatTerkait(d.sumber_id);
  else if (rpmAwal) { $f('sumber_id').value = rpmAwal; muatTerkait(rpmAwal); }
  if (sumberHilang) { toast('RPM sumber jurnal ini sudah dihapus. Jurnal tetap dapat diedit tanpa RPM.', 'info'); tandaiUbah(); }

  // ----- Nilai, validasi, simpan -----
  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { o[k] = $f(k).value.trim(); });
    o.status = $f('status').value;
    o.dokumen_terkait = terkait.slice();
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
    if (!tanggalAsli(o.tanggal)) g.tanggal = 'Isi tanggal pembelajaran yang valid.';
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Materi wajib diisi.';
    ['hadir', 'tidak_hadir'].forEach(function (k) { if (o[k] && !/^\d{1,3}$/.test(o[k])) g[k] = 'Isi dengan angka bulat 0 sampai 999.'; });
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!o.kegiatan_nyata) g.kegiatan_nyata = 'Tuliskan kegiatan yang dilaksanakan untuk dokumen Final.';
      if (o.hadir === '') g.hadir = 'Isi jumlah murid hadir untuk dokumen Final.';
      if (o.tidak_hadir === '') g.tidak_hadir = 'Isi jumlah murid tidak hadir (0 bila semua hadir).';
      if (!o.tahun_pelajaran) g.tahun_pelajaran = 'Tahun pelajaran wajib diisi untuk dokumen Final.';
      if (!o.semester) g.semester = 'Pilih semester untuk dokumen Final.';
      if (tanggalAsli(o.tanggal) && o.tanggal > hariIniJurnal()) g.tanggal = 'Jurnal Final tidak boleh bertanggal setelah hari ini.';
    }
    return g;
  }

  async function simpan() {
    const o = ambilNilai();
    const g = validasi(o);
    tampilGalat(g);
    if (Object.keys(g).length) {
      toast('Periksa kembali isian yang ditandai.', 'galat');
      const p = root.querySelector('[aria-invalid="true"]');
      if (p) { p.scrollIntoView({ block: 'center' }); p.focus(); }
      return false;
    }
    if (!o.fase) { o.fase = FASE_DARI_KELAS[o.kelas] || ''; $f('fase').value = o.fase; }
    const isi = Object.assign({ versi: 1 }, o);
    KOLOM_JURNAL.forEach(function (k) { delete isi[k]; });
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi jurnal terlalu panjang untuk disimpan. Ringkas beberapa bagian.', 'galat'); return false; }
    const data = { data_json: json };
    KOLOM_JURNAL.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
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
  function bisaCetak() {
    const o = ambilNilai();
    if (!tanggalAsli(o.tanggal)) { tampilGalat({ tanggal: 'Isi tanggal pembelajaran yang valid.' }); toast('Isi tanggal pembelajaran terlebih dahulu.', 'galat'); return false; }
    return true;
  }
  const htmlSaatIni = function () { return htmlDokumenJurnal(ambilNilai(), Aplikasi.pengaturan); };

  form.addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { if (!bisaCetak()) return; peringatIdentitas(); pratinjauDokumen('Pratinjau jurnal', htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { if (!bisaCetak()) return; peringatIdentitas(); cetakHtml(htmlSaatIni()); });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    const html = htmlSaatIni();
    if (html.length > 100000) { toast('Dokumen terlalu besar untuk dibuat PDF di server. Gunakan Cetak lalu "Simpan sebagai PDF".', 'galat'); return; }
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'jurnal', id: id, html: html }, { timeout: 120000 });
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
          const h = await Api.ambil('duplicate', { kategori: 'jurnal', id: id });
          toast(h.pesan + ' Ubah tanggal dan isi kehadirannya.', 'sukses');
          dirty = false;
          location.hash = '#/jurnal/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('jurnal', id, 'jurnal ' + hariTanggalPanjang($f('tanggal').value))) { dirty = false; location.hash = '#/jurnal'; }
    });
  }

  // ----- AI: hanya dari catatan guru -----
  function masukanAi() {
    const o = ambilNilai();
    const catatan = {};
    ID_CATATAN_JURNAL.forEach(function (k) { catatan[k] = o[k]; });
    return { mapel: o.mapel, kelas: o.kelas, materi: o.materi, tujuan: o.tujuan, alokasi_waktu: o.alokasi_waktu, rencana_kegiatan: o.rencana_kegiatan, hadir: o.hadir, tidak_hadir: o.tidak_hadir, catatan: catatan };
  }
  root.querySelector('#ai-rapikan').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await
    const masukan = masukanAi();
    if (!ID_CATATAN_JURNAL.some(function (k) { return masukan.catatan[k]; })) { toast('Tulis dulu catatan Anda (kegiatan, kendala, atau pengamatan). AI tidak mengarang kejadian di kelas.', 'galat'); return; }
    if (!(await konfirmasi({ judul: 'Rapikan catatan?', pesan: 'Catatan yang sudah Anda tulis akan diganti dengan versi yang dirapikan AI. Isinya tetap berdasarkan tulisan Anda.', ya: 'Rapikan' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiJurnal', { tugas: 'rapikan', masukan: masukan }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      ID_CATATAN_JURNAL.forEach(function (k) { if (masukan.catatan[k] && h.data[k]) $f(k).value = h.data[k]; });
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Catatan sudah dirapikan. Periksa kembali kesesuaiannya dengan kejadian sebenarnya.', 'sukses');
    });
  });
  root.querySelector('#ai-refleksi').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const masukan = masukanAi();
    if (!(masukan.catatan.kegiatan_nyata || masukan.catatan.kendala || masukan.catatan.pengamatan)) { toast('Tulis dulu kegiatan yang dilaksanakan, kendala, atau hasil pengamatan sebagai dasar refleksi.', 'galat'); return; }
    if ((masukan.catatan.refleksi || masukan.catatan.tindak_lanjut) && !(await konfirmasi({ judul: 'Ganti refleksi?', pesan: 'Refleksi dan tindak lanjut yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiJurnal', { tugas: 'refleksi', masukan: masukan }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      if (h.data.refleksi) $f('refleksi').value = h.data.refleksi;
      if (h.data.tindak_lanjut) $f('tindak_lanjut').value = h.data.tindak_lanjut;
      root.querySelector('#info-ai').hidden = false;
      tandaiUbah();
      toast('Draf refleksi dan tindak lanjut sudah masuk. Ubah sesuai penilaian Anda sendiri.', 'sukses');
    });
  });
}

// ---------- Daftar, filter, dan rekap bulanan ----------

async function daftarJurnal(root) {
  const bulanIni = hariIniJurnal().slice(0, 7);
  root.innerHTML =
    '<div class="judul-halaman"><div><h1>Jurnal Pembelajaran</h1><p>Catat pelaksanaan pembelajaran harian berdasarkan RPM dan hasil pengamatan Anda.</p></div>' +
    '<a class="btn btn-utama" href="#/jurnal/baru">' + ikon('plus') + ' Tulis jurnal baru</a></div>' +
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
  muatIkon();

  const hasil = root.querySelector('#hasil');
  let semua = [];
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
      return (!dari || (x.tanggal && x.tanggal >= dari)) && (!sampai || (x.tanggal && x.tanggal <= sampai)) && (!kelas || x.kelas === kelas) && (!mapel || x.mapel === mapel);
    }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0; })
      .map(function (x) { return Object.assign({}, x, { jenis: x.materi || '' }); });
    if (!items.length) {
      const disaring = $('cari').value || $('status').value || dari || sampai || kelas || mapel;
      hasil.innerHTML = '<div class="kartu">' + htmlKosong('notebook-pen', disaring ? 'Tidak ada hasil' : 'Belum ada jurnal', disaring ? 'Ubah kata kunci atau filter pencarian.' : 'Jurnal yang Anda simpan akan muncul di sini.') + '</div>';
    } else {
      hasil.innerHTML = '<p class="jumlah-hasil">' + items.length + ' jurnal</p>' + tabelDokumen(items);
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
      const daftarMapel = semua.map(function (x) { return x.mapel; }).filter(function (m, i, a) { return m && a.indexOf(m) === i; }).sort();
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
