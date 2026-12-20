/* SMART TEACHER — komponen bersama editor dokumen turunan RPM (Media, Asesmen) */

// Bagian formulir bergaya kartu. isiHtml sudah berupa HTML.
function htmlBagianForm(ikonNama, judul, ket, isiHtml, aiHtml) {
  return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(ikonNama) + '</div><div><h3>' + esc(judul) + '</h3><p>' + esc(ket) + '</p></div></div></div>' +
    '<div class="kartu-isi">' + (aiHtml || '') + isiHtml + '</div></section>';
}

function htmlStatusDokumen(d, syarat) {
  return htmlBagianForm('flag', 'Status dokumen', 'Dokumen Final harus ' + syarat + '.',
    '<div class="form-grid"><div class="field"><label for="f-status">Status</label><select class="pilih" id="f-status"><option' + (d.status !== 'Final' ? ' selected' : '') + '>Draft</option><option' + (d.status === 'Final' ? ' selected' : '') + '>Final</option></select></div></div>');
}

// Isian "Susun dari RPM" (opsional).
function htmlSumberRpm(d) {
  return '<div class="field penuh"><label for="f-sumber_id">Susun dari RPM <span class="opsional">(opsional)</span></label>' +
    '<div class="pilih-sumber"><select class="pilih" id="f-sumber_id"><option value="">Tanpa RPM (isi manual)</option>' +
    (d.sumber_id ? '<option value="' + esc(d.sumber_id) + '" selected>' + esc(d.sumber_judul || d.sumber_id) + '</option>' : '') + '</select>' +
    '<button type="button" class="btn btn-garis btn-kecil" id="b-ambil-rpm"' + (d.sumber_id ? '' : ' hidden') + '>' + ikon('refresh-cw') + ' Ambil ulang data RPM</button></div>' +
    '<p class="hint" id="h-sumber">Identitas dan tujuan diambil dari RPM. Mengubah dokumen ini tidak mengubah RPM.</p></div>';
}

// Menghubungkan pilihan RPM dengan formulir. Hanya membaca RPM; tidak pernah menulis ke RPM.
// cfg: { root, $f, d, baru, rpmAwal, peta(r) -> {idField: nilai}, tandaiUbah() }
function pasangSumberRpm(cfg) {
  const $f = cfg.$f;
  let rpm = null;
  let terakhir = cfg.d.sumber_id || '';
  const hint = cfg.root.querySelector('#h-sumber');
  const tombol = cfg.root.querySelector('#b-ambil-rpm');

  function perbaruiTombol() { tombol.hidden = !$f('sumber_id').value; }

  async function muatDaftar() {
    const sel = $f('sumber_id');
    const h = await Api.panggil('list', { kategori: 'rpm' });
    if (!h.ok) { hint.textContent = 'Daftar RPM belum dapat dimuat (' + h.pesan + ') Anda tetap dapat mengisi secara manual.'; return; }
    const dipilih = sel.value;
    const items = h.data.items || [];
    let opsi = '<option value="">Tanpa RPM (isi manual)</option>';
    if (dipilih && !items.some(function (x) { return x.id === dipilih; })) opsi += '<option value="' + esc(dipilih) + '">' + esc(cfg.d.sumber_judul || dipilih) + '</option>';
    opsi += items.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.judul + (x.kelas ? ' · Kelas ' + x.kelas : '')) + '</option>'; }).join('');
    sel.innerHTML = opsi;
    sel.value = dipilih;
    if (!items.length) hint.textContent = 'Belum ada RPM tersimpan. Buat RPM terlebih dahulu bila ingin terhubung, atau isi secara manual.';
  }

  async function terapkan(rid, diam) {
    let r;
    try { r = await ambilRpmLengkap(rid); } catch (err) { toast(err.message, 'galat'); return false; }
    const peta = cfg.peta(r);
    const bentrok = Object.keys(peta).some(function (k) { const sekarang = $f(k).value.trim(); return peta[k] && sekarang && sekarang !== peta[k]; });
    if (bentrok && !diam && !(await konfirmasi({ judul: 'Isi dari RPM?', pesan: 'Identitas dan tujuan pada dokumen ini akan diganti dengan data dari RPM. RPM tidak berubah.', ya: 'Isi dari RPM' }))) return false;
    Object.keys(peta).forEach(function (k) { if (peta[k]) $f(k).value = peta[k]; });
    $f('sumber_id').value = rid;
    terakhir = rid;
    rpm = r;
    perbaruiTombol();
    cfg.tandaiUbah();
    toast('Data dari RPM sudah terisi. Mengubah dokumen ini tidak mengubah RPM.', 'sukses');
    return true;
  }

  $f('sumber_id').addEventListener('change', async function () {
    const rid = this.value;
    if (!rid) { rpm = null; terakhir = ''; perbaruiTombol(); return; }
    if (!(await terapkan(rid, false))) { this.value = terakhir; perbaruiTombol(); }
  });
  tombol.addEventListener('click', function (e) {
    const rid = $f('sumber_id').value;
    if (rid) denganLoading(e.currentTarget, function () { return terapkan(rid, false); });
  });

  muatDaftar();
  if (!cfg.baru && cfg.d.sumber_id) ambilRpmLengkap(cfg.d.sumber_id).then(function (r) { rpm = r; }).catch(function () { rpm = null; });
  if (cfg.baru && cfg.rpmAwal) {
    terapkan(cfg.rpmAwal, true).then(function (ok) { if (!ok) { $f('sumber_id').value = ''; terakhir = ''; perbaruiTombol(); } });
  }
  // RPM terpilih (hanya bila masih sama dengan pilihan di formulir) untuk konteks AI.
  return { rpm: function () { return rpm && rpm.id === $f('sumber_id').value ? rpm : null; } };
}

function konteksDariRpm(r) {
  if (!r) return {};
  return { tp: r.tp, model: r.model, karakteristik_murid: r.karakteristik_murid, kegiatan_inti: r.langkah_inti };
}

// Daftar item dinamis (slide, kartu, soal, ...). Data disimpan di array; tampilan dibuat ulang dari array.
// cfg: { el, baru(), html(item, i), saatUbah(), maks }
// Elemen input berisi data-k="nama" mengubah item[nama]; elemen dengan data-ulang menggambar ulang setelah berubah.
function buatDaftarItem(cfg) {
  let data = [];
  const el = cfg.el;

  function gambar() {
    el.innerHTML = data.length ? data.map(cfg.html).join('') : '<p class="hint daftar-kosong">Belum ada isi. Tambahkan secara manual atau susun dengan AI.</p>';
    muatIkon();
  }
  el.addEventListener('input', function (e) {
    const k = e.target.dataset.k, kartu = e.target.closest('[data-i]');
    if (!k || !kartu || e.target.tagName === 'SELECT') return;
    data[Number(kartu.dataset.i)][k] = e.target.value;
  });
  el.addEventListener('change', function (e) {
    const k = e.target.dataset.k, kartu = e.target.closest('[data-i]');
    if (!k || !kartu || e.target.tagName !== 'SELECT') return;
    data[Number(kartu.dataset.i)][k] = e.target.value;
    if (e.target.dataset.ulang) gambar();
  });
  el.addEventListener('click', function (e) {
    const tombol = e.target.closest('[data-act]');
    if (!tombol || !el.contains(tombol)) return;
    const i = Number(tombol.closest('[data-i]').dataset.i);
    const act = tombol.dataset.act;
    if (act === 'naik' && i > 0) { const t = data[i - 1]; data[i - 1] = data[i]; data[i] = t; }
    else if (act === 'turun' && i < data.length - 1) { const t = data[i + 1]; data[i + 1] = data[i]; data[i] = t; }
    else if (act === 'hapus') { data.splice(i, 1); }
    else return;
    gambar();
    cfg.saatUbah();
  });

  return {
    ambil: function () { return data; },
    atur: function (arr) { data = arr; gambar(); },
    tambah: function () {
      if (cfg.maks && data.length >= cfg.maks) { toast('Maksimal ' + cfg.maks + ' item.', 'info'); return false; }
      data.push(cfg.baru());
      gambar();
      const kartu = el.querySelector('[data-i="' + (data.length - 1) + '"]');
      if (kartu) { kartu.scrollIntoView({ block: 'center' }); const f = kartu.querySelector('input,textarea'); if (f) f.focus(); }
      cfg.saatUbah();
      return true;
    },
    gambar: gambar
  };
}

// Tombol pengatur urutan untuk kepala item.
function htmlAksiItem() {
  return '<span class="item-aksi">' +
    '<button type="button" class="btn-ikon" data-act="naik" title="Naik" aria-label="Naik">' + ikon('chevron-up') + '</button>' +
    '<button type="button" class="btn-ikon" data-act="turun" title="Turun" aria-label="Turun">' + ikon('chevron-down') + '</button>' +
    '<button type="button" class="btn-ikon bahaya" data-act="hapus" title="Hapus" aria-label="Hapus">' + ikon('trash-2') + '</button></span>';
}

// ---------- Potongan dokumen cetak yang dipakai bersama ----------

function htmlKopSekolah(s) {
  s = s || {};
  return '<table class="kop"><tr>' + (s.logo_data ? '<td class="logo"><img src="' + esc(s.logo_data) + '" alt=""></td>' : '') +
    '<td><div class="nama">' + esc(s.nama_sekolah || 'Nama Sekolah') + '</div><div class="alamat">' + esc(s.alamat_sekolah || '') + '</div></td>' + (s.logo_data ? '<td class="logo"></td>' : '') + '</tr></table><hr class="kop">';
}

// Garis jawaban kosong untuk ditulisi murid.
function htmlGaris(n) {
  let h = '<table class="garis">';
  for (let i = 0; i < n; i++) h += '<tr><td>&nbsp;</td></tr>';
  return h + '</table>';
}
