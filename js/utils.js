/* SMART TEACHER — fungsi bantu tampilan */

const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const KATEGORI_UI = {
  rpm: { label: 'RPM', nama: 'Rencana Pembelajaran Mendalam', ikon: 'file-text', warna: 'rpm' },
  lkm: { label: 'LKM', nama: 'Lembar Kerja Murid', ikon: 'clipboard-list', warna: 'lkm' },
  media: { label: 'Media', nama: 'Media Pembelajaran', ikon: 'presentation', warna: 'media' },
  asesmen: { label: 'Asesmen', nama: 'Asesmen', ikon: 'list-checks', warna: 'asesmen' },
  jurnal: { label: 'Jurnal', nama: 'Jurnal Pembelajaran', ikon: 'notebook-pen', warna: 'jurnal' },
  laporan: { label: 'Laporan', nama: 'Laporan Pembelajaran', ikon: 'chart-column', warna: 'laporan' }
};

function esc(teks) {
  return String(teks === null || teks === undefined ? '' : teks)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function ikon(nama, kelas) {
  return '<i data-lucide="' + esc(nama) + '"' + (kelas ? ' class="' + esc(kelas) + '"' : '') + '></i>';
}

function muatIkon() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
}

function debounce(fn, ms) {
  let t;
  return function () {
    const args = arguments;
    clearTimeout(t);
    t = setTimeout(function () { fn.apply(null, args); }, ms);
  };
}

function tanggalIndo(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return '-';
  return Number(m[3]) + ' ' + BULAN_PENDEK[Number(m[2]) - 1] + ' ' + m[1];
}

function waktuRelatif(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(iso || '');
  if (!m) return tanggalIndo(iso);
  const t = new Date(m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':' + m[6] + '+07:00');
  const detik = Math.round((Date.now() - t.getTime()) / 1000);
  if (isNaN(detik) || detik < 0) return tanggalIndo(iso);
  if (detik < 60) return 'baru saja';
  if (detik < 3600) return Math.floor(detik / 60) + ' menit lalu';
  if (detik < 86400) return Math.floor(detik / 3600) + ' jam lalu';
  if (detik < 7 * 86400) return Math.floor(detik / 86400) + ' hari lalu';
  return tanggalIndo(iso);
}

function waktuLengkap(iso) {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(iso || '');
  return m ? tanggalIndo(m[1]) + ', ' + m[2] + ' WIB' : tanggalIndo(iso);
}

// ---------- Notifikasi ----------
function toast(pesan, tipe) {
  const area = document.getElementById('area-toast');
  if (!area) return;
  const ikonNama = tipe === 'sukses' ? 'circle-check' : tipe === 'galat' ? 'circle-x' : 'info';
  const el = document.createElement('div');
  el.className = 'toast ' + (tipe || 'info');
  el.setAttribute('role', tipe === 'galat' ? 'alert' : 'status');
  el.innerHTML = ikon(ikonNama) + '<span>' + esc(pesan) + '</span>';
  area.appendChild(el);
  muatIkon();
  setTimeout(function () { el.remove(); }, tipe === 'galat' ? 6500 : 4000);
}

// ---------- Modal ----------
function bukaModal(opsi) {
  const latar = document.createElement('div');
  latar.className = 'modal-latar';
  const aksi = (opsi.aksi || []).map(function (a, i) {
    return '<button type="button" class="btn ' + esc(a.kelas || 'btn-garis') + '" data-aksi="' + i + '">' + esc(a.label) + '</button>';
  }).join('');
  latar.innerHTML =
    '<div class="modal ' + (opsi.lebar ? 'lebar' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opsi.judul) + '">' +
    '<div class="modal-kepala"><h3>' + esc(opsi.judul) + '</h3>' +
    '<button type="button" class="btn-ikon" data-tutup aria-label="Tutup">' + ikon('x') + '</button></div>' +
    '<div class="modal-isi">' + (opsi.isi || '') + '</div>' +
    (aksi ? '<div class="modal-kaki">' + aksi + '</div>' : '') + '</div>';
  document.body.appendChild(latar);
  muatIkon();

  const kontrol = {
    tutup: function () {
      document.removeEventListener('keydown', saatKunci);
      latar.remove();
      if (opsi.saatTutup) opsi.saatTutup();
    },
    el: latar
  };
  function saatKunci(e) { if (e.key === 'Escape') kontrol.tutup(); }
  document.addEventListener('keydown', saatKunci);
  latar.addEventListener('click', function (e) {
    if (e.target === latar || e.target.closest('[data-tutup]')) { kontrol.tutup(); return; }
    const tombol = e.target.closest('[data-aksi]');
    if (tombol && opsi.aksi) opsi.aksi[Number(tombol.dataset.aksi)].saatKlik(kontrol, tombol);
  });
  const pertama = latar.querySelector('.modal-kaki .btn:last-child') || latar.querySelector('[data-tutup]');
  if (pertama) pertama.focus();
  return kontrol;
}

function konfirmasi(opsi) {
  return new Promise(function (selesai) {
    let hasil = false;
    bukaModal({
      judul: opsi.judul || 'Konfirmasi',
      isi: '<p>' + esc(opsi.pesan) + '</p>',
      saatTutup: function () { selesai(hasil); },
      aksi: [
        { label: opsi.batal || 'Batal', kelas: 'btn-garis', saatKlik: function (m) { m.tutup(); } },
        { label: opsi.ya || 'Ya, lanjutkan', kelas: opsi.bahaya ? 'btn-bahaya' : 'btn-utama', saatKlik: function (m) { hasil = true; m.tutup(); } }
      ]
    });
  });
}

// ---------- Keadaan ----------
function htmlSkeleton(baris) {
  let h = '';
  for (let i = 0; i < (baris || 4); i++) h += '<div class="skeleton baris" style="width:' + (96 - i * 9) + '%"></div>';
  return '<div class="kartu"><div class="kartu-isi">' + h + '</div></div>';
}

function htmlKosong(ikonNama, judul, isi) {
  return '<div class="keadaan"><div class="lingkar">' + ikon(ikonNama) + '</div><h4>' + esc(judul) + '</h4><p>' + esc(isi || '') + '</p></div>';
}

function htmlGalat(pesan) {
  return '<div class="keadaan galat"><div class="lingkar">' + ikon('triangle-alert') + '</div><h4>Data belum dapat dimuat</h4><p>' + esc(pesan) +
    '</p><p style="margin-top:14px"><button type="button" class="btn btn-garis" data-muat-ulang>' + ikon('refresh-cw') + ' Coba lagi</button></p></div>';
}

async function denganLoading(tombol, fn) {
  const asal = tombol.innerHTML;
  tombol.disabled = true;
  tombol.innerHTML = 'Memproses…';
  try { return await fn(); } finally { tombol.disabled = false; tombol.innerHTML = asal; muatIkon(); }
}
