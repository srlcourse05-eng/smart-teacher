/* SMART TEACHER — kerangka aplikasi: login, navigasi, sidebar */

const Aplikasi = { pengaturan: {}, sistem: {}, dashboardAwal: null, rute: '', hashSaatIni: '', tahan: null };

const MENU = [
  { kunci: 'dashboard', label: 'Dashboard', ikon: 'layout-dashboard' },
  { kunci: 'cp', label: 'Generator CP', ikon: 'target' },
  { kunci: 'atp', label: 'Generator ATP', ikon: 'route' },
  { kunci: 'kktp', label: 'Generator KKTP', ikon: 'square-check-big' },
  { kunci: 'pemetaan', label: 'Pemetaan Materi', ikon: 'map' },
  { kunci: 'rpm', label: 'Generator RPM', ikon: 'file-text' },
  { kunci: 'lkm', label: 'Generator LKM', ikon: 'clipboard-list' },
  { kunci: 'media', label: 'Generator Media', ikon: 'presentation' },
  { kunci: 'asesmen', label: 'Generator Asesmen', ikon: 'list-checks' },
  { kunci: 'jurnal', label: 'Jurnal Pembelajaran', ikon: 'notebook-pen' },
  { kunci: 'kokurikuler', label: 'Generator Kokurikuler', ikon: 'sprout' },
  { kunci: 'rpmkoku', label: 'Generator RPM Kokurikuler', ikon: 'notebook-pen' },
  { kunci: 'jurnalkoku', label: 'Jurnal Kokurikuler', ikon: 'book-check' },
  { kunci: 'siswa', label: 'Data Siswa', ikon: 'contact' },
  { kunci: 'absensi', label: 'Absensi Siswa', ikon: 'calendar-check' },
  { kunci: 'nilai', label: 'Penilaian Intrakurikuler', ikon: 'clipboard-check' },
  { kunci: 'nilaikoku', label: 'Penilaian Kokurikuler', ikon: 'award' },
  { kunci: 'laporan', label: 'Laporan Pembelajaran', ikon: 'chart-column' },
  { kunci: 'laporankoku', label: 'Laporan Kokurikuler', ikon: 'sprout' },
  { kunci: 'laporanhadir', label: 'Laporan Kehadiran Siswa', ikon: 'calendar-check' },
  { kunci: 'arsip', label: 'Arsip Dokumen', ikon: 'archive' },
  { kunci: 'pengaturan', label: 'Pengaturan', ikon: 'settings' }
];

// Submenu: anggota tiap kelompok harus berurutan di MENU.
const GRUP_MENU = [
  { nama: 'Perangkat Ajar', ikon: 'library', isi: ['cp', 'atp', 'kktp'] },
  { nama: 'Intrakurikuler', ikon: 'book-open', isi: ['rpm', 'lkm', 'media', 'asesmen', 'jurnal'] },
  { nama: 'Kokurikuler', ikon: 'sprout', isi: ['kokurikuler', 'rpmkoku', 'jurnalkoku'] },
  { nama: 'Kesiswaan', ikon: 'users', isi: ['siswa', 'absensi'] },
  { nama: 'Penilaian', ikon: 'chart-column', isi: ['nilai', 'nilaikoku'] },
  { nama: 'Laporan', ikon: 'file-down', isi: ['laporan', 'laporankoku', 'laporanhadir'] }
];

function bukaGrup(el, buka) {
  el.classList.toggle('buka', buka);
  el.querySelector('.grup-tombol').setAttribute('aria-expanded', buka ? 'true' : 'false');
}

const $ = function (s, r) { return (r || document).querySelector(s); };

function tampilkanLogin(pesan) {
  $('#login').hidden = false;
  $('#aplikasi').hidden = true;
  const g = $('#login-galat');
  g.textContent = pesan || '';
  g.classList.toggle('tampil', !!pesan);
  if (!Api.terkonfigurasi()) {
    g.textContent = 'Backend belum dihubungkan. Isi GAS_URL pada file js/config.js dengan URL Web App Apps Script Anda.';
    g.classList.add('tampil');
  }
  $('#kode').focus();
}

function perbaruiIdentitas() {
  const s = Aplikasi.pengaturan || {};
  const nama = s.nama_guru || 'Guru';
  $('#pengguna-nama').textContent = nama;
  $('#pengguna-sekolah').textContent = s.nama_sekolah || 'Lengkapi pengaturan';
  const av = $('#avatar');
  if (s.logo_data) { av.innerHTML = '<img src="' + esc(s.logo_data) + '" alt="">'; } else { av.textContent = nama.trim().charAt(0).toUpperCase() || 'G'; }
  const tp = $('#chip-tp');
  tp.hidden = !s.tahun_pelajaran;
  tp.textContent = s.tahun_pelajaran ? 'TP ' + s.tahun_pelajaran + (s.semester ? ' · ' + s.semester : '') : '';
}

async function masukAplikasi() {
  // Satu panggilan awal: pengaturan + sistem + dashboard.
  const h = await Api.panggil('muatAwal', {});
  if (!h.ok) {
    if (h.kode !== 'SESI_HABIS') tampilkanLogin(h.pesan);
    return false;
  }
  Aplikasi.pengaturan = h.data.pengaturan;
  Aplikasi.sistem = h.data.sistem;
  Aplikasi.dashboardAwal = h.data.dashboard;
  $('#login').hidden = true;
  $('#aplikasi').hidden = false;
  perbaruiIdentitas();
  if (!location.hash || location.hash === '#') {
    location.hash = '#/dashboard'; // memicu hashchange -> muatRute
  } else {
    muatRute();
  }
  return true;
}

function navigasi(kunci) {
  if (location.hash === '#/' + kunci) muatRute(); else location.hash = '#/' + kunci;
}

function tutupSidebar() {
  $('#sidebar').classList.remove('terbuka');
  $('#latar-sidebar').classList.remove('tampil');
}

async function muatRute() {
  if ($('#aplikasi').hidden) return;
  const bagian = (location.hash.replace(/^#\/?/, '') || 'dashboard').split('/');
  let kunci = bagian[0];
  const param = bagian[1] ? decodeURIComponent(bagian[1]) : '';
  const param2 = bagian[2] ? decodeURIComponent(bagian[2]) : '';
  if (!Halaman[kunci]) kunci = 'dashboard';
  Aplikasi.rute = kunci;
  Aplikasi.hashSaatIni = location.hash;
  Aplikasi.tahan = null;
  const menu = MENU.filter(function (m) { return m.kunci === kunci; })[0];
  $('#judul-halaman').textContent = menu.label;
  document.title = menu.label + ' · SMART TEACHER';
  document.querySelectorAll('.nav a').forEach(function (a) {
    const aktif = a.dataset.menu === kunci;
    a.classList.toggle('aktif', aktif);
    if (aktif) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  // Kelompok yang berisi halaman aktif selalu terbuka.
  document.querySelectorAll('.nav .grup').forEach(function (g) {
    const berisi = !!g.querySelector('a.aktif');
    g.classList.toggle('berisi-aktif', berisi);
    if (berisi) bukaGrup(g, true);
  });
  tutupSidebar();
  // Wadah baru untuk setiap halaman agar pendengar acara halaman sebelumnya ikut terbuang.
  const wadah = document.createElement('div');
  const area = $('#halaman');
  area.replaceChildren(wadah);
  window.scrollTo(0, 0);
  try {
    await Halaman[kunci].render(wadah, param, param2);
  } catch (err) {
    wadah.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
  }
  muatIkon();
}

function buatMenu() {
  const tautan = function (m) { return '<a href="#/' + m.kunci + '" data-menu="' + m.kunci + '">' + ikon(m.ikon) + '<span>' + esc(m.label) + '</span></a>'; };
  $('#nav').innerHTML = MENU.map(function (m) {
    const g = GRUP_MENU.filter(function (x) { return x.isi.indexOf(m.kunci) >= 0; })[0];
    if (!g) return (m.kunci === 'arsip' ? '<div class="pemisah"></div>' : '') + tautan(m);
    if (g.isi[0] !== m.kunci) return '';
    return '<div class="grup"><button type="button" class="grup-tombol" aria-expanded="false">' + ikon(g.ikon) + '<span>' + esc(g.nama) + '</span>' + ikon('chevron-down') + '</button>' +
      '<div class="grup-isi">' + MENU.filter(function (x) { return g.isi.indexOf(x.kunci) >= 0; }).map(tautan).join('') + '</div></div>';
  }).join('');
  $('#nav').querySelectorAll('.grup-tombol').forEach(function (b) {
    b.addEventListener('click', function () { bukaGrup(b.parentNode, !b.parentNode.classList.contains('buka')); });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  Api.init();
  buatMenu();
  muatIkon();

  $('#form-login').addEventListener('submit', async function (e) {
    e.preventDefault();
    const kode = $('#kode').value.trim();
    if (!kode) { tampilkanLogin('Masukkan kode akses Anda.'); return; }
    const tombol = $('#btn-login');
    tombol.disabled = true;
    tombol.textContent = 'Memeriksa…';
    const h = await Api.panggil('login', { kode: kode });
    if (h.ok) {
      Api.simpanToken(h.data.token);
      $('#kode').value = '';
      await masukAplikasi();
    } else {
      tampilkanLogin(h.pesan);
    }
    tombol.disabled = false;
    tombol.textContent = 'Masuk';
  });

  $('#toggle-kode').addEventListener('click', function () {
    const input = $('#kode');
    const tampil = input.type === 'password';
    input.type = tampil ? 'text' : 'password';
    this.setAttribute('aria-label', tampil ? 'Sembunyikan kode akses' : 'Tampilkan kode akses');
    this.innerHTML = ikon(tampil ? 'eye-off' : 'eye');
    muatIkon();
  });

  $('#btn-menu').addEventListener('click', function () {
    $('#sidebar').classList.add('terbuka');
    $('#latar-sidebar').classList.add('tampil');
  });
  $('#latar-sidebar').addEventListener('click', tutupSidebar);

  $('#btn-keluar').addEventListener('click', async function () {
    await Api.panggil('logout', {});
    Api.simpanToken('');
    location.hash = '';
    tampilkanLogin('');
  });

  document.addEventListener('sesi-habis', function () {
    tampilkanLogin('Sesi Anda telah berakhir. Silakan masuk kembali.');
  });
  window.addEventListener('hashchange', function () {
    if (Aplikasi.tahan && Aplikasi.tahan()) {
      const tujuan = location.hash;
      history.replaceState(null, '', Aplikasi.hashSaatIni || '#/dashboard');
      konfirmasi({ judul: 'Perubahan belum disimpan', pesan: 'Ada perubahan yang belum disimpan. Tinggalkan halaman ini?', ya: 'Tinggalkan', bahaya: true }).then(function (ya) {
        if (ya) { Aplikasi.tahan = null; location.hash = tujuan; }
      });
      return;
    }
    muatRute();
  });
  window.addEventListener('beforeunload', function (e) {
    if (Aplikasi.tahan && Aplikasi.tahan()) { e.preventDefault(); e.returnValue = ''; }
  });

  if (Api.token && Api.terkonfigurasi()) {
    masukAplikasi().then(function (ok) { if (!ok && $('#login').hidden) tampilkanLogin(''); });
  } else {
    tampilkanLogin('');
  }
});
