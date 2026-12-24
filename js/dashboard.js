/* SMART TEACHER — Dashboard (semua angka berasal dari database Google Sheets) */

function salamWaktu() {
  const j = new Date().getHours();
  if (j >= 4 && j < 11) return 'Selamat pagi';
  if (j >= 11 && j < 15) return 'Selamat siang';
  if (j >= 15 && j < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function htmlKalender(bulan, jurnalBulan, hariIni) {
  const p = bulan.split('-').map(Number);
  const tahun = p[0], bln = p[1];
  const hariPertama = (new Date(Date.UTC(tahun, bln - 1, 1)).getUTCDay() + 6) % 7; // Senin = 0
  const jumlahHari = new Date(Date.UTC(tahun, bln, 0)).getUTCDate();
  let sel = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (h) { return '<div class="kal-hari">' + h + '</div>'; }).join('');
  for (let i = 0; i < hariPertama; i++) sel += '<div></div>';
  let totalJurnal = 0;
  for (let t = 1; t <= jumlahHari; t++) {
    const iso = bulan + '-' + String(t).padStart(2, '0');
    const n = jurnalBulan[iso] || 0;
    totalJurnal += n;
    sel += '<div class="kal-sel' + (iso === hariIni ? ' hariini' : '') + (n ? ' ada-jurnal' : '') + '"' + (n ? ' title="' + n + ' jurnal"' : '') + '>' + t + '</div>';
  }
  return '<div class="kal-kepala"><button type="button" class="btn-ikon" data-bulan="-1" aria-label="Bulan sebelumnya">' + ikon('chevron-left') + '</button>' +
    '<strong>' + BULAN_PANJANG[bln - 1] + ' ' + tahun + '</strong>' +
    '<button type="button" class="btn-ikon" data-bulan="1" aria-label="Bulan berikutnya">' + ikon('chevron-right') + '</button></div>' +
    '<div class="kal-grid">' + sel + '</div>' +
    '<p class="kal-ket">' + (totalJurnal ? totalJurnal + ' jurnal tercatat bulan ini (tanggal bertanda hijau).' : 'Belum ada jurnal tercatat pada bulan ini.') + '</p>';
}

function geserBulan(bulan, arah) {
  const p = bulan.split('-').map(Number);
  const d = new Date(Date.UTC(p[0], p[1] - 1 + arah, 1));
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
}

Halaman.dashboard = {
  judul: 'Dashboard',
  render: async function (root) {
    root.innerHTML = htmlSkeleton(3) + '<div class="grid-stat">' + '<div class="skeleton blok"></div>'.repeat(6) + '</div>';
    let data = Aplikasi.dashboardAwal;
    Aplikasi.dashboardAwal = null;
    try {
      if (!data) data = (await Api.ambil('dashboard', {})).data;
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
      root.querySelector('[data-muat-ulang]').addEventListener('click', function () { Halaman.dashboard.render(root); });
      muatIkon();
      return;
    }

    const s = Aplikasi.pengaturan || {};
    const nama = s.nama_guru || 'Bapak/Ibu Guru';
    const lengkap = s.nama_guru && s.nama_sekolah && s.tahun_pelajaran && s.semester;
    const urutan = ['rpm', 'lkm', 'media', 'asesmen', 'jurnal', 'laporan'];

    const kartuStat = urutan.map(function (k) {
      const ui = KATEGORI_UI[k], st = data.stat[k];
      return '<a class="kartu stat" href="#/' + k + '"><div class="stat-ikon warna-' + ui.warna + '">' + ikon(ui.ikon) + '</div><div>' +
        '<div class="stat-angka">' + st.total + '</div><div class="stat-label">' + esc(ui.nama) + '</div>' +
        '<div class="stat-sub">' + st.final + ' final · ' + st.draft + ' draft</div></div></a>';
    }).join('');

    const aksi = [['rpm/baru', 'Buat RPM'], ['lkm/baru', 'Buat LKM'], ['media/baru', 'Buat Media'], ['asesmen/baru', 'Buat Asesmen'], ['jurnal/baru', 'Tulis Jurnal']].map(function (a) {
      const ui = KATEGORI_UI[a[0].split('/')[0]];
      return '<button type="button" data-ke="' + a[0] + '"><span class="stat-ikon warna-' + ui.warna + '">' + ikon(ui.ikon) + '</span>' + a[1] + '</button>';
    }).join('');

    const terbaru = data.terbaru.length
      ? '<ul class="daftar">' + data.terbaru.map(function (d) {
        const ui = KATEGORI_UI[d.kategori];
        return '<li><div class="titik stat-ikon warna-' + ui.warna + '" style="width:34px;height:34px;border-radius:10px">' + ikon(ui.ikon) + '</div><div class="isi"><strong>' + esc(d.judul) + '</strong><span>' + esc(ui.label) + ' · ' + esc(waktuRelatif(d.diperbarui)) + '</span></div>' + badgeStatus(d.status) + '</li>';
      }).join('') + '</ul>'
      : htmlKosong('files', 'Belum ada dokumen', 'Dokumen terbaru Anda akan tampil di sini.');

    const aktivitas = data.aktivitas.length
      ? '<ul class="daftar">' + data.aktivitas.map(function (a) {
        return '<li><div class="titik">' + ikon('activity') + '</div><div class="isi"><strong>' + esc(a.aksi) + '</strong><span>' + esc(a.keterangan) + ' · ' + esc(waktuRelatif(a.dibuat)) + '</span></div></li>';
      }).join('') + '</ul>'
      : htmlKosong('activity', 'Belum ada aktivitas', 'Riwayat kegiatan Anda akan tercatat di sini.');

    root.innerHTML =
      '<section class="hero"><h1>' + salamWaktu() + ', ' + esc(nama) + '!</h1>' +
      '<p>Kelola RPM, LKM, media, asesmen, jurnal, dan laporan pembelajaran dalam satu tempat.</p>' +
      '<div class="hero-info">' +
      (s.nama_sekolah ? '<span class="chip">' + ikon('school') + esc(s.nama_sekolah) + '</span>' : '') +
      (s.tahun_pelajaran ? '<span class="chip">' + ikon('calendar-days') + 'TP ' + esc(s.tahun_pelajaran) + '</span>' : '') +
      (s.semester ? '<span class="chip">' + ikon('book-open') + 'Semester ' + esc(s.semester) + '</span>' : '') + '</div>' +
      (lengkap ? '' : '<div class="hero-tip"><span>Identitas guru dan sekolah belum lengkap.</span><button type="button" class="btn btn-kecil" style="background:#fcd34d;color:#1e3a8a" data-ke="pengaturan">Lengkapi di Pengaturan</button></div>') +
      '</section>' +
      '<div class="grid-stat">' + kartuStat + '</div>' +
      '<div id="ringkasan"></div>' +
      '<section class="bagian"><h3>Aksi cepat</h3><div class="aksi-cepat">' + aksi + '</div></section>' +
      '<div class="dua-kolom"><div>' +
      '<section class="kartu"><div class="kartu-kepala"><h3>Dokumen terbaru</h3><a href="#/arsip" class="kecil">Lihat arsip</a></div>' + terbaru + '</section>' +
      '<section class="kartu" style="margin-top:20px"><div class="kartu-kepala"><h3>Aktivitas terakhir</h3></div>' + aktivitas + '</section></div>' +
      '<div><section class="kartu" id="kalender"></section>' +
      '<section class="kartu" style="margin-top:20px"><div class="kartu-kepala"><h3>Alur kerja terpadu</h3></div><div class="alur">' +
      '<span class="langkah warna-rpm">' + ikon('file-text') + 'RPM</span><span class="panah">' + ikon('arrow-right') + '</span>' +
      '<span class="cabang"><span class="langkah warna-lkm">LKM</span><span class="langkah warna-media">Media</span><span class="langkah warna-asesmen">Asesmen</span></span>' +
      '<span class="panah">' + ikon('arrow-right') + '</span><span class="langkah warna-jurnal">Jurnal</span><span class="panah">' + ikon('arrow-right') + '</span><span class="langkah warna-laporan">Laporan</span></div></section></div></div>';

    pasangRingkasan(root.querySelector('#ringkasan'));
    const kal = root.querySelector('#kalender');
    kal.innerHTML = htmlKalender(data.bulan, data.jurnalBulan, data.hariIni);
    let bulanTampil = data.bulan;
    kal.addEventListener('click', async function (e) {
      const t = e.target.closest('[data-bulan]');
      if (!t) return;
      const tujuan = geserBulan(bulanTampil, Number(t.dataset.bulan));
      try {
        const h = await Api.ambil('dashboard', { bulan: tujuan });
        bulanTampil = h.data.bulan;
        kal.innerHTML = htmlKalender(h.data.bulan, h.data.jurnalBulan, h.data.hariIni);
        muatIkon();
      } catch (err) { toast(err.message, 'galat'); }
    });
    // onclick (bukan addEventListener) agar tidak menumpuk setiap dashboard digambar ulang.
    root.onclick = function (e) {
      const t = e.target.closest('[data-ke]');
      if (t) navigasi(t.dataset.ke);
    };
    muatIkon();
  }
};
