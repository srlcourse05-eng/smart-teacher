/* SMART TEACHER — Arsip Dokumen (Tahap 7): pencarian, filter jenis dengan jumlah, cetak ulang, dan tautan PDF */

// Dokumen yang disimpan di luar tabel dokumen umum (ATP, KKTP, dan kokurikuler): diambil lewat daftarnya masing-masing.
const ARSIP_LAIN = {
  atp: { label: 'ATP', daftar: ['paDaftar', { jenis: 'atp' }], ambil: ['paAmbil', { jenis: 'atp' }], hapus: ['paHapus', { jenis: 'atp' }],
    judul: function (x) { return 'ATP ' + x.mapel + ' Kelas ' + x.kelas; }, dokumen: htmlDokumenAtp },
  kktp: { label: 'KKTP', daftar: ['paDaftar', { jenis: 'kktp' }], ambil: ['paAmbil', { jenis: 'kktp' }], hapus: ['paHapus', { jenis: 'kktp' }],
    judul: function (x) { return 'KKTP ' + x.mapel + ' Kelas ' + x.kelas; }, dokumen: htmlDokumenKktp },
  kokurikuler: { label: 'Program Kokurikuler', daftar: ['kokurikulerDaftar', {}], ambil: ['kokurikulerAmbil', {}], hapus: ['kokurikulerHapus', {}],
    judul: function (x) { return 'Program Kokurikuler Kelas ' + x.kelas + ' Semester ' + x.semester; }, dokumen: function (p, s) { return htmlDokumenKoku(p, s); } },
  rpmkoku: { label: 'RPM Kokurikuler', daftar: ['rkDaftar', {}], ambil: ['rkAmbil', {}], hapus: ['rkHapus', {}],
    judul: function (x) { return x.judul; }, dokumen: function (p, s) { return htmlDokumenRk(p, s); } },
  jurnalkoku: { label: 'Jurnal Kokurikuler', daftar: ['jkDaftar', {}], ambil: ['jkAmbil', {}], hapus: ['jkHapus', {}],
    judul: function (x) { return x.judul; }, dokumen: function (j, s) {
      const terakhir = (j.sesi || []).map(function (x) { return x.tanggal; }).filter(String).sort().pop() || '';
      return htmlDokumenJk(Object.assign({}, j, { tanggal_ttd: j.tanggal_ttd || terakhir }), s);
    } }
};

// Mengembalikan { items, gagal[] }; satu daftar yang gagal tidak menghilangkan yang lain.
async function muatArsipLain(q, dari, sampai) {
  const gagal = [];
  const hasil = await Promise.all(Object.keys(ARSIP_LAIN).map(async function (kat) {
    const c = ARSIP_LAIN[kat];
    try {
      return ((await Api.ambil(c.daftar[0], c.daftar[1])).data.items || []).map(function (x) {
        const semester = x.semester ? 'Semester ' + x.semester : '';
        return { id: x.id, kategori: kat, lain: true, judul: c.judul(x), jenis: semester, mapel: x.mapel || '', kelas: x.kelas || '', tahun: x.tahun || '', diperbarui: x.diperbarui || '' };
      });
    } catch (e) { gagal.push(c.label); return []; }
  }));
  const kata = String(q || '').trim().toLowerCase();
  return { gagal: gagal, items: [].concat.apply([], hasil).filter(function (d) {
    const tgl = String(d.diperbarui).slice(0, 10);
    if ((dari && tgl < dari) || (sampai && tgl > sampai)) return false;
    return !kata || [d.judul, d.mapel, d.jenis, d.tahun, 'kelas ' + d.kelas, ARSIP_LAIN[d.kategori].label].join(' ').toLowerCase().indexOf(kata) >= 0;
  }) };
}

// Menyusun dokumen cetak dari baris database. Mengembalikan { html, tambahan[] } atau melempar galat.
async function siapkanCetakArsip(kat, id) {
  const lain = ARSIP_LAIN[kat];
  if (lain) {
    if (kat === 'atp' || kat === 'kktp') await muatCp();
    const data = (await Api.ambil(lain.ambil[0], Object.assign({ id: id }, lain.ambil[1]))).data.data;
    return { judul: 'Pratinjau ' + lain.label, html: lain.dokumen(data, Aplikasi.pengaturan || {}), tambahan: [] };
  }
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

  if (kat === 'rpm') {
    const d = gabung({}, KOLOM_RPM);
    if (!d.nomor_pertemuan) { try { d.nomor_pertemuan = nomorDariPemetaan(d, await muatPemetaan()); } catch (e) { /* cetak dengan nomor urut */ } }
    return buka('Pratinjau RPM', htmlDokumenRpm(d, s));
  }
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
      '<div class="judul-halaman"><div><h1>Arsip Dokumen</h1><p>Seluruh RPM, LKM, media, asesmen, jurnal, laporan, ATP, KKTP, dan dokumen kokurikuler Anda. Dokumen turunan tetap terhubung ke RPM sumbernya.</p></div></div>' +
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
      chipWadah.innerHTML = [['', 'Semua', semua.length]].concat(Object.keys(KATEGORI_UI).concat(Object.keys(ARSIP_LAIN)).map(function (k) { return [k, (KATEGORI_UI[k] || ARSIP_LAIN[k]).label, hitung[k] || 0]; })).map(function (c) {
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
        const q = root.querySelector('#cari').value;
        const dua = await Promise.all([Api.ambil('arsip', { q: q, kategori: '', dari: dari, sampai: sampai }), muatArsipLain(q, dari, sampai)]);
        const d = dua[0].data, lain = dua[1];
        semua = d.items.concat(lain.items).sort(function (a, b) { return a.diperbarui < b.diperbarui ? 1 : -1; });
        totalServer = d.total + lain.items.length;
        if (lain.gagal.length) toast('Belum bisa dimuat: ' + lain.gagal.join(', ') + '. Coba Muat ulang.', 'galat');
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
    hasil.addEventListener('click', async function (e) {
      const t = e.target.closest('[data-hapus-lain]');
      if (!t) return;
      const c = ARSIP_LAIN[t.dataset.kat];
      if (!(await konfirmasi({ judul: 'Hapus dokumen?', pesan: '"' + t.dataset.judul + '" akan dihapus permanen dan tidak dapat dikembalikan.', ya: 'Hapus', bahaya: true }))) return;
      try { toast((await Api.ambil(c.hapus[0], Object.assign({ id: t.dataset.hapusLain }, c.hapus[1]))).pesan, 'sukses'); muat(); } catch (err) { toast(err.message, 'galat'); }
    });
    await muat();
  }
};
