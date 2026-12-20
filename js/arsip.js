/* SMART TEACHER — Arsip Dokumen: semua dokumen dengan pencarian dan filter */
Halaman.arsip = {
  judul: 'Arsip Dokumen',
  render: async function (root) {
    const pilihan = '<option value="">Semua jenis</option>' + Object.keys(KATEGORI_UI).map(function (k) { return '<option value="' + k + '">' + esc(KATEGORI_UI[k].nama) + '</option>'; }).join('');
    root.innerHTML =
      '<div class="judul-halaman"><div><h1>Arsip Dokumen</h1><p>Seluruh RPM, LKM, media, asesmen, jurnal, dan laporan Anda. Dokumen turunan tetap terhubung ke RPM sumbernya.</p></div></div>' +
      '<div class="toolbar"><div class="cari">' + ikon('search') + '<input class="input" type="search" id="cari" placeholder="Cari judul, mapel, kelas, materi…" aria-label="Cari dokumen"></div>' +
      '<select class="pilih" id="kategori" aria-label="Filter jenis">' + pilihan + '</select>' +
      '<input class="input tanggal" type="date" id="dari" aria-label="Diperbarui dari tanggal" title="Diperbarui dari">' +
      '<input class="input tanggal" type="date" id="sampai" aria-label="Diperbarui sampai tanggal" title="Diperbarui sampai">' +
      '<button type="button" class="btn btn-garis" id="muat">' + ikon('refresh-cw') + ' Muat ulang</button></div>' +
      '<div id="hasil">' + htmlSkeleton(6) + '</div>';
    muatIkon();

    const hasil = root.querySelector('#hasil');
    async function muat() {
      hasil.innerHTML = htmlSkeleton(6);
      const dari = root.querySelector('#dari').value, sampai = root.querySelector('#sampai').value;
      if (dari && sampai && dari > sampai) {
        hasil.innerHTML = '<div class="kartu">' + htmlKosong('calendar-x', 'Rentang tanggal tidak valid', 'Tanggal awal tidak boleh setelah tanggal akhir.') + '</div>';
        muatIkon();
        return;
      }
      try {
        const q = { q: root.querySelector('#cari').value, kategori: root.querySelector('#kategori').value, dari: dari, sampai: sampai };
        const d = (await Api.ambil('arsip', q)).data;
        if (!d.items.length) {
          const disaring = q.q || q.kategori || q.dari || q.sampai;
          hasil.innerHTML = '<div class="kartu">' + htmlKosong('archive', disaring ? 'Tidak ada hasil' : 'Arsip masih kosong', disaring ? 'Ubah kata kunci atau filter pencarian.' : 'Dokumen yang Anda buat akan tersimpan di sini.') + '</div>';
        } else {
          hasil.innerHTML = '<p class="jumlah-hasil">' + d.total + ' dokumen' + (d.total > d.items.length ? ' (menampilkan ' + d.items.length + ' terbaru)' : '') + '</p>' + tabelDokumen(d.items, { tampilKategori: true });
        }
      } catch (err) {
        hasil.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
      }
      muatIkon();
    }
    root.querySelector('#cari').addEventListener('input', debounce(muat, 300));
    ['#kategori', '#dari', '#sampai'].forEach(function (s) { root.querySelector(s).addEventListener('change', muat); });
    root.querySelector('#muat').addEventListener('click', muat);
    root.addEventListener('click', function (e) { if (e.target.closest('[data-muat-ulang]')) muat(); });
    pasangAksiDokumen(hasil, muat);
    await muat();
  }
};
