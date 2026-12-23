/* SMART TEACHER — daftar mata pelajaran, folder per mapel, dan sinkron JP dengan Pemetaan Materi. */

const DAFTAR_MAPEL = ['PAI (Pendidikan Agama Islam)', 'Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika', 'IPAS', 'PJOK', 'Seni Rupa', 'Bahasa Jawa', 'Bahasa Inggris', 'KKA (Koding dan Kecerdasan Artifisial)'];
const POLA_MAPEL = [/^pai\b|agama islam|^pabp$/i, /^(pendidikan )?pancasila$|^p?pkn$/i, /^(bahasa|b\.?) ?indonesia$/i, /^(matematika|mtk)$/i, /^ipas$/i, /^(pjok|pendidikan jasmani.*)$/i,
  /^seni rupa$/i, /^(bahasa|b\.?) ?jawa$/i, /^(bahasa|b\.?) ?inggris$/i, /^kka\b|^koding/i];

// Penulisan lama ("matematika", "PPKn") disamakan dengan nama di daftar; yang tidak dikenal dibiarkan.
function normalMapel(teks) {
  const t = String(teks || '').replace(/\s+/g, ' ').trim();
  const i = POLA_MAPEL.findIndex(function (p) { return p.test(t); });
  return i >= 0 ? DAFTAR_MAPEL[i] : t;
}

function htmlOpsiMapel(nilai, kosong) {
  const n = normalMapel(nilai);
  const daftar = n && DAFTAR_MAPEL.indexOf(n) < 0 ? DAFTAR_MAPEL.concat([n]) : DAFTAR_MAPEL;
  return '<option value="">' + esc(kosong || 'Pilih mata pelajaran') + '</option>' +
    daftar.map(function (m) { return '<option value="' + esc(m) + '"' + (m === n ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('');
}

// Nilai yang diisikan oleh program (dari RPM atau Excel) tetap tampil walau belum ada di daftar.
function jagaPilihanMapel(el) {
  if (!el) return;
  const asli = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  Object.defineProperty(el, 'value', {
    configurable: true,
    get: function () { return asli.get.call(el); },
    set: function (v) {
      const n = normalMapel(v);
      if (n && !Array.prototype.some.call(el.options, function (o) { return o.value === n; })) el.add(new Option(n, n));
      asli.set.call(el, n);
    }
  });
}

// ---------- Folder per mata pelajaran ----------

function kelompokMapel(items) {
  const peta = {};
  items.forEach(function (x) { const m = normalMapel(x.mapel) || 'Tanpa mata pelajaran'; (peta[m] = peta[m] || []).push(x); });
  const urut = function (m) { const i = DAFTAR_MAPEL.indexOf(m); return i < 0 ? DAFTAR_MAPEL.length : i; };
  return Object.keys(peta).sort(function (a, b) { return urut(a) - urut(b) || a.localeCompare(b, 'id'); }).map(function (m) { return [m, peta[m]]; });
}

function htmlFolder(nama, jumlah, isi, buka) {
  return '<details data-folder="' + esc(nama) + '"' + (buka ? ' open' : '') + ' style="margin-bottom:10px;border:1px solid #cbd5e1;border-radius:12px;background:#fff">' +
    '<summary style="cursor:pointer;padding:12px 14px;font-weight:700;display:flex;align-items:center;gap:10px">' + ikon('folder') +
    '<span style="flex:1">' + esc(nama) + '</span><span style="font-weight:500;color:#64748b">' + jumlah + '</span></summary>' +
    '<div style="padding:0 10px 10px">' + isi + '</div></details>';
}

// Mengingat folder yang sedang terbuka supaya tidak menutup sendiri saat daftar dimuat ulang.
function ingatFolder(wadah, terbuka) {
  wadah.addEventListener('toggle', function (e) { const f = e.target.dataset && e.target.dataset.folder; if (f) terbuka[f] = e.target.open; }, true);
}

// ---------- Waktu (JP) dan Pemetaan Materi ----------

function alokasiDariJp(jp) { return jp + ' JP (' + jp + ' × 35 menit)'; }
function jpDariAlokasi(teks) { const m = /(\d+)\s*JP/i.exec(teks || '') || /(\d+)\s*[×x]\s*35/i.exec(teks || ''); return m ? Number(m[1]) : 0; }

// Pilihan "Ambil dari Pemetaan Materi" pada formulir LKM, Media, Asesmen, dan Jurnal.
// cfg: { sebelum (elemen .field), mapel, kelas (elemen input), isi(baris) }
function pasangPetaDokumen(cfg) {
  if (!cfg.sebelum || !cfg.mapel || !cfg.kelas) return;
  const kotak = document.createElement('div');
  kotak.className = 'field penuh';
  kotak.innerHTML = '<label>Ambil dari Pemetaan Materi <span class="opsional">(opsional)</span></label><select class="pilih" aria-label="Ambil dari Pemetaan Materi"></select><p class="hint"></p>';
  cfg.sebelum.before(kotak);
  const sel = kotak.querySelector('select'), hint = kotak.querySelector('p');
  let semua = null, daftar = [], kunci = '';
  function gambar() {
    const k = cfg.mapel.value + '|' + cfg.kelas.value + '|' + (semua ? semua.length : '');
    if (k === kunci) return;
    kunci = k;
    daftar = semua ? saringPemetaan(semua, cfg.mapel.value, cfg.kelas.value) : [];
    const bab = daftar.map(function (r) { return r.bab; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    sel.innerHTML = '<option value="">Isi sendiri, atau pilih topik</option>' + bab.map(function (b) {
      return '<optgroup label="' + esc(b) + '">' + daftar.map(function (r, i) {
        return r.bab === b ? '<option value="' + i + '">Pertemuan ' + esc(r.pertemuan) + ': ' + esc(r.topik) + (r.jp ? ' (' + esc(r.jp) + ' JP)' : '') + '</option>' : '';
      }).join('') + '</optgroup>';
    }).join('');
    hint.textContent = daftar.length ? 'Materi dan waktu (JP) mengikuti pemetaan.' : 'Pilih mata pelajaran dan kelas yang sudah punya pemetaan.';
  }
  sel.addEventListener('change', function (e) {
    e.stopPropagation();
    const r = daftar[sel.value];
    if (sel.value !== '' && r) cfg.isi(r);
  });
  sel.addEventListener('input', function (e) { e.stopPropagation(); });
  sel.addEventListener('focus', gambar);
  cfg.mapel.addEventListener('change', gambar);
  cfg.kelas.addEventListener('change', gambar);
  gambar();
  muatPemetaan().then(function (x) { semua = x; gambar(); }, function () { hint.textContent = 'Pemetaan belum bisa dimuat.'; });
}

// Mengisi satu isian seolah diketik, agar status "belum disimpan" ikut diperbarui.
function isiIsian(el, nilai) {
  if (!el) return;
  el.value = nilai;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}
