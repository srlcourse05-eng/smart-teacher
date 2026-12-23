/* SMART TEACHER — Generator RPM Kokurikuler: diisi dari Program Kokurikuler, satu pertemuan blok harian. */

const BENTUK_RK = ['Pembelajaran Kolaboratif / Pembiasaan Karakter', 'Pembelajaran Kolaboratif Lintas Disiplin Ilmu', 'Gerakan 7 Kebiasaan Anak Indonesia Hebat', 'Cara Lainnya'];
const KUNCI_ISI_RK = ['kesiapan', 'materi', 'dimensi', 'tp', 'model', 'strategi', 'metode', 'internal', 'eksternal', 'lingkungan', 'digital', 'awal', 'inti', 'penutup', 'produk', 'formatif', 'sumatif'];

// Pertemuan pertama memakai kunci awal/inti/penutup; berikutnya awal2, inti2, dan seterusnya.
function kunciRk_(k, i) { return i ? k + (i + 1) : k; }
function jumlahRk_(p) { return Math.min(Math.max(parseInt(p.jumlah, 10) || 1, 1), MAKS_PER_TEMA); }
function semuaKunciRk_() {
  const hasil = KUNCI_ISI_RK.slice();
  for (let i = 1; i < MAKS_PER_TEMA; i++) ['awal', 'inti', 'penutup'].forEach(function (k) { hasil.push(kunciRk_(k, i)); });
  return hasil;
}

function kosongRk_() {
  const set = Aplikasi.pengaturan || {};
  const o = { program_id: '', minggu: '', kelas: '', semester: /genap|2/i.test(set.semester || '') ? '2' : '1', tahun: set.tahun_pelajaran || '', tanggal: hariIniIso(),
    bentuk_koku: BENTUK_RK[0], tema: '', topik: '', integrasi: '', jp: '7', jumlah: '1' };
  KUNCI_ISI_RK.forEach(function (k) { o[k] = ''; });
  return o;
}

// Pembagian JP: awal, inti, penutup.
function jpRk_(jp) {
  const n = parseInt(jp, 10) || 0;
  if (n >= 4) return [1, n - 2, 1];
  return n >= 2 ? [0.5, n - 1, 0.5] : [0, n, 0];
}
function tulisJpRk_(n) { return String(n).replace('.', ',') + ' JP'; }

function barisRk_(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(String); }
function tanpaButirRk_(t) { return t.replace(/^[-•]\s*/, ''); }

// Kegiatan inti ditulis sebagai judul "Tahap 1 – ...:" diikuti butir kegiatan.
function tahapIntiRk_(teks) {
  const hasil = [];
  barisRk_(teks).forEach(function (s) {
    if (/^tahap\s*\d/i.test(s)) hasil.push({ judul: s.replace(/:\s*$/, ''), butir: [] });
    else {
      if (!hasil.length) hasil.push({ judul: '', butir: [] });
      hasil[hasil.length - 1].butir.push(tanpaButirRk_(s));
    }
  });
  return hasil;
}

// ---------- Dokumen cetak ----------
const CSS_RK =
  '@page{size:A4 portrait;margin:13mm 14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'body{margin:0;font-family:Calibri,Carlito,Arial,sans-serif;font-size:10pt;line-height:1.35;color:#1e293b}' +
  '.kop{background:#0f172a;color:#fff;text-align:center;padding:10pt 8pt}.kop h1{font-size:13pt;margin:0}.kop div{font-size:9pt;color:#cbd5e1;margin-top:3pt}' +
  'h2{background:#1e3a8a;color:#fff;font-size:10pt;margin:11pt 0 6pt;padding:4.5pt 7pt;break-after:avoid;page-break-after:avoid}' +
  // Garis tabel seperti RPM pembelajaran: sel hanya punya garis tegak, garis mendatar digambar isi sel (.i),
  // dan tfoot yang berulang menutup bagian bawah tabel di setiap halaman.
  'table{width:calc(100% - 2px);border-collapse:separate;border-spacing:0;table-layout:fixed}' +
  '.g th,.g td{border:0;border-right:1px solid #000;padding:0;vertical-align:top;overflow-wrap:break-word}.g tr>:first-child{border-left:1px solid #000}' +
  '.i{border-top:1px solid #000;padding:3.5pt 6pt;min-height:1.35em}.i.lanjut{border-top:0}' +
  // Garis atas baris ditumpuk (margin -1px) pada garis bawah judul kolom agar tetap satu garis.
  '.g thead+tbody .i{margin-top:-1px}.g thead th{border-bottom:1px solid #000!important}' +
  '.g thead{display:table-header-group}.g thead th{background:#d9e2f3;border-top:1px solid #000;padding:4pt 6pt;text-align:center;vertical-align:middle}' +
  '.g tfoot{display:table-footer-group}.g tfoot td{height:0;line-height:0;font-size:0;border:0!important;border-top:1px solid #000!important}' +
  'tr{break-inside:avoid;page-break-inside:avoid}td.l{background:#f1f5f9;font-weight:bold}td.c{text-align:center;font-weight:bold}' +
  '.b{padding-left:8pt;text-indent:-8pt}.th{font-weight:bold;color:#1e3a8a}.akhir{break-inside:avoid;page-break-inside:avoid}.ttd{margin-top:22pt;text-align:center}.ttd td{width:50%;vertical-align:top}.ruang{height:44pt}';

function htmlDokumenRk(p, s) {
  const titik = '..........................................';
  const butir = function (t) { return barisRk_(t).map(function (x) { return '<div class="b">• ' + esc(tanpaButirRk_(x)) + '</div>'; }).join(''); };
  const col = function (a) { return '<colgroup>' + a.map(function (w) { return '<col style="width:' + w + '%">'; }).join('') + '</colgroup>'; };
  const sel = function (kelas, isi, lanjut) { return '<td' + (kelas ? ' class="' + kelas + '"' : '') + '><div class="i' + (lanjut ? ' lanjut' : '') + '">' + (isi || '') + '</div></td>'; };
  const kaki = function (n) { return '<tfoot><tr>' + new Array(n + 1).join('<td></td>') + '</tr></tfoot>'; };
  const dua = function (lebar, baris) {
    return '<table class="g">' + col([lebar, 100 - lebar]) + '<tbody>' + baris.map(function (x) { return '<tr>' + sel('l', x[0]) + sel('', x[1] || '-') + '</tr>'; }).join('') + '</tbody>' + kaki(2) + '</table>';
  };
  const label = function (a, b) { return barisRk_(b).length ? '<div class="b">• <b>' + a + ':</b> ' + esc(barisRk_(b).join(' ')) + '</div>' : ''; };
  const jp = jpRk_(p.jp);
  const alokasi = function (n) { return tulisJpRk_(n) + '<br>(' + Math.round(n * 35) + ' Menit)'; };
  const tema = [p.tema, p.topik ? '"' + p.topik + '"' : ''].filter(String).join(' / ');
  const n = jumlahRk_(p);
  const pengalaman = function (ke) {
  const tahap = tahapIntiRk_(p[kunciRk_('inti', ke)]);
  const inti = tahap.map(function (t, i) {
    return '<tr>' + sel('l', i ? '' : '2. Kegiatan Inti<br>(Meaningful &amp; Joyful / Bermakna &amp; Menggembirakan)', i) + sel('c', i ? '' : alokasi(jp[1]), i) +
      sel('', (t.judul ? '<div class="th">' + esc(t.judul) + ':</div>' : '') + butir(t.butir.join('\n'))) + '</tr>';
  }).join('') || '<tr>' + sel('l', '2. Kegiatan Inti') + sel('c', alokasi(jp[1])) + sel('', '') + '</tr>';
  return '<h2>' + (ke ? '' : 'D. ') + 'PENGALAMAN BELAJAR ' + (n > 1 ? '(PERTEMUAN ' + (ke + 1) + ' DARI ' + n + ' – ' : '(ALUR 1 PERTEMUAN – ') + esc(p.jp) + ' JP)</h2><table class="g">' + col([23, 13, 64]) +
    '<thead><tr><th>Tahap &amp; Prinsip</th><th>Alokasi</th><th>Deskripsi Kegiatan Pembelajaran</th></tr></thead><tbody>' +
    '<tr>' + sel('l', '1. Kegiatan Awal<br>(Mindful / Berkesadaran)') + sel('c', alokasi(jp[0])) + sel('', butir(p[kunciRk_('awal', ke)])) + '</tr>' + inti +
    '<tr>' + sel('l', '3. Kegiatan Penutup<br>(Mindful / Refleksi)') + sel('c', alokasi(jp[2])) + sel('', butir(p[kunciRk_('penutup', ke)])) + '</tr></tbody>' + kaki(3) + '</table>';
  };
  let semua = '';
  for (let i = 0; i < n; i++) semua += pengalaman(i);
  const nama = function (n, nip) { return '<div class="ruang"></div><b><u>' + esc(n || titik) + '</u></b><br>NIP. ' + esc(nip || '-'); };

  const body = '<div class="kop"><h1>RENCANA PEMBELAJARAN MENDALAM (RPM) KOKURIKULER</h1><div>Jenjang Sekolah Dasar (SD) • Mengacu Permendikdasmen No. 13 Tahun 2025</div></div>' +
    '<h2>A. IDENTITAS MODUL</h2>' + dua(28, [
      ['Satuan Pendidikan', esc(s.nama_sekolah || titik)], ['Kelas / Fase', 'Kelas ' + esc(p.kelas) + ' / Fase ' + esc(FASE_DARI_KELAS[p.kelas] || '-')],
      ['Bentuk Kokurikuler', esc(p.bentuk_koku)], ['Tema / Topik', esc(tema)], ['Terintegrasi', '<b>' + esc(p.integrasi || '-') + '</b>'],
      ['Alokasi Waktu', !p.jp ? '' : n > 1 ? (parseInt(p.jp, 10) * n) + ' JP (' + n + ' Pertemuan × ' + esc(p.jp) + ' JP @ 35 Menit)' : esc(p.jp) + ' JP (1 Pertemuan Blok Harian @ 35 Menit)'], ['Semester / Tahun', 'Semester ' + esc(p.semester) + ' / ' + esc(p.tahun)]]) +
    '<h2>B. IDENTIFIKASI</h2>' + dua(28, [['1. Kesiapan Peserta Didik', esc(p.kesiapan)], ['2. Materi Pembelajaran', butir(p.materi)], ['3. Dimensi Profil Lulusan (8 Dimensi)', butir(p.dimensi)]]) +
    '<h2>C. DESAIN PEMBELAJARAN</h2>' + dua(28, [['1. Tujuan Pembelajaran', butir(p.tp)],
      ['2. Praktik Pedagogis', label('Model', p.model) + label('Strategi', p.strategi) + label('Metode', p.metode)],
      ['3. Kemitraan Pembelajaran', label('Internal', p.internal) + label('Eksternal', p.eksternal)],
      ['4. Lingkungan Pembelajaran', esc(p.lingkungan)], ['5. Pemanfaatan Digital', esc(p.digital)]]) +
    semua +
    '<div class="akhir"><h2>E. ASESMEN PEMBELAJARAN</h2>' + dua(28, [['1. Asesmen Formatif<br>(Selama Proses)', butir(p.formatif)], ['2. Asesmen Sumatif<br>(' + (n > 1 ? 'Akhir Tema' : 'Akhir Pertemuan') + ')', butir(p.sumatif)]]) +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala Sekolah' + nama(s.kepala_sekolah, s.nip_kepala) + '</td><td>' + esc(s.kota_dokumen || '..................') + ', ' + esc(tanggalPanjang(p.tanggal) || '........................') +
    '<br>Guru Kelas ' + esc(p.kelas) + nama(s.nama_guru, s.nip) + '</td></tr></table></div>';
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>RPM Kokurikuler ' + esc(p.tema) + '</title><style>' + CSS_RK + '</style></head><body>' + body + '</body></html>';
}

// Isian awal dari satu tema Program Kokurikuler (satu atau beberapa pertemuan), tanpa AI.
function dariProgramRk_(program, i) {
  const grup = grupDariKoku_(program.minggu, i), m = program.minggu[grup[0]];
  const butir = function (a) { return (a || []).join('\n'); };
  const unik = function (a) { return a.filter(function (x, k) { return x && a.indexOf(x) === k; }); };
  const anggota = grup.map(function (n) { return program.minggu[n]; });
  const rinci = anggota.map(function (x) { return bacaRincian(x.rincian); });
  const gabung = function (k) { return unik([].concat.apply([], rinci.map(function (r) { return r[k]; }))); };
  const hasil = {
    kelas: String(program.kelas), semester: String(program.semester), tahun: program.tahun || '', jp: String(parseInt(program.jp, 10) || 7), jumlah: String(grup.length),
    tema: m.tema, integrasi: m.integrasi || '', dimensi: m.dimensi.join('\n'), tp: unik(anggota.map(function (x) { return x.tp; })).join('\n'),
    produk: gabung('produk').join(', '), formatif: butir(gabung('sikap')), sumatif: butir(unik(gabung('pengetahuan').concat(gabung('keterampilan'))))
  };
  anggota.forEach(function (x, k) {
    const jp = rinci[k].jp, ada = jp.length > 2;
    const inti = (ada ? jp.slice(1, -1) : []).map(function (y, n) { return 'Tahap ' + (n + 1) + ' – ' + y.judul + ':\n' + butir(y.poin); }).join('\n');
    hasil[kunciRk_('awal', k)] = ada ? butir(jp[0].poin) : '';
    hasil[kunciRk_('inti', k)] = inti || (x.bentuk ? 'Tahap 1 – Kegiatan:\n' + x.bentuk : '');
    hasil[kunciRk_('penutup', k)] = ada ? butir(jp[jp.length - 1].poin) : '';
  });
  return hasil;
}

// ---------- Daftar ----------
async function daftarRk(root) {
  root.innerHTML = htmlSkeleton();
  let items;
  try { items = (await Api.ambil('rkDaftar', {})).data.items || []; } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  const kelas = items.map(function (x) { return x.kelas; }).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort();
  root.innerHTML = '<div class="judul-halaman"><div><h1>RPM Kokurikuler</h1><p>RPM per kegiatan atau tema, diisi dari Program Kokurikuler.</p></div>' +
    '<a class="btn btn-utama" href="#/rpmkoku/baru">' + ikon('plus') + ' Buat RPM Kokurikuler</a></div>' +
    (items.length ? kelas.map(function (k) {
      const isi = items.filter(function (x) { return x.kelas === k; });
      return htmlFolder('Kelas ' + k, isi.length, isi.map(function (x) {
        return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid #e2e8f0;padding:10px 4px">' +
          '<div style="flex:1;min-width:200px"><b>' + esc(x.judul) + '</b><div class="hint">Semester ' + esc(x.semester) + ' · ' + esc(x.tahun) + ' · diubah ' + esc(waktuLengkap(x.diperbarui)) + '</div></div>' +
          '<a class="btn btn-garis" href="#/rpmkoku/' + encodeURIComponent(x.id) + '">' + ikon('pencil') + ' Edit</a>' +
          '<button type="button" class="btn btn-garis" data-hapus="' + esc(x.id) + '" data-nama="' + esc(x.judul) + '">' + ikon('trash-2') + ' Hapus</button></div>';
      }).join(''), kelas.length === 1);
    }).join('') : '<div class="kartu">' + htmlKosong('notebook-pen', 'Belum ada RPM Kokurikuler', 'Klik "Buat RPM Kokurikuler" untuk memulai.') + '</div>');
  root.querySelectorAll('[data-hapus]').forEach(function (tbl) {
    tbl.addEventListener('click', async function () {
      if (!(await konfirmasi({ judul: 'Hapus RPM', pesan: 'Hapus RPM Kokurikuler "' + tbl.dataset.nama + '"? Data tidak bisa dikembalikan.', ya: 'Hapus', bahaya: true }))) return;
      try { toast((await Api.ambil('rkHapus', { id: tbl.dataset.hapus })).pesan, 'sukses'); if (root.isConnected) await daftarRk(root); } catch (err) { toast(err.message, 'galat'); }
    });
  });
  muatIkon();
}

// ---------- Editor ----------
async function editorRk(root, param) {
  root.innerHTML = htmlSkeleton();
  let id = param === 'baru' ? '' : param, dirty = false, programs = [], program = null, p, galatProgram = '';
  try { p = id ? (await Api.ambil('rkAmbil', { id: id })).data.data : kosongRk_(); } catch (err) { root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
  try { programs = (await Api.ambil('kokurikulerDaftar', {})).data.items || []; } catch (err) { galatProgram = err.message; }
  Aplikasi.tahan = function () { return dirty; };

  const f = function (k, label, isi, penuh) { return '<div class="field' + (penuh ? ' penuh' : '') + '"><label for="rk-' + k + '">' + label + '</label>' + isi + '</div>'; };
  const inp = function (k, label, tipe, penuh, extra) { return f(k, label, '<input class="input" id="rk-' + k + '" data-r="' + k + '" type="' + (tipe || 'text') + '" value="' + esc(p[k] || '') + '"' + (extra || '') + '>', penuh); };
  const area = function (k, label, baris) { return f(k, label, '<textarea class="textarea" id="rk-' + k + '" data-r="' + k + '" rows="' + (baris || 3) + '">' + esc(p[k] || '') + '</textarea>', true); };
  const sel = function (k, label, pilihan) {
    return f(k, label, '<select class="pilih" id="rk-' + k + '" data-r="' + k + '">' + pilihan.map(function (o) { return '<option value="' + o[0] + '"' + (String(p[k]) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>');
  };
  const tombol = function (id2, kelas, ik, teks) { return '<button type="button" class="btn ' + kelas + '" id="' + id2 + '">' + ikon(ik) + ' ' + teks + '</button>'; };
  const kartu = function (ik, judul, ket, isi) { return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(ik) + '</div><div><h3>' + judul + '</h3><p>' + ket + '</p></div></div></div><div class="kartu-isi">' + isi + '</div></section>'; };
  const grid = function (x) { return '<div class="form-grid">' + x + '</div>'; };
  const deret = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/rpmkoku" class="kecil" style="text-decoration:none">← Daftar RPM kokurikuler</a><h1>' + (id ? 'Edit RPM Kokurikuler' : 'Buat RPM Kokurikuler') + '</h1></div></div>' +
    kartu('sprout', 'Ambil dari Program Kokurikuler', 'Pilih program lalu satu kegiatan atau tema.', grid(
      f('program', 'Program kokurikuler', '<select class="pilih" id="rk-program"><option value="">Pilih program</option>' + programs.map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (x.id === p.program_id ? ' selected' : '') + '>Kelas ' + esc(x.kelas) + ' · Semester ' + esc(x.semester) + ' · ' + esc(x.tahun) + '</option>';
      }).join('') + '</select>', true) +
      f('minggu', 'Kegiatan / tema', '<select class="pilih" id="rk-minggu"><option value="">Pilih program dulu</option></select>', true)) +
      (galatProgram || !programs.length ? '<p class="hint">' + esc(galatProgram || 'Belum ada program kokurikuler tersimpan. Buat dulu di Generator Kokurikuler, atau isi manual.') + '</p>' : '') +
      '<div style="' + deret + '">' + tombol('rk-ai', 'btn-utama', 'sparkles', 'Susun isi RPM dengan AI') + '</div>') +
    kartu('file-text', 'A. Identitas modul', 'Nama sekolah diambil dari Pengaturan.', grid(
      sel('kelas', 'Kelas', [['', 'Pilih']].concat(['1', '2', '3', '4', '5', '6'].map(function (n) { return [n, n]; }))) + sel('semester', 'Semester', [['1', '1'], ['2', '2']]) +
      inp('tahun', 'Tahun ajaran') + inp('tanggal', 'Tanggal pertemuan pertama / tanda tangan', 'date') + inp('jp', 'Waktu per pertemuan (JP)', 'number', false, ' min="2" max="10"') +
      sel('jumlah', 'Jumlah pertemuan', ['1', '2', '3', '4', '5', '6'].map(function (n) { return [n, n + ' pertemuan']; })) +
      inp('bentuk_koku', 'Bentuk kokurikuler', 'text', false, ' list="rk-bentuk-daftar"') + inp('tema', 'Tema', 'text', true) + inp('topik', 'Topik', 'text', true) + inp('integrasi', 'Terintegrasi', 'text', true)) +
      '<datalist id="rk-bentuk-daftar">' + BENTUK_RK.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>') +
    kartu('users', 'B. Identifikasi', 'Satu butir per baris.', grid(area('kesiapan', 'Kesiapan peserta didik') + area('materi', 'Materi pembelajaran', 4) + area('dimensi', 'Dimensi profil lulusan (Nama dimensi: perilaku)', 4))) +
    kartu('target', 'C. Desain pembelajaran', 'Satu butir per baris.', grid(area('tp', 'Tujuan pembelajaran', 4) + inp('model', 'Model', 'text', true) + inp('strategi', 'Strategi', 'text', true) + inp('metode', 'Metode', 'text', true) +
      area('internal', 'Kemitraan internal', 2) + area('eksternal', 'Kemitraan eksternal', 2) + area('lingkungan', 'Lingkungan pembelajaran', 2) + area('digital', 'Pemanfaatan digital', 2))) +
    kartu('list-checks', 'D. Pengalaman belajar', 'Satu kegiatan per baris. Pada kegiatan inti, baris yang diawali "Tahap 1", "Tahap 2" menjadi judul tahap.', '<div id="rk-pertemuan"></div>') +
    kartu('clipboard-check', 'E. Asesmen', 'Satu butir per baris.', grid(area('formatif', 'Asesmen formatif') + area('sumatif', 'Asesmen sumatif') + inp('produk', 'Produk / luaran (dipakai Jurnal)', 'text', true))) +
    '<div style="' + deret + '">' + tombol('rk-simpan', 'btn-utama', 'save', 'Simpan') + tombol('rk-pratinjau', 'btn-garis', 'eye', 'Pratinjau') + tombol('rk-cetak', 'btn-garis', 'printer', 'Cetak / Simpan PDF') + tombol('rk-hapus', 'btn-garis', 'trash-2', 'Hapus') + '</div>';

  const q = function (s) { return root.querySelector(s); };
  const ubah = function () { dirty = true; };
  q('#rk-hapus').style.display = id ? '' : 'none';
  function gambarPertemuan() {
    const n = jumlahRk_(p);
    let html = '';
    for (let i = 0; i < n; i++) {
      html += (n > 1 ? '<h4 style="margin:14px 0 6px">Pertemuan ' + (i + 1) + '</h4>' : '') +
        grid(area(kunciRk_('awal', i), 'Kegiatan awal', 4) + area(kunciRk_('inti', i), 'Kegiatan inti', n > 1 ? 9 : 14) + area(kunciRk_('penutup', i), 'Kegiatan penutup', 3));
    }
    q('#rk-pertemuan').innerHTML = html;
  }
  const isi = function (o) {
    Object.keys(o).forEach(function (k) { p[k] = o[k]; const el = q('#rk-' + k); if (el && k !== 'minggu') el.value = o[k]; });
    if (o.jumlah !== undefined) gambarPertemuan();
  };
  gambarPertemuan();
  q('#rk-jumlah').addEventListener('change', gambarPertemuan);
  const adaIsi = function () { return semuaKunciRk_().some(function (k) { return String(p[k] || '').trim(); }); };

  async function muatProgram(pid) {
    program = null;
    q('#rk-minggu').innerHTML = '<option value="">' + (pid ? 'Memuat…' : 'Pilih program dulu') + '</option>';
    if (!pid) return;
    try { program = (await Api.ambil('kokurikulerAmbil', { id: pid })).data.data; } catch (err) { toast(err.message, 'galat'); return; }
    q('#rk-minggu').innerHTML = opsiTemaKoku_(program, p.minggu);
  }

  root.addEventListener('input', function (e) { const k = e.target.dataset.r; if (k) { p[k] = e.target.value; ubah(); } });
  q('#rk-program').addEventListener('change', async function () { p.program_id = this.value; p.minggu = ''; ubah(); await muatProgram(p.program_id); });
  q('#rk-minggu').addEventListener('change', async function () {
    const v = this.value;
    if (v === '' || !program) return;
    if (adaIsi() && !(await konfirmasi({ judul: 'Ganti kegiatan?', pesan: 'Isi RPM yang ada akan diganti.', ya: 'Ganti' }))) { this.value = p.minggu; return; }
    p.minggu = v;
    const kosong = { topik: '' };
    semuaKunciRk_().forEach(function (k) { kosong[k] = ''; });
    isi(Object.assign(kosong, dariProgramRk_(program, Number(v))));
    ubah();
  });
  q('#rk-ai').addEventListener('click', async function (e) {
    const tbl = e.currentTarget;
    if (!p.kelas || !p.tema.trim()) { toast('Pilih kegiatan, atau isi kelas dan tema.', 'galat'); return; }
    if (p.kesiapan.trim() && !(await konfirmasi({ judul: 'Ganti dengan hasil AI?', pesan: 'Isi bagian B sampai E akan diganti.', ya: 'Ganti' }))) return;
    await denganLoading(tbl, async function () {
      try {
        const h = (await Api.ambil('aiRpmKoku', { masukan: p }, { timeout: 330000 })).data;
        if (!root.isConnected) return;
        isi(h);
        ubah();
        toast('Draf AI terisi. Periksa sebelum menyimpan.', 'sukses');
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  q('#rk-simpan').addEventListener('click', function (e) {
    if (!p.kelas || !p.tema.trim()) { toast('Isi kelas dan tema.', 'galat'); return; }
    denganLoading(e.currentTarget, async function () {
      try {
        const h = await Api.ambil('rkSimpan', { id: id, data: p });
        dirty = false;
        toast(h.pesan, 'sukses');
        if (!id) {
          id = h.data.id;
          q('#rk-hapus').style.display = '';
          history.replaceState(null, '', '#/rpmkoku/' + encodeURIComponent(id));
          Aplikasi.hashSaatIni = location.hash;
        }
      } catch (err) { toast(err.message, 'galat'); }
    });
  });
  const dokumen = function () { return htmlDokumenRk(p, Aplikasi.pengaturan || {}); };
  q('#rk-pratinjau').addEventListener('click', function () { pratinjauDokumen('Pratinjau RPM Kokurikuler', dokumen()); });
  q('#rk-cetak').addEventListener('click', function () { cetakHtml(dokumen()); });
  q('#rk-hapus').addEventListener('click', async function () {
    if (!(await konfirmasi({ judul: 'Hapus RPM', pesan: 'RPM Kokurikuler ini akan dihapus permanen.', ya: 'Hapus', bahaya: true }))) return;
    try { await Api.ambil('rkHapus', { id: id }); dirty = false; location.hash = '#/rpmkoku'; } catch (err) { toast(err.message, 'galat'); }
  });
  muatIkon();
  await muatProgram(p.program_id);
}

Halaman.rpmkoku = {
  judul: 'RPM Kokurikuler',
  render: function (root, param) { return param ? editorRk(root, param) : daftarRk(root); }
};
