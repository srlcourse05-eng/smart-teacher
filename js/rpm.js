/* SMART TEACHER — Generator RPM: daftar, editor, bantuan AI, pratinjau, cetak, dan PDF ke Drive.
   Susunan dokumen mengikuti contoh RPM (identitas, A. Identifikasi Murid ... H. Refleksi, tanda tangan). */

const SARAN_MODEL = ['Problem Based Learning (PBL)', 'Project Based Learning (PjBL)', 'Discovery Learning', 'Inquiry Learning', 'Cooperative Learning', 'Direct Instruction'];
const SARAN_METODE = ['Diskusi kelompok', 'Demonstrasi', 'Eksperimen sederhana', 'Tanya jawab', 'Penugasan', 'Permainan edukatif'];
const FASE_DARI_KELAS = { '1': 'A', '2': 'A', '3': 'B', '4': 'B', '5': 'C', '6': 'C' };
const KELAS_ROMAWI = { '1': 'I (Satu)', '2': 'II (Dua)', '3': 'III (Tiga)', '4': 'IV (Empat)', '5': 'V (Lima)', '6': 'VI (Enam)' };
const KOLOM_RPM = ['judul', 'mapel', 'kelas', 'fase', 'semester', 'tahun_pelajaran', 'materi', 'alokasi_waktu', 'status'];
const MAKS_PERTEMUAN = 4;

// Pilihan lingkungan belajar beserta keterangan bawaannya (boleh diedit di formulir).
const LINGKUNGAN_BELAJAR = {
  'Ruang Fisik': 'Ruang kelas dengan pengaturan meja berkelompok untuk diskusi, serta halaman sekolah untuk kegiatan observasi langsung.',
  'Ruang Virtual/Digital': 'Pemanfaatan Interactive Flat Panel (IFP) atau proyektor untuk menampilkan simulasi interaktif dan kuis pemantik.',
  'Budaya Belajar': 'Iklim kelas yang aman, terbuka, dan kolaboratif, di mana siswa didorong untuk aktif bertanya, menghargai perbedaan pendapat, dan merefleksikan proses belajarnya secara mandiri.',
  'Lainnya': 'Outdoor learning, apabila kegiatan belajar dilakukan di luar sekolah.'
};

// Satu baris "Nama: keterangan" per pilihan; keterangan yang sudah diedit guru dipertahankan.
function rincianLingkungan(pilihan, lama) {
  const baris = String(lama || '').split(/\r?\n/);
  return String(pilihan || '').split(/\s*,\s*/).filter(function (n) { return LINGKUNGAN_BELAJAR[n]; }).map(function (n) {
    return baris.filter(function (x) { return x.indexOf(n + ':') === 0; })[0] || n + ': ' + LINGKUNGAN_BELAJAR[n];
  }).join('\n');
}

function isiLingkunganAwal(d) {
  if (d.lingkungan !== undefined || d.rincian_ruang_belajar !== undefined) return d;
  d.lingkungan = 'Ruang Fisik, Ruang Virtual/Digital, Budaya Belajar';
  d.rincian_ruang_belajar = rincianLingkungan(d.lingkungan);
  return d;
}

// Penanda integrasi dicetak miring.
function miringIntegrasi(t) { return esc(t).replace(/\((7 KAIH|BSAN|ADIWIYATA|UKS|KEPANDUAN|BNN)\)/gi, '<i>$&</i>'); }

// Label (Memahami)/(Mengaplikasikan)/(Merefleksikan) cukup sekali per tahapan. Di Kegiatan Awal tidak ditaruh pada langkah nomor 1.
function labelTahap(t) {
  const langkah = t.baris.filter(function (b) { return b.fase === undefined; });
  const awal = /awal|pendahuluan/i.test(t.nama);
  const sudah = {}, hasil = [];
  langkah.forEach(function (b) {
    if (!b.tag || sudah[b.tag]) return;
    sudah[b.tag] = true;
    let i = langkah.indexOf(b);
    if (awal && langkah.length > 1) {
      const lain = langkah.findIndex(function (x, n) { return n > 0 && x.tag === b.tag; });
      i = lain > 0 ? lain : 1;
    }
    hasil.push({ baris: langkah[i], tag: b.tag });
  });
  return hasil;
}

// Metode disimpan sebagai satu teks "a, b, c". Di formulir dipisah: pilihan baku (dicentang) dan metode lain (diketik).
function daftarMetode() {
  const sudah = {}, hasil = [];
  Array.prototype.join.call(arguments, ',').split(/[,;\n]+/).forEach(function (x) {
    const t = x.trim(), k = t.toLowerCase();
    if (!t || sudah[k]) return;
    sudah[k] = true;
    hasil.push(SARAN_METODE.filter(function (m) { return m.toLowerCase() === k; })[0] || t);
  });
  return hasil;
}

function pisahMetode(d) {
  const semua = daftarMetode(d.metode || '', d.metode_lain || '');
  d.metode = semua.filter(function (x) { return SARAN_METODE.indexOf(x) >= 0; }).join(', ');
  d.metode_lain = semua.filter(function (x) { return SARAN_METODE.indexOf(x) < 0; }).join(', ');
  return d;
}

function gabungMetode(o) { return daftarMetode(o.metode || '', o.metode_lain || '').join(', '); }

const PILIHAN_INTEGRASI = ['7 KAIH', 'BSAN', 'ADIWIYATA', 'UKS', 'KEPANDUAN', 'BNN', 'Tidak Ada'];
// Penanda di akhir baris, mis. "... (BSAN)": baris kegiatan yang berpenanda dicetak dengan blok abu-abu.
const POLA_INTEGRASI = /\((7 KAIH|BSAN|ADIWIYATA|UKS|KEPANDUAN|BNN)\)\s*\.?$/i;
// Kata kunci untuk saran integrasi, diambil dari contoh pada masing-masing panduan.
const KATA_INTEGRASI = [
  ['BNN', /narkoba|narkotika|napza|rokok|obat|zat (adiktif|berbahaya)|miras|minuman keras|jajan|menolak ajakan|hoaks/i],
  ['ADIWIYATA', /lingkungan|sampah|daur ulang|tanaman|tumbuhan|pohon|taman|kebun|energi|listrik|\bair\b|polusi|pencemaran|ekosistem|hewan|makhluk hidup|\balam\b|cuaca|iklim|tanah|pelestarian/i],
  ['UKS', /sehat|kesehatan|penyakit|gizi|makanan|pencernaan|pernapasan|organ|tubuh|gigi|kebersihan|olahraga|kebugaran|p3k|berat badan|tinggi badan/i],
  ['BSAN', /teman|toleransi|menghargai|perundungan|bullying|keberagaman|beragam|agama|musyawarah|aturan|kesepakatan|hak |privasi|digital|internet|aman|perasaan|emosi|kerukunan|rukun/i],
  ['KEPANDUAN', /pramuka|kepanduan|denah|peta|arah|mata angin|skala|jarak|luas|keliling|pengukuran|mengukur|simpul|sandi|pola|regu|bencana|gempa|pahlawan|kebangsaan|cinta tanah air|dasa ?darma/i],
  ['7 KAIH', /kebiasaan|disiplin|bangun pagi|tidur|ibadah|doa|syukur|gotong royong|karakter|santun|jam|waktu|jadwal|membaca|literasi/i]
];

function saranIntegrasi(topik, materi) {
  const teks = String(topik || '') + ' ';
  let hasil = KATA_INTEGRASI.filter(function (x) { return x[1].test(teks); });
  if (!hasil.length) hasil = KATA_INTEGRASI.filter(function (x) { return x[1].test(String(materi || '') + ' '); });
  return hasil.slice(0, 3).map(function (x) { return x[0]; });
}

const KET_PERTEMUAN = 'Format: baris "Materi: ...", lalu "== Kegiatan Awal | 15 menit", "== Kegiatan Inti | 75 menit", "== Penutup | 15 menit". ' +
  'Di Kegiatan Awal, pertanyaan pemantik ditulis sebelum tujuan. Di Penutup, awali langkah dengan "Refleksi:", "Evaluasi:", dan "Tindak Lanjut:". ' +
  'Baris "-- Fase 1: ..." adalah sintaks model. Tiap baris lain satu langkah, boleh diawali (Memahami), (Mengaplikasikan), atau (Merefleksikan).';

// Definisi formulir: bagian -> isian. Hanya data; tampilan dirakit oleh htmlFormRpm().
const FORM_RPM = [
  { judul: 'Identitas Pembelajaran', ikon: 'file-text', ket: 'Nama penyusun dan satuan pendidikan diambil otomatis dari menu Pengaturan.', isi: [
    { id: 'judul', label: 'Judul RPM', opsional: true, penuh: true, hint: 'Bila dikosongkan, judul dibuat otomatis dari mata pelajaran, kelas, dan topik.' },
    { id: 'mapel', label: 'Mata pelajaran', wajib: true, placeholder: 'Contoh: Matematika' },
    { id: 'kelas', label: 'Kelas', wajib: true, tipe: 'select', pilihan: ['1', '2', '3', '4', '5', '6'] },
    { id: 'fase', label: 'Fase', tipe: 'select', pilihan: ['A', 'B', 'C'], hint: 'Terisi otomatis dari kelas; dapat diubah.' },
    { id: 'semester', label: 'Semester', tipe: 'select', pilihan: ['Ganjil', 'Genap'] },
    { id: 'tahun_pelajaran', label: 'Tahun pelajaran', placeholder: '2026/2027' },
    { id: 'jumlah_pertemuan', label: 'Jumlah pertemuan', tipe: 'select', pilihan: ['1', '2', '3', '4'] },
    { id: 'nomor_pertemuan', label: 'Pertemuan ke-', opsional: true, placeholder: 'Contoh: 3 atau 3, 4', hint: 'Terisi dari Pemetaan Materi; bisa diisi sendiri. Nomor ini yang tercetak pada Pengalaman Pembelajaran.' },
    { id: 'alokasi_waktu', label: 'Alokasi waktu per pertemuan', placeholder: 'Contoh: 3 JP (3 × 35 menit)', hint: 'Tulis dengan pola jumlah × menit agar pembagian waktu kegiatan terisi otomatis.' },
    { id: 'materi', label: 'Bab/Materi', wajib: true, penuh: true, placeholder: 'Contoh: BAB 5 / Sudut', hint: 'Bab ke berapa dan materi bab tersebut. Hanya untuk identitas RPM.' },
    { id: 'topik', label: 'Topik', wajib: true, penuh: true, placeholder: 'Contoh: Luas persegi dan persegi panjang', hint: 'Sub materi yang dipelajari. Menjadi acuan judul, rincian materi, CP/TP, kegiatan, dan asesmen.' },
    { id: 'integrasi', label: 'Integrasi Materi', tipe: 'select', pilihan: PILIHAN_INTEGRASI, penuh: true, hint: 'Menjadi acuan rincian materi, TP, dan pengalaman belajar. Tidak dicetak sebagai isian tersendiri.' },
    { id: 'tanggal_dokumen', label: 'Tanggal dokumen', tipe: 'date', opsional: true, hint: 'Dipakai pada tanda tangan. Kosong = tanggal saat dicetak.' }
  ] },
  { judul: 'Model dan Metode', ikon: 'users', ket: 'Pilihan Anda menjadi dasar AI menyusun sintaks kegiatan inti.', isi: [
    { id: 'model', label: 'Model pembelajaran', saran: SARAN_MODEL, penuh: true, hint: 'Boleh lebih dari satu, contoh: "Discovery Learning dan Project Based Learning". AI memilih satu per pertemuan.' },
    { id: 'metode', label: 'Metode dan strategi', tipe: 'centang', pilihan: SARAN_METODE, penuh: true, hint: 'Boleh dicentang lebih dari satu.' },
    { id: 'metode_lain', label: 'Metode lain', opsional: true, penuh: true, placeholder: 'Contoh: Bermain peran, Jigsaw', hint: 'Pisahkan dengan koma bila lebih dari satu.' },
    { id: 'karakteristik_murid', label: 'Catatan kondisi kelas', tipe: 'textarea', penuh: true, opsional: true, baris: 3, hint: 'Bila diisi, menjadi acuan utama saat AI menyusun identifikasi murid.' }
  ] },
  { judul: 'Dasar Pembelajaran', ikon: 'target', ket: 'Identifikasi murid, materi, dimensi profil lulusan, CP, lintas disiplin ilmu, dan TP. Dapat disusun AI lalu diperiksa.', ai: 'dasar', isi: [
    { id: 'identifikasi_pengetahuan', label: 'A. Identifikasi murid: Pengetahuan awal', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'identifikasi_minat', label: 'A. Identifikasi murid: Minat', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'identifikasi_kebutuhan', label: 'A. Identifikasi murid: Kebutuhan belajar', tipe: 'textarea', penuh: true, baris: 3 },
    { id: 'materi_rinci', label: 'B. Rincian materi pembelajaran', tipe: 'textarea', penuh: true, baris: 4, hint: 'Satu butir per baris. Cukup 2-3 butir per pertemuan, hanya topik yang dibahas pada pertemuan tersebut.' },
    { id: 'dimensi_tabel', label: 'C. Dimensi profil lulusan', tipe: 'textarea', penuh: true, baris: 5, hint: 'Satu baris per dimensi dengan pola: Dimensi | Elemen yang dikembangkan | Contoh perilaku.' },
    { id: 'cp', label: 'Capaian Pembelajaran (CP)', tipe: 'textarea', penuh: true, hint: 'Sebaiknya disalin dari dokumen CP resmi.' },
    { id: 'lintas_disiplin', label: 'Lintas disiplin ilmu', tipe: 'textarea', penuh: true, baris: 2 },
    { id: 'tp', label: 'Tujuan Pembelajaran (TP)', tipe: 'textarea', penuh: true, hint: 'Satu tujuan per baris, maksimal 2 per pertemuan, boleh diakhiri level kognitif, contoh (C3).' },
    { id: 'dl_meaningful', label: 'Deep learning: Meaningful learning (bermakna)', tipe: 'textarea', penuh: true, baris: 2 },
    { id: 'dl_joyful', label: 'Deep learning: Joyful learning (menggembirakan)', tipe: 'textarea', penuh: true, baris: 2 },
    { id: 'dl_mindful', label: 'Deep learning: Mindful learning (berkesadaran)', tipe: 'textarea', penuh: true, baris: 2 },
    { id: 'mitra', label: 'Kemitraan pembelajaran: pilih mitra', tipe: 'centang', pilihan: ['Guru Mapel', 'Penjaga Sekolah', 'Orang Tua / Wali Murid'], penuh: true, hint: 'Centang mitra yang terlibat. Bila tidak ada yang dicentang, AI memilih mitra yang paling relevan.' },
    { id: 'mitra_lain', label: 'Mitra lain', opsional: true, penuh: true, placeholder: 'Contoh: Kepala Perpustakaan, Tokoh Masyarakat', hint: 'Pisahkan dengan koma bila lebih dari satu.' },
    { id: 'kemitraan', label: 'Kemitraan pembelajaran: deskripsi', tipe: 'textarea', penuh: true, baris: 4, hint: 'Satu mitra per baris dengan pola: Nama mitra: peran. Disusun AI sesuai mitra di atas, boleh Anda edit.',
      aksiAi: { id: 'ai-kemitraan', label: 'Susun deskripsi kemitraan dengan AI' } },
    { id: 'lingkungan', label: 'Lingkungan belajar', tipe: 'centang', pilihan: Object.keys(LINGKUNGAN_BELAJAR), penuh: true, hint: 'Centang yang dipakai. "Lainnya" untuk belajar di luar sekolah.' },
    { id: 'rincian_ruang_belajar', label: 'Keterangan lingkungan belajar', tipe: 'textarea', penuh: true, baris: 5, hint: 'Terisi otomatis dari pilihan di atas, boleh Anda edit. Satu baris per pilihan.' },
    { id: 'digital', label: 'Pemanfaatan digital', tipe: 'textarea', penuh: true, baris: 2 }
  ] },
  { judul: 'Pengalaman Pembelajaran', ikon: 'layout-list', ket: 'Kegiatan awal, inti (mengikuti sintaks model), dan penutup, dengan tahapan Memahami, Mengaplikasikan, Merefleksikan. ' + KET_PERTEMUAN, ai: 'pengalaman', isi: [
    { id: 'pertemuan_1', label: 'Pertemuan 1', tipe: 'textarea', penuh: true, baris: 14, maks: 6000 },
    { id: 'pertemuan_2', label: 'Pertemuan 2', tipe: 'textarea', penuh: true, baris: 14, maks: 6000 },
    { id: 'pertemuan_3', label: 'Pertemuan 3', tipe: 'textarea', penuh: true, baris: 14, maks: 6000 },
    { id: 'pertemuan_4', label: 'Pertemuan 4', tipe: 'textarea', penuh: true, baris: 14, maks: 6000 }
  ] },
  { judul: 'Asesmen, Pengayaan, Remedial, dan Refleksi', ikon: 'clipboard-check', ket: 'Disusun selaras dengan CP, TP, dan kegiatan pembelajaran.', ai: 'asesmen', isi: [
    { id: 'asesmen_diagnostik', label: 'Asesmen diagnostik', tipe: 'textarea', penuh: true, baris: 6 },
    { id: 'asesmen_formatif', label: 'Asesmen formatif', tipe: 'textarea', penuh: true, baris: 6 },
    { id: 'rubrik_formatif', label: 'Rubrik penilaian formatif', tipe: 'textarea', penuh: true, baris: 5, hint: 'Satu baris per skor dengan pola: 4 | kriteria.' },
    { id: 'asesmen_sumatif', label: 'Asesmen sumatif', tipe: 'textarea', penuh: true, baris: 8 },
    { id: 'pengayaan', label: 'Pengayaan', tipe: 'textarea', penuh: true, baris: 5, hint: 'Satu kegiatan per baris.' },
    { id: 'remedial', label: 'Remedial', tipe: 'textarea', penuh: true, baris: 5, hint: 'Satu kegiatan per baris.' },
    { id: 'refleksi_murid', label: 'Refleksi peserta didik', tipe: 'textarea', penuh: true, baris: 4, hint: 'Satu pertanyaan per baris.' },
    { id: 'refleksi_guru', label: 'Refleksi guru', tipe: 'textarea', penuh: true, baris: 5, hint: 'Pertanyaan refleksi untuk Anda; jawabannya Anda isi setelah pembelajaran.' }
  ] }
];

const AI_BAR = {
  dasar: { id: 'ai-dasar', label: 'Susun bagian dasar dengan AI', hint: 'Mengisi identifikasi murid, materi, dimensi, CP, lintas disiplin, TP, dan pendekatan. Isi mata pelajaran, kelas, topik, model, dan metode lebih dulu.' },
  pengalaman: { id: 'ai-pengalaman', label: 'Susun pengalaman belajar dengan AI', hint: 'Satu pertemuan per permintaan, mengikuti sintaks model dan tiga tahapan belajar. Bisa memakan waktu beberapa menit.' },
  asesmen: { id: 'ai-asesmen', label: 'Susun asesmen dan refleksi dengan AI', hint: 'Memakai CP, TP, dan kegiatan pertemuan 1 sebagai acuan.' }
};
const ID_DASAR = ['identifikasi_pengetahuan', 'identifikasi_minat', 'identifikasi_kebutuhan', 'materi_rinci', 'dimensi_tabel', 'lintas_disiplin', 'tp', 'dl_meaningful', 'dl_joyful', 'dl_mindful', 'kemitraan', 'digital'];
const ID_ASESMEN = ['asesmen_diagnostik', 'asesmen_formatif', 'rubrik_formatif', 'asesmen_sumatif', 'pengayaan', 'remedial', 'refleksi_murid', 'refleksi_guru'];
const KUNCI_AI_RPM = ['integrasi', 'lingkungan', 'mapel', 'kelas', 'fase', 'semester', 'tahun_pelajaran', 'materi', 'alokasi_waktu', 'jumlah_pertemuan', 'karakteristik_murid', 'model', 'metode', 'cp', 'tp',
  'identifikasi_pengetahuan', 'identifikasi_minat', 'identifikasi_kebutuhan', 'materi_rinci', 'lintas_disiplin', 'digital', 'dl_meaningful', 'dl_joyful', 'dl_mindful', 'mitra', 'mitra_lain'];

// Nomor pertemuan yang tercetak: mengikuti isian "Pertemuan ke-" (mis. "3, 4"); bila kosong, 1, 2, dst.
function daftarNomorRpm(teks) { return String(teks || '').split(/\D+/).filter(Boolean).map(Number); }
function nomorPertemuanRpm(d, urutan) {
  const n = daftarNomorRpm(d.nomor_pertemuan);
  if (!n.length) return urutan;
  return urutan <= n.length ? n[urutan - 1] : n[n.length - 1] + (urutan - n.length);
}
// RPM yang disimpan sebelum ada isian "Pertemuan ke-": nomornya dicari di Pemetaan Materi menurut topik tiap pertemuan.
function nomorDariPemetaan(d, semua) {
  const jml = Math.max(1, Math.min(MAKS_PERTEMUAN, Number(d.jumlah_pertemuan) || 1));
  const peta = saringPemetaan(semua, d.mapel, d.kelas);
  const rapi = function (t) { return String(t || '').replace(/^pertemuan\s*\d+\s*:\s*/i, '').trim().toLowerCase(); };
  const tersimpan = String(d.topik_pertemuan || '').split('\n').filter(Boolean);
  const hasil = [];
  for (let i = 1; i <= jml; i++) {
    const topik = rapi(tersimpan[i - 1] || parsePertemuanRpm(d['pertemuan_' + i]).materi || (jml === 1 ? d.topik : ''));
    const cocok = topik ? peta.filter(function (r) { return rapi(r.topik) === topik; }) : [];
    const sebab = cocok.filter(function (r) { return r.bab === d.materi; });
    const r = sebab[0] || cocok[0];
    if (!r) return '';
    hasil.push(r.pertemuan);
  }
  return hasil.join(', ');
}

// Dokumen RPM lama (sebelum susunan baru) tetap bisa dibuka: isi lama dipindahkan ke bagian yang sepadan.
function migrasiRpmLama(d) {
  if (!d.jumlah_pertemuan) d.jumlah_pertemuan = '1';
  if (!d.topik) d.topik = d.materi || '';
  if (!d.pertemuan_1 && (d.langkah_pendahuluan || d.langkah_inti || d.langkah_penutup)) {
    const bagian = function (nama, t) { return t ? '== ' + nama + '\n' + String(t).split(/\r?\n/).map(function (x) { return x.replace(/^\s*[-•*]\s*/, ''); }).filter(Boolean).join('\n') : ''; };
    d.pertemuan_1 = ['Materi: ' + (d.materi || ''), bagian('Kegiatan Awal', d.langkah_pendahuluan), bagian('Kegiatan Inti', d.langkah_inti), bagian('Penutup', d.langkah_penutup)].filter(Boolean).join('\n');
  }
  if (!d.asesmen_diagnostik && d.asesmen_awal) d.asesmen_diagnostik = d.asesmen_awal;
  if (!d.asesmen_formatif && d.asesmen_proses) d.asesmen_formatif = d.asesmen_proses;
  if (!d.asesmen_sumatif && d.asesmen_akhir) d.asesmen_sumatif = d.asesmen_akhir;
  if (!d.dimensi_tabel && Array.isArray(d.dimensi) && d.dimensi.length) d.dimensi_tabel = d.dimensi.map(function (x) { return x + ' |  | '; }).join('\n');
  return isiLingkunganAwal(d);
}

function semuaIdRpm() {
  const ids = [];
  FORM_RPM.forEach(function (b) { b.isi.forEach(function (f) { if (f.tipe !== 'dimensi') ids.push(f.id); }); });
  return ids;
}

function htmlFieldRpm(f, nilai) {
  const id = 'f-' + f.id;
  const label = '<label for="' + id + '">' + esc(f.label) + (f.wajib ? ' <span style="color:var(--merah-600)" aria-hidden="true">*</span>' : '') + (f.opsional ? ' <span class="opsional">(opsional)</span>' : '') + '</label>';
  let kontrol;
  if (f.id === 'mapel') {
    kontrol = '<select class="pilih" id="' + id + '">' + htmlOpsiMapel(nilai) + '</select>';
  } else if (f.tipe === 'textarea') {
    kontrol = '<textarea class="textarea" id="' + id + '" rows="' + (f.baris || 4) + '" maxlength="' + (f.maks || 3000) + '">' + esc(nilai) + '</textarea>';
  } else if (f.tipe === 'select') {
    kontrol = '<select class="pilih" id="' + id + '"><option value="">Pilih</option>' +
      f.pilihan.map(function (p) { return '<option' + (p === nilai ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select>';
  } else if (f.tipe === 'centang') {
    const dipilih = String(nilai || '').split(/\s*,\s*/).filter(Boolean);
    kontrol = '<input type="hidden" id="' + id + '" value="' + esc(nilai) + '"><div style="display:flex;flex-wrap:wrap;gap:8px 20px;padding:4px 0">' +
      f.pilihan.map(function (p) {
        return '<label style="display:inline-flex;align-items:center;gap:6px;font-weight:500;cursor:pointer"><input type="checkbox" class="cek-' + f.id + '" value="' + esc(p) + '"' + (dipilih.indexOf(p) >= 0 ? ' checked' : '') + '> ' + esc(p) + '</label>';
      }).join('') + '</div>';
  } else if (f.tipe === 'date') {
    kontrol = '<input class="input" type="date" id="' + id + '" value="' + esc(nilai) + '">';
  } else {
    kontrol = '<input class="input" type="text" id="' + id + '" maxlength="400" value="' + esc(nilai) + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + (f.saran ? ' list="s-' + f.id + '"' : '') + ' autocomplete="off">' +
      (f.saran ? '<datalist id="s-' + f.id + '">' + f.saran.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' : '');
  }
  return '<div class="field ' + (f.penuh ? 'penuh' : '') + '" id="w-' + f.id + '">' + label + kontrol + (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '') +
    (f.aksiAi ? '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="' + f.aksiAi.id + '">' + ikon('sparkles') + ' ' + esc(f.aksiAi.label) + '</button></div>' : '') +
    '<p class="galat-field" id="g-' + f.id + '" hidden></p></div>';
}

function htmlFormRpm(d) {
  return FORM_RPM.map(function (b) {
    const isi = b.isi.map(function (f) { return htmlFieldRpm(f, d[f.id] || ''); }).join('');
    const bar = b.ai ? AI_BAR[b.ai] : null;
    const ai = bar ? '<div class="ai-bar"><button type="button" class="btn btn-garis btn-kecil" id="' + bar.id + '">' + ikon('sparkles') + ' ' + esc(bar.label) + '</button><span class="hint">' + esc(bar.hint) + '</span></div>' : '';
    return '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon(b.ikon) + '</div><div><h3>' + esc(b.judul) + '</h3><p>' + esc(b.ket) + '</p></div></div></div><div class="kartu-isi">' + ai + '<div class="form-grid">' + isi + '</div></div></section>';
  }).join('');
}

// ---------- Dokumen cetak ----------

function teksKeHtml(t) {
  const baris = String(t || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  if (!baris.length) return '<p class="kosong">-</p>';
  let h = '', daftar = false;
  baris.forEach(function (b) {
    const m = /^[-•*]\s+(.*)$/.exec(b);
    if (m) { if (!daftar) { h += '<ul>'; daftar = true; } h += '<li>' + esc(m[1]) + '</li>'; }
    else { if (daftar) { h += '</ul>'; daftar = false; } h += '<p>' + esc(b) + '</p>'; }
  });
  return h + (daftar ? '</ul>' : '');
}

function tanggalPanjang(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? Number(m[3]) + ' ' + BULAN_PANJANG[Number(m[2]) - 1] + ' ' + m[1] : '';
}

function hariIniIso() {
  const n = new Date();
  return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
}

const CSS_DOKUMEN = '@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.45;color:#000;background:#fff;margin:0 auto;max-width:210mm;padding:10mm}' +
  '@media print{body{padding:0}}h1{font-size:14pt;text-align:center;margin:12px 0 14px}h2{font-size:11.5pt;margin:16px 0 6px;padding:3px 8px;background:#e8eefc;border-left:4px solid #1e40af;page-break-after:avoid}h3{font-size:11pt;margin:10px 0 3px}' +
  'p{margin:0 0 4px}ul,ol{margin:2px 0 6px;padding-left:20px}.kosong{color:#666}table{border-collapse:collapse;width:100%}table.id td{border:1px solid #000;padding:4px 7px;vertical-align:top}table.id td.l{width:32%;font-weight:bold;background:#f3f4f6}' +
  'table.kop td{border:0;padding:0;vertical-align:middle}table.kop td.logo{width:90px}table.kop img{width:76px;height:76px;object-fit:contain}.kop .nama{font-size:15pt;font-weight:bold;text-transform:uppercase;text-align:center}.kop .alamat{font-size:10pt;text-align:center}' +
  'table.data tr{page-break-inside:avoid;break-inside:avoid}table.data thead{display:table-header-group}' +
  'hr.kop{border:0;border-top:3px double #000;margin:8px 0}table.ttd td{border:0;width:50%;text-align:center;vertical-align:top;padding-top:14px}.ruang{height:62px}';

const CSS_RPM = '@page{size:A4;margin:15mm 12mm 12mm 15mm}*{box-sizing:border-box}body{font-family:"Times New Roman",Times,serif;font-size:12pt;line-height:1.3;color:#000;background:#fff;margin:0 auto;max-width:210mm;padding:8mm}' +
  // Tabel pengalaman belajar. Sel hanya punya garis tegak; garis mendatar digambar oleh isi sel (.g),
  // karena gabungan garis titik-titik dan garis utuh pada satu sel membuat garis tegak hilang di sebagian Chrome.
  'table.b.keg th{background:#d1d1d1;vertical-align:middle;border-top:1px solid #000;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  'table.b.keg tbody td{padding:0;border-bottom:0}.g{border-top:1px dotted #000;padding:2px 6px;min-height:1.3em}.g.utuh{border-top-style:solid}.keg tbody tr:first-child .g{border-top:0}' +
  'table.b.keg tfoot{display:table-footer-group}table.b.keg tfoot td{height:0;padding:0;line-height:0;font-size:0;border:0;border-top:1px solid #000}' +
  'hr.batas{border:0;border-top:2px solid #000;margin:8px 0 10px}.judul{break-after:avoid;page-break-after:avoid}li{break-inside:avoid}' +
  '.integrasi{background:#e5e7eb;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
  '@media print{body{padding:0}}h1{font-size:12pt;text-align:center;margin:0 0 10px;font-weight:bold}h2{font-size:12pt;margin:14px 0 6px;font-weight:bold;page-break-after:avoid}h3{font-size:12pt;margin:10px 0 4px;font-weight:bold;page-break-after:avoid;break-after:avoid}p.materi{page-break-after:avoid;break-after:avoid}' +
  'p{margin:0 0 4px}ul,ol{margin:2px 0 6px;padding-left:22px}li{margin-bottom:2px}.kosong{color:#555}table{border-collapse:collapse;width:100%}' +
  'table.b{width:calc(100% - 2px);border-collapse:separate;border-spacing:0;margin-bottom:6px}table.b td,table.b th{border:0;border-right:1px solid #000;border-bottom:1px solid #000;padding:4px 6px;vertical-align:top;text-align:left}table.b td:first-child,table.b th:first-child{border-left:1px solid #000}table.b thead th{border-top:1px solid #000}table.b th{text-align:center;font-weight:bold}table.b td.c{text-align:center}' +
  'table.b tr{page-break-inside:avoid;break-inside:avoid}table.b thead{display:table-header-group}p{orphans:2;widows:2}' +
  'table.kv td{border:0;padding:1px 4px 1px 0;vertical-align:top}table.kv td.l{width:26%}table.kv td.t{width:3%}table.kv{margin-bottom:6px}' +
  '.akhir{page-break-inside:avoid;break-inside:avoid}.fase{break-after:avoid}.lg{margin:0 0 3px;padding:1px 4px 1px 22px;text-indent:-22px}.fase{margin:6px 0 3px}table.ttd{margin-top:18px;page-break-inside:avoid}table.ttd td{border:0;width:50%;text-align:center;vertical-align:top;padding-top:6px}.ruang{height:62px}';

// Pecah teks satu pertemuan menjadi materi dan tahapan. Format: "Materi: ...", "== Tahap | waktu", "-- Fase ...", dan satu langkah per baris.
function parsePertemuanRpm(teks) {
  const r = { materi: '', tahap: [] };
  let cur = null;
  String(teks || '').split(/\r?\n/).forEach(function (mentah) {
    const s = mentah.trim();
    if (!s) return;
    let m;
    if (!cur && (m = /^materi\s*:\s*(.*)$/i.exec(s))) { r.materi = m[1].trim(); return; }
    if ((m = /^==\s*(.*?)\s*(?:\|\s*(.*))?$/.exec(s))) { cur = { nama: m[1] || 'Kegiatan', menit: (m[2] || '').trim(), baris: [] }; r.tahap.push(cur); return; }
    if (!cur) { cur = { nama: 'Kegiatan', menit: '', baris: [] }; r.tahap.push(cur); }
    if ((m = /^--\s*(.*)$/.exec(s))) { cur.baris.push({ fase: m[1].trim() }); return; }
    let k = s.replace(/^(\d+[.)]|[-•*])\s*/, '');
    let tag = '';
    const mt = /^\((memahami|mengaplikasikan|merefleksikan)\)\s*(.*)$/i.exec(k);
    if (mt) { tag = mt[1].charAt(0).toUpperCase() + mt[1].slice(1).toLowerCase(); k = mt[2]; }
    if (k) cur.baris.push({ tag: tag, k: k });
  });
  return r;
}

// Isi lama untuk modul lain (LKM, jurnal, media) diturunkan dari teks pertemuan agar tetap terbaca.
function turunanLamaRpm(o) {
  const h = { langkah_pendahuluan: [], langkah_inti: [], langkah_penutup: [], pengalaman_mengaplikasikan: [] };
  const n = Math.min(MAKS_PERTEMUAN, Number(o.jumlah_pertemuan) || 1);
  for (let i = 1; i <= n; i++) {
    const awalan = n > 1 ? 'P' + i + ': ' : '';
    parsePertemuanRpm(o['pertemuan_' + i]).tahap.forEach(function (t) {
      const sasaran = /awal|pendahuluan/i.test(t.nama) ? h.langkah_pendahuluan : /penutup/i.test(t.nama) ? h.langkah_penutup : h.langkah_inti;
      t.baris.forEach(function (b) {
        if (b.fase !== undefined) { sasaran.push(awalan + b.fase); return; }
        sasaran.push(awalan + b.k);
        if (b.tag === 'Mengaplikasikan') h.pengalaman_mengaplikasikan.push(awalan + b.k);
      });
    });
  }
  const hasil = {};
  Object.keys(h).forEach(function (k) { hasil[k] = h[k].map(function (x) { return '- ' + x; }).join('\n').slice(0, 2500); });
  return hasil;
}

function htmlDokumenRpm(d, s) {
  s = s || {};
  const v = function (x) { return esc(String(x || '').trim() || '-'); };
  const kosong = '<p class="kosong">-</p>';
  const barisDari = function (t) { return String(t || '').split(/\r?\n/).map(function (x) { return x.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim(); }).filter(Boolean); };
  const ol = function (t) { const a = barisDari(t); return a.length ? '<ol>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : kosong; };
  const bagian = function (judul, isi) { return '<h2>' + esc(judul) + '</h2>' + isi; };
  const kv = function (l, x) { return '<tr><td class="l">' + esc(l) + '</td><td class="t">:</td><td>' + v(x) + '</td></tr>'; };
  const fase = d.fase || FASE_DARI_KELAS[d.kelas] || '';
  const tgl = tanggalPanjang(d.tanggal_dokumen) || tanggalPanjang(hariIniIso());
  const jml = Math.max(1, Math.min(MAKS_PERTEMUAN, Number(d.jumlah_pertemuan) || 1));
  const jp = (/(\d+)\s*JP/i.exec(d.alokasi_waktu || '') || [])[1];

  // Tabel dengan baris "kolom | kolom | kolom".
  const tabel3 = function (t) {
    const baris = String(t || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { return x.split('|').map(function (c) { return c.trim(); }); });
    if (!baris.length) return kosong;
    return '<table class="b"><thead><tr><th style="width:26%">Dimensi</th><th style="width:34%">Elemen yang Dikembangkan</th><th>Contoh Perilaku</th></tr></thead><tbody>' +
      baris.map(function (c) { return '<tr><td>' + v(c[0]) + '</td><td>' + v(c[1]) + '</td><td>' + v(c[2]) + '</td></tr>'; }).join('') + '</tbody></table>';
  };
  const rubrik = function (t) {
    const baris = String(t || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!baris.length) return '';
    return '<p><b>Rubrik Penilaian</b></p><table class="b"><thead><tr><th style="width:12%">Skor</th><th>Kriteria</th></tr></thead><tbody>' + baris.map(function (x) {
      const i = x.indexOf('|');
      return '<tr><td class="c"><b>' + esc(i > 0 ? x.slice(0, i).trim() : '') + '</b></td><td>' + esc(i > 0 ? x.slice(i + 1).trim() : x) + '</td></tr>';
    }).join('') + '</tbody></table>';
  };

  const kemitraan = function (t) {
    const a = barisDari(t);
    if (!a.length) return esc('-');
    return a.map(function (x) {
      const i = x.indexOf(':');
      return i > 0 && i < 80 ? '<p><b>' + esc(x.slice(0, i).trim()) + ':</b> ' + esc(x.slice(i + 1).trim()) + '</p>' : '<p>' + esc(x) + '</p>';
    }).join('');
  };
  const tp = barisDari(d.tp);
  const dl = [['Meaningful Learning', d.dl_meaningful], ['Joyful Learning', d.dl_joyful], ['Mindful Learning', d.dl_mindful]].filter(function (x) { return String(x[1] || '').trim(); });
  const pendekatan = dl.length ? dl.map(function (x) { return '<p><b>' + esc(x[0]) + '</b><br>' + esc(x[1]) + '</p>'; }).join('') : v(d.pendekatan);
  const baris = function (l, isi) { return '<tr><td style="width:24%"><b>' + esc(l) + '</b></td><td>' + isi + '</td></tr>'; };

  const pertemuan = function (no) {
    const p = parsePertemuanRpm(d['pertemuan_' + no]);
    if (no > 1 && !p.tahap.length && !p.materi) return '';
    let n = 0;
    // Tiap langkah menjadi satu baris tabel yang tidak terbelah antar halaman; nama tahap dan waktu hanya ditulis pada baris pertama tahap itu.
    const rows = p.tahap.map(function (t) {
      const perwakilan = labelTahap(t);
      const sel = function (isi, awal, tengah) { return '<td' + (tengah ? ' class="c"' : '') + '><div class="g' + (awal ? ' utuh' : '') + '">' + isi + '</div></td>'; };
      if (!t.baris.length) return '<tr>' + sel(esc(t.nama), true, true) + sel(kosong, true) + sel(esc(t.menit), true, true) + '</tr>';
      // Judul fase disatukan dengan langkah sesudahnya agar tidak tertinggal di dasar halaman.
      let judulFase = '';
      const gabung = [];
      t.baris.forEach(function (b, i) {
        if (b.fase !== undefined && i < t.baris.length - 1) { judulFase += '<p class="fase"><b>' + esc(b.fase) + '</b></p>'; return; }
        gabung.push({ b: b, judul: judulFase });
        judulFase = '';
      });
      return gabung.map(function (g, i) {
        const b = g.b;
        let isi;
        if (b.fase !== undefined) isi = '<p class="fase"><b>' + esc(b.fase) + '</b></p>';
        else {
          n++;
          const label = perwakilan.filter(function (x) { return x.baris === b; }).map(function (x) { return '<b>(' + esc(x.tag) + ')</b> '; }).join('');
          const teks = miringIntegrasi(b.k).replace(/^(Refleksi|Evaluasi|Tindak Lanjut)\s*:/i, '<b>$&</b>');
          isi = '<p class="lg' + (POLA_INTEGRASI.test(b.k) ? ' integrasi' : '') + '">' + n + '.&nbsp;&nbsp;' + label + teks + '</p>';
        }
        isi = g.judul + isi;
        return '<tr>' + sel(i === 0 ? esc(t.nama) : '', i === 0, true) + sel(isi, i === 0) + sel(i === 0 ? esc(t.menit) : '', i === 0, true) + '</tr>';
      }).join('');
    }).join('');
    return '<h3>Pertemuan ' + nomorPertemuanRpm(d, no) + (jp ? ' (' + esc(jp) + ' JP)' : '') + '</h3>' + (p.materi ? '<p class="materi"><b>Materi: ' + esc(p.materi.replace(/^pertemuan\s*\d+\s*:\s*/i, '')) + '</b></p>' : '') +
      '<table class="b keg"><thead><tr><th style="width:18.8%">Tahapan</th><th>Aktivitas Belajar</th><th style="width:13.6%">Alokasi Waktu</th></tr></thead><tbody>' + (rows || '<tr><td colspan="3">-</td></tr>') + '</tbody><tfoot><tr><td></td><td></td><td></td></tr></tfoot></table>';
  };
  let semuaPertemuan = '';
  for (let i = 1; i <= jml; i++) semuaPertemuan += pertemuan(i);

  const nip = function (x) { return 'NIP. ' + (String(x || '').trim() ? esc(String(x).trim()) : '-'); };
  const nama = function (x) {
    const t = String(x || '').trim();
    const k = t.indexOf(',');   // hanya nama yang huruf besar; gelar (S.Pd., dst.) dibiarkan
    return '<b><u>' + esc(t ? (k > 0 ? t.slice(0, k).toUpperCase() + t.slice(k) : t.toUpperCase()) : '..............................') + '</u></b>';
  };

  const refGuru = barisDari(d.refleksi_guru);
  const butir = function (x) { return '<li>' + esc(x) + '</li>'; };

  const identitas = '<table class="kv">' + kv('Nama Penyusun', s.nama_guru) + kv('Satuan Pendidikan', s.nama_sekolah) + kv('Mata Pelajaran', d.mapel) +
    kv('Kelas/Fase', d.kelas ? (KELAS_ROMAWI[d.kelas] || d.kelas) + (fase ? ' / ' + fase : '') : '') + kv('Bab/Materi', d.materi) + kv('Topik Pembelajaran', d.topik) + kv('Alokasi Waktu', d.alokasi_waktu) + '</table>';

  const body = '<h1>RENCANA PEMBELAJARAN MENDALAM (RPM)</h1>' + identitas + '<hr class="batas">' +
    bagian('A. IDENTIFIKASI MURID', '<table class="b"><thead><tr><th style="width:24%">Kategori</th><th>Deskripsi</th></tr></thead><tbody>' +
      '<tr><td><b>Pengetahuan Awal</b></td><td>' + v(d.identifikasi_pengetahuan) + '</td></tr>' +
      '<tr><td><b>Minat</b></td><td>' + v(d.identifikasi_minat) + '</td></tr>' +
      '<tr><td><b>Kebutuhan Belajar</b></td><td>' + v(d.identifikasi_kebutuhan) + '</td></tr></tbody></table>') +
    bagian('B. MATERI PEMBELAJARAN', ol(d.materi_rinci)) +
    bagian('C. DIMENSI PROFIL LULUSAN', tabel3(d.dimensi_tabel)) +
    bagian('D. DESAIN PEMBELAJARAN', '<table class="b"><thead><tr><th style="width:24%">Komponen</th><th>Deskripsi</th></tr></thead><tbody>' +
      baris('Capaian Pembelajaran', v(d.cp)) + baris('Lintas Disiplin Ilmu', v(d.lintas_disiplin)) +
      baris('Tujuan Pembelajaran', tp.length ? '<ol>' + tp.map(function (x) { return '<li>' + miringIntegrasi(x) + '</li>'; }).join('') + '</ol>' : '-') +
      baris('Model Pembelajaran', v(d.model)) + baris('Pendekatan Deep Learning', pendekatan) + baris('Metode & Strategi', v(gabungMetode(d))) +
      baris('Kemitraan Pembelajaran', kemitraan(d.kemitraan)) + baris('Lingkungan Belajar', kemitraan(d.rincian_ruang_belajar)) + baris('Pemanfaatan Digital', v(d.digital)) + '</tbody></table>') +
    bagian('E. PENGALAMAN PEMBELAJARAN', semuaPertemuan) +
    bagian('F. ASESMEN', '<p><b>1. Asesmen Diagnostik</b></p>' + teksKeHtml(d.asesmen_diagnostik) +
      '<p><b>2. Asesmen Formatif</b></p>' + teksKeHtml(d.asesmen_formatif) + rubrik(d.rubrik_formatif) +
      '<p><b>3. Asesmen Sumatif</b></p>' + teksKeHtml(d.asesmen_sumatif)) +
    bagian('G. PENGAYAAN DAN REMEDIAL', '<p class="judul"><b>Pengayaan</b></p><p class="judul">Peserta didik yang telah mencapai ketuntasan diberikan kegiatan berikut.</p>' + ol(d.pengayaan) +
      '<p class="judul"><b>Remedial</b></p><p class="judul">Peserta didik yang belum mencapai ketuntasan memperoleh bimbingan melalui kegiatan berikut.</p>' + ol(d.remedial)) +
    bagian('H. REFLEKSI', '<p class="judul"><b>Refleksi Peserta Didik</b></p>' + ol(d.refleksi_murid)) +
    // Tanda tangan tidak boleh sendirian: ia dibawa bersama butir refleksi guru yang terakhir.
    (refGuru.length > 1 ? '<p class="judul"><b>Refleksi Guru</b></p><ol>' + refGuru.slice(0, -1).map(butir).join('') + '</ol>' : '') +
    '<div class="akhir">' + (refGuru.length > 1 ? '<ol start="' + refGuru.length + '">' + butir(refGuru[refGuru.length - 1]) + '</ol>' : '<p><b>Refleksi Guru</b></p>' + ol(d.refleksi_guru)) +
    '<table class="ttd"><tr><td>Mengetahui,<br>Kepala ' + esc(s.nama_sekolah || '') + '<div class="ruang"></div>' + nama(s.kepala_sekolah) + '<br>' + nip(s.nip_kepala) + '</td>' +
    '<td>' + esc(s.kota_dokumen ? s.kota_dokumen + ', ' : '') + esc(tgl) + '<br>Guru ' + (d.kelas ? 'Kelas ' + esc(String(KELAS_ROMAWI[d.kelas] || d.kelas).split(' ')[0]) : 'Mata Pelajaran') +
    '<div class="ruang"></div>' + nama(s.nama_guru) + '<br>' + nip(s.nip) + '</td></tr></table></div>';

  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>RPM ' + esc(d.mapel || '') + '</title><style>' + CSS_RPM + '</style></head><body>' + body + '</body></html>';
}

// ---------- Editor ----------

async function editorRpm(root, param) {
  let id = param === 'baru' ? '' : param;
  let d = {};
  let dirty = false;
  const s = Aplikasi.pengaturan || {};

  if (id) {
    root.innerHTML = htmlSkeleton(5);
    try {
      const row = (await Api.ambil('get', { kategori: 'rpm', id: id })).data;
      let isi = {};
      try { isi = JSON.parse(row.data_json || '{}'); } catch (e) { isi = {}; }
      d = Object.assign({}, isi);
      KOLOM_RPM.forEach(function (k) { d[k] = row[k]; });
      migrasiRpmLama(d);
      pisahMetode(d);
    } catch (err) {
      root.innerHTML = '<div class="kartu">' + htmlGalat(err.message) + '<p style="text-align:center;padding-bottom:20px"><a class="btn btn-garis" href="#/rpm">Kembali ke daftar RPM</a></p></div>';
      return;
    }
  } else {
    d = { semester: s.semester || '', tahun_pelajaran: s.tahun_pelajaran || '', status: 'Draft', tanggal_dokumen: '', jumlah_pertemuan: '1' };
    isiLingkunganAwal(d);
  }

  root.innerHTML =
    '<div class="judul-halaman"><div><a href="#/rpm" class="kecil" style="text-decoration:none">← Daftar RPM</a><h1>' + (id ? 'Edit RPM' : 'Buat RPM baru') + '</h1>' +
    '<p>Isi bagian yang Anda ketahui. Bagian lain dapat dibantu AI, lalu diperiksa sebelum disimpan.</p></div>' +
    '<span class="chip" id="status-simpan">' + (id ? 'Tersimpan' : 'Belum disimpan') + '</span></div>' +
    '<div class="banner-tahap" id="info-ai" hidden><div class="titik">' + ikon('sparkles') + '</div><div><h4>Isi dari AI belum diperiksa</h4><p>Identifikasi murid hanya gambaran umum, sesuaikan dengan kelas Anda. Cocokkan CP dengan dokumen resmi, periksa kegiatan dan asesmen, lalu simpan.</p></div></div>' +
    '<form id="form-rpm" novalidate>' + htmlFormRpm(d) +
    '<section class="kartu bagian-form"><div class="kartu-kepala"><div class="kepala-judul"><div class="titik">' + ikon('flag') + '</div><div><h3>Status dokumen</h3><p>Dokumen Final harus memiliki CP, TP, tahun pelajaran, semester, dan pengalaman pembelajaran pertemuan 1.</p></div></div></div>' +
    '<div class="kartu-isi"><div class="form-grid"><div class="field"><label for="f-status">Status</label><select class="pilih" id="f-status"><option' + (d.status !== 'Final' ? ' selected' : '') + '>Draft</option><option' + (d.status === 'Final' ? ' selected' : '') + '>Final</option></select></div></div></div></section>' +
    '<div class="aksi-form">' +
    '<a class="btn btn-garis" href="#/rpm">Kembali</a>' +
    '<button type="button" class="btn btn-garis" id="b-pratinjau">' + ikon('eye') + ' Pratinjau</button>' +
    '<button type="button" class="btn btn-garis" id="b-cetak">' + ikon('printer') + ' Cetak</button>' +
    '<button type="button" class="btn btn-garis" id="b-pdf">' + ikon('file-down') + ' Unduh PDF</button>' +
    (id ? '<button type="button" class="btn btn-garis" id="b-lkm">' + ikon('clipboard-list') + ' Buat LKM</button><button type="button" class="btn btn-garis" id="b-media">' + ikon('presentation') + ' Buat Media</button><button type="button" class="btn btn-garis" id="b-asesmen">' + ikon('clipboard-check') + ' Buat Asesmen</button><button type="button" class="btn btn-garis" id="b-jurnal">' + ikon('notebook-pen') + ' Buat Jurnal</button><button type="button" class="btn btn-garis" id="b-gandakan">' + ikon('copy') + ' Gandakan</button><button type="button" class="btn btn-garis" id="b-hapus" style="color:var(--merah-700)">' + ikon('trash-2') + ' Hapus</button>' : '') +
    '<button type="submit" class="btn btn-utama" id="b-simpan">' + ikon('save') + ' Simpan</button></div></form>';
  muatIkon();

  const $f = function (k) { return root.querySelector('#f-' + k); };
  const ids = semuaIdRpm();
  root.querySelector('#form-rpm').addEventListener('change', function (e) {
    ['mitra', 'metode', 'lingkungan'].forEach(function (k) {
      if (!e.target.classList || !e.target.classList.contains('cek-' + k)) return;
      $f(k).value = Array.prototype.map.call(root.querySelectorAll('.cek-' + k + ':checked'), function (x) { return x.value; }).join(', ');
      if (k === 'lingkungan') $f('rincian_ruang_belajar').value = rincianLingkungan($f(k).value, $f('rincian_ruang_belajar').value);
    });
  });

  function ambilNilai() {
    const o = {};
    ids.forEach(function (k) { o[k] = $f(k).value.trim(); });
    o.status = $f('status').value;
    return o;
  }
  function tampilGalat(peta) {
    ids.forEach(function (k) {
      const g = root.querySelector('#g-' + k);
      if (g) { g.textContent = peta[k] || ''; g.hidden = !peta[k]; }
      $f(k).setAttribute('aria-invalid', peta[k] ? 'true' : 'false');
    });
  }
  function validasi(o) {
    const g = {};
    if (!o.mapel) g.mapel = 'Mata pelajaran wajib diisi.';
    if (!o.kelas) g.kelas = 'Pilih kelas.';
    if (!o.materi) g.materi = 'Bab/Materi wajib diisi.';
    if (!o.topik) g.topik = 'Topik wajib diisi.';
    const tp = /^(\d{4})\/(\d{4})$/.exec(o.tahun_pelajaran);
    if (o.tahun_pelajaran && (!tp || Number(tp[2]) !== Number(tp[1]) + 1)) g.tahun_pelajaran = 'Gunakan format 2026/2027.';
    if (o.status === 'Final') {
      if (!o.cp) g.cp = 'CP wajib diisi untuk dokumen Final.';
      if (!o.tp) g.tp = 'TP wajib diisi untuk dokumen Final.';
      if (!o.pertemuan_1) g.pertemuan_1 = 'Pengalaman pembelajaran pertemuan 1 wajib diisi untuk dokumen Final.';
      if (!o.tahun_pelajaran) g.tahun_pelajaran = 'Tahun pelajaran wajib diisi untuk dokumen Final.';
      if (!o.semester) g.semester = 'Pilih semester untuk dokumen Final.';
    }
    return g;
  }
  function tandaiUbah() {
    dirty = true;
    const c = root.querySelector('#status-simpan');
    c.textContent = 'Belum disimpan'; c.classList.add('kuning');
  }
  function tandaiTersimpan() {
    dirty = false;
    const c = root.querySelector('#status-simpan');
    c.textContent = 'Tersimpan'; c.classList.remove('kuning');
  }
  Aplikasi.tahan = function () { return dirty; };
  root.querySelector('#form-rpm').addEventListener('input', tandaiUbah);
  root.querySelector('#form-rpm').addEventListener('change', tandaiUbah);
  $f('kelas').addEventListener('change', function () {
    if (!$f('fase').value || $f('fase').dataset.otomatis === '1') { $f('fase').value = FASE_DARI_KELAS[$f('kelas').value] || ''; $f('fase').dataset.otomatis = '1'; }
  });
  $f('fase').addEventListener('change', function () { delete $f('fase').dataset.otomatis; });
  if (!d.fase && d.kelas) $f('fase').value = FASE_DARI_KELAS[d.kelas] || '';
  function aturPertemuan() {
    const n = Math.min(MAKS_PERTEMUAN, Number($f('jumlah_pertemuan').value) || 1);
    for (let i = 1; i <= MAKS_PERTEMUAN; i++) {
      const w = root.querySelector('#w-pertemuan_' + i);
      w.style.display = i <= n ? '' : 'none';
      w.querySelector('label').textContent = 'Pertemuan ' + nomorPertemuanRpm({ nomor_pertemuan: $f('nomor_pertemuan').value }, i);
    }
  }
  $f('nomor_pertemuan').addEventListener('input', aturPertemuan);
  $f('jumlah_pertemuan').addEventListener('change', aturPertemuan);
  if (!$f('jumlah_pertemuan').value) $f('jumlah_pertemuan').value = '1';
  aturPertemuan();

  const kotakSaran = document.createElement('div');
  kotakSaran.id = 'saran-integrasi';
  kotakSaran.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:4px';
  root.querySelector('#w-integrasi').appendChild(kotakSaran);
  function tampilSaran() {
    const topik = $f('topik').value.trim();
    const saran = topik ? saranIntegrasi(topik, $f('materi').value) : [];
    kotakSaran.innerHTML = !topik ? '' : saran.length
      ? '<span class="hint">Saran untuk topik ini:</span>' + saran.map(function (x) { return '<button type="button" class="btn btn-garis btn-kecil" data-integrasi="' + x + '">' + x + '</button>'; }).join('')
      : '<span class="hint">Belum ada saran yang cocok untuk topik ini. Pilih sendiri atau "Tidak Ada".</span>';
  }
  kotakSaran.addEventListener('click', function (e) {
    const t = e.target.closest('[data-integrasi]');
    if (!t) return;
    $f('integrasi').value = t.getAttribute('data-integrasi');
    tandaiUbah();
  });
  ['topik', 'materi'].forEach(function (k) { $f(k).addEventListener('input', tampilSaran); });
  tampilSaran();

  // ---------- Acuan dari Pemetaan Materi (boleh dipakai, boleh diisi sendiri) ----------
  let topikPeta = String(d.topik_pertemuan || '').split('\n').filter(Boolean);
  const kotakPeta = document.createElement('div');
  kotakPeta.className = 'field penuh';
  kotakPeta.id = 'w-peta';
  root.querySelector('#w-materi').before(kotakPeta);
  let semuaPeta = null, galatPeta = '';
  const cocokPeta = function () { return semuaPeta ? saringPemetaan(semuaPeta, $f('mapel').value, $f('kelas').value) : []; };
  function tampilPeta() {
    const baris = cocokPeta();
    const bab = baris.map(function (r) { return r.bab; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    kotakPeta.innerHTML = '<label for="peta-bab">Ambil dari Pemetaan Materi <span class="opsional">(opsional)</span></label>' + (bab.length
      ? '<select class="pilih" id="peta-bab"><option value="">Isi sendiri, atau pilih BAB</option>' + bab.map(function (b) { return '<option>' + esc(b) + '</option>'; }).join('') + '</select><div id="peta-topik" style="display:flex;flex-direction:column;gap:4px;margin-top:6px"></div>'
      : '<p class="hint">' + esc(galatPeta || (semuaPeta ? 'Belum ada pemetaan untuk mata pelajaran dan kelas ini. Isi Bab/Materi dan Topik sendiri, atau buat di menu Pemetaan Materi.' : 'Memuat pemetaan...')) + '</p>');
  }
  kotakPeta.addEventListener('change', function (e) {
    e.stopPropagation();
    const pilihBab = kotakPeta.querySelector('#peta-bab');
    const daftar = cocokPeta().filter(function (r) { return r.bab === pilihBab.value; });
    if (e.target === pilihBab) {
      kotakPeta.querySelector('#peta-topik').innerHTML = daftar.length ? '<p class="hint">Centang 1 sampai ' + MAKS_PERTEMUAN + ' pertemuan untuk RPM ini.</p>' + daftar.map(function (r, i) {
        return '<label style="display:flex;gap:8px;align-items:flex-start;font-weight:500;cursor:pointer"><input type="checkbox" class="cek-peta" value="' + i + '"> <span>Pertemuan ' + esc(r.pertemuan) + ': ' + esc(r.topik) + (r.jp ? ' (' + esc(r.jp) + ' JP)' : '') + '</span></label>';
      }).join('') : '';
      return;
    }
    const pilih = Array.prototype.map.call(kotakPeta.querySelectorAll('.cek-peta:checked'), function (c) { return daftar[c.value]; });
    if (pilih.length > MAKS_PERTEMUAN) { e.target.checked = false; toast('Satu RPM maksimal ' + MAKS_PERTEMUAN + ' pertemuan.', 'galat'); return; }
    if (!pilih.length) return;
    topikPeta = pilih.map(function (r) { return r.topik; });
    $f('materi').value = pilihBab.value;
    const jp = pilih.map(function (r) { return Number(r.jp) || 0; }).filter(Boolean);
    if (jp.length) {
      $f('alokasi_waktu').value = alokasiDariJp(jp[0]);
      $f('alokasi_waktu').dispatchEvent(new Event('input', { bubbles: true }));
      if (jp.some(function (x) { return x !== jp[0]; })) toast('JP tiap pertemuan berbeda. RPM memakai ' + jp[0] + ' JP; pisahkan RPM bila perlu.', 'info');
    }
    $f('topik').value = topikPeta.filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ').slice(0, 400);
    $f('jumlah_pertemuan').value = String(pilih.length);
    $f('nomor_pertemuan').value = pilih.map(function (r) { return r.pertemuan; }).join(', ');
    aturPertemuan();
    topikPeta.forEach(function (t, i) { setMateriPertemuan(i + 1, t); });
    tampilSaran();
    tandaiUbah();
  });
  $f('mapel').addEventListener('input', tampilPeta);
  $f('kelas').addEventListener('change', tampilPeta);
  $f('topik').addEventListener('input', function () { topikPeta = []; });
  tampilPeta();
  muatPemetaan().then(function (x) {
    semuaPeta = x;
    const nomor = id && !$f('nomor_pertemuan').value ? nomorDariPemetaan(d, x) : '';
    if (nomor) { $f('nomor_pertemuan').value = nomor; aturPertemuan(); if (nomor !== '1') tandaiUbah(); }
  }, function (err) { galatPeta = 'Pemetaan belum bisa dimuat: ' + err.message; }).then(tampilPeta);

  async function simpan() {
    const o = ambilNilai();
    const g = validasi(o);
    tampilGalat(g);
    if (Object.keys(g).length) {
      toast('Periksa kembali isian yang ditandai.', 'galat');
      const pertama = root.querySelector('[aria-invalid="true"]');
      if (pertama) { pertama.scrollIntoView({ block: 'center' }); pertama.focus(); }
      return false;
    }
    if (!o.judul) { o.judul = ('RPM ' + o.mapel + ' Kelas ' + o.kelas + ' - ' + o.topik).slice(0, 200); $f('judul').value = o.judul; }
    if (!o.fase) { o.fase = FASE_DARI_KELAS[o.kelas] || ''; $f('fase').value = o.fase; }
    const isi = Object.assign({ versi: 2 }, o, turunanLamaRpm(o));
    if (topikPeta.length) isi.topik_pertemuan = topikPeta.join('\n');
    isi.metode = gabungMetode(o);   // modul lain (LKM, jurnal) membaca metode lengkap
    if (o.dl_meaningful || o.dl_joyful || o.dl_mindful) isi.pendekatan = 'Pembelajaran mendalam (bermakna, menggembirakan, berkesadaran)';
    KOLOM_RPM.forEach(function (k) { delete isi[k]; });
    const json = JSON.stringify(isi);
    if (json.length > 48000) { toast('Isi RPM terlalu panjang untuk disimpan. Ringkas beberapa bagian.', 'galat'); return false; }
    const data = { data_json: json };
    KOLOM_RPM.forEach(function (k) { data[k] = o[k]; });
    const tombol = root.querySelector('#b-simpan');
    tombol.disabled = true;
    try {
      let h;
      if (!id) {
        h = await Api.ambil('create', { kategori: 'rpm', data: data });
        id = h.data.id;
        history.replaceState(null, '', '#/rpm/' + encodeURIComponent(id));
        Aplikasi.hashSaatIni = location.hash;
      } else {
        h = await Api.ambil('update', { kategori: 'rpm', id: id, data: data });
      }
      tandaiTersimpan();
      toast(h.pesan, 'sukses');
      return true;
    } catch (err) {
      toast(err.message, 'galat');
      return false;
    } finally {
      tombol.disabled = false;
    }
  }

  function peringatIdentitas() {
    const p = Aplikasi.pengaturan || {};
    if (!p.nama_guru || !p.nama_sekolah) toast('Lengkapi identitas guru dan sekolah di Pengaturan agar identitas dan tanda tangan terisi.', 'info');
  }
  const htmlSaatIni = function () { return htmlDokumenRpm(ambilNilai(), Aplikasi.pengaturan); };

  root.querySelector('#form-rpm').addEventListener('submit', function (e) { e.preventDefault(); simpan(); });
  root.querySelector('#b-pratinjau').addEventListener('click', function () { peringatIdentitas(); pratinjauDokumen('Pratinjau RPM', htmlSaatIni()); });
  root.querySelector('#b-cetak').addEventListener('click', function () { peringatIdentitas(); cetakHtml(htmlSaatIni()); });
  root.querySelector('#b-pdf').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    if (dirty || !id) { if (!(await simpan())) return; }
    peringatIdentitas();
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('pdfDokumen', { kategori: 'rpm', id: id, html: htmlSaatIni() }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      unduhBase64(h.data.nama, h.data.base64);
      toast('PDF diunduh dan disimpan di Google Drive.', 'sukses');
    });
  });
  if (id) {
    [['b-lkm', 'lkm'], ['b-media', 'media'], ['b-asesmen', 'asesmen'], ['b-jurnal', 'jurnal']].forEach(function (p) {
      root.querySelector('#' + p[0]).addEventListener('click', async function () {
        if ((dirty || !id) && !(await simpan())) return;
        dirty = false;
        location.hash = '#/' + p[1] + '/baru/' + encodeURIComponent(id);
      });
    });
    root.querySelector('#b-gandakan').addEventListener('click', async function (e) {
      const tombol = e.currentTarget;
      if (dirty && !(await simpan())) return;
      await denganLoading(tombol, async function () {
        try {
          const h = await Api.ambil('duplicate', { kategori: 'rpm', id: id });
          toast(h.pesan, 'sukses');
          dirty = false;
          location.hash = '#/rpm/' + encodeURIComponent(h.data.id);
        } catch (err) { toast(err.message, 'galat'); }
      });
    });
    root.querySelector('#b-hapus').addEventListener('click', async function () {
      if (await hapusDenganKonfirmasi('rpm', id, $f('judul').value || 'RPM ini')) { dirty = false; location.hash = '#/rpm'; }
    });
  }

  // ---------- AI ----------
  function masukanAi(o) {
    const m = {};
    KUNCI_AI_RPM.forEach(function (k) { m[k] = o[k]; });
    m.metode = gabungMetode(o);
    m.materi = topikPeta.length > 1 && topikPeta.length === jumlahPertemuan(o)
      ? topikPeta.map(function (t, i) { return 'Pertemuan ' + (i + 1) + ': ' + t; }).join('; ') : o.topik;   // Bab/Materi hanya identitas; pembelajaran mengacu pada topik
    return m;
  }
  function wajibDasar(o) {
    const g = {};
    if (!o.mapel) g.mapel = 'Isi mata pelajaran terlebih dahulu.';
    if (!o.kelas) g.kelas = 'Pilih kelas terlebih dahulu.';
    if (!o.topik) g.topik = 'Isi topik terlebih dahulu.';
    return g;
  }
  function setNilai(k, v) { $f(k).value = v; }
  // Mengisi atau memperbarui baris "Materi:" satu pertemuan tanpa menghapus kegiatan yang sudah ada.
  function setMateriPertemuan(no, materi) {
    const el = $f('pertemuan_' + no);
    if (!el) return;
    if (!/^==/m.test(el.value)) el.value = 'Materi: ' + materi;
    else el.value = /^materi\s*:/i.test(el.value) ? el.value.replace(/^.*$/m, function () { return 'Materi: ' + materi; }) : 'Materi: ' + materi + '\n' + el.value;
  }
  function jumlahPertemuan(o) { return Math.min(MAKS_PERTEMUAN, Number(o.jumlah_pertemuan) || 1); }
  function sudahAdaKegiatan(o) {
    for (let i = 1; i <= jumlahPertemuan(o); i++) if (/^==/m.test(o['pertemuan_' + i] || '')) return true;
    return false;
  }
  function selesaiAi(pesan) {
    root.querySelector('#info-ai').hidden = false;
    tandaiUbah();
    toast(pesan, 'sukses');
  }

  root.querySelector('#ai-dasar').addEventListener('click', async function (e) {
    const tombol = e.currentTarget; // e.currentTarget menjadi null setelah await, jadi disimpan dulu
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi mata pelajaran, kelas, dan topik terlebih dahulu.', 'galat'); return; }
    if (ID_DASAR.some(function (k) { return o[k]; }) && !(await konfirmasi({ judul: 'Ganti bagian dasar?', pesan: 'Isian bagian dasar yang sudah Anda tulis (kecuali CP) akan diganti dengan usulan AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const h = await Api.panggil('aiRpm', { tugas: 'dasar', masukan: masukanAi(o) }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      const x = h.data;
      ID_DASAR.forEach(function (k) { setNilai(k, k === 'materi_rinci' ? (x.materi_rinci || '') : (x[k] || '')); });
      if (x.cp_usulan && !o.cp) setNilai('cp', x.cp_usulan);
      if (x.model_usulan && !o.model) setNilai('model', x.model_usulan);
      if (x.metode_usulan && !gabungMetode(o)) {
        const u = pisahMetode({ metode: x.metode_usulan });
        setNilai('metode', u.metode);
        setNilai('metode_lain', u.metode_lain);
        root.querySelectorAll('.cek-metode').forEach(function (c) { c.checked = u.metode.split(', ').indexOf(c.value) >= 0; });
      }
      // Topik dari Pemetaan Materi tidak diganti oleh pembagian versi AI.
      const bagi = topikPeta.length === jumlahPertemuan(o) ? topikPeta : (x.pembagian_pertemuan || []);
      bagi.forEach(function (materi, i) { setMateriPertemuan(i + 1, materi); });
      selesaiAi('Usulan AI sudah masuk. Periksa dan edit sebelum menyimpan.');
    });
  });

  root.querySelector('#ai-kemitraan').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const g = wajibDasar(o);
    tampilGalat(g);
    if (Object.keys(g).length) { toast('Isi mata pelajaran, kelas, dan topik terlebih dahulu.', 'galat'); return; }
    if (o.kemitraan && !(await konfirmasi({ judul: 'Ganti deskripsi kemitraan?', pesan: 'Deskripsi kemitraan yang sudah Anda tulis akan diganti dengan usulan AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const m = masukanAi(o);
      m.tp = (o.tp || '').slice(0, 800);
      const h = await Api.panggil('aiRpm', { tugas: 'kemitraan', masukan: m }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      setNilai('kemitraan', h.data.kemitraan || '');
      selesaiAi('Deskripsi kemitraan sudah masuk. Periksa sebelum menyimpan.');
    });
  });

  root.querySelector('#ai-pengalaman').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const g = wajibDasar(o);
    if (!o.tp) g.tp = 'Isi atau susun Tujuan Pembelajaran terlebih dahulu.';
    if (!o.model) g.model = 'Isi model pembelajaran terlebih dahulu.';
    tampilGalat(g);
    if (Object.keys(g).length) { toast(g.tp || g.model || 'Isi mata pelajaran, kelas, dan topik terlebih dahulu.', 'galat'); return; }
    if (sudahAdaKegiatan(o) && !(await konfirmasi({ judul: 'Ganti pengalaman pembelajaran?', pesan: 'Kegiatan yang sudah Anda tulis pada pertemuan yang tampil akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    const n = jumlahPertemuan(o);
    await denganLoading(tombol, async function () {
      for (let i = 1; i <= n; i++) {
        const m = masukanAi(ambilNilai());
        m.pertemuan_ke = i;
        m.materi_pertemuan = parsePertemuanRpm($f('pertemuan_' + i).value).materi;
        const h = await Api.panggil('aiRpm', { tugas: 'pengalaman', masukan: m }, { timeout: 120000 });
        if (!h.ok) { toast('Pertemuan ' + i + ': ' + h.pesan, 'galat'); if (i > 1) { root.querySelector('#info-ai').hidden = false; tandaiUbah(); } return; }
        setNilai('pertemuan_' + i, h.data.teks);
        tandaiUbah();
        if (i < n) toast('Pertemuan ' + i + ' dari ' + n + ' selesai. Melanjutkan...', 'info');
      }
      selesaiAi('Draf pengalaman belajar sudah masuk. Periksa dan sesuaikan dengan kelas Anda.');
    });
  });

  root.querySelector('#ai-asesmen').addEventListener('click', async function (e) {
    const tombol = e.currentTarget;
    const o = ambilNilai();
    const g = wajibDasar(o);
    if (!o.tp) g.tp = 'Isi atau susun Tujuan Pembelajaran terlebih dahulu.';
    tampilGalat(g);
    if (Object.keys(g).length) { toast(g.tp || 'Isi mata pelajaran, kelas, dan topik terlebih dahulu.', 'galat'); return; }
    if (ID_ASESMEN.some(function (k) { return o[k]; }) && !(await konfirmasi({ judul: 'Ganti asesmen dan refleksi?', pesan: 'Bagian asesmen, pengayaan, remedial, dan refleksi yang sudah Anda tulis akan diganti dengan draf AI.', ya: 'Ganti' }))) return;
    await denganLoading(tombol, async function () {
      const m = masukanAi(o);
      m.kegiatan_ringkas = (o.pertemuan_1 || '').slice(0, 1400);
      const h = await Api.panggil('aiRpm', { tugas: 'asesmen', masukan: m }, { timeout: 120000 });
      if (!h.ok) { toast(h.pesan, 'galat'); return; }
      ID_ASESMEN.forEach(function (k) { setNilai(k, h.data[k] || ''); });
      selesaiAi('Draf asesmen dan refleksi sudah masuk. Periksa sebelum menyimpan.');
    });
  });
}

const daftarRpm = buatHalamanModul({
  kunci: 'rpm', judul: 'Generator RPM', baru: 'Buat RPM baru',
  deskripsi: 'Susun Rencana Pembelajaran Mendalam, periksa hasil AI, lalu cetak atau simpan sebagai PDF.'
});

Halaman.rpm = {
  judul: 'Generator RPM',
  render: function (root, param) {
    return param ? editorRpm(root, param) : daftarRpm.render(root);
  }
};
