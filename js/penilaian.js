/* SMART TEACHER — Penilaian Intrakurikuler (Tugas, Formatif, Sumatif, SAS, Nilai Akhir) dan Kokurikuler. */

// Dipakai hanya bila KKTP belum dibuat di Perangkat Ajar dan belum diisi sendiri.
const KKTP_AWAL = { 'Bahasa Indonesia': 81, 'Pendidikan Pancasila': 81, 'Seni Rupa': 81 };
// Warna kepala tabel tiap mapel mengikuti file rekap: [latar, huruf].
const WARNA_MAPEL = {
  'PAI (Pendidikan Agama Islam)': ['#8fd3c8', '#000'], 'Bahasa Indonesia': ['#e59edd', '#000'], 'Matematika': ['#ffff00', '#000'], 'Pendidikan Pancasila': ['#ff0000', '#fff'],
  'IPAS': ['#47d45a', '#000'], 'PJOK': ['#f2cfee', '#000'], 'Seni Rupa': ['#aeaeae', '#000'], 'Bahasa Jawa': ['#996633', '#fff'], 'Bahasa Inggris': ['#46b1e1', '#000']
};
// [predikat, skor, indikator]
const PREDIKAT_KOKU = [
  ['Berkembang', 2, 'Mulai memahami dan mempraktikkan, tetapi belum konsisten. Aktif pada bagian tertentu; masih perlu sesekali diingatkan dalam kerja kelompok atau aturan.'],
  ['Cakap', 3, 'Mampu menjalankan indikator secara mandiri dan konsisten sesuai target fase. Menuntaskan peran tepat waktu, bekerja sama dengan baik, dan mematuhi kesepakatan tanpa diingatkan.'],
  ['Mahir', 4, 'Melampaui target fase; konsisten sekaligus menjadi teladan/penggerak. Berinisiatif tinggi, membantu teman yang kesulitan, memberi ide solusi, dan menjaga komitmen hingga akhir.']
];
// Predikat versi lama disesuaikan ke skala baru.
const PREDIKAT_LAMA = { SB: 'Mahir', B: 'Cakap', C: 'Berkembang', K: 'Berkembang' };
const predikatPn = function (nama) { return PREDIKAT_KOKU.filter(function (p) { return p[0] === nama; })[0]; };
const skorKoku = function (nilai, dimensi) { return rataPn(dimensi.map(function (d) { const p = predikatPn(nilai[d]); return p ? p[1] : null; })); };
function sesuaikanKoku(isi) {
  Object.keys(isi).forEach(function (id) { const n = isi[id].n || {}; Object.keys(n).forEach(function (d) { if (PREDIKAT_LAMA[n[d]]) n[d] = PREDIKAT_LAMA[n[d]]; }); });
  return isi;
}

const rataPn = function (a) {
  const x = a.filter(function (v) { return v !== '' && v !== null && v !== undefined && !isNaN(v); }).map(Number);
  return x.length ? x.reduce(function (s, v) { return s + v; }, 0) / x.length : null;
};
const bulatPn = function (v) { return v === null ? '' : Math.round(v); };
const kunciBab = function (bab) { return String(bab).split(' / ')[0].trim(); };
const sahNilai = function (v) { return v === '' || (/^\d{1,3}$/.test(v) && Number(v) <= 100); };

// ---------- Perhitungan intrakurikuler ----------

function atMapel(data, mapel) { return (data[mapel] && data[mapel]._atur) || {}; }
// KKTP: isian sendiri, lalu dokumen KKTP di Perangkat Ajar (rata-rata Nilai BAB semester ini), lalu angka bawaan.
function kktpPn(o, mapel) {
  const a = atMapel(o.data, mapel), sendiri = Number(a.kktp || a.kkm);
  const dok = (o.kktp || {})[mapel];
  let rincian = [];
  if (dok) {
    const dipakai = babSemester(o.data, mapel, babPemetaan(o.pemetaan, mapel, o.kelas), o.semester).map(function (b) { return b.kunci; });
    const semua = dok.bab.map(function (b) { return { materi: b.materi, smt: String(b.smt), nilai: nilaiKktp(b) }; }).filter(function (b) { return b.nilai !== ''; });
    rincian = semua.filter(function (b) { return dipakai.indexOf(kunciBab(b.materi)) >= 0; });
    if (!rincian.length) rincian = semua.filter(function (b) { return b.smt === o.semester; });
    if (!rincian.length) rincian = semua;
  }
  const otomatis = rincian.length ? Math.round(rataPn(rincian.map(function (b) { return b.nilai; }))) : null;
  return { nilai: sendiri || otomatis || KKTP_AWAL[mapel] || 80, sendiri: sendiri || '', otomatis: otomatis, rincian: rincian, sumber: sendiri ? 'diisi sendiri' : otomatis ? 'dari KKTP Perangkat Ajar' : 'angka bawaan (KKTP belum dibuat)' };
}
// Ambil dokumen KKTP terbaru tiap mapel untuk kelas ini (tahun yang sama didahulukan).
async function muatKktp(kelas, tahun) {
  const hasil = {};
  try {
    const items = (await Api.ambil('paDaftar', { jenis: 'kktp' })).data.items.filter(function (x) { return String(x.kelas) === String(kelas); });
    await Promise.all(DAFTAR_MAPEL.map(async function (m) {
      const cocok = items.filter(function (x) { return normalMapel(x.mapel) === normalMapel(m); });
      const pilih = cocok.filter(function (x) { return x.tahun === tahun; })[0] || cocok[0];
      if (pilih) hasil[m] = (await Api.ambil('paAmbil', { jenis: 'kktp', id: pilih.id })).data.data;
    }));
  } catch (err) { toast('KKTP dari Perangkat Ajar tidak termuat: ' + err.message, 'galat'); }
  return hasil;
}
// BAB yang masuk rekap semester ini: pilihan guru, atau separuh pertama/kedua dari pemetaan.
function babSemester(data, mapel, babSemua, semester) {
  const pilih = atMapel(data, mapel).bab;
  if (pilih) return babSemua.filter(function (b) { return pilih.indexOf(b.kunci) >= 0; });
  const tengah = Math.ceil(babSemua.length / 2);
  return semester === '1' ? babSemua.slice(0, tengah) : babSemua.slice(tengah);
}
function nilaiBab(data, mapel, bab, id) {
  const x = ((data[mapel] || {})[bab] || {})[id] || {};
  const tugas = Object.keys(x.t || {}).map(function (k) { return x.t[k]; });
  if (atMapel(data, mapel).gabung) Object.keys(x.f || {}).forEach(function (k) { tugas.push(x.f[k]); });
  return { tugas: rataPn(tugas), ph: x.ph === undefined || x.ph === '' ? null : Number(x.ph) };
}
function hitungSiswa(data, mapel, babs, id) {
  const lm = babs.map(function (b) { return nilaiBab(data, mapel, b.kunci, id); });
  const semua = [];
  lm.forEach(function (x) { semua.push(x.tugas, x.ph); });
  const akhir = ((data[mapel] || {})._akhir || {})[id] || {};
  const naForm = rataPn(semua), sas = rataPn([akhir.sas]);
  const na = rataPn([naForm, sas]);
  return { lm: lm, naForm: naForm, sas: sas, na: na, af: rataPn([akhir.af]), remd: rataPn([akhir.remd]), final: rataPn([na, akhir.af, akhir.remd]) };
}
// Daftar BAB (dan pertemuannya) satu mapel dari Pemetaan Materi.
function babPemetaan(pemetaan, mapel, kelas) {
  const urut = [], peta = {};
  saringPemetaan(pemetaan, mapel, kelas).forEach(function (r) {
    const k = kunciBab(r.bab);
    if (!peta[k]) { peta[k] = { kunci: k, nama: r.bab, pertemuan: [] }; urut.push(peta[k]); }
    if (!peta[k].pertemuan.some(function (p) { return p.no === String(r.pertemuan); })) peta[k].pertemuan.push({ no: String(r.pertemuan), topik: r.topik });
  });
  return urut;
}

// ---------- Cetak intrakurikuler ----------

const CSS_PN = '@page{size:A4 portrait;margin:10mm}body{font-family:Arial,Helvetica,sans-serif;font-size:8.5pt;max-width:210mm}h1{font-size:11pt;text-align:center;margin:0;line-height:1.35}' +
  '.info{display:flex;justify-content:space-between;font-weight:bold;margin:8px 0 3px}table.n{table-layout:fixed;width:calc(100% - 2px)}.n th,.n td{border:1px solid #000;padding:1px 3px;text-align:center;overflow:hidden}' +
  '.n th{font-size:7.8pt}.n td{height:4.8mm}.rapat .n td{height:4.1mm;font-size:7.8pt;padding-top:0;padding-bottom:0}.n td.nm{text-align:left;overflow-wrap:break-word;line-height:1.1}.n tr{break-inside:avoid;page-break-inside:avoid}.n tr.rata td{font-weight:bold}.n td.kurang{color:#c00000}.n td.na.kurang{background:#ffc7ce}' +
  '.ket{font-size:7.8pt;margin-top:5px;columns:2}.lembar{break-before:page;page-break-before:always}.lembar:first-of-type{break-before:auto;page-break-before:auto}table.ttd{font-size:9pt;margin-top:12px}table.ttd .ruang{height:52px}';

// Kelas besar memakai baris lebih rapat agar tetap satu halaman.
const lembarPn = function (o) { return o.siswa.length > 34 ? 'lembar rapat' : 'lembar'; };
function judulPn(judul, kelas, semester, tahun) {
  return '<h1>' + judul + '<br>KELAS ' + ROMAWI_KELAS[kelas] + ' SEMESTER ' + (semester === '1' ? 'I' : 'II') + '<br>TAHUN ' + esc(tahun) + '</h1>';
}
function selPn(v, kkm, kelas) {
  const k = [kelas || '', v !== null && kkm && Math.round(v) < kkm ? 'kurang' : ''].join(' ').trim();
  return '<td' + (k ? ' class="' + k + '"' : '') + '>' + bulatPn(v) + '</td>';
}
const gayaKepala = function (w) { return ' style="background:' + w[0] + ';color:' + w[1] + '"'; };

function lembarRekap(o, mapel) {
  const babs = babSemester(o.data, mapel, babPemetaan(o.pemetaan, mapel, o.kelas), o.semester), kkm = kktpPn(o, mapel).nilai;
  const n = Math.max(babs.length, 1), w = gayaKepala(WARNA_MAPEL[mapel] || ['#ffc000', '#000']);
  const hasil = o.siswa.map(function (s) { return hitungSiswa(o.data, mapel, babs, s.id); });
  const lebar = (100 - 3.2 - 21) / (2 * n + 3);
  const kosong = { tugas: null, ph: null };
  const lmDari = function (h, i) { return h.lm[i] || kosong; };
  const rataKolom = function (ambil) { return rataPn(hasil.map(ambil)); };
  let th = '<tr><th rowspan="3"' + w + '>NO</th><th rowspan="3"' + w + '>NAMA</th><th colspan="' + 2 * n + '"' + w + '>FORMATIF</th><th rowspan="3"' + w + '>NA<br>FORM</th><th rowspan="3"' + w + '>SAS</th><th rowspan="3"' + w + '>NA</th></tr><tr>';
  let th3 = '<tr>', rata = '';
  for (let i = 0; i < n; i++) {
    th += '<th colspan="2"' + w + '>Lingkup Materi ' + (i + 1) + '</th>';
    th3 += '<th' + w + '>Tugas</th><th' + w + '>PH</th>';
    rata += selPn(rataKolom(function (h) { return lmDari(h, i).tugas; })) + selPn(rataKolom(function (h) { return lmDari(h, i).ph; }));
  }
  const baris = o.siswa.map(function (s, k) {
    const h = hasil[k];
    let sel = '';
    for (let i = 0; i < n; i++) sel += selPn(lmDari(h, i).tugas, kkm) + selPn(lmDari(h, i).ph, kkm);
    return '<tr><td>' + (k + 1) + '</td><td class="nm">' + esc(s.nama) + '</td>' + sel + selPn(h.naForm, kkm) + selPn(h.sas, kkm) + selPn(h.na, kkm, 'na') + '</tr>';
  }).join('');
  return '<div class="' + lembarPn(o) + '">' + judulPn('DAFTAR PENILAIAN', o.kelas, o.semester, o.tahun) + '<div class="info"><span>MAPEL : ' + esc(mapel.toUpperCase()) + '</span><span>KKTP : ' + kkm + '</span></div>' +
    '<table class="n"><colgroup><col style="width:3.2%"><col style="width:21%">' + new Array(2 * n + 4).join('<col style="width:' + lebar.toFixed(3) + '%">') + '</colgroup><thead>' + th + '</tr>' + th3 + '</tr></thead><tbody>' + baris +
    '<tr class="rata"><td colspan="2">Rata-Rata Kelas</td>' + rata + selPn(rataKolom(function (h) { return h.naForm; })) + selPn(rataKolom(function (h) { return h.sas; })) + selPn(rataKolom(function (h) { return h.na; })) + '</tr></tbody></table>' +
    (babs.length ? '<div class="ket">' + babs.map(function (b, i) { return '<div>Lingkup Materi ' + (i + 1) + ': ' + esc(b.nama) + '</div>'; }).join('') + '</div>' : '') +
    htmlTtdPerangkat(o.s, Number(o.kelas), o.tanggal) + '</div>';
}
function htmlRekapMapel(o, daftarMapel) {
  return dokumenPa('Daftar Penilaian Kelas ' + o.kelas, CSS_PN, daftarMapel.map(function (m) { return lembarRekap(o, m); }).join(''));
}

// Nilai akhir dibagi paling banyak 4 mapel per halaman agar kolom tidak terpotong.
function htmlNilaiAkhir(o, daftarMapel) {
  let badan = '';
  const perHal = 4;
  for (let a = 0; a < daftarMapel.length; a += perHal) {
    const kel = daftarMapel.slice(a, a + perHal), n = kel.length;
    const hasil = kel.map(function (m) {
      const babs = babSemester(o.data, m, babPemetaan(o.pemetaan, m, o.kelas), o.semester);
      return o.siswa.map(function (s) { return hitungSiswa(o.data, m, babs, s.id); });
    });
    const w = gayaKepala(['#ffc000', '#000']), lebar = ((100 - 3.2 - 24) / (4 * n)).toFixed(3);
    badan += '<div class="' + lembarPn(o) + '">' + judulPn('DAFTAR NILAI AKHIR', o.kelas, o.semester, o.tahun) + '<div class="info"><span></span><span></span></div>' +
      '<table class="n"><colgroup><col style="width:3.2%"><col style="width:24%">' + new Array(4 * n + 1).join('<col style="width:' + lebar + '%">') + '</colgroup><thead>' +
      '<tr><th rowspan="3"' + w + '>NO</th><th rowspan="3"' + w + '>NAMA</th><th colspan="' + 4 * n + '"' + w + '>NILAI SEMESTER ' + o.semester + '</th></tr><tr>' +
      kel.map(function (m) { return '<th colspan="4"' + w + '>' + esc(m.replace(/ \(.*\)/, '').toUpperCase()) + '</th>'; }).join('') + '</tr><tr>' +
      kel.map(function () { return ['NA', 'AF', 'REMD', 'FINAL'].map(function (t) { return '<th' + w + '>' + t + '</th>'; }).join(''); }).join('') + '</tr></thead><tbody>' +
      o.siswa.map(function (s, k) {
        return '<tr><td>' + (k + 1) + '</td><td class="nm">' + esc(s.nama) + '</td>' + kel.map(function (m, j) {
          const h = hasil[j][k], kkm = kktpPn(o, m).nilai;
          return selPn(h.na, kkm) + selPn(h.af) + selPn(h.remd) + selPn(h.final, kkm, 'na');
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>' + htmlTtdPerangkat(o.s, Number(o.kelas), o.tanggal) + '</div>';
  }
  return dokumenPa('Nilai Akhir Kelas ' + o.kelas, CSS_PN, badan);
}

// Bukti nilai per pertemuan, satu halaman per BAB.
function htmlRincian(o, mapel) {
  const babs = babSemester(o.data, mapel, babPemetaan(o.pemetaan, mapel, o.kelas), o.semester), kkm = kktpPn(o, mapel).nilai;
  const w = gayaKepala(WARNA_MAPEL[mapel] || ['#ffc000', '#000']);
  const badan = babs.map(function (b) {
    const p = b.pertemuan, n = p.length, lebar = ((100 - 3.2 - 22) / (2 * n + 3)).toFixed(3);
    const kepala = function (t) { return p.map(function (x) { return '<th' + w + '>P' + esc(x.no) + '</th>'; }).join('') + '<th' + w + '>Rata</th>'; };
    return '<div class="' + lembarPn(o) + '">' + judulPn('RINCIAN NILAI PER PERTEMUAN', o.kelas, o.semester, o.tahun) + '<div class="info"><span>MAPEL : ' + esc(mapel.toUpperCase()) + ' — ' + esc(b.nama) + '</span><span>KKTP : ' + kkm + '</span></div>' +
      '<table class="n"><colgroup><col style="width:3.2%"><col style="width:22%">' + new Array(2 * n + 4).join('<col style="width:' + lebar + '%">') + '</colgroup><thead><tr><th rowspan="2"' + w + '>NO</th><th rowspan="2"' + w + '>NAMA</th><th colspan="' + (n + 1) + '"' + w + '>TUGAS</th><th colspan="' + (n + 1) + '"' + w + '>FORMATIF</th><th rowspan="2"' + w + '>SUMATIF<br>(PH)</th></tr><tr>' + kepala() + kepala() + '</tr></thead><tbody>' +
      o.siswa.map(function (s, k) {
        const x = ((o.data[mapel] || {})[b.kunci] || {})[s.id] || {};
        const kel = function (j) { return p.map(function (q) { return selPn(rataPn([(x[j] || {})[q.no]]), kkm); }).join('') + selPn(rataPn(p.map(function (q) { return (x[j] || {})[q.no]; })), kkm); };
        return '<tr><td>' + (k + 1) + '</td><td class="nm">' + esc(s.nama) + '</td>' + kel('t') + kel('f') + selPn(rataPn([x.ph]), kkm) + '</tr>';
      }).join('') + '</tbody></table><div class="ket">' + p.map(function (x) { return '<div>P' + esc(x.no) + ': ' + esc(x.topik) + '</div>'; }).join('') + '</div>' +
      htmlTtdPerangkat(o.s, Number(o.kelas), o.tanggal) + '</div>';
  }).join('');
  return dokumenPa('Rincian Nilai ' + mapel, CSS_PN, badan);
}

// ---------- Halaman intrakurikuler ----------

const semesterKini = function () { return new Date().getMonth() >= 6 ? '1' : '2'; };
const tahunKini = function () { return (Aplikasi.pengaturan || {}).tahun_pelajaran || periodeKs(isoKs(new Date()).slice(0, 7)).tahun; };
const pilihPn = function (id, label, isi) { return '<div class="field"><label for="' + id + '">' + label + '</label><select class="pilih" id="' + id + '">' + isi + '</select></div>'; };
const filterPn = function (awalan, kelas) {
  return pilihPn(awalan + '-kelas', 'Kelas', opsiKelasKs(kelas)) +
    '<div class="field"><label for="' + awalan + '-tahun">Tahun pelajaran</label><input class="input" id="' + awalan + '-tahun" maxlength="9" value="' + esc(tahunKini()) + '"></div>' +
    pilihPn(awalan + '-semester', 'Semester', ['1', '2'].map(function (x) { return '<option' + (x === semesterKini() ? ' selected' : '') + '>' + x + '</option>'; }).join('')) +
    '<div class="field"><label for="' + awalan + '-tanggal">Tanggal tanda tangan</label><input class="input" type="date" id="' + awalan + '-tanggal" value="' + hariIniIso() + '"></div>';
};
const inputNilai = function (atribut, v, label) { return '<input class="input" type="text" inputmode="numeric" maxlength="3" ' + atribut + ' value="' + esc(v === undefined ? '' : v) + '" aria-label="' + esc(label) + '" style="width:62px;text-align:center;padding-left:4px;padding-right:4px">'; };
const tabelLayar = function (kepala, isi) { return '<div style="overflow:auto;max-height:62vh"><table style="border-collapse:collapse;width:max-content;min-width:100%"><thead><tr style="text-align:left">' + kepala + '</tr></thead><tbody>' + isi + '</tbody></table></div>'; };
const thL = function (t) { return '<th style="padding:6px;white-space:nowrap">' + t + '</th>'; };
const tdL = function (t, gaya) { return '<td style="padding:4px 6px;border-top:1px solid #e2e8f0;' + (gaya || '') + '">' + t + '</td>'; };

async function halamanNilai(root) {
  const s = Aplikasi.pengaturan || {};
  let kelas = kelasTerakhirKs(), tahun = tahunKini(), semester = semesterKini(), mapel = '', siswa = [], data = {}, pemetaan = [], kktp = {}, tab = 'input', muatan = 0;
  let kotor = {};
  const adaKotor = function () { return Object.keys(kotor).length > 0; };
  Aplikasi.tahan = adaKotor;
  root.innerHTML = '<div class="judul-halaman"><div><h1>Penilaian Intrakurikuler</h1><p>Tugas dan formatif per pertemuan, sumatif per BAB, SAS di akhir semester. Rekap dihitung otomatis.</p></div></div>' +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' + filterPn('pn', kelas) + pilihPn('pn-mapel', 'Mata pelajaran', '') + '</div></div></section>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px" id="pn-tab"></div><section class="kartu bagian-form"><div class="kartu-isi" id="pn-isi"></div></section>';
  const $ = function (k) { return root.querySelector('#pn-' + k); };
  const babSemua = function () { return mapel ? babPemetaan(pemetaan, mapel, kelas) : []; };
  const babDipakai = function () { return babSemester(data, mapel, babSemua(), semester); };
  const bagian = function (b) { data[mapel] = data[mapel] || {}; return (data[mapel][b] = data[mapel][b] || {}); };
  const konteks = function () { return { kelas: kelas, tahun: tahun, semester: semester, siswa: siswa, data: data, pemetaan: pemetaan, kktp: kktp, s: s, tanggal: $('tanggal').value }; };
  let pilihBab = '', jenis = 't';

  function daftarMapel() {
    const d = kelas ? (CP_ASLI ? CP_ASLI[faseKelas(kelas)].mapel : mapelFase(faseKelas(kelas))).map(namaMapelCp) : [];
    return DAFTAR_MAPEL.filter(function (m) { return d.indexOf(m) >= 0; });
  }
  function isiMapel() {
    const d = daftarMapel();
    if (d.indexOf(mapel) < 0) mapel = d[0] || '';
    $('mapel').innerHTML = d.map(function (m) { return '<option' + (m === mapel ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') || '<option value="">Pilih kelas dulu</option>';
  }
  function gambarTab() {
    $('tab').innerHTML = [['input', 'Input nilai'], ['akhir', 'Nilai akhir (AF, REMD)'], ['cetak', 'Rekap dan cetak'], ['atur', 'KKTP dan BAB']].map(function (t) {
      return '<button type="button" class="btn ' + (tab === t[0] ? 'btn-utama' : 'btn-garis') + '" data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>';
    }).join('');
  }
  const tombolSimpan = function () { return '<p style="margin:12px 0 0"><button type="button" class="btn btn-utama" data-aksi="simpan">' + ikon('save') + ' Simpan nilai</button> <button type="button" class="btn btn-garis" data-aksi="kosongkan" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus nilai di layar ini</button></p>'; };

  function gambarInput() {
    const babs = babDipakai();
    if (pilihBab !== '_sas' && !babs.some(function (b) { return b.kunci === pilihBab; })) pilihBab = babs.length ? babs[0].kunci : '_sas';
    const bab = babs.filter(function (b) { return b.kunci === pilihBab; })[0];
    let h = '<div class="form-grid">' + pilihPn('pn-bab', 'Lingkup materi', babs.map(function (b) { return '<option value="' + esc(b.kunci) + '"' + (b.kunci === pilihBab ? ' selected' : '') + '>' + esc(b.nama) + '</option>'; }).join('') + '<option value="_sas"' + (pilihBab === '_sas' ? ' selected' : '') + '>SAS (akhir semester)</option>') +
      (bab ? pilihPn('pn-jenis', 'Jenis penilaian', [['t', 'Tugas (per pertemuan)'], ['f', 'Formatif (per pertemuan)'], ['ph', 'Sumatif akhir BAB (PH)']].map(function (j) { return '<option value="' + j[0] + '"' + (j[0] === jenis ? ' selected' : '') + '>' + j[1] + '</option>'; }).join('')) : '') + '</div>';
    if (!babs.length) h += '<p class="hint">Belum ada BAB untuk ' + esc(mapel) + ' semester ' + semester + '. Isi <a href="#/pemetaan">Pemetaan Materi</a> atau cek menu "KKTP dan BAB".</p>';
    let kepala, isi;
    if (!bab) {
      kepala = thL('No.') + thL('Nama') + thL('Nilai SAS');
      isi = siswa.map(function (x, i) { return '<tr data-id="' + esc(x.id) + '">' + tdL(i + 1) + tdL(esc(x.nama)) + tdL(inputNilai('data-akhir="sas"', ((bagian('_akhir')[x.id]) || {}).sas, 'SAS ' + x.nama)) + '</tr>'; }).join('');
    } else {
      const kolom = jenis === 'ph' ? [{ no: '', topik: '' }] : bab.pertemuan;
      kepala = thL('No.') + thL('Nama') + kolom.map(function (p) { return jenis === 'ph' ? thL('Nilai PH') : '<th style="padding:6px" title="' + esc(p.topik) + '">Pert. ' + esc(p.no) + '</th>'; }).join('') + (jenis === 'ph' ? '' : thL('Rata-rata'));
      const nil = bagian(bab.kunci);
      isi = siswa.map(function (x, i) {
        const v = nil[x.id] || {};
        return '<tr data-id="' + esc(x.id) + '">' + tdL(i + 1) + tdL(esc(x.nama)) + kolom.map(function (p) {
          return tdL(inputNilai('data-jenis="' + jenis + '" data-p="' + esc(p.no) + '"', jenis === 'ph' ? v.ph : (v[jenis] || {})[p.no], 'Nilai ' + x.nama));
        }).join('') + (jenis === 'ph' ? '' : tdL('<strong data-rata>' + bulatPn(rataPn(Object.keys(v[jenis] || {}).map(function (k) { return v[jenis][k]; }))) + '</strong>', 'text-align:center')) + '</tr>';
      }).join('');
      if (jenis !== 'ph') h += '<p class="hint">Kosongkan bila tidak ada ' + (jenis === 't' ? 'tugas' : 'penilaian') + ' pada pertemuan itu; kolom kosong tidak dihitung 0.' + (jenis === 'f' && !atMapel(data, mapel).gabung ? ' Nilai formatif dicatat di rincian dan belum ikut NA (bisa diubah di "KKTP dan BAB").' : '') + '</p>';
    }
    return h + tabelLayar(kepala, isi) + tombolSimpan();
  }
  function gambarAkhir() {
    const babs = babDipakai(), kkm = kktpPn(konteks(), mapel).nilai;
    return '<p class="hint">NA dihitung dari rekap. Isi AF (keaktifan) dan REMD (remidi) bila ada. Final = rata-rata kolom NA, AF, dan REMD yang terisi. KKTP ' + kkm + '.</p>' +
      tabelLayar(thL('No.') + thL('Nama') + thL('NA') + thL('AF') + thL('REMD') + thL('Final'), siswa.map(function (x, i) {
        const h = hitungSiswa(data, mapel, babs, x.id), v = bagian('_akhir')[x.id] || {};
        return '<tr data-id="' + esc(x.id) + '">' + tdL(i + 1) + tdL(esc(x.nama)) + tdL('<span data-na>' + bulatPn(h.na) + '</span>', h.na !== null && Math.round(h.na) < kkm ? 'color:#c00000;font-weight:700' : '') +
          tdL(inputNilai('data-akhir="af"', v.af, 'AF ' + x.nama)) + tdL(inputNilai('data-akhir="remd"', v.remd, 'REMD ' + x.nama)) + tdL('<strong data-final>' + bulatPn(h.final) + '</strong>', 'text-align:center') + '</tr>';
      }).join('')) + tombolSimpan();
  }
  function gambarAtur() {
    const semua = babSemua(), pakai = babDipakai().map(function (b) { return b.kunci; }), a = atMapel(data, mapel), k = kktpPn(konteks(), mapel);
    return '<div class="form-grid"><div class="field"><label for="pn-kktp">KKTP ' + esc(mapel) + ' (isi sendiri)</label><input class="input" id="pn-kktp" type="number" min="1" max="100" value="' + k.sendiri + '" placeholder="' + (k.otomatis || KKTP_AWAL[mapel] || 80) + '"></div></div>' +
      '<p class="hint"><strong>Dipakai sekarang: ' + k.nilai + '</strong> (' + k.sumber + '). Kosongkan isian agar mengikuti <a href="#/kktp">Generator KKTP</a>.' +
      (k.rincian.length ? '<br>Rincian KKTP: ' + k.rincian.map(function (b) { return esc(b.materi) + ' = ' + b.nilai; }).join('; ') + '.' : '') + '</p>' +
      '<p style="margin:12px 0 6px;font-weight:700">BAB yang masuk semester ' + semester + '</p>' + (semua.length ? semua.map(function (b) { return '<label style="display:block;font-weight:400;margin:3px 0"><input type="checkbox" data-bab value="' + esc(b.kunci) + '"' + (pakai.indexOf(b.kunci) >= 0 ? ' checked' : '') + '> ' + esc(b.nama) + '</label>'; }).join('') : '<p class="hint">Belum ada Pemetaan Materi.</p>') +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="pn-gabung"' + (a.gabung ? ' checked' : '') + '> Gabungkan nilai Formatif ke kolom Tugas pada rekap</label>' + tombolSimpan();
  }
  function gambarCetak() {
    const baris = function (judul, label, ik, atribut) {
      return '<p style="margin:0 0 8px;font-weight:700">' + judul + '</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' + [['rekap', 'Rekap ' + mapel], ['semua', 'Semua mapel'], ['akhir', 'Nilai akhir'], ['rincian', 'Rincian per pertemuan']].map(function (t, i) {
        return '<button type="button" class="btn ' + (i ? 'btn-garis' : 'btn-utama') + '" ' + atribut + '="' + t[0] + '">' + ikon(ik) + ' ' + esc(label + ' ' + t[1].charAt(0).toLowerCase() + t[1].slice(1)) + '</button>';
      }).join('') + '</div>';
    };
    return baris('Cetak / simpan PDF', 'Cetak', 'printer', 'data-cetak') + baris('Unduh Excel (.xlsx)', 'Excel', 'download', 'data-excel') +
      '<p class="hint">"Excel semua mapel" berisi satu lembar per mapel dan lembar NILAI AKHIR yang tersambung dengan rumus.</p><p class="hint">Pratinjau rekap:</p><iframe id="pn-pratinjau" title="Pratinjau rekap" style="width:100%;height:560px;border:1px solid #cbd5e1;border-radius:10px;background:#fff"></iframe>';
  }
  function gambar() {
    gambarTab();
    const w = $('isi');
    if (!kelas) { w.innerHTML = '<p>Pilih kelas terlebih dahulu.</p>'; return; }
    if (!siswa.length) { w.innerHTML = '<p>Belum ada data siswa kelas ' + esc(kelas) + '. <a href="#/siswa">Isi Data Siswa</a> terlebih dahulu.</p>'; return; }
    w.innerHTML = tab === 'input' ? gambarInput() : tab === 'akhir' ? gambarAkhir() : tab === 'atur' ? gambarAtur() : gambarCetak();
    if (tab === 'cetak') $('pratinjau').srcdoc = htmlRekapMapel(konteks(), [mapel]);
    muatIkon();
  }
  async function muat() {
    const n = ++muatan;
    siswa = []; data = {}; kotor = {};
    isiMapel();
    if (!kelas) { gambar(); return; }
    $('isi').innerHTML = '<p>Memuat…</p>';
    try {
      const h = await Promise.all([Api.ambil('siswaDaftar', { kelas: kelas }), Api.ambil('nilaiAmbil', { kelas: kelas, tahun: tahun, semester: semester }), muatPemetaan(), muatKktp(kelas, tahun)]);
      if (n !== muatan) return;
      siswa = h[0].data.items; data = h[1].data.nilai; pemetaan = h[2]; kktp = h[3];
    } catch (err) { if (n === muatan) $('isi').innerHTML = htmlGalat(err.message); return; }
    gambar();
  }
  const bolehBuang = function () { return !adaKotor() || konfirmasi({ judul: 'Nilai belum disimpan', pesan: 'Perubahan akan hilang. Lanjutkan?', ya: 'Lanjutkan', bahaya: true }); };
  ['kelas', 'tahun', 'semester'].forEach(function (k) {
    $(k).addEventListener('change', async function () {
      if (!(await bolehBuang())) { $(k).value = k === 'kelas' ? kelas : k === 'tahun' ? tahun : semester; return; }
      kelas = $('kelas').value; tahun = $('tahun').value.trim(); semester = $('semester').value; kelasTerakhirKs(kelas); pilihBab = ''; muat();
    });
  });
  $('mapel').addEventListener('change', async function () {
    if (!(await bolehBuang())) { $('mapel').value = mapel; return; }
    // Perubahan yang dibuang harus dibaca ulang dari server.
    const buang = adaKotor();
    mapel = $('mapel').value; pilihBab = '';
    if (buang) muat(); else gambar();
  });
  $('tanggal').addEventListener('change', function () { if (tab === 'cetak') gambar(); });
  $('tab').addEventListener('click', function (e) { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; gambar(); } });

  $('isi').addEventListener('input', function (e) {
    const t = e.target, tr = t.closest('[data-id]');
    if (!tr) return;
    const v = t.value.trim(), id = tr.dataset.id;
    const salah = !sahNilai(v);
    t.style.borderColor = salah ? '#dc2626' : '';
    if (salah) return;
    if (t.dataset.akhir) {
      const x = bagian('_akhir')[id] = bagian('_akhir')[id] || {};
      if (v === '') delete x[t.dataset.akhir]; else x[t.dataset.akhir] = Number(v);
      kotor._akhir = true;
      if (tab === 'akhir') {
        const h = hitungSiswa(data, mapel, babDipakai(), id);
        tr.querySelector('[data-final]').textContent = bulatPn(h.final);
      }
    } else {
      const x = bagian(pilihBab)[id] = bagian(pilihBab)[id] || {};
      if (t.dataset.jenis === 'ph') { if (v === '') delete x.ph; else x.ph = Number(v); }
      else {
        const j = x[t.dataset.jenis] = x[t.dataset.jenis] || {};
        if (v === '') delete j[t.dataset.p]; else j[t.dataset.p] = Number(v);
        tr.querySelector('[data-rata]').textContent = bulatPn(rataPn(Object.keys(j).map(function (k) { return j[k]; })));
      }
      kotor[pilihBab] = true;
    }
  });
  // Tombol Enter pindah ke siswa berikutnya pada kolom yang sama.
  $('isi').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target.closest('[data-id]')) return;
    e.preventDefault();
    const tr = e.target.closest('tr'), i = Array.from(tr.querySelectorAll('input')).indexOf(e.target), n = tr.nextElementSibling;
    if (n) n.querySelectorAll('input')[i].focus();
  });
  $('isi').addEventListener('change', function (e) {
    const t = e.target;
    if (t.id === 'pn-bab') { pilihBab = t.value; gambar(); }
    else if (t.id === 'pn-jenis') { jenis = t.value; gambar(); }
    else if (tab === 'atur') {
      const a = bagian('_atur');
      if (t.id === 'pn-kktp') {
        delete a.kkm;
        if (t.value.trim()) a.kktp = Math.min(100, Math.max(1, Math.round(Number(t.value)) || 80)); else delete a.kktp;
      }
      if (t.id === 'pn-gabung') a.gabung = t.checked;
      if (t.hasAttribute('data-bab')) a.bab = Array.from($('isi').querySelectorAll('[data-bab]:checked')).map(function (x) { return x.value; });
      kotor._atur = true;
      if (t.id === 'pn-kktp') gambar();
    }
  });
  $('isi').addEventListener('click', async function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.aksi === 'kosongkan') {
      if (!(await konfirmasi({ judul: 'Hapus nilai?', pesan: 'Semua nilai yang tampil di tabel ini dikosongkan. Berlaku setelah Anda menekan Simpan.', ya: 'Kosongkan', bahaya: true }))) return;
      $('isi').querySelectorAll('input[inputmode="numeric"]').forEach(function (x) {
        if (!x.value) return;
        x.value = '';
        x.dispatchEvent(new Event('input', { bubbles: true }));
      });
      return;
    }
    if (b.dataset.aksi === 'simpan') {
      if (!adaKotor()) { toast('Belum ada perubahan.', 'info'); return; }
      if (Array.from($('isi').querySelectorAll('input[inputmode="numeric"]')).some(function (x) { return !sahNilai(x.value.trim()); })) { toast('Nilai harus angka bulat 0 sampai 100.', 'galat'); return; }
      const kirim = {}, daftar = Object.keys(kotor);
      daftar.forEach(function (k) { kirim[k] = data[mapel][k]; });
      await denganLoading(b, async function () {
        try {
          const h = await Api.ambil('nilaiSimpan', { kelas: kelas, tahun: tahun, semester: semester, mapel: mapel, bagian: kirim });
          daftar.forEach(function (k) { delete kotor[k]; });
          toast(h.pesan, 'sukses');
        } catch (err) { toast(err.message, 'galat'); }
      });
    }
    if (b.dataset.cetak) {
      if (adaKotor()) toast('Perubahan belum disimpan; cetakan memakai nilai di layar.', 'info');
      const o = konteks(), c = b.dataset.cetak;
      if (c === 'rincian' && !babDipakai().length) { toast('Belum ada BAB.', 'galat'); return; }
      cetakHtml(c === 'rekap' ? htmlRekapMapel(o, [mapel]) : c === 'semua' ? htmlRekapMapel(o, daftarMapel()) : c === 'akhir' ? htmlNilaiAkhir(o, daftarMapel()) : htmlRincian(o, mapel));
    }
    if (b.dataset.excel) {
      if (adaKotor()) toast('Perubahan belum disimpan; Excel memakai nilai di layar.', 'info');
      const o = konteks(), c = b.dataset.excel, akhiran = ' Kelas ' + kelas + ' Semester ' + semester;
      if (c === 'rekap') unduhExcelPn([xlRekap(o, mapel).lembar], 'Rekap ' + namaLembar(mapel) + akhiran);
      else if (c === 'semua') unduhExcelPn(xlLengkap(o, daftarMapel()), 'Daftar Penilaian' + akhiran);
      else if (c === 'akhir') unduhExcelPn([xlNilaiAkhir(o, daftarMapel())], 'Nilai Akhir' + akhiran);
      else unduhExcelPn(xlRincian(o, mapel), 'Rincian ' + namaLembar(mapel) + akhiran);
    }
  });
  await muat();
}

// ---------- Kokurikuler ----------

// Tema dalam satu program: {tema, dimensi[], tp[]}
function temaProgram(program) {
  const urut = [];
  grupKoku_(program.minggu).forEach(function (g) {
    const m = program.minggu[g[0]];
    if (!m.tema) return;
    let t = urut.filter(function (x) { return x.tema === m.tema; })[0];
    if (!t) { t = { tema: m.tema, dimensi: [], tp: [], pertemuan: [] }; urut.push(t); }
    (m.dimensi || []).forEach(function (d) { if (t.dimensi.indexOf(d) < 0) t.dimensi.push(d); });
    g.forEach(function (i) { const tp = program.minggu[i].tp; if (tp && t.tp.indexOf(tp) < 0) t.tp.push(tp); t.pertemuan.push(i + 1); });
  });
  return urut;
}
// Perilaku yang diamati per dimensi, diambil dari baris "Nama dimensi: perilaku" di RPM Kokurikuler.
function perilakuRpm(rpm, dimensi) {
  const hasil = {};
  String((rpm && rpm.dimensi) || '').split(/\r?\n/).forEach(function (b) {
    const i = b.indexOf(':');
    if (i < 0) return;
    const nama = b.slice(0, i).replace(/^[\s\d.)•-]+/, '').trim().toLowerCase();
    dimensi.forEach(function (d) { if (nama && (d.toLowerCase().indexOf(nama) === 0 || nama.indexOf(d.toLowerCase()) === 0)) hasil[d] = b.slice(i + 1).trim().replace(/\.$/, ''); });
  });
  return hasil;
}
const kecilAwal = function (t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
function deskripsiKoku(nilai, dimensi, perilaku) {
  const pola = { Mahir: ['mahir dalam ', ', bahkan menjadi teladan bagi teman'], Cakap: ['cakap dalam ', ''], Berkembang: ['berkembang dalam ', ', tetapi belum konsisten'] };
  const teks = ['Mahir', 'Cakap', 'Berkembang'].map(function (p) {
    const d = dimensi.filter(function (x) { return nilai[x] === p; });
    if (!d.length) return '';
    const bagian = d.filter(function (x) { return perilaku[x]; }).map(function (x) { return kecilAwal(perilaku[x]); });
    const tanpa = d.filter(function (x) { return !perilaku[x]; }).map(function (x) { return x.toLowerCase().replace('tuhan yme', 'Tuhan YME'); });
    if (tanpa.length) bagian.push('dimensi ' + (tanpa.length > 2 ? tanpa.slice(0, -1).join(', ') + ', dan ' + tanpa[tanpa.length - 1] : tanpa.join(' dan ')));
    const t = pola[p][0] + bagian.join(' serta ') + pola[p][1];
    return t.charAt(0).toUpperCase() + t.slice(1) + '.';
  }).filter(Boolean);
  return teks.join(' ');
}

const CSS_PK = '@page{size:A4 landscape;margin:10mm}body{font-family:Arial,Helvetica,sans-serif;font-size:8.8pt;max-width:297mm}h1{font-size:11.5pt;text-align:center;margin:0 0 8px;line-height:1.35}' +
  'table.id{width:auto;margin-bottom:8px}table.id td{border:0;padding:0 8px 1px 0;vertical-align:top}table.n{table-layout:fixed;width:calc(100% - 2px)}.n th,.n td{border:1px solid #000;padding:2px 4px;vertical-align:middle;overflow-wrap:break-word}' +
  '.n th{background:#dbe7fb;font-size:8pt;text-align:center;hyphens:auto}.n td.c{text-align:center;font-weight:bold}.n tr{break-inside:avoid;page-break-inside:avoid}.n td.d{font-size:8pt;line-height:1.2}.lembar{break-before:page;page-break-before:always}.lembar:first-of-type{break-before:auto;page-break-before:auto}.ket{font-size:8pt;margin-top:6px;break-inside:avoid}table.ttd{font-size:9pt;margin-top:12px}table.ttd .ruang{height:52px}';

// Bagi baris ke halaman A4 lanskap berdasarkan perkiraan tingginya (mm).
function halamanKoku(baris, nd, tinggiKepala) {
  const lebarD = Math.min(11, 42 / (nd || 1)), huruf = Math.floor((100 - 3.2 - 19 - 5 - lebarD * (nd || 1)) * 2.77 / 1.5);
  const tinggi = baris.map(function (b) { return Math.max(1.5, Math.ceil(String(b.ket).length / huruf)) * 3.5 + 1.8; });
  const isi = 182, kepalaTabel = 14, ekor = 68, hasil = [];
  let awal = 0, pakai = tinggiKepala + kepalaTabel;
  tinggi.forEach(function (h, i) {
    if (pakai + h > isi && i > awal) { hasil.push([awal, i]); awal = i; pakai = kepalaTabel; }
    pakai += h;
  });
  hasil.push([awal, baris.length]);
  // Tanda tangan tidak muat di halaman terakhir: bawa beberapa baris ke halaman baru.
  if (pakai + ekor > isi && baris.length - awal > 1) {
    const potong = Math.max(awal + 1, baris.length - 3);
    hasil[hasil.length - 1] = [awal, potong];
    hasil.push([potong, baris.length]);
  }
  return hasil;
}
function lembarKoku(o, dimensi, baris, kepala, tinggiKepala) {
  const hal = halamanKoku(baris, dimensi.length, tinggiKepala);
  return hal.map(function (h, i) {
    return '<div class="lembar">' + (i ? '' : kepala) + tabelKoku(dimensi, baris.slice(h[0], h[1]), h[0]) +
      (i === hal.length - 1 ? '<div class="ket"><b>Keterangan:</b>' + PREDIKAT_KOKU.map(function (p) { return '<div><b>' + p[0] + ' (skor ' + p[1] + ')</b>: ' + esc(p[2]) + '</div>'; }).join('') + '</div>' + htmlTtdPerangkat(o.s, Number(o.kelas), o.tanggal) : '') + '</div>';
  }).join('');
}

function tabelKoku(dimensi, baris, mulai) {
  const nd = dimensi.length || 1;
  const lebarD = Math.min(11, 42 / nd), lebarKet = 100 - 3.2 - 19 - 5 - lebarD * nd;
  return '<table class="n"><colgroup><col style="width:3.2%"><col style="width:19%">' + dimensi.map(function () { return '<col style="width:' + lebarD.toFixed(3) + '%">'; }).join('') + '<col style="width:5%"><col style="width:' + lebarKet.toFixed(3) + '%"></colgroup>' +
    '<thead><tr><th rowspan="2">No.</th><th rowspan="2">Nama Siswa</th><th colspan="' + nd + '">Dimensi Profil Lulusan</th><th rowspan="2">Skor</th><th rowspan="2">Deskripsi Capaian</th></tr><tr>' + dimensi.map(function (d) { return '<th lang="id">' + esc(d.replace(' terhadap Tuhan YME', ' kepada Tuhan YME')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    baris.map(function (b, i) { return '<tr><td class="c">' + (mulai + i + 1) + '</td><td>' + esc(b.nama) + '</td>' + dimensi.map(function (d) { return '<td class="c">' + (b.nilai[d] || '') + '</td>'; }).join('') + '<td class="c">' + (skorKoku(b.nilai, dimensi) === null ? '' : skorKoku(b.nilai, dimensi).toFixed(1).replace('.', ',')) + '</td><td class="d">' + esc(b.ket) + '</td></tr>'; }).join('') +
    '</tbody></table>';
}
const identitasPk = function (baris) { return '<table class="id">' + baris.map(function (b) { return '<tr><td>' + b[0] + '</td><td>:</td><td>' + esc(b[1]) + '</td></tr>'; }).join('') + '</table>'; };
const identitasKoku = function (o) { return [['Satuan Pendidikan', o.s.nama_sekolah || '……………'], ['Kelas / Semester', ROMAWI_KELAS[o.kelas] + ' / ' + o.semester], ['Tahun Pelajaran', o.tahun]]; };
const identitasTema = function (o, t) { return identitasKoku(o).concat([['Tema Kegiatan', t.tema], ['Pertemuan ke-', t.pertemuan.join(', ')]]); };
const identitasRekap = function (o, tema) { return identitasKoku(o).concat([['Tema yang dinilai', tema.join(', ')]]); };
function htmlPenilaianTema(o, t, perilaku, baris) {
  const amati = t.dimensi.filter(function (d) { return perilaku[d]; });
  const tp = t.tp.join(' '), lihat = amati.map(function (d) { return d + ' — ' + perilaku[d]; }).join('; ');
  const kepala = '<h1>LEMBAR PENILAIAN KOKURIKULER</h1>' +
    identitasPk(identitasTema(o, t)) +
    (tp ? '<p style="margin:0 0 6px"><b>Tujuan Pembelajaran:</b> ' + esc(tp) + '</p>' : '') +
    (lihat ? '<p style="margin:0 0 6px"><b>Perilaku yang diamati:</b> ' + esc(lihat) + '.</p>' : '');
  const tinggi = 38 + (tp ? Math.ceil((tp.length + 22) / 170) * 3.8 + 2 : 0) + (lihat ? Math.ceil((lihat.length + 24) / 170) * 3.8 + 2 : 0);
  return dokumenPa('Penilaian Kokurikuler ' + t.tema, CSS_PK, lembarKoku(o, t.dimensi, baris, kepala, tinggi));
}
function htmlRekapKoku(o, tema, dimensi, baris) {
  const kepala = '<h1>REKAP PENILAIAN KOKURIKULER</h1>' +
    identitasPk(identitasRekap(o, tema));
  return dokumenPa('Rekap Kokurikuler Kelas ' + o.kelas, CSS_PK, lembarKoku(o, dimensi, baris, kepala, 36 + Math.floor(tema.join(', ').length / 150) * 4));
}
// Predikat semester per dimensi = rata-rata predikat dari semua tema yang menilai dimensi itu.
function rekapKoku(temaNilai, siswa) {
  const dimensi = DIMENSI_KOKU.filter(function (d) { return temaNilai.some(function (t) { return t.dimensi.indexOf(d) >= 0; }); });
  const baris = siswa.map(function (s) {
    const nilai = {}, perilaku = {};
    dimensi.forEach(function (d) {
      const r = rataPn(temaNilai.map(function (t) {
        const p = predikatPn(((t.data[s.id] || {}).n || {})[d]);
        return p ? p[1] : null;
      }));
      if (r !== null) nilai[d] = PREDIKAT_KOKU.filter(function (x) { return x[1] === Math.round(r); })[0][0];
    });
    return { nama: s.nama, nilai: nilai, ket: deskripsiKoku(nilai, dimensi, perilaku) };
  });
  return { dimensi: dimensi, baris: baris };
}

async function halamanNilaiKoku(root) {
  const s = Aplikasi.pengaturan || {};
  let kelas = kelasTerakhirKs(), tahun = tahunKini(), semester = semesterKini(), siswa = [], data = {}, programs = [], program = null, rpms = [], jurnals = [], tema = [], t = null, rpm = null, isi = {}, dirty = false, muatan = 0;
  Aplikasi.tahan = function () { return dirty; };
  root.innerHTML = '<div class="judul-halaman"><div><h1>Penilaian Kokurikuler</h1><p>Penilaian per tema berdasarkan dimensi profil lulusan, mengacu pada Program, RPM, dan Jurnal Kokurikuler.</p></div></div>' +
    '<section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' + filterPn('pk', kelas) + pilihPn('pk-program', 'Program kokurikuler', '') + pilihPn('pk-tema', 'Tema', '') + '</div></div></section><div id="pk-isi"></div>';
  const $ = function (k) { return root.querySelector('#pk-' + k); };
  const bagianTema = function (x) { return program.id + '|' + x.tema; };
  const perilaku = function () { return perilakuRpm(rpm, t.dimensi); };
  const baris = function () {
    const p = perilaku();
    return siswa.map(function (x) {
      const v = isi[x.id] || { n: {} };
      return { nama: x.nama, nilai: v.n || {}, ket: v.ket !== undefined ? v.ket : deskripsiKoku(v.n || {}, t.dimensi, p) };
    });
  };

  function gambar() {
    const w = $('isi');
    const pesan = function (h) { w.innerHTML = '<section class="kartu bagian-form"><div class="kartu-isi"><p>' + h + '</p></div></section>'; };
    if (!kelas) return pesan('Pilih kelas terlebih dahulu.');
    if (!siswa.length) return pesan('Belum ada data siswa kelas ' + esc(kelas) + '. <a href="#/siswa">Isi Data Siswa</a>.');
    if (!program) return pesan('Belum ada Program Kokurikuler untuk kelas, tahun, dan semester ini. <a href="#/kokurikuler">Buat program</a>.');
    if (!t) return pesan('Program ini belum memiliki tema.');
    if (!t.dimensi.length) return pesan('Tema ini belum memiliki dimensi profil lulusan di Program Kokurikuler.');
    const p = perilaku();
    const jurnal = jurnals.filter(function (j) { return j.judul; });
    let h = '<section class="kartu bagian-form"><div class="kartu-isi"><h2 style="margin:0 0 6px">' + esc(t.tema) + '</h2><p class="hint">Pertemuan ' + t.pertemuan.join(', ') + ' · ' + (rpm ? 'RPM Kokurikuler ditemukan' : 'belum ada RPM Kokurikuler untuk tema ini') + ' · ' + (jurnal.length ? jurnal.length + ' jurnal' : 'belum ada jurnal') + '</p>' +
      (t.tp.length ? '<p><strong>Tujuan:</strong> ' + esc(t.tp.join(' ')) + '</p>' : '') +
      '<ul style="margin:0;padding-left:18px">' + t.dimensi.map(function (d) { return '<li><strong>' + esc(d) + '</strong>' + (p[d] ? ': ' + esc(p[d]) : '') + '</li>'; }).join('') + '</ul>' +
      jurnals.map(function (j) { return j.catatan ? '<p class="hint" style="margin:6px 0 0">Catatan jurnal: ' + esc(j.catatan) + '</p>' : ''; }).join('') + '</div></section>';
    h += '<section class="kartu bagian-form"><div class="kartu-isi"><p style="margin:0 0 8px;display:flex;gap:8px;flex-wrap:wrap">' + PREDIKAT_KOKU.map(function (x) { return '<button type="button" class="btn btn-garis btn-kecil" data-semua="' + x[0] + '">Isi yang kosong: ' + x[0] + '</button>'; }).join('') + '</p><details style="margin:0 0 10px"><summary>Indikator skala penilaian</summary>' + PREDIKAT_KOKU.map(function (x) { return '<p style="margin:6px 0 0"><strong>' + x[0] + ' (skor ' + x[1] + ')</strong>: ' + esc(x[2]) + '</p>'; }).join('') + '</details>' +
      tabelLayar(thL('No.') + thL('Nama') + t.dimensi.map(function (d) { return '<th style="padding:6px;max-width:130px">' + esc(d) + '</th>'; }).join('') + thL('Deskripsi (bisa diubah)'), siswa.map(function (x, i) {
        const v = isi[x.id] || { n: {} };
        return '<tr data-id="' + esc(x.id) + '">' + tdL(i + 1) + tdL(esc(x.nama)) + t.dimensi.map(function (d) {
          return tdL('<select class="pilih" data-d="' + esc(d) + '" aria-label="' + esc(d + ' ' + x.nama) + '" style="width:136px"><option value=""></option>' + PREDIKAT_KOKU.map(function (z) { return '<option' + ((v.n || {})[d] === z[0] ? ' selected' : '') + '>' + z[0] + '</option>'; }).join('') + '</select>');
        }).join('') + tdL('<textarea class="textarea" data-ket rows="2" maxlength="400" style="width:320px" aria-label="Deskripsi ' + esc(x.nama) + '">' + esc(v.ket !== undefined ? v.ket : deskripsiKoku(v.n || {}, t.dimensi, p)) + '</textarea>') + '</tr>';
      }).join('')) +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn btn-utama" data-aksi="simpan">' + ikon('save') + ' Simpan</button><button type="button" class="btn btn-garis" data-aksi="kosongkan" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus penilaian tema ini</button><button type="button" class="btn btn-garis" data-aksi="tema">' + ikon('printer') + ' Cetak penilaian tema</button>' +
      '<button type="button" class="btn btn-garis" data-aksi="rekap">' + ikon('printer') + ' Cetak rekap semester</button>' +
      '<button type="button" class="btn btn-garis" data-aksi="xl-tema">' + ikon('download') + ' Excel penilaian tema</button><button type="button" class="btn btn-garis" data-aksi="xl-rekap">' + ikon('download') + ' Excel rekap semester</button></div></div></section>';
    w.innerHTML = h;
    muatIkon();
  }

  async function pilihTema() {
    const n = ++muatan;
    t = tema[Number($('tema').value)] || null;
    rpm = null; jurnals = []; dirty = false;
    isi = t ? sesuaikanKoku(JSON.parse(JSON.stringify((data.KOKURIKULER || {})[bagianTema(t)] || {}))) : {};
    if (!t) { gambar(); return; }
    $('isi').innerHTML = '<p>Memuat RPM dan jurnal…</p>';
    // RPM dan jurnal hanya pelengkap: bila gagal dimuat, penilaian tetap bisa diisi.
    try {
      const cocok = [];
      for (const x of rpms) {
        const r = (await Api.ambil('rkAmbil', { id: x.id })).data.data;
        if (r.program_id === program.id && r.tema === t.tema) cocok.push({ id: x.id, data: r });
      }
      if (cocok.length) rpm = cocok[0].data;
      const daftar = (await Api.ambil('jkDaftar', {})).data.items.filter(function (j) { return String(j.kelas) === kelas && String(j.semester) === semester; });
      for (const x of daftar) {
        const j = (await Api.ambil('jkAmbil', { id: x.id })).data.data;
        const m = program.minggu[Number(j.minggu)];
        if (cocok.some(function (c) { return c.id === j.rpm_id; }) || (j.program_id === program.id && j.minggu !== '' && m && m.tema === t.tema)) jurnals.push(j);
      }
    } catch (err) { toast('RPM/Jurnal tidak termuat: ' + err.message, 'galat'); }
    if (n === muatan) gambar();
  }
  async function pilihProgram() {
    program = null; tema = []; t = null;
    const id = $('program').value;
    if (id) {
      try { program = (await Api.ambil('kokurikulerAmbil', { id: id })).data.data; program.id = id; tema = temaProgram(program); } catch (err) { toast(err.message, 'galat'); }
    }
    $('tema').innerHTML = tema.map(function (x, i) { return '<option value="' + i + '">' + esc(x.tema) + '</option>'; }).join('');
    await pilihTema();
  }
  async function muat() {
    siswa = []; data = {}; programs = []; dirty = false;
    if (!kelas) { $('program').innerHTML = ''; $('tema').innerHTML = ''; program = null; gambar(); return; }
    $('isi').innerHTML = '<p>Memuat…</p>';
    try {
      const h = await Promise.all([Api.ambil('siswaDaftar', { kelas: kelas }), Api.ambil('nilaiAmbil', { kelas: kelas, tahun: tahun, semester: semester }), Api.ambil('kokurikulerDaftar', {}), Api.ambil('rkDaftar', {})]);
      siswa = h[0].data.items; data = h[1].data.nilai;
      programs = h[2].data.items.filter(function (p) { return String(p.kelas) === kelas && String(p.semester) === semester && (!p.tahun || p.tahun === tahun); });
      rpms = h[3].data.items.filter(function (r) { return String(r.kelas) === kelas && String(r.semester) === semester; });
    } catch (err) { $('isi').innerHTML = htmlGalat(err.message); return; }
    $('program').innerHTML = programs.map(function (p, i) { return '<option value="' + esc(p.id) + '">Program ' + (programs.length - i) + ' · ' + esc(p.tahun) + ' · ' + esc(p.jumlah) + ' pertemuan</option>'; }).join('');
    await pilihProgram();
  }
  const bolehBuang = function () { return !dirty || konfirmasi({ judul: 'Penilaian belum disimpan', pesan: 'Perubahan akan hilang. Lanjutkan?', ya: 'Lanjutkan', bahaya: true }); };
  ['kelas', 'tahun', 'semester', 'program', 'tema'].forEach(function (k) {
    let lama = $(k).value;
    $(k).addEventListener('focus', function () { lama = $(k).value; });
    $(k).addEventListener('change', async function () {
      if (!(await bolehBuang())) { $(k).value = lama; return; }
      lama = $(k).value;
      if (k === 'program') pilihProgram();
      else if (k === 'tema') pilihTema();
      else { kelas = $('kelas').value; tahun = $('tahun').value.trim(); semester = $('semester').value; kelasTerakhirKs(kelas); muat(); }
    });
  });
  const entri = function (id) { return (isi[id] = isi[id] || { n: {} }); };
  $('isi').addEventListener('change', function (e) {
    const d = e.target.dataset.d, tr = e.target.closest('[data-id]');
    if (!d || !tr) return;
    const v = entri(tr.dataset.id);
    if (e.target.value) v.n[d] = e.target.value; else delete v.n[d];
    dirty = true;
    if (v.ket === undefined) tr.querySelector('[data-ket]').value = deskripsiKoku(v.n, t.dimensi, perilaku());
  });
  $('isi').addEventListener('input', function (e) {
    const tr = e.target.closest('[data-id]');
    if (!tr || !e.target.hasAttribute('data-ket')) return;
    const v = entri(tr.dataset.id);
    // Deskripsi yang dikosongkan kembali dibuat otomatis.
    if (e.target.value.trim()) v.ket = e.target.value; else delete v.ket;
    dirty = true;
  });
  $('isi').addEventListener('click', async function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.semua) {
      siswa.forEach(function (x) { const v = entri(x.id); t.dimensi.forEach(function (d) { if (!v.n[d]) v.n[d] = b.dataset.semua; }); });
      dirty = true; gambar(); return;
    }
    const o = { kelas: kelas, tahun: tahun, semester: semester, s: s, tanggal: $('tanggal').value };
    if (b.dataset.aksi === 'kosongkan') {
      if (!(await konfirmasi({ judul: 'Hapus penilaian tema?', pesan: 'Semua penilaian tema ' + t.tema + ' dikosongkan. Berlaku setelah Anda menekan Simpan.', ya: 'Kosongkan', bahaya: true }))) return;
      isi = {}; dirty = true; gambar(); return;
    }
    if (b.dataset.aksi === 'simpan') {
      const kirim = {};
      kirim[bagianTema(t)] = isi;
      await denganLoading(b, async function () {
        try {
          const h = await Api.ambil('nilaiSimpan', { kelas: kelas, tahun: tahun, semester: semester, mapel: 'KOKURIKULER', bagian: kirim });
          (data.KOKURIKULER = data.KOKURIKULER || {})[bagianTema(t)] = JSON.parse(JSON.stringify(isi));
          dirty = false; toast(h.pesan, 'sukses');
        } catch (err) { toast(err.message, 'galat'); }
      });
    }
    if (b.dataset.aksi === 'tema') cetakHtml(htmlPenilaianTema(o, t, perilaku(), baris()));
    const namaBerkas = ' Kelas ' + kelas + ' Semester ' + semester;
    if (b.dataset.aksi === 'xl-tema') unduhExcelPn([xlKoku(o, 'Penilaian Tema', 'LEMBAR PENILAIAN KOKURIKULER', identitasTema(o, t), t.dimensi, baris())], 'Kokurikuler ' + t.tema + namaBerkas);
    if (b.dataset.aksi === 'rekap' || b.dataset.aksi === 'xl-rekap') {
      const dinilai = tema.map(function (x) { return { tema: x.tema, dimensi: x.dimensi, data: sesuaikanKoku((data.KOKURIKULER || {})[bagianTema(x)] || {}) }; }).filter(function (x) { return Object.keys(x.data).length; });
      if (!dinilai.length) { toast('Belum ada penilaian tema yang disimpan.', 'galat'); return; }
      const r = rekapKoku(dinilai, siswa);
      const nama = dinilai.map(function (x) { return x.tema; });
      if (b.dataset.aksi === 'rekap') cetakHtml(htmlRekapKoku(o, nama, r.dimensi, r.baris));
      else unduhExcelPn([xlKoku(o, 'Rekap Semester', 'REKAP PENILAIAN KOKURIKULER', identitasRekap(o, nama), r.dimensi, r.baris)], 'Rekap Kokurikuler' + namaBerkas);
    }
  });
  await muat();
}

// ---------- Excel ----------
// Sel: [nilai, gaya, rumus]. Gaya: b(tebal) u(garis bawah) g(bingkai) a(rata) w(bungkus) f(latar) c(warna huruf) n(angka bulat) d(1 desimal).

const kolomXl = function (i) { let s = ''; for (i += 1; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
const lembarXl = function (nama, lebar, lanskap) { return { nama: nama.replace(/[\\\/?*\[\]:']/g, ' ').slice(0, 31), lebar: lebar, lanskap: lanskap, baris: [], gabung: [], syarat: [], potong: [], ulang: '' }; };
function barisXl(l, sel, tinggi) { l.baris.push({ sel: sel, tinggi: tinggi }); return l.baris.length; }
function gabungXl(l, b1, k1, b2, k2) { if (b1 !== b2 || k1 !== k2) l.gabung.push(kolomXl(k1) + b1 + ':' + kolomXl(k2) + b2); }

function buatXlsxPn(lembar) {
  const x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const fonts = [], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], xfs = [], peta = {};
  const indeks = function (daftar, isi) { let i = daftar.indexOf(isi); if (i < 0) i = daftar.push(isi) - 1; return i; };
  const gaya = function (g) {
    g = g || {};
    const kunci = JSON.stringify(g);
    if (peta[kunci] === undefined) {
      const f = indeks(fonts, '<font>' + (g.b ? '<b/>' : '') + (g.u ? '<u/>' : '') + '<sz val="10"/><color rgb="FF' + (g.c || '000000') + '"/><name val="Arial"/><family val="2"/></font>');
      const i = g.f ? indeks(fills, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + g.f + '"/><bgColor indexed="64"/></patternFill></fill>') : 0;
      peta[kunci] = xfs.push('<xf numFmtId="' + (g.n ? 1 : g.d ? 164 : 0) + '" fontId="' + f + '" fillId="' + i + '" borderId="' + (g.g ? 1 : 0) + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' +
        '<alignment vertical="center"' + (g.a ? ' horizontal="' + g.a + '"' : '') + (g.w ? ' wrapText="1"' : '') + '/></xf>') - 1;
    }
    return peta[kunci];
  };
  gaya({});
  const sel = function (s, r) {
    const nilai = s[0], rumus = s[2], kepala = '<c r="' + r + '" s="' + gaya(s[1]) + '"';
    const angka = typeof nilai === 'number' && isFinite(nilai);
    if (rumus) return kepala + (angka ? '' : ' t="str"') + '><f>' + amanXml_(rumus) + '</f><v>' + (angka ? nilai : amanXml_(nilai || '')) + '</v></c>';
    if (angka) return kepala + '><v>' + nilai + '</v></c>';
    if (nilai === null || nilai === undefined || nilai === '') return kepala + '/>';
    return kepala + ' t="inlineStr"><is><t xml:space="preserve">' + amanXml_(nilai) + '</t></is></c>';
  };
  const lembarXml = lembar.map(function (l) {
    const data = l.baris.map(function (b, n) {
      return '<row r="' + (n + 1) + '"' + (b.tinggi ? ' ht="' + b.tinggi + '" customHeight="1"' : '') + '>' + (b.sel || []).map(function (s, i) { return s ? sel(s, kolomXl(i) + (n + 1)) : ''; }).join('') + '</row>';
    }).join('');
    // Teks merah (dan latar merah muda) untuk nilai di bawah KKTP, mengikuti perubahan di Excel.
    const syarat = l.syarat.map(function (s, i) {
      const awal = s.ref.split(':')[0];
      return '<conditionalFormatting sqref="' + s.ref + '"><cfRule type="expression" dxfId="' + (s.latar ? 1 : 0) + '" priority="' + (i + 1) + '"><formula>' + amanXml_('AND(ISNUMBER(' + awal + '),ROUND(' + awal + ',0)<' + s.batas + ')') + '</formula></cfRule></conditionalFormatting>';
    }).join('');
    return x + '<worksheet xmlns="' + ns + '"><sheetPr><pageSetUpPr fitToPage="' + (l.potong.length ? 0 : 1) + '"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="14"/><cols>' +
      l.lebar.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + data + '</sheetData>' +
      (l.gabung.length ? '<mergeCells count="' + l.gabung.length + '">' + l.gabung.map(function (g) { return '<mergeCell ref="' + g + '"/>'; }).join('') + '</mergeCells>' : '') + syarat +
      '<printOptions horizontalCentered="1"/><pageMargins left="0.35" right="0.35" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>' +
      '<pageSetup paperSize="9" orientation="' + (l.lanskap ? 'landscape' : 'portrait') + '"' + (l.potong.length ? ' scale="' + l.skala + '"' : ' fitToWidth="1" fitToHeight="0"') + '/>' +
      (l.potong.length ? '<colBreaks count="' + l.potong.length + '" manualBreakCount="' + l.potong.length + '">' + l.potong.map(function (k) { return '<brk id="' + k + '" max="1048575" man="1"/>'; }).join('') + '</colBreaks>' : '') + '</worksheet>';
  });
  const garis = '<left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/>';
  const styles = x + '<styleSheet xmlns="' + ns + '"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts><fonts count="' + fonts.length + '">' + fonts.join('') + '</fonts><fills count="' + fills.length + '">' + fills.join('') + '</fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' + garis + '</border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="' + xfs.length + '">' + xfs.join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '<dxfs count="2"><dxf><font><color rgb="FFC00000"/></font></dxf><dxf><font><color rgb="FFC00000"/></font><fill><patternFill><bgColor rgb="FFFFC7CE"/></patternFill></fill></dxf></dxfs></styleSheet>';
  const judulUlang = lembar.map(function (l, i) { return l.ulang ? '<definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">' + amanXml_("'" + l.nama + "'!" + l.ulang) + '</definedName>' : ''; }).join('');
  const jenis = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return buatZip([
    ['[Content_Types].xml', x + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + jenis + 'sheet.main+xml"/>' +
      lembar.map(function (l, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="' + jenis + 'worksheet+xml"/>'; }).join('') + '<Override PartName="/xl/styles.xml" ContentType="' + jenis + 'styles+xml"/></Types>'],
    ['_rels/.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', x + '<workbook xmlns="' + ns + '" xmlns:r="' + rel + '"><sheets>' + lembar.map(function (l, i) { return '<sheet name="' + amanXml_(l.nama) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>' +
      (judulUlang ? '<definedNames>' + judulUlang + '</definedNames>' : '') + '<calcPr fullCalcOnLoad="1"/></workbook>'],
    ['xl/_rels/workbook.xml.rels', x + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + lembar.map(function (l, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + rel + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
      '<Relationship Id="rId' + (lembar.length + 1) + '" Type="' + rel + '/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', styles]
  ].concat(lembarXml.map(function (s, i) { return ['xl/worksheets/sheet' + (i + 1) + '.xml', s]; })));
}

const G_JUDUL = { b: 1, a: 'center' }, G_TENGAH = { g: 1, a: 'center' }, G_ANGKA = { g: 1, a: 'center', n: 1 }, G_TEBAL = { g: 1, a: 'center', n: 1, b: 1 }, G_NAMA = { g: 1 };
const rumusRata = function (ref) { return 'IFERROR(AVERAGE(' + ref + '),"")'; };
const nilaiXl = function (v) { return v === null || v === undefined || v === '' ? '' : Number(v); };
const gKepala = function (w) { return { g: 1, b: 1, a: 'center', w: 1, f: w[0].replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3').toUpperCase(), c: w[1] === '#fff' ? 'FFFFFF' : '000000' }; };
function judulXl(l, teks, lebar) { teks.forEach(function (t) { const r = barisXl(l, [[t, G_JUDUL]], 15); gabungXl(l, r, 0, r, lebar - 1); }); barisXl(l, []); }
const judulNilai = function (judul, o) { return [judul, 'KELAS ' + ROMAWI_KELAS[o.kelas] + ' SEMESTER ' + (o.semester === '1' ? 'I' : 'II'), 'TAHUN ' + o.tahun]; };
// Tanda tangan: kepala sekolah di kolom B, guru mulai kolom `kanan`.
function ttdXl(l, o, kanan) {
  const s = o.s, baris = function (kiri, teks, g) { const sel = []; sel[1] = [kiri, g]; sel[kanan] = [teks, g]; barisXl(l, sel); };
  barisXl(l, []);
  baris('Mengetahui,', (s.kota_dokumen || '……………') + ', ' + (o.tanggal ? tanggalPanjang(o.tanggal) : '………………'));
  baris('Kepala Sekolah', 'Guru Kelas ' + ROMAWI_KELAS[o.kelas]);
  barisXl(l, []); barisXl(l, []); barisXl(l, []);
  baris(s.kepala_sekolah || '……………………', s.nama_guru || '……………………', { b: 1, u: 1 });
  baris('NIP. ' + (s.nip_kepala || '-'), 'NIP. ' + (s.nip || '-'));
}

const NAMA_LEMBAR = { 'PAI (Pendidikan Agama Islam)': 'PAI', 'Pendidikan Pancasila': 'PANCASILA', 'Bahasa Indonesia': 'INDO', 'Matematika': 'MTK', 'IPAS': 'IPAS', 'PJOK': 'PJOK', 'Seni Rupa': 'SENI', 'Bahasa Jawa': 'JAWA', 'Bahasa Inggris': 'INGGRIS' };
const namaLembar = function (m) { return NAMA_LEMBAR[m] || m.replace(/ \(.*\)/, ''); };

// Mengembalikan lembar rekap beserta alamat kolom NA untuk dirujuk lembar Nilai Akhir.
function xlRekap(o, mapel) {
  const babs = babSemester(o.data, mapel, babPemetaan(o.pemetaan, mapel, o.kelas), o.semester), kkm = kktpPn(o, mapel).nilai;
  const n = Math.max(babs.length, 1), total = 2 * n + 5, w = gKepala(WARNA_MAPEL[mapel] || ['#ffc000', '#000']);
  const l = lembarXl(namaLembar(mapel), [5, 32].concat(new Array(2 * n + 3).fill(Math.max(6.5, Math.min(9, 62 / (2 * n + 3))))), false);
  judulXl(l, judulNilai('DAFTAR PENILAIAN', o), total);
  const info = [];
  info[0] = ['MAPEL : ' + mapel.toUpperCase(), { b: 1 }]; info[total - 3] = ['KKTP :', { b: 1, a: 'right' }]; info[total - 1] = [kkm, G_TEBAL];
  const ri = barisXl(l, info);
  gabungXl(l, ri, total - 3, ri, total - 2);
  const batas = '$' + kolomXl(total - 1) + '$' + ri;
  const h1 = [['NO', w], ['NAMA', w]], h2 = [['', w], ['', w]], h3 = [['', w], ['', w]];
  for (let i = 0; i < n; i++) {
    h1.push([i ? '' : 'FORMATIF', w], ['', w]);
    h2.push(['Lingkup Materi ' + (i + 1), w], ['', w]);
    h3.push(['Tugas', w], ['PH', w]);
  }
  ['NA FORM', 'SAS', 'NA'].forEach(function (t) { h1.push([t, w]); h2.push(['', w]); h3.push(['', w]); });
  const a = barisXl(l, h1); barisXl(l, h2); barisXl(l, h3);
  gabungXl(l, a, 0, a + 2, 0); gabungXl(l, a, 1, a + 2, 1); gabungXl(l, a, 2, a, 2 * n + 1);
  for (let i = 0; i < n; i++) gabungXl(l, a + 1, 2 + 2 * i, a + 1, 3 + 2 * i);
  for (let i = 0; i < 3; i++) gabungXl(l, a, 2 * n + 2 + i, a + 2, 2 * n + 2 + i);
  const cNf = kolomXl(2 * n + 2), cSas = kolomXl(2 * n + 3), cNa = kolomXl(2 * n + 4), mulai = a + 3, akhir = mulai + o.siswa.length - 1;
  const hasil = o.siswa.map(function (s) { return hitungSiswa(o.data, mapel, babs, s.id); });
  o.siswa.forEach(function (s, k) {
    const h = hasil[k], r = mulai + k, sel = [[k + 1, G_TENGAH], [s.nama, G_NAMA]];
    for (let i = 0; i < n; i++) { const m = h.lm[i] || {}; sel.push([nilaiXl(m.tugas), G_ANGKA], [nilaiXl(m.ph), G_ANGKA]); }
    sel.push([nilaiXl(h.naForm), G_ANGKA, rumusRata('C' + r + ':' + kolomXl(2 * n + 1) + r)], [nilaiXl(h.sas), G_ANGKA], [nilaiXl(h.na), G_ANGKA, rumusRata(cNf + r + ':' + cSas + r)]);
    barisXl(l, sel);
  });
  const rata = [['Rata-Rata Kelas', G_TEBAL], ['', G_TEBAL]];
  for (let c = 2; c < total; c++) rata.push([nilaiXl(rataPn(o.siswa.map(function (s, k) { const v = l.baris[mulai - 1 + k].sel[c]; return v[0]; }))), G_TEBAL, rumusRata(kolomXl(c) + mulai + ':' + kolomXl(c) + akhir)]);
  const rr = barisXl(l, rata);
  gabungXl(l, rr, 0, rr, 1);
  l.syarat.push({ ref: 'C' + mulai + ':' + cSas + akhir, batas: batas }, { ref: cNa + mulai + ':' + cNa + akhir, batas: batas, latar: true });
  barisXl(l, []);
  babs.forEach(function (b, i) { barisXl(l, [null, ['Lingkup Materi ' + (i + 1) + ': ' + b.nama]]); });
  ttdXl(l, o, Math.max(2, total - 6));
  return { lembar: l, mulai: mulai, na: cNa, batas: batas };
}

function xlNilaiAkhir(o, daftar, rujukan) {
  const total = 2 + 4 * daftar.length, w = gKepala(['#ffc000', '#000']);
  const l = lembarXl('NILAI AKHIR', [5, 30].concat(new Array(4 * daftar.length).fill(6.6)), true);
  const awalJudul = Math.min(total, 18);
  judulXl(l, judulNilai('DAFTAR NILAI AKHIR', o), awalJudul);
  const h1 = [['NO', w], ['NAMA', w]], h2 = [['', w], ['', w]], h3 = [['', w], ['', w]];
  daftar.forEach(function (m, j) {
    // Judul semester diulang di tiap potongan halaman (4 mapel).
    h1.push([j % 4 ? '' : 'NILAI SEMESTER ' + o.semester, w], ['', w], ['', w], ['', w]);
    h2.push([m.replace(/ \(.*\)/, '').toUpperCase(), w], ['', w], ['', w], ['', w]);
    ['NA', 'AF', 'REMD', 'FINAL'].forEach(function (t) { h3.push([t, w]); });
  });
  const a = barisXl(l, h1); barisXl(l, h2, 26); barisXl(l, h3);
  gabungXl(l, a, 0, a + 2, 0); gabungXl(l, a, 1, a + 2, 1);
  daftar.forEach(function (m, j) {
    const c = 2 + 4 * j;
    if (!(j % 4)) gabungXl(l, a, c, a, c + 4 * Math.min(4, daftar.length - j) - 1);
    gabungXl(l, a + 1, c, a + 1, c + 3);
    if (j && !(j % 4)) l.potong.push(c);
  });
  if (l.potong.length) l.ulang = '$A:$B';
  const mulai = a + 3, akhir = mulai + o.siswa.length - 1;
  const hasil = daftar.map(function (m) {
    const babs = babSemester(o.data, m, babPemetaan(o.pemetaan, m, o.kelas), o.semester);
    return o.siswa.map(function (s) { return hitungSiswa(o.data, m, babs, s.id); });
  });
  o.siswa.forEach(function (s, k) {
    const r = mulai + k, sel = [[k + 1, G_TENGAH], [s.nama, G_NAMA]];
    daftar.forEach(function (m, j) {
      const h = hasil[j][k], c = 2 + 4 * j, ref = rujukan && rujukan[j];
      const asal = ref ? "'" + ref.lembar.nama + "'!" + ref.na + (ref.mulai + k) : '';
      sel.push([nilaiXl(h.na), G_ANGKA, asal ? 'IF(' + asal + '="","",' + asal + ')' : ''], [nilaiXl(h.af), G_ANGKA], [nilaiXl(h.remd), G_ANGKA],
        [nilaiXl(h.final), G_ANGKA, rumusRata(kolomXl(c) + r + ':' + kolomXl(c + 2) + r)]);
    });
    barisXl(l, sel);
  });
  daftar.forEach(function (m, j) {
    const batas = String(kktpPn(o, m).nilai), na = kolomXl(2 + 4 * j), fin = kolomXl(5 + 4 * j);
    l.syarat.push({ ref: na + mulai + ':' + na + akhir, batas: batas }, { ref: fin + mulai + ':' + fin + akhir, batas: batas, latar: true });
  });
  const awalTtd = l.baris.length;
  ttdXl(l, o, Math.max(2, Math.min(total, 18) - 6));
  for (let c = 18; c < total; c += 16) {
    const geser = Math.max(c, Math.min(total, c + 16) - 6);
    l.baris.slice(awalTtd).forEach(function (b) { if (b.sel[1]) { b.sel[geser] = b.sel[Math.max(2, Math.min(total, 18) - 6)]; } });
  }
  const tinggi = l.baris.reduce(function (n, b) { return n + (b.tinggi || 14); }, 0);
  l.skala = Math.max(55, Math.min(92, Math.floor(52000 / tinggi)));
  return l;
}

function xlLengkap(o, daftar) {
  const rekap = daftar.map(function (m) { return xlRekap(o, m); });
  return rekap.map(function (r) { return r.lembar; }).concat([xlNilaiAkhir(o, daftar, rekap)]);
}

function xlRincian(o, mapel) {
  const babs = babSemester(o.data, mapel, babPemetaan(o.pemetaan, mapel, o.kelas), o.semester), kkm = kktpPn(o, mapel).nilai;
  const w = gKepala(WARNA_MAPEL[mapel] || ['#ffc000', '#000']);
  return babs.map(function (b) {
    const p = b.pertemuan, n = p.length, total = 2 * n + 5;
    const l = lembarXl(b.kunci || 'BAB', [5, 32].concat(new Array(2 * n + 3).fill(Math.max(6, Math.min(9, 66 / (2 * n + 3))))), false);
    judulXl(l, judulNilai('RINCIAN NILAI PER PERTEMUAN', o), total);
    barisXl(l, [['MAPEL : ' + mapel.toUpperCase() + ' — ' + b.nama, { b: 1 }]]);
    const info = [];
    info[0] = ['KKTP : ' + kkm, { b: 1 }];
    barisXl(l, info);
    const h1 = [['NO', w], ['NAMA', w]], h2 = [['', w], ['', w]];
    ['TUGAS', 'FORMATIF'].forEach(function (t) {
      p.forEach(function (q, i) { h1.push([i ? '' : t, w]); h2.push(['P' + q.no, w]); });
      h1.push(['', w]); h2.push(['Rata', w]);
    });
    h1.push(['PH', w]); h2.push(['', w]);
    const a = barisXl(l, h1); barisXl(l, h2);
    gabungXl(l, a, 0, a + 1, 0); gabungXl(l, a, 1, a + 1, 1); gabungXl(l, a, 2, a, n + 2); gabungXl(l, a, n + 3, a, 2 * n + 3); gabungXl(l, a, 2 * n + 4, a + 1, 2 * n + 4);
    const mulai = a + 2;
    o.siswa.forEach(function (s, k) {
      const x = ((o.data[mapel] || {})[b.kunci] || {})[s.id] || {}, r = mulai + k, sel = [[k + 1, G_TENGAH], [s.nama, G_NAMA]];
      ['t', 'f'].forEach(function (j, idx) {
        const c = 2 + idx * (n + 1);
        p.forEach(function (q) { sel.push([nilaiXl((x[j] || {})[q.no]), G_ANGKA]); });
        sel.push([nilaiXl(rataPn(p.map(function (q) { return (x[j] || {})[q.no]; }))), G_TEBAL, rumusRata(kolomXl(c) + r + ':' + kolomXl(c + n - 1) + r)]);
      });
      sel.push([nilaiXl(x.ph), G_ANGKA]);
      barisXl(l, sel);
    });
    l.syarat.push({ ref: 'C' + mulai + ':' + kolomXl(total - 1) + (mulai + o.siswa.length - 1), batas: String(kkm) });
    barisXl(l, []);
    p.forEach(function (q) { barisXl(l, [null, ['P' + q.no + ': ' + q.topik]]); });
    ttdXl(l, o, Math.max(2, total - 6));
    return l;
  });
}

// Dipakai untuk lembar tema maupun rekap semester kokurikuler.
function xlKoku(o, namaTab, judul, identitas, dimensi, baris) {
  const nd = dimensi.length, total = nd + 4, w = gKepala(['#dbe7fb', '#000']);
  const l = lembarXl(namaTab, [5, 28].concat(new Array(nd).fill(13), [6.5, 62]), true);
  judulXl(l, [judul], total);
  identitas.forEach(function (b) { const r = barisXl(l, [[b[0], {}], null, [': ' + b[1], {}]]); gabungXl(l, r, 0, r, 1); });
  barisXl(l, []);
  const h1 = [['No.', w], ['Nama Siswa', w]].concat(dimensi.map(function (d, i) { return [i ? '' : 'Dimensi Profil Lulusan', w]; }), [['Skor', w], ['Deskripsi Capaian', w]]);
  const h2 = [['', w], ['', w]].concat(dimensi.map(function (d) { return [d.replace(' terhadap Tuhan YME', ' kepada Tuhan YME'), w]; }), [['', w], ['', w]]);
  const a = barisXl(l, h1); barisXl(l, h2, 40);
  gabungXl(l, a, 0, a + 1, 0); gabungXl(l, a, 1, a + 1, 1); gabungXl(l, a, 2, a, nd + 1); gabungXl(l, a, nd + 2, a + 1, nd + 2); gabungXl(l, a, nd + 3, a + 1, nd + 3);
  baris.forEach(function (b, k) {
    const r = a + 2 + k, rentang = 'C' + r + ':' + kolomXl(nd + 1) + r;
    const rumus = 'IFERROR((' + PREDIKAT_KOKU.map(function (p) { return 'COUNTIF(' + rentang + ',"' + p[0] + '")*' + p[1]; }).join('+') + ')/COUNTA(' + rentang + '),"")';
    barisXl(l, [[k + 1, G_TENGAH], [b.nama, G_NAMA]].concat(dimensi.map(function (d) { return [b.nilai[d] || '', G_TENGAH]; }),
      [[nilaiXl(skorKoku(b.nilai, dimensi)), { g: 1, a: 'center', d: 1 }, rumus], [b.ket, { g: 1, w: 1 }]]), Math.max(2, Math.ceil(String(b.ket).length / 68)) * 13 + 3);
  });
  barisXl(l, []);
  barisXl(l, [[ 'Keterangan:', { b: 1 }]]);
  PREDIKAT_KOKU.forEach(function (p) {
    const r = barisXl(l, [[p[0] + ' (skor ' + p[1] + ')', { b: 1, g: 1 }], ['', { g: 1 }], [p[2], { g: 1, w: 1 }]].concat(new Array(total - 3).fill(['', { g: 1 }])), 30);
    gabungXl(l, r, 0, r, 1); gabungXl(l, r, 2, r, total - 1);
  });
  ttdXl(l, o, total - 1);
  return l;
}
function unduhExcelPn(lembar, nama) {
  if (!lembar.length) { toast('Belum ada data untuk dibuatkan Excel.', 'galat'); return; }
  unduhBlob_(buatXlsxPn(lembar), nama.replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim() + '.xlsx');
}

Halaman.nilai = { judul: 'Penilaian Intrakurikuler', render: halamanNilai };
Halaman.nilaikoku = { judul: 'Penilaian Kokurikuler', render: halamanNilaiKoku };
