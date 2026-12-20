/* SMART TEACHER — komponen bersama untuk daftar dokumen (dipakai modul dan arsip) */

const Halaman = {}; // registri halaman: Halaman[kunci] = { judul, render(root) }

function badgeStatus(status) {
  const final = status === 'Final';
  return '<span class="badge ' + (final ? 'final' : 'draft') + '">' + (final ? 'Final' : 'Draft') + '</span>';
}

function tabelDokumen(items, opsi) {
  opsi = opsi || {};
  const baris = items.map(function (d) {
    const ui = KATEGORI_UI[d.kategori] || { label: d.kategori };
    const sub = [d.jenis, d.mapel, d.kelas ? 'Kelas ' + d.kelas : ''].filter(Boolean).join(' · ');
    return '<tr>' +
      (opsi.tampilKategori ? '<td data-label="Jenis"><span class="badge b-' + esc(d.kategori) + '">' + esc(ui.label) + '</span></td>' : '') +
      '<td class="judul-sel"><strong>' + esc(d.judul) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</td>' +
      '<td data-label="Status">' + badgeStatus(d.status) + '</td>' +
      '<td data-label="Diperbarui">' + esc(waktuRelatif(d.diperbarui)) + '</td>' +
      '<td class="aksi-sel">' +
      '<button type="button" class="btn-ikon" data-aksi="lihat" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" title="Lihat detail" aria-label="Lihat detail">' + ikon('eye') + '</button>' +
      '<button type="button" class="btn-ikon" data-aksi="duplikat" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" title="Gandakan" aria-label="Gandakan">' + ikon('copy') + '</button>' +
      '<button type="button" class="btn-ikon bahaya" data-aksi="hapus" data-kat="' + esc(d.kategori) + '" data-id="' + esc(d.id) + '" data-judul="' + esc(d.judul) + '" title="Hapus" aria-label="Hapus">' + ikon('trash-2') + '</button>' +
      '</td></tr>';
  }).join('');
  return '<div class="kartu tabel-bungkus"><table class="tabel"><thead><tr>' +
    (opsi.tampilKategori ? '<th>Jenis</th>' : '') +
    '<th>Dokumen</th><th>Status</th><th>Diperbarui</th><th></th></tr></thead><tbody>' + baris + '</tbody></table></div>';
}

function htmlDetail(d) {
  const ui = KATEGORI_UI[d.kategori] || {};
  const baris = [
    ['ID', d.id], ['Jenis', d.jenis], ['Mata pelajaran', d.mapel], ['Kelas', d.kelas], ['Fase', d.fase],
    ['Semester', d.semester], ['Tahun pelajaran', d.tahun_pelajaran], ['Materi', d.materi], ['Alokasi waktu', d.alokasi_waktu],
    ['Tanggal', d.tanggal ? tanggalIndo(d.tanggal) : ''], ['Murid hadir', d.hadir], ['Murid tidak hadir', d.tidak_hadir],
    ['Jumlah soal', d.jumlah_soal],
    ['Periode', d.periode_awal || d.periode_akhir ? tanggalIndo(d.periode_awal) + ' – ' + tanggalIndo(d.periode_akhir) : ''],
    ['Disusun dari RPM', d.sumber_id ? (d.sumber_judul || d.sumber_id) : ''],
    ['Dokumen turunan', d.jumlah_turunan !== undefined ? d.jumlah_turunan + ' dokumen' : ''],
    ['Dibuat', waktuLengkap(d.dibuat)], ['Diperbarui', waktuLengkap(d.diperbarui)]
  ].filter(function (b) { return b[1] !== '' && b[1] !== undefined && b[1] !== null; });

  let isi = '';
  if (d.data_json) {
    let teks = d.data_json;
    try { teks = JSON.stringify(JSON.parse(d.data_json), null, 2); } catch (e) { /* tampilkan apa adanya */ }
    isi = '<div class="detail-isi"><strong>Isi dokumen</strong><pre>' + esc(teks) + '</pre></div>';
  }
  return '<p style="margin-bottom:14px"><span class="badge b-' + esc(d.kategori) + '">' + esc(ui.label || '') + '</span> ' + badgeStatus(d.status) + '</p>' +
    '<dl class="detail-grid">' + baris.map(function (b) { return '<dt>' + esc(b[0]) + '</dt><dd>' + esc(b[1]) + '</dd>'; }).join('') + '</dl>' + isi;
}

// Memasang aksi lihat / gandakan / hapus pada tabel lewat event delegation.
function pasangAksiDokumen(root, muatUlang) {
  root.addEventListener('click', async function (e) {
    const tombol = e.target.closest('[data-aksi]');
    if (!tombol || tombol.disabled || !root.contains(tombol)) return;
    const kat = tombol.dataset.kat;
    const id = tombol.dataset.id;
    tombol.disabled = true;
    try {
      if (tombol.dataset.aksi === 'lihat') {
        const h = await Api.ambil('get', { kategori: kat, id: id });
        const d = Object.assign({ kategori: kat }, h.data);
        bukaModal({ judul: d.judul_tampil || 'Detail dokumen', isi: htmlDetail(d), lebar: true, aksi: [{ label: 'Tutup', kelas: 'btn-garis', saatKlik: function (m) { m.tutup(); } }] });
      } else if (tombol.dataset.aksi === 'duplikat') {
        const h = await Api.ambil('duplicate', { kategori: kat, id: id });
        toast(h.pesan, 'sukses');
        await muatUlang();
      } else if (tombol.dataset.aksi === 'hapus') {
        const yakin = await konfirmasi({ judul: 'Hapus dokumen?', pesan: '"' + tombol.dataset.judul + '" akan dihapus permanen dan tidak dapat dikembalikan.', ya: 'Hapus', bahaya: true });
        if (yakin) {
          let h = await Api.panggil('delete', { kategori: kat, id: id });
          if (!h.ok && h.kode === 'ADA_TURUNAN') {
            const lanjut = await konfirmasi({
              judul: 'RPM memiliki dokumen turunan',
              pesan: h.pesan + ' Dokumen turunan tidak ikut terhapus, tetapi tidak lagi terhubung ke RPM ini. Tetap hapus RPM?',
              ya: 'Tetap hapus', bahaya: true
            });
            h = lanjut ? await Api.panggil('delete', { kategori: kat, id: id, paksa: true }) : null;
          }
          if (h) {
            if (h.ok) { toast(h.pesan, 'sukses'); await muatUlang(); } else { toast(h.pesan, 'galat'); }
          }
        }
      }
    } catch (err) {
      toast(err.message, 'galat');
    } finally {
      tombol.disabled = false;
    }
  });
}

// Pabrik halaman modul: daftar dokumen tersimpan + info tahap pengembangan.
function buatHalamanModul(cfg) {
  const ui = KATEGORI_UI[cfg.kunci];
  return {
    judul: cfg.judul,
    render: async function (root) {
      root.innerHTML =
        '<div class="judul-halaman"><div><h1>' + esc(cfg.judul) + '</h1><p>' + esc(cfg.deskripsi) + '</p></div></div>' +
        '<div class="banner-tahap"><div class="titik">' + ikon('construction') + '</div><div>' +
        '<h4>' + esc(cfg.generator) + ' dibuka pada Tahap ' + cfg.tahap + '</h4>' +
        '<p>Halaman ini sudah terhubung ke database. Dokumen yang tersimpan akan tampil di bawah.</p>' +
        '<ul>' + cfg.fitur.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div></div>' +
        '<div id="tambahan"></div>' +
        '<div class="toolbar"><div class="cari">' + ikon('search') + '<input class="input" type="search" id="cari" placeholder="Cari ' + esc(ui.label.toLowerCase()) + '…" aria-label="Cari dokumen"></div>' +
        '<select class="pilih" id="status" aria-label="Filter status"><option value="">Semua status</option><option>Draft</option><option>Final</option></select>' +
        '<button type="button" class="btn btn-garis" id="muat">' + ikon('refresh-cw') + ' Muat ulang</button></div>' +
        '<div id="hasil">' + htmlSkeleton(5) + '</div>';
      muatIkon();

      const hasil = root.querySelector('#hasil');
      async function muat() {
        hasil.innerHTML = htmlSkeleton(5);
        try {
          const h = await Api.ambil('list', { kategori: cfg.kunci, q: root.querySelector('#cari').value, status: root.querySelector('#status').value });
          const d = h.data;
          if (!d.items.length) {
            const disaring = root.querySelector('#cari').value || root.querySelector('#status').value;
            hasil.innerHTML = '<div class="kartu">' + htmlKosong(ui.ikon, disaring ? 'Tidak ada hasil' : 'Belum ada ' + ui.label, disaring ? 'Ubah kata kunci atau filter pencarian.' : 'Dokumen yang Anda simpan akan muncul di sini.') + '</div>';
          } else {
            hasil.innerHTML = '<p class="jumlah-hasil">' + d.total + ' dokumen</p>' + tabelDokumen(d.items);
          }
        } catch (err) {
          hasil.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
        }
        muatIkon();
      }
      root.querySelector('#cari').addEventListener('input', debounce(muat, 300));
      root.querySelector('#status').addEventListener('change', muat);
      root.querySelector('#muat').addEventListener('click', muat);
      root.addEventListener('click', function (e) { if (e.target.closest('[data-muat-ulang]')) muat(); });
      pasangAksiDokumen(hasil, muat);
      if (cfg.tambahan) cfg.tambahan(root.querySelector('#tambahan'));
      await muat();
    }
  };
}
