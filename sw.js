/* Kerangka LSGP · service worker. Hanya menyimpan berkas kerangka di alamat sendiri.
   Permintaan ke script.google.com / googleusercontent.com TIDAK pernah disentuh atau disimpan. RENCANA bagian 1 dan 5.
   K1.1: hanya menjawab jalur berkas kerangka ini sendiri; jalur lain di lingkupnya (mis. /pramudi/) langsung ke jaringan. */
'use strict';
var VERSI = 'K1.6';
var AWALAN = 'lsgp-kerangka-';
var CACHE = AWALAN + VERSI;
var BERKAS = ['./', 'index.html', 'kerangka.css', 'kerangka.js', 'pesan.js', 'konfigurasi.js', 'manifest.webmanifest',
  'ikon/logo.svg', 'ikon/ikon-192.png', 'ikon/ikon-512.png', 'ikon/ikon-maskable-512.png'];
var LINGKUP = new URL(self.registration.scope).pathname;           // mis. '/'
var JALUR = BERKAS.map(function (b) { return new URL(b, self.registration.scope).pathname; });
var HALAMAN = [LINGKUP, LINGKUP + 'index.html'];

self.addEventListener('install', function (ev) {
  // K1.6: ambil langsung dari server (cache: 'reload'), bukan dari cache HTTP browser. Tanpa ini, versi baru
  // bisa tersimpan berisi berkas lama (GitHub Pages memberi max-age 600; temuan 1 Des: cache K1.5 berisi K1.4).
  ev.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(BERKAS.map(function (b) { return new Request(b, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf(AWALAN) === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // pintu dan pihak lain: langsung ke jaringan, tanpa cache
  if (req.mode === 'navigate') {
    if (HALAMAN.indexOf(url.pathname) === -1) return;   // halaman lain (mis. /pramudi/): bukan urusan kerangka ini
    ev.respondWith(caches.match('index.html').then(function (r) { return r || fetch(req); }));
    return;
  }
  if (JALUR.indexOf(url.pathname) === -1) return;
  ev.respondWith(caches.match(req, { ignoreSearch: true }).then(function (r) { return r || fetch(req); }));
});
