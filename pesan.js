/* Kerangka LSGP · pemeriksa pesan pintu → kerangka (kontrak v1).
   Murni: tanpa DOM, tanpa penyimpanan. Dipakai kerangka.js dan uji node.
   RENCANA - Kerangka aplikasi LSGP (1 Des 2026) bagian 3. */
(function (root) {
  'use strict';

  // Kunci yang WAJIB ada, persis (tidak boleh kurang atau lebih), per jenis.
  var JENIS = {
    'siap':        ['jenis', 'lsgp', 'pintu'],
    'antrean':     ['jenis', 'jumlah', 'lsgp', 'pintu'],
    'pilih-pintu': ['jenis', 'lsgp'],
    'muat-ulang':  ['jenis', 'lsgp', 'pintu'],
    'buka-luar':   ['jenis', 'lsgp', 'pintu', 'url'],
    'versi':       ['jenis', 'lsgp', 'pintu', 'v']
  };
  var POLA_ORIGIN = /^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/;
  var HOST_LUAR = ['script.google.com', 'docs.google.com', 'lsgp.co.id', 'www.lsgp.co.id'];
  var MAKS_JUMLAH = 999, MAKS_URL = 2000, MAKS_V = 20, DALAM_BINGKAI = 3, MAKS_ANAK = 20;

  function urlLuarSah(u) {
    if (typeof u !== 'string' || !u || u.length > MAKS_URL) return false;
    var x;
    try { x = new URL(u); } catch (e) { return false; }
    return x.protocol === 'https:' && HOST_LUAR.indexOf(x.hostname) !== -1 &&
      !x.username && !x.password && x.port === '';
  }

  // Mengembalikan nama jenis bila bentuk pesan persis v1 untuk pintu aktif; selain itu null.
  function bentukSah(m, pintuAktif) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
    var proto = Object.getPrototypeOf(m);
    if (proto !== Object.prototype && proto !== null) return null;
    if (m.lsgp !== 1 || typeof m.jenis !== 'string' || !Object.prototype.hasOwnProperty.call(JENIS, m.jenis)) return null;
    if (Object.keys(m).sort().join(',') !== JENIS[m.jenis].join(',')) return null;
    if (Object.prototype.hasOwnProperty.call(m, 'pintu') && m.pintu !== pintuAktif) return null;
    switch (m.jenis) {
      case 'antrean':
        if (typeof m.jumlah !== 'number' || Math.floor(m.jumlah) !== m.jumlah || m.jumlah < 0 || m.jumlah > MAKS_JUMLAH) return null;
        break;
      case 'buka-luar':
        if (!urlLuarSah(m.url)) return null;
        break;
      case 'versi':
        if (typeof m.v !== 'string' || !m.v || m.v.length > MAKS_V || !/^[0-9A-Za-z.\-]+$/.test(m.v)) return null;
        break;
    }
    return m.jenis;
  }

  // true bila s adalah w atau bingkai di dalam w (sampai `dalam` tingkat). Bisa dibaca walau beda origin.
  function sumberDiDalam(s, w, dalam) {
    if (!s || !w) return false;
    if (s === w) return true;
    if (dalam <= 0) return false;
    var n;
    try { n = w.frames.length; } catch (e) { return false; }
    for (var i = 0; i < n && i < MAKS_ANAK; i++) {
      var f;
      try { f = w.frames[i]; } catch (e) { continue; }
      if (sumberDiDalam(s, f, dalam - 1)) return true;
    }
    return false;
  }

  // Asal sah: origin persis (bila pintu punya daftar origin) atau pola Apps Script (cadangan),
  // DAN pengirim harus bingkai di dalam iframe pintu milik kerangka ini.
  function asalSah(origin, sumber, pintu, bingkai) {
    if (!pintu || typeof origin !== 'string') return false;
    if (pintu.origin && pintu.origin.length) {
      if (pintu.origin.indexOf(origin) === -1) return false;
    } else if (!POLA_ORIGIN.test(origin)) {
      return false;
    }
    return sumberDiDalam(sumber, bingkai, DALAM_BINGKAI);
  }

  var api = { bentukSah: bentukSah, asalSah: asalSah, urlLuarSah: urlLuarSah, sumberDiDalam: sumberDiDalam,
    JENIS: JENIS, POLA_ORIGIN: POLA_ORIGIN, HOST_LUAR: HOST_LUAR, MAKS_JUMLAH: MAKS_JUMLAH };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LSGP_PESAN = api;
})(typeof self !== 'undefined' ? self : this);
