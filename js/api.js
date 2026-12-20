/* SMART TEACHER — komunikasi dengan backend Google Apps Script (fetch + JSON) */

const Api = {
  token: '',

  init: function () {
    try { this.token = sessionStorage.getItem('st_token') || ''; } catch (e) { this.token = ''; }
  },

  simpanToken: function (t) {
    this.token = t || '';
    try {
      if (t) sessionStorage.setItem('st_token', t); else sessionStorage.removeItem('st_token');
    } catch (e) { /* penyimpanan sesi tidak tersedia */ }
  },

  terkonfigurasi: function () {
    return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(CONFIG.GAS_URL);
  },

  // Mengembalikan objek { ok, data, pesan, kode } dan tidak pernah melempar error.
  panggil: async function (aksi, data, opsi) {
    if (!this.terkonfigurasi()) {
      return { ok: false, kode: 'BELUM_KONFIGURASI', pesan: 'URL backend belum diisi. Buka js/config.js lalu isi GAS_URL.' };
    }
    const kendali = new AbortController();
    const waktu = setTimeout(function () { kendali.abort(); }, (opsi && opsi.timeout) || CONFIG.TIMEOUT_MS);
    try {
      const res = await fetch(CONFIG.GAS_URL, {
        method: 'POST',
        // text/plain menghindari preflight CORS yang tidak didukung Google Apps Script
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: aksi, token: this.token, data: data || {} }),
        signal: kendali.signal
      });
      const hasil = await res.json();
      if (hasil && hasil.kode === 'SESI_HABIS') {
        this.simpanToken('');
        document.dispatchEvent(new CustomEvent('sesi-habis'));
      }
      return hasil;
    } catch (err) {
      return {
        ok: false, kode: 'JARINGAN',
        pesan: err && err.name === 'AbortError'
          ? 'Server terlalu lama merespons. Coba lagi sebentar lagi.'
          : 'Tidak dapat terhubung ke server. Periksa koneksi internet dan URL backend.'
      };
    } finally {
      clearTimeout(waktu);
    }
  },

  // Sama seperti panggil, tetapi melempar Error bila gagal.
  ambil: async function (aksi, data, opsi) {
    const h = await this.panggil(aksi, data, opsi);
    if (!h || !h.ok) {
      const e = new Error((h && h.pesan) || 'Terjadi kesalahan.');
      e.kode = h && h.kode;
      e.data = h && h.data;
      throw e;
    }
    return h;
  }
};
