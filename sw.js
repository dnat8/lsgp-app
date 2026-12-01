/* Kerangka LSGP · service worker. Hanya menyimpan berkas kerangka di alamat sendiri.
   Permintaan ke script.google.com / googleusercontent.com TIDAK pernah disentuh atau disimpan. RENCANA bagian 1 dan 5. */
'use strict';
var VERSI = 'K1.0';
var CACHE = 'lsgp-kerangka-' + VERSI;
var BERKAS = ['./', 'index.html', 'kerangka.css', 'kerangka.js', 'pesan.js', 'konfigurasi.js', 'manifest.webmanifest',
  'ikon/logo.svg', 'ikon/ikon-192.png', 'ikon/ikon-512.png', 'ikon/ikon-maskable-512.png'];

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BERKAS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('lsgp-kerangka-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // pintu dan pihak lain: langsung ke jaringan, tanpa cache
  if (req.mode === 'navigate') {
    ev.respondWith(caches.match('index.html').then(function (r) { return r || fetch(req); }));
    return;
  }
  ev.respondWith(caches.match(req, { ignoreSearch: true }).then(function (r) { return r || fetch(req); }));
});
