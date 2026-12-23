/* SMART TEACHER — Arsip Dokumen (Tahap 7): pencarian, filter jenis dengan jumlah, cetak ulang, dan tautan PDF */

// Menyusun dokumen cetak dari baris database. Mengembalikan { html, tambahan[] } atau melempar galat.
async function siapkanCetakArsip(kat, id) {
  const row = (await Api.ambil('get', { kategori: kat, id: id })).data;
  let isi = {};
  try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
  const s = Aplikasi.pengaturan || {};
  const gabung = function (awal, kolom) {
    const d = Object.assign({}, awal, isi);
    kolom.forEach(function (k) { d[k] = row[k]; });
    d.id = row.id;
    d.sumber_judul = row.sumber_judul || '';
    return d;
  };
  const buka = function (judul, html) { return { judul: judul, html: html, tambahan: [] }; };

  if (kat === 'rpm') return buka('Pratinjau RPM', htmlDokumenRpm(gabung({}, KOLOM_RPM), s));
  if (kat === 'lkm') return buka('Pratinjau LKM', await htmlLkmSiap(gabung(NILAI_AWAL_LKM, KOLOM_LKM), s, 'layar'));
  if (kat === 'jurnal') return buka('Pratinjau jurnal', htmlDokumenJurnal(gabung({}, KOLOM_JURNAL), s));
  if (kat === 'laporan') return buka('Pratinjau laporan', htmlDokumenLaporan(Object.assign(gabung({}, KOLOM_LAPORAN), { hasil: isi.hasil || null }), s));
  if (kat === 'media') {
    const d = gabung({}, KOLOM_MEDIA);
    const peta = await petaGambarMedia(d);
    const hasil = buka('Pratinjau media', htmlDokumenMedia(d, s, '', peta));
    if (d.jenis === 'Kuis') hasil.alt = [{ label: 'Kunci jawaban', html: htmlDokumenMedia(d, s, 'kunci', peta) }];
    return hasil;
  }
  if (kat === 'asesmen') {
    const d = gabung(NILAI_AWAL_ASESMEN, KOLOM_ASESMEN);
    const hasil = buka('Lembar soal murid', DOKUMEN_ASESMEN[''].buat(d, s));
    hasil.alt = [
      { label: 'Kunci jawaban', html: DOKUMEN_ASESMEN.kunci.buat(d, s) },
      { label: 'Lembar penilaian', html: DOKUMEN_ASESMEN.nilai.buat(d, s) }
    ];
    return hasil;
  }
  throw new Error('Jenis dokumen ini belum dapat dicetak dari arsip.');
}

Halaman.arsip = {
  judul: 'Arsip Dokumen',
  render: async function (root) {
    root.innerHTML =
      '<div class="judul-halaman"><div><h1>Arsip Dokumen</h1><p>Seluruh RPM, LKM, media, asesmen, jurnal, dan laporan Anda. Dokumen turunan tetap terhubung ke RPM sumbernya.</p></div></div>' +
      '<div class="toolbar"><div class="cari">' + ikon('search') + '<input class="input" type="search" id="cari" placeholder="Cari judul, mapel, kelas, materi…" aria-label="Cari dokumen"></div>' +
      '<input class="input tanggal" type="date" id="dari" aria-label="Diperbarui dari tanggal" title="Diperbarui dari">' +
      '<input class="input tanggal" type="date" id="sampai" aria-label="Diperbarui sampai tanggal" title="Diperbarui sampai">' +
      '<button type="button" class="btn btn-garis" id="muat">' + ikon('refresh-cw') + ' Muat ulang</button></div>' +
      '<div class="chip-jenis" id="chip-jenis" role="group" aria-label="Filter jenis dokumen"></div>' +
      '<div id="hasil">' + htmlSkeleton(6) + '</div>';
    muatIkon();

    const hasil = root.querySelector('#hasil');
    const chipWadah = root.querySelector('#chip-jenis');
    let semua = [];      // hasil server menurut kata kunci dan tanggal (belum disaring jenis)
    let jenis = '';      // filter jenis di sisi layar
    let peta = {};       // 'kategori|id' -> [berkas PDF]
    let totalServer = 0;

    function gambarChip() {
      const hitung = {};
      semua.forEach(function (d) { hitung[d.kategori] = (hitung[d.kategori] || 0) + 1; });
      chipWadah.innerHTML = [['', 'Semua', semua.length]].concat(Object.keys(KATEGORI_UI).map(function (k) { return [k, KATEGORI_UI[k].label, hitung[k] || 0]; })).map(function (c) {
        return '<button type="button" class="chip-pilih' + (jenis === c[0] ? ' aktif' : '') + '" data-jenis="' + c[0] + '" aria-pressed="' + (jenis === c[0]) + '">' + esc(c[1]) + ' <span>' + c[2] + '</span></button>';
      }).join('');
    }

    function gambarDaftar() {
      const q = root.querySelector('#cari').value, dari = root.querySelector('#dari').value, sampai = root.querySelector('#sampai').value;
      const tampil = jenis ? semua.filter(function (d) { return d.kategori === jenis; }) : semua;
      if (!tampil.length) {
        const disaring = q || jenis || dari || sampai;
        hasil.innerHTML = '<div class="kartu">' + htmlKosong('archive', disaring ? 'Tidak ada hasil' : 'Arsip masih kosong', disaring ? 'Ubah kata kunci atau filter pencarian.' : 'Dokumen yang Anda buat akan tersimpan di sini.') + '</div>';
      } else {
        hasil.innerHTML = '<p class="jumlah-hasil">' + tampil.length + ' dokumen' + (totalServer > semua.length ? ' (menampilkan ' + semua.length + ' terbaru dari ' + totalServer + ')' : '') + '</p>' +
          tabelDokumen(tampil, { tampilKategori: true, cetak: true, pdf: peta });
      }
      gambarChip();
      muatIkon();
    }

    async function muat() {
      hasil.innerHTML = htmlSkeleton(6);
      const dari = root.querySelector('#dari').value, sampai = root.querySelector('#sampai').value;
      if (dari && sampai && dari > sampai) {
        hasil.innerHTML = '<div class="kartu">' + htmlKosong('calendar-x', 'Rentang tanggal tidak valid', 'Tanggal awal tidak boleh setelah tanggal akhir.') + '</div>';
        muatIkon();
        return;
      }
      try {
        const d = (await Api.ambil('arsip', { q: root.querySelector('#cari').value, kategori: '', dari: dari, sampai: sampai })).data;
        semua = d.items; totalServer = d.total;
        // Tautan PDF bersifat tambahan: bila gagal dimuat, arsip tetap tampil.
        try {
          const b = (await Api.ambil('berkas', {})).data;
          peta = {};
          b.items.forEach(function (x) { const k = x.kategori + '|' + x.sumber_id; (peta[k] = peta[k] || []).push(x); });
        } catch (e) { peta = {}; }
        gambarDaftar();
      } catch (err) {
        hasil.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '</div>';
        muatIkon();
      }
    }

    chipWadah.addEventListener('click', function (e) {
      const b = e.target.closest('[data-jenis]');
      if (!b) return;
      jenis = b.dataset.jenis;
      gambarDaftar();
    });
    root.querySelector('#cari').addEventListener('input', debounce(muat, 300));
    ['#dari', '#sampai'].forEach(function (sel) { root.querySelector(sel).addEventListener('change', muat); });
    root.querySelector('#muat').addEventListener('click', muat);
    root.addEventListener('click', function (e) { if (e.target.closest('[data-muat-ulang]')) muat(); });

    hasil.addEventListener('click', async function (e) {
      const tombol = e.target.closest('[data-cetak]');
      if (!tombol || tombol.disabled) return;
      tombol.disabled = true;
      try {
        const r = await siapkanCetakArsip(tombol.dataset.kat, tombol.dataset.id);
        const s = Aplikasi.pengaturan || {};
        if (!s.nama_guru || !s.nama_sekolah) toast('Lengkapi identitas guru dan sekolah di Pengaturan agar kop dan tanda tangan terisi.', 'info');
        const tambahan = (r.alt || []).map(function (a) {
          return { label: a.label, kelas: 'btn-garis', saatKlik: function () { pratinjauDokumen(a.label, a.html); } };
        });
        pratinjauDokumen(r.judul, r.html, tambahan);
      } catch (err) {
        toast(err.message, 'galat');
      } finally {
        tombol.disabled = false;
      }
    });
    pasangAksiDokumen(hasil, muat);
    await muat();
  }
};
