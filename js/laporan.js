/* SMART TEACHER — Laporan Pembelajaran (Tahap 7 menambahkan filter, grafik lengkap, dan ekspor PDF) */
Halaman.laporan = buatHalamanModul({
  kunci: 'laporan', judul: 'Laporan Pembelajaran',
  deskripsi: 'Rekap RPM, LKM, media, asesmen, dan jurnal dari data yang tersimpan.',
  generator: 'Laporan Pembelajaran', tahap: 7,
  fitur: ['Filter tanggal, bulan, semester, tahun pelajaran, kelas, dan mata pelajaran', 'Grafik sederhana dan ekspor PDF', 'Seluruh angka berasal dari data tersimpan, bukan angka rekaan'],
  tambahan: async function (el) {
    el.innerHTML = '<section class="kartu" style="margin-bottom:20px"><div class="kartu-kepala"><h3>Jumlah dokumen tersimpan</h3></div>' +
      '<div class="batang"><div class="skeleton baris"></div><div class="skeleton baris"></div></div></section>';
    try {
      const d = (await Api.ambil('dashboard', {})).data;
      const kunci = ['rpm', 'lkm', 'media', 'asesmen', 'jurnal'];
      const maks = Math.max(1, Math.max.apply(null, kunci.map(function (k) { return d.stat[k].total; })));
      const warna = { rpm: 'var(--biru-600)', lkm: 'var(--hijau-600)', media: 'var(--kuning-500)', asesmen: 'var(--teal-600)', jurnal: 'var(--indigo-600)' };
      el.innerHTML = '<section class="kartu" style="margin-bottom:20px"><div class="kartu-kepala"><h3>Jumlah dokumen tersimpan</h3></div><div class="batang">' +
        kunci.map(function (k) {
          const n = d.stat[k].total;
          return '<div class="batang-baris"><span>' + esc(KATEGORI_UI[k].label) + '</span><div class="batang-jalur"><div class="batang-isi" style="width:' + (n / maks * 100) + '%;background:' + warna[k] + '"></div></div><span class="batang-angka">' + n + '</span></div>';
        }).join('') + '</div></section>';
    } catch (err) {
      el.innerHTML = '<section class="kartu" style="margin-bottom:20px">' + htmlGalat(err.message) + '</section>';
    }
  }
});
