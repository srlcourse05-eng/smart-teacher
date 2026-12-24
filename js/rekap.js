/* SMART TEACHER — ringkasan di Dashboard, Laporan Kokurikuler, dan Laporan Kehadiran Siswa. */

const geserIso = function (iso, hari) { const d = tglKs(iso); d.setDate(d.getDate() + hari); return isoKs(d); };
const seninDari = function (iso) { return geserIso(iso, -((tglKs(iso).getDay() + 6) % 7)); };
const persenPn = function (a, b) { return b ? Math.round(a / b * 100) : null; };
const persenRk = function (v) { return v === null ? '-' : v + '%'; };
const namaPendek = function (m) { return m.replace(/ \(.*\)/, ''); };
const kelasRk = function () { return String(kelasTerakhirKs() || ''); };

// Menghitung H/S/I/A dari catatan absensi (hari libur tidak dihitung).
function hitungAbsen(absen, idSiswa) {
  const t = { H: 0, S: 0, I: 0, A: 0 };
  Object.keys(absen).forEach(function (tgl) {
    const x = absen[tgl];
    if (x.libur) return;
    Object.keys(x.isi).forEach(function (id) { if ((!idSiswa || id === idSiswa) && t[x.isi[id]] !== undefined) t[x.isi[id]]++; });
  });
  t.total = t.H + t.S + t.I + t.A;
  t.persen = persenPn(t.H, t.total);
  return t;
}
const batangRk = function (label, nilai, ket, warna) {
  return '<div style="display:grid;grid-template-columns:minmax(90px,150px) 1fr minmax(48px,auto);gap:10px;align-items:center;font-size:13.5px;margin:9px 0"><span style="font-weight:600">' + esc(label) + '</span>' +
    '<div class="batang-jalur"><div class="batang-isi" style="width:' + (nilai || 0) + '%;background:' + warna + '"></div></div><span style="text-align:right"><strong>' + esc(ket) + '</strong></span></div>';
};

// Capaian tiap mapel: rata-rata NA kelas dan persentase murid yang mencapai KKTP.
function capaianMapel(o) {
  return DAFTAR_MAPEL.filter(function (m) { return o.data[m]; }).map(function (m) {
    const babs = babSemester(o.data, m, babPemetaan(o.pemetaan, m, o.kelas), o.semester), kkm = kktpPn(o, m).nilai;
    const na = o.siswa.map(function (s) { return hitungSiswa(o.data, m, babs, s.id).na; }).filter(function (v) { return v !== null; });
    return { mapel: m, rata: na.length ? Math.round(rataPn(na)) : null, tuntas: persenPn(na.filter(function (v) { return Math.round(v) >= kkm; }).length, na.length), jumlah: na.length, kktp: kkm };
  }).filter(function (x) { return x.jumlah; });
}
// Semua predikat kokurikuler yang sudah diisi: jumlah tiap predikat dan persentase skor terhadap skor tertinggi.
function capaianKoku(nilai, siswa) {
  const t = { Berkembang: 0, Cakap: 0, Mahir: 0 }, ada = {};
  siswa.forEach(function (s) { ada[s.id] = true; });
  Object.keys(nilai || {}).forEach(function (bagian) {
    const isi = sesuaikanKoku(JSON.parse(JSON.stringify(nilai[bagian])));
    Object.keys(isi).forEach(function (id) { if (!ada[id]) return; const n = isi[id].n || {}; Object.keys(n).forEach(function (d) { if (t[n[d]] !== undefined) t[n[d]]++; }); });
  });
  const jumlah = t.Berkembang + t.Cakap + t.Mahir;
  return { hitung: t, jumlah: jumlah, persen: jumlah ? Math.round((t.Berkembang * 2 + t.Cakap * 3 + t.Mahir * 4) / (jumlah * 4) * 100) : null };
}
const kktpRapi = function (kktp) { const h = {}; Object.keys(kktp || {}).forEach(function (m) { h[normalMapel(m)] = kktp[m]; }); return h; };
const ambilRingkasan = async function (kelas, tahun, semester, dari, sampai) {
  const d = (await Api.ambil('ringkasanKelas', { kelas: kelas, tahun: tahun, semester: semester, dari: dari || '', sampai: sampai || '' })).data;
  d.kktp = kktpRapi(d.kktp);
  return d;
};

// ---------- Bagian tambahan Dashboard ----------

function pasangRingkasan(wadah) {
  let kelas = kelasRk(), tahun = tahunKini(), semester = semesterKini(), senin = seninDari(isoKs(new Date())), muatan = 0;
  wadah.innerHTML = '<section class="bagian"><h3>Kehadiran, penilaian, dan kokurikuler</h3><div class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    pilihPn('db-kelas', 'Kelas', opsiKelasKs(kelas)) + '<div class="field"><label for="db-tahun">Tahun pelajaran</label><input class="input" id="db-tahun" maxlength="9" value="' + esc(tahun) + '"></div>' +
    pilihPn('db-semester', 'Semester', ['1', '2'].map(function (x) { return '<option' + (x === semester ? ' selected' : '') + '>' + x + '</option>'; }).join('')) +
    '<div class="field"><label for="db-minggu">Minggu (pilih tanggal)</label><input class="input" type="date" id="db-minggu" value="' + senin + '"></div></div></div></div><div id="db-isi"></div></section>';
  const $ = function (k) { return wadah.querySelector('#db-' + k); };
  async function muat() {
    const n = ++muatan, w = $('isi');
    if (!kelas) { w.innerHTML = '<p class="hint">Pilih kelas untuk melihat persentase.</p>'; return; }
    w.innerHTML = htmlSkeleton(3);
    let d, pemetaan;
    try { const h = await Promise.all([ambilRingkasan(kelas, tahun, semester, senin, geserIso(senin, 6)), muatPemetaan()]); d = h[0]; pemetaan = h[1]; } catch (err) { if (n === muatan) w.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
    if (n !== muatan) return;
    const minggu = hitungAbsen(d.absen);
    const hari = [0, 1, 2, 3, 4, 5].map(function (i) {
      const tgl = geserIso(senin, i), x = d.absen[tgl], t = x ? hitungAbsen((function () { const o = {}; o[tgl] = x; return o; })()) : null;
      return batangRk(HARI_KS[tglKs(tgl).getDay()] + ' ' + tglKs(tgl).getDate(), t && t.persen, x && x.libur ? 'Libur' : t ? persenRk(t.persen) : 'belum diisi', '#2563eb');
    }).join('');
    const mapel = capaianMapel({ data: d.nilai, kktp: d.kktp, pemetaan: pemetaan, kelas: kelas, semester: semester, siswa: d.siswa }), koku = capaianKoku(d.nilai.KOKURIKULER, d.siswa);
    const stat = function (ke, ik, angka, label) { return '<a class="kartu stat" href="#/' + ke + '"><div class="stat-ikon warna-lkm">' + ikon(ik) + '</div><div><div class="stat-angka">' + angka + '</div><div class="stat-label">' + label + '</div><div class="stat-sub">Kelas ' + esc(kelas) + ' · semester ' + semester + '</div></div></a>'; };
    w.innerHTML = '<div class="grid-stat">' + stat('kokurikuler', 'sprout', d.koku.program, 'Program Kokurikuler') + stat('rpmkoku', 'notebook-pen', d.koku.rpm, 'RPM Kokurikuler') + stat('jurnalkoku', 'book-check', d.koku.jurnal, 'Jurnal Kokurikuler') + '</div>' +
      '<div class="dua-kolom"><section class="kartu"><div class="kartu-kepala"><h3>Hasil penilaian pembelajaran</h3><a href="#/nilai" class="kecil">Penilaian</a></div><div style="padding:4px 22px 18px">' +
      (mapel.length || koku.jumlah ? mapel.map(function (x) { return batangRk(namaPendek(x.mapel), x.rata, x.rata + '% · ' + x.tuntas + '% tuntas', '#16a34a'); }).join('') +
        (koku.jumlah ? batangRk('Kokurikuler', koku.persen, koku.persen + '% · ' + persenPn(koku.hitung.Cakap + koku.hitung.Mahir, koku.jumlah) + '% cakap/mahir', '#ea580c') : '') +
        '<p class="hint">Angka pertama: rata-rata nilai kelas. "Tuntas": murid yang mencapai KKTP. Kokurikuler: rata-rata skor dibanding skor tertinggi (4).</p>' : '<p class="hint">Belum ada nilai pada kelas dan semester ini.</p>') + '</div></section>' +
      '<section class="kartu"><div class="kartu-kepala"><h3>Kehadiran minggu ini</h3><span><button type="button" class="btn-ikon" data-geser="-7" aria-label="Minggu sebelumnya">' + ikon('chevron-left') + '</button><button type="button" class="btn-ikon" data-geser="7" aria-label="Minggu berikutnya">' + ikon('chevron-right') + '</button></span></div>' +
      '<div style="padding:4px 22px 18px"><div style="font-size:34px;font-weight:800">' + persenRk(minggu.persen) + '</div><p class="hint">' + esc(tanggalPanjang(senin) + ' s.d. ' + tanggalPanjang(geserIso(senin, 5))) + '<br>Hadir ' + minggu.H + ', sakit ' + minggu.S + ', izin ' + minggu.I + ', alpa ' + minggu.A + '</p>' + hari + '</div></section></div>';
    muatIkon();
  }
  ['kelas', 'tahun', 'semester', 'minggu'].forEach(function (k) {
    $(k).addEventListener('change', function () {
      kelas = $('kelas').value; tahun = $('tahun').value.trim(); semester = $('semester').value; kelasTerakhirKs(kelas);
      senin = seninDari($('minggu').value || isoKs(new Date())); $('minggu').value = senin; muat();
    });
  });
  $('isi').addEventListener('click', function (e) {
    const t = e.target.closest('[data-geser]');
    if (!t) return;
    senin = geserIso(senin, Number(t.dataset.geser)); $('minggu').value = senin; muat();
  });
  muat();
}

// ---------- Unsur bersama laporan ----------

const CSS_LR = '@page{size:A4 portrait;margin:12mm}body{font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;max-width:210mm}h1{font-size:12pt;text-align:center;margin:0 0 12px;line-height:1.35}h2{font-size:10pt;margin:12px 0 4px;break-after:avoid;page-break-after:avoid}' +
  'table.id{width:auto;margin-bottom:8px}table.id td{border:0;padding:0 8px 1px 0;vertical-align:top}table.n{table-layout:fixed;width:calc(100% - 2px)}.n th,.n td{border:1px solid #000;padding:2px 4px;overflow-wrap:break-word;vertical-align:middle}.n th{background:#dbe7fb;text-align:center}.n td.c{text-align:center}.n tr{break-inside:avoid;page-break-inside:avoid}p{margin:0 0 5px;text-align:justify}table.ttd{margin-top:16px}';
const tabelLr = function (lebar, kepala, baris) {
  return '<table class="n"><colgroup>' + lebar.map(function (l) { return '<col style="width:' + l + '%">'; }).join('') + '</colgroup><thead><tr>' + kepala.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    baris.map(function (b) { return '<tr>' + b.map(function (v) { return '<td' + (typeof v === 'number' || /^[\d.,%() -]*$/.test(v) ? ' class="c"' : '') + '>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
};
// Lembar Excel sederhana: judul, identitas, lalu beberapa tabel {judul, kepala, baris}.
function xlLaporan(nama, judul, identitas, lebar, bagian, o, lanskap) {
  const l = lembarXl(nama, lebar, lanskap), total = lebar.length;
  judulXl(l, [judul], total);
  identitas.forEach(function (b) { barisXl(l, [[b[0] + ' : ' + b[1], {}]]); });
  bagian.forEach(function (t) {
    barisXl(l, []);
    if (t.judul) barisXl(l, [[t.judul, { b: 1 }]]);
    if (t.kepala) barisXl(l, t.kepala.map(function (k) { return [k, gKepala(['#dbe7fb', '#000'])]; }));
    (t.baris || []).forEach(function (b) {
      barisXl(l, b.map(function (v) { return [v, { g: 1, w: 1, a: typeof v === 'number' || /%$/.test(v) ? 'center' : '' }]; }),
        Math.max(1, Math.max.apply(null, b.map(function (v, i) { return Math.ceil(String(v).length / Math.max(1, lebar[i] * 1.1)); }))) * 13 + 2);
    });
    (t.teks || []).forEach(function (x) { const r = barisXl(l, [[x, { w: 1 }]], Math.max(1, Math.ceil(x.length / 90)) * 13 + 2); gabungXl(l, r, 0, r, total - 1); });
  });
  ttdXl(l, o, Math.max(2, total - 2));
  return l;
}
const tombolLr = function (ak, ik, label, kelas) { return '<button type="button" class="btn ' + (kelas || 'btn-garis') + '" data-aksi="' + ak + '">' + ikon(ik) + ' ' + label + '</button>'; };
const barisTombolLr = function (tambahan) { return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + (tambahan || '') + tombolLr('pratinjau', 'eye', 'Pratinjau') + tombolLr('cetak', 'printer', 'Cetak / Simpan PDF') + tombolLr('excel', 'download', 'Excel') + '</div>'; };
const identitasLr = function (s, kelas, lain) { return [['Satuan Pendidikan', s.nama_sekolah || '……………'], ['Guru', s.nama_guru || '……………'], ['Kelas', ROMAWI_KELAS[kelas]]].concat(lain); };

// ---------- Laporan Kehadiran Siswa ----------

function rentangHadir(jenis, o) {
  if (jenis === 'minggu') { const a = seninDari(o.tanggal); return { dari: a, sampai: geserIso(a, 5), label: tanggalPanjang(a) + ' s.d. ' + tanggalPanjang(geserIso(a, 5)) }; }
  if (jenis === 'bulan') { const b = o.bulan, p = periodeKs(b); return { dari: b + '-01', sampai: b + '-' + p.hari, label: p.bulan }; }
  const y = Number(o.tahun.slice(0, 4)) + (o.semester === '2' ? 1 : 0);
  return { dari: y + (o.semester === '1' ? '-07-01' : '-01-01'), sampai: y + (o.semester === '1' ? '-12-31' : '-06-30'), label: 'Semester ' + o.semester + ' Tahun ' + o.tahun };
}
function susunHadir(d, jenis, rentang) {
  const murid = d.siswa.map(function (s, i) { const t = hitungAbsen(d.absen, s.id); return [i + 1, s.nama, t.H, t.S, t.I, t.A, persenRk(t.persen)]; });
  const semua = hitungAbsen(d.absen);
  murid.push(['', 'Jumlah / persentase kelas', semua.H, semua.S, semua.I, semua.A, persenRk(semua.persen)]);
  // Rekap per hari (minggu), per minggu (bulan), atau per bulan (semester).
  const kelompok = {}, urut = [];
  Object.keys(d.absen).sort().forEach(function (tgl) {
    const kunci = jenis === 'minggu' ? tgl : jenis === 'bulan' ? seninDari(tgl) : tgl.slice(0, 7);
    if (!kelompok[kunci]) { kelompok[kunci] = {}; urut.push(kunci); }
    kelompok[kunci][tgl] = d.absen[tgl];
  });
  const periode = urut.map(function (k) {
    const t = hitungAbsen(kelompok[k]), libur = Object.keys(kelompok[k]).filter(function (x) { return kelompok[k][x].libur; });
    const label = jenis === 'minggu' ? panjangKs(k) : jenis === 'bulan' ? 'Minggu mulai ' + tanggalPanjang(k) : periodeKs(k).bulan;
    return [label, Object.keys(kelompok[k]).length - libur.length, t.H, t.S, t.I, t.A, jenis === 'minggu' && libur.length ? 'Libur' : persenRk(t.persen)];
  });
  return { murid: murid, periode: periode, semua: semua, label: rentang.label };
}
const KEPALA_MURID = ['No', 'Nama Siswa', 'Hadir', 'Sakit', 'Izin', 'Alpa', '% Hadir'];
const kepalaPeriode = function (jenis) { return [jenis === 'minggu' ? 'Hari' : jenis === 'bulan' ? 'Minggu' : 'Bulan', 'Hari efektif', 'Hadir', 'Sakit', 'Izin', 'Alpa', '% Hadir']; };

async function halamanLaporanHadir(root) {
  const s = Aplikasi.pengaturan || {};
  let data = null, jenis = 'bulan', muatan = 0, hasil = null, o = null;
  root.innerHTML = '<div class="judul-halaman"><div><h1>Laporan Kehadiran Siswa</h1><p>Rekap absensi per minggu, bulan, atau semester.</p></div></div><section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    pilihPn('lh-kelas', 'Kelas', opsiKelasKs(kelasRk())) + pilihPn('lh-jenis', 'Periode', '<option value="minggu">Mingguan</option><option value="bulan" selected>Bulanan</option><option value="semester">Semester</option>') +
    '<div class="field" data-untuk="minggu"><label for="lh-tanggal">Minggu (pilih tanggal)</label><input class="input" type="date" id="lh-tanggal" value="' + isoKs(new Date()) + '"></div>' +
    '<div class="field" data-untuk="bulan"><label for="lh-bulan">Bulan</label><input class="input" type="month" id="lh-bulan" value="' + isoKs(new Date()).slice(0, 7) + '"></div>' +
    '<div class="field" data-untuk="semester"><label for="lh-tahun">Tahun pelajaran</label><input class="input" id="lh-tahun" maxlength="9" value="' + esc(tahunKini()) + '"></div>' +
    pilihPn('lh-semester', 'Semester', ['1', '2'].map(function (x) { return '<option' + (x === semesterKini() ? ' selected' : '') + '>' + x + '</option>'; }).join('')).replace('class="field"', 'class="field" data-untuk="semester"') +
    '<div class="field"><label for="lh-ttd">Tanggal tanda tangan</label><input class="input" type="date" id="lh-ttd" value="' + hariIniIso() + '"></div></div>' + barisTombolLr() + '</div></section><div id="lh-isi"></div>';
  const $ = function (k) { return root.querySelector('#lh-' + k); };
  async function muat() {
    const n = ++muatan, w = $('isi'), kelas = $('kelas').value;
    jenis = $('jenis').value; data = null;
    root.querySelectorAll('[data-untuk]').forEach(function (el) { el.hidden = el.dataset.untuk !== jenis; });
    if (!kelas) { w.innerHTML = '<p class="hint">Pilih kelas terlebih dahulu.</p>'; return; }
    const tahun = $('tahun').value.trim(), semester = $('semester').value, bulan = $('bulan').value;
    if (!/^\d{4}\/\d{4}$/.test(tahun) || (jenis === 'bulan' && !bulan) || (jenis === 'minggu' && !$('tanggal').value)) { w.innerHTML = '<p class="hint">Lengkapi periode (tahun pelajaran contoh 2026/2027).</p>'; return; }
    const r = rentangHadir(jenis, { tanggal: $('tanggal').value, bulan: bulan, tahun: tahun, semester: semester });
    w.innerHTML = htmlSkeleton(3);
    let d;
    try { d = await ambilRingkasan(kelas, tahun, semester, r.dari, r.sampai); } catch (err) { if (n === muatan) w.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
    if (n !== muatan) return;
    data = d; o = { kelas: kelas, s: s };
    hasil = susunHadir(d, jenis, r);
    w.innerHTML = '<section class="kartu bagian-form"><div class="kartu-isi"><p><strong>' + esc(hasil.label) + '</strong> · kehadiran kelas <strong>' + persenRk(hasil.semua.persen) + '</strong></p>' +
      (d.siswa.length ? tabelLayar(KEPALA_MURID.map(thL).join(''), hasil.murid.map(function (b) { return '<tr>' + b.map(function (v) { return tdL(esc(v)); }).join('') + '</tr>'; }).join('')) : '<p>Belum ada data siswa. <a href="#/siswa">Isi Data Siswa</a>.</p>') +
      (hasil.periode.length ? '' : '<p class="hint">Belum ada absensi pada periode ini. <a href="#/absensi">Isi absensi</a>.</p>') + '</div></section>';
  }
  const dokumen = function () {
    o.tanggal = $('ttd').value;
    return dokumenPa('Laporan Kehadiran Kelas ' + o.kelas, CSS_LR, '<h1>LAPORAN KEHADIRAN SISWA</h1>' + identitasPk(identitasLr(s, o.kelas, [['Periode', hasil.label], ['Kehadiran kelas', persenRk(hasil.semua.persen)]])) +
      '<h2>A. Rekap per siswa</h2>' + tabelLr([6, 46, 9, 9, 9, 9, 12], KEPALA_MURID, hasil.murid) +
      '<div style="break-inside:avoid;page-break-inside:avoid">' + (hasil.periode.length ? '<h2>B. Rekap per periode</h2>' + tabelLr([34, 14, 10, 10, 10, 10, 12], kepalaPeriode(jenis), hasil.periode) : '') + htmlTtdPerangkat(s, Number(o.kelas), o.tanggal) + '</div>');
  };
  root.addEventListener('change', function (e) { if (e.target.id !== 'lh-ttd' && e.target.closest('.form-grid')) muat(); });
  root.addEventListener('click', function (e) {
    const t = e.target.closest('[data-aksi]');
    if (!t) return;
    if (!data || !data.siswa.length) { toast('Belum ada data untuk dilaporkan.', 'galat'); return; }
    if (t.dataset.aksi === 'pratinjau') pratinjauDokumen('Laporan Kehadiran', dokumen());
    if (t.dataset.aksi === 'cetak') cetakHtml(dokumen());
    if (t.dataset.aksi === 'excel') {
      o.tanggal = $('ttd').value;
      unduhExcelPn([xlLaporan('Kehadiran', 'LAPORAN KEHADIRAN SISWA', identitasLr(s, o.kelas, [['Periode', hasil.label]]), [24, 34, 9, 9, 9, 9, 11],
        [{ judul: 'Rekap per siswa', kepala: KEPALA_MURID, baris: hasil.murid }, { judul: 'Rekap per periode', kepala: kepalaPeriode(jenis), baris: hasil.periode }], o, false)], 'Laporan Kehadiran Kelas ' + o.kelas + ' ' + hasil.label);
    }
  });
  await muat();
}

// ---------- Laporan Kokurikuler ----------

const teksRk = function (v) { return Array.isArray(v) ? v.join('; ') : typeof v === 'string' ? v.trim() : ''; };

function susunKoku(d, program, jurnal, rpmJumlah) {
  const tema = program ? temaProgram(program) : [], nilai = d.nilai.KOKURIKULER || {};
  const isiTema = function (t) { return sesuaikanKoku(JSON.parse(JSON.stringify(nilai[program.id + '|' + t.tema] || {}))); };
  const dinilai = tema.map(function (t) { return { tema: t.tema, dimensi: t.dimensi, data: isiTema(t) }; });
  const pelaksanaan = tema.map(function (t, i) {
    const n = d.siswa.filter(function (s) { return Object.keys((dinilai[i].data[s.id] || {}).n || {}).length; }).length;
    return [i + 1, t.tema, t.dimensi.join(', '), t.pertemuan.join(', '), n + ' dari ' + d.siswa.length];
  });
  const dim = {};
  dinilai.forEach(function (t) {
    d.siswa.forEach(function (s) {
      const n = (t.data[s.id] || {}).n || {};
      Object.keys(n).forEach(function (k) { if (!predikatPn(n[k])) return; dim[k] = dim[k] || { Berkembang: 0, Cakap: 0, Mahir: 0 }; dim[k][n[k]]++; });
    });
  });
  const capaian = DIMENSI_KOKU.filter(function (k) { return dim[k]; }).map(function (k) {
    const x = dim[k], j = x.Berkembang + x.Cakap + x.Mahir;
    const sel = function (p) { return x[p] + ' (' + persenPn(x[p], j) + '%)'; };
    return [k, sel('Berkembang'), sel('Cakap'), sel('Mahir'), ((x.Berkembang * 2 + x.Cakap * 3 + x.Mahir * 4) / j).toFixed(1).replace('.', ',')];
  });
  const catatan = jurnal.map(function (j) { return [j.judul || 'Jurnal', teksRk(j.capaian) || teksRk(j.catatan) || '-', teksRk(j.tindak_lanjut) || '-']; });
  const total = capaianKoku(nilai, d.siswa);
  const ringkasan = total.jumlah ? 'Kegiatan kokurikuler dilaksanakan dalam ' + tema.length + ' tema, didukung ' + rpmJumlah + ' RPM dan ' + jurnal.length + ' jurnal kokurikuler. Dari ' + total.jumlah + ' penilaian dimensi, ' +
    persenPn(total.hitung.Mahir, total.jumlah) + '% Mahir, ' + persenPn(total.hitung.Cakap, total.jumlah) + '% Cakap, dan ' + persenPn(total.hitung.Berkembang, total.jumlah) + '% Berkembang.' : 'Penilaian kokurikuler belum diisi.';
  const lemah = capaian.slice().sort(function (a, b) { return Number(a[4].replace(',', '.')) - Number(b[4].replace(',', '.')); })[0];
  const lanjut = lemah ? 'Memperkuat dimensi ' + lemah[0] + ' melalui pembiasaan dan pendampingan bagi murid yang masih berkembang.' : '';
  return { pelaksanaan: pelaksanaan, capaian: capaian, catatan: catatan, ringkasan: ringkasan, lanjut: lanjut };
}
const KEPALA_PELAKSANAAN = ['No', 'Tema', 'Dimensi', 'Pertemuan ke-', 'Siswa dinilai'];
const KEPALA_CAPAIAN = ['Dimensi Profil Lulusan', 'Berkembang', 'Cakap', 'Mahir', 'Rata-rata skor'];
const KEPALA_CATATAN = ['Jurnal', 'Capaian / catatan', 'Tindak lanjut'];

async function halamanLaporanKoku(root) {
  const s = Aplikasi.pengaturan || {};
  let hasil = null, o = null, muatan = 0, dirty = false;
  Aplikasi.tahan = function () { return dirty; };
  root.innerHTML = '<div class="judul-halaman"><div><h1>Laporan Kokurikuler</h1><p>Pelaksanaan, capaian dimensi profil lulusan, dan catatan jurnal satu semester.</p></div></div><section class="kartu bagian-form"><div class="kartu-isi"><div class="form-grid">' +
    filterPn('lk', kelasRk()) + pilihPn('lk-program', 'Program kokurikuler', '') + '</div>' + barisTombolLr(tombolLr('simpan', 'save', 'Simpan ringkasan', 'btn-utama')) + '</div></section><div id="lk-isi"></div>';
  const $ = function (k) { return root.querySelector('#lk-' + k); };
  async function muat(gantiProgram) {
    const n = ++muatan, w = $('isi'), kelas = $('kelas').value, tahun = $('tahun').value.trim(), semester = $('semester').value;
    hasil = null; dirty = false;
    if (!kelas) { w.innerHTML = '<p class="hint">Pilih kelas terlebih dahulu.</p>'; return; }
    w.innerHTML = htmlSkeleton(4);
    try {
      const d = await ambilRingkasan(kelas, tahun, semester);
      const cocok = function (x) { return String(x.kelas) === kelas && String(x.semester) === semester && (!x.tahun || x.tahun === tahun); };
      const h = await Promise.all([Api.ambil('kokurikulerDaftar', {}), Api.ambil('rkDaftar', {}), Api.ambil('jkDaftar', {})]);
      const programs = h[0].data.items.filter(cocok);
      if (!gantiProgram) $('program').innerHTML = programs.map(function (p, i) { return '<option value="' + esc(p.id) + '">Program ' + (programs.length - i) + ' · ' + esc(p.jumlah) + ' pertemuan</option>'; }).join('');
      let program = null;
      if ($('program').value) { program = (await Api.ambil('kokurikulerAmbil', { id: $('program').value })).data.data; program.id = $('program').value; }
      const jurnal = await Promise.all(h[2].data.items.filter(cocok).reverse().map(async function (x) { return (await Api.ambil('jkAmbil', { id: x.id })).data.data; }));
      if (n !== muatan) return;
      if (!program) { w.innerHTML = '<p class="hint">Belum ada Program Kokurikuler untuk pilihan ini. <a href="#/kokurikuler">Buat program</a>.</p>'; return; }
      hasil = susunKoku(d, program, jurnal, h[1].data.items.filter(cocok).length);
      const simpanan = (d.nilai.LAPORAN_KOKU || {})[program.id] || {};
      if (simpanan.ringkasan) hasil.ringkasan = simpanan.ringkasan;
      if (simpanan.lanjut !== undefined) hasil.lanjut = simpanan.lanjut;
      o = { kelas: kelas, tahun: tahun, semester: semester, programId: program.id, s: s };
    } catch (err) { if (n === muatan) w.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>'; return; }
    const tabel = function (judul, kepala, baris) { return '<h3 style="margin:14px 0 6px">' + judul + '</h3>' + (baris.length ? tabelLayar(kepala.map(thL).join(''), baris.map(function (b) { return '<tr>' + b.map(function (v) { return tdL(esc(v)); }).join('') + '</tr>'; }).join('')) : '<p class="hint">Belum ada data.</p>'); };
    w.innerHTML = '<section class="kartu bagian-form"><div class="kartu-isi">' + tabel('Pelaksanaan', KEPALA_PELAKSANAAN, hasil.pelaksanaan) + tabel('Capaian dimensi', KEPALA_CAPAIAN, hasil.capaian) + tabel('Catatan jurnal', KEPALA_CATATAN, hasil.catatan) +
      '<div class="field" style="margin-top:14px"><label for="lk-ringkasan">Ringkasan (bisa diubah)</label><textarea class="textarea" id="lk-ringkasan" rows="4" maxlength="3000">' + esc(hasil.ringkasan) + '</textarea></div>' +
      '<div class="field"><label for="lk-lanjut">Tindak lanjut (bisa diubah)</label><textarea class="textarea" id="lk-lanjut" rows="3" maxlength="3000">' + esc(hasil.lanjut) + '</textarea></div></div></section>';
  }
  const identitas = function () { return identitasLr(s, o.kelas, [['Semester', o.semester], ['Tahun Pelajaran', o.tahun]]); };
  const dokumen = function () {
    return dokumenPa('Laporan Kokurikuler Kelas ' + o.kelas, CSS_LR, '<h1>LAPORAN KEGIATAN KOKURIKULER</h1>' + identitasPk(identitas()) +
      '<h2>A. Pelaksanaan</h2>' + tabelLr([6, 30, 36, 13, 15], KEPALA_PELAKSANAAN, hasil.pelaksanaan) +
      '<h2>B. Capaian dimensi profil lulusan</h2>' + (hasil.capaian.length ? tabelLr([34, 17, 17, 17, 15], KEPALA_CAPAIAN, hasil.capaian) : '<p>Belum ada penilaian.</p>') +
      '<h2>C. Catatan jurnal</h2>' + (hasil.catatan.length ? tabelLr([24, 40, 36], KEPALA_CATATAN, hasil.catatan) : '<p>Belum ada jurnal.</p>') +
      '<h2>D. Ringkasan</h2><p>' + esc(hasil.ringkasan).replace(/\n/g, '<br>') + '</p><h2>E. Tindak lanjut</h2><p>' + (esc(hasil.lanjut).replace(/\n/g, '<br>') || '-') + '</p>' + htmlTtdPerangkat(s, Number(o.kelas), o.tanggal));
  };
  root.addEventListener('input', function (e) {
    if (!hasil) return;
    if (e.target.id === 'lk-ringkasan') { hasil.ringkasan = e.target.value; dirty = true; }
    if (e.target.id === 'lk-lanjut') { hasil.lanjut = e.target.value; dirty = true; }
  });
  root.addEventListener('change', async function (e) {
    const id = e.target.id;
    if (!['lk-kelas', 'lk-tahun', 'lk-semester', 'lk-program'].includes(id)) return;
    if (dirty && !(await konfirmasi({ judul: 'Ringkasan belum disimpan', pesan: 'Perubahan akan hilang. Lanjutkan?', ya: 'Lanjutkan', bahaya: true }))) return;
    if (id === 'lk-kelas') kelasTerakhirKs($('kelas').value);
    muat(id === 'lk-program');
  });
  root.addEventListener('click', async function (e) {
    const t = e.target.closest('[data-aksi]');
    if (!t) return;
    if (!hasil) { toast('Belum ada data untuk dilaporkan.', 'galat'); return; }
    o.tanggal = $('tanggal').value;
    const aksi = t.dataset.aksi;
    if (aksi === 'pratinjau') pratinjauDokumen('Laporan Kokurikuler', dokumen());
    if (aksi === 'cetak') cetakHtml(dokumen());
    if (aksi === 'excel') unduhExcelPn([xlLaporan('Kokurikuler', 'LAPORAN KEGIATAN KOKURIKULER', identitas(), [24, 30, 34, 14, 14],
      [{ judul: 'A. Pelaksanaan', kepala: KEPALA_PELAKSANAAN, baris: hasil.pelaksanaan }, { judul: 'B. Capaian dimensi', kepala: KEPALA_CAPAIAN, baris: hasil.capaian },
        { judul: 'C. Catatan jurnal', kepala: KEPALA_CATATAN, baris: hasil.catatan }, { judul: 'D. Ringkasan', teks: [hasil.ringkasan] }, { judul: 'E. Tindak lanjut', teks: [hasil.lanjut || '-'] }], o, false)], 'Laporan Kokurikuler Kelas ' + o.kelas + ' Semester ' + o.semester);
    if (aksi === 'simpan') await denganLoading(t, async function () {
      const bagian = {};
      bagian[o.programId] = { ringkasan: hasil.ringkasan, lanjut: hasil.lanjut };
      try { await Api.ambil('nilaiSimpan', { kelas: o.kelas, tahun: o.tahun, semester: o.semester, mapel: 'LAPORAN_KOKU', bagian: bagian }); dirty = false; toast('Ringkasan disimpan.', 'sukses'); } catch (err) { toast(err.message, 'galat'); }
    });
  });
  await muat();
}

Halaman.laporankoku = { judul: 'Laporan Kokurikuler', render: halamanLaporanKoku };
Halaman.laporanhadir = { judul: 'Laporan Kehadiran Siswa', render: halamanLaporanHadir };
