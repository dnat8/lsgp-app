/* Kerangka LSGP · layar Pilih pintu, bingkai pintu, layar Menunggu sinyal.
   Kerangka TIDAK melihat PIN, token, atau isian. Yang disimpan di HP hanya:
   lsgp-pintu ('ops'|'bengkel'|'korwil') dan lsgp-antrean-<pintu> (bilangan 0–999). RENCANA bagian 1. */
(function () {
  'use strict';
  var K = window.LSGP_KERANGKA, P = window.LSGP_PESAN;
  var KUNCI_PINTU = 'lsgp-pintu', AWALAN_ANTREAN = 'lsgp-antrean-';

  var el = {
    pilih: document.getElementById('pilih'),
    daftar: document.getElementById('daftar-pintu'),
    wadah: document.getElementById('wadah'),
    sinyal: document.getElementById('sinyal'),
    sinyalTeks: document.getElementById('sinyal-teks'),
    cobaLagi: document.getElementById('coba-lagi'),
    gantiPintu: document.getElementById('ganti-pintu'),
    lapis: document.getElementById('lapis'),
    lapisJudul: document.getElementById('lapis-judul'),
    kembali: document.getElementById('kembali'),
    pasang: document.getElementById('pasang'),
    versi: document.querySelectorAll('[data-versi]')
  };
  var aktif = null, bingkai = null, siap = false, pewaktu = null, bingkai2 = null, tawaranPasang = null;
  function tampilPasang() {
    var terpasang = false;
    try { terpasang = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { /* abaikan */ }
    if (el.pasang) el.pasang.hidden = !(tawaranPasang && !terpasang && !el.pilih.hidden);
  }

  // ---- penyimpanan (boleh gagal: mode privat / pratinjau) ----
  function baca(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function tulis(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
  function hapus(k) { try { window.localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  function pintuTersimpan() {
    var p = baca(KUNCI_PINTU);
    return p && K.pintu[p] && K.pintu[p].siap ? p : null;
  }
  function jumlahAntrean(p) {
    var n = Number(baca(AWALAN_ANTREAN + p));
    return Math.floor(n) === n && n >= 0 && n <= P.MAKS_JUMLAH ? n : 0;
  }

  function tampil(bagian) {
    el.pilih.hidden = bagian !== 'pilih';
    el.wadah.hidden = bagian !== 'pintu' && bagian !== 'sinyal';
    el.sinyal.hidden = bagian !== 'sinyal';
  }

  // ---- layar Pilih pintu ----
  function tampilPilih() {
    henti();
    aktif = null;
    el.daftar.textContent = '';
    Object.keys(K.pintu).forEach(function (k) {
      var d = K.pintu[k];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pintu';
      b.disabled = !d.siap;
      var j = document.createElement('span'); j.className = 'pintu-nama'; j.textContent = d.nama;
      var t = document.createElement('span'); t.className = 'pintu-ket'; t.textContent = d.siap ? d.ket : 'Segera';
      b.appendChild(j); b.appendChild(t);
      if (d.siap) b.addEventListener('click', function () { tulis(KUNCI_PINTU, k); muat(k); });
      el.daftar.appendChild(b);
    });
    tampil('pilih');
    tampilPasang();
  }

  // ---- bingkai pintu ----
  function henti() {
    tutupLapis();
    if (pewaktu) { clearTimeout(pewaktu); pewaktu = null; }
    if (bingkai) { bingkai.remove(); bingkai = null; }
    siap = false;
  }
  // K1.3: tombol/gerak Kembali HP (Android) membuka menu. Riwayat: [menu] -> [pintu]; Kembali = popstate -> menu.
  function tandaiRiwayat(k) {
    try {
      if (!history.state || !history.state.lsgpPintu) history.pushState({ lsgpPintu: k }, '', location.pathname);
      else history.replaceState({ lsgpPintu: k }, '', location.pathname);
    } catch (e) { /* abaikan */ }
  }
  function muat(k) {
    henti();
    aktif = k;
    tandaiRiwayat(k);
    if (!navigator.onLine) { tampilSinyal(); return; }
    bingkai = document.createElement('iframe');
    bingkai.className = 'bingkai';
    bingkai.title = K.pintu[k].nama;
    bingkai.setAttribute('referrerpolicy', 'strict-origin');   // no-referrer membuat location.ancestorOrigins pintu = "null" (Ops 2.8 memeriksanya)
    bingkai.setAttribute('allow', 'camera; geolocation');
    bingkai.src = K.pintu[k].url;
    el.wadah.insertBefore(bingkai, el.sinyal);
    tampil('pintu');
    pewaktu = setTimeout(function () {
      pewaktu = null;
      if (!siap && !navigator.onLine) tampilSinyal();   // ada sinyal = bingkai tetap tampil walau 'siap' tidak datang
    }, K.tungguSiapMs);
  }

  // ---- K1.2: lapis kedua (Izin/BA04 lewat tiket), di atas pintu yang tetap hidup di bawahnya ----
  // Pesan dari lapis kedua tidak pernah diterima: asalSah memeriksa sumber terhadap bingkai pintu, bukan bingkai2.
  function bukaLapis(url, judul) {
    tutupLapis();
    bingkai2 = document.createElement('iframe');
    bingkai2.className = 'bingkai2';
    bingkai2.title = judul;
    bingkai2.setAttribute('referrerpolicy', 'strict-origin');
    bingkai2.setAttribute('allow', 'camera; geolocation');
    bingkai2.src = url;
    el.lapisJudul.textContent = judul;
    el.lapis.appendChild(bingkai2);
    el.lapis.hidden = false;
  }
  function tutupLapis() {
    if (bingkai2) { bingkai2.remove(); bingkai2 = null; }
    if (el.lapis) el.lapis.hidden = true;
  }

  // ---- layar Menunggu sinyal ----
  function tampilSinyal() {
    var n = aktif ? jumlahAntrean(aktif) : 0;
    el.sinyalTeks.textContent = n > 0
      ? 'Ada ' + n + ' isian belum terkirim di HP ini. Isian aman dan terkirim otomatis begitu aplikasi terbuka dengan sinyal.'
      : 'Tidak ada isian yang menunggu di HP ini. Aplikasi terbuka begitu ada sinyal.';
    tampil('sinyal');
  }

  // ---- pesan dari pintu ----
  window.addEventListener('message', function (ev) {
    if (!aktif || !bingkai) return;
    var jenis = P.bentukSah(ev.data, aktif);
    if (!jenis) return;
    if (!P.asalSah(ev.origin, ev.source, K.pintu[aktif], bingkai.contentWindow)) return;
    switch (jenis) {
      case 'siap':
        siap = true;
        if (pewaktu) { clearTimeout(pewaktu); pewaktu = null; }
        if (!el.sinyal.hidden) tampil('pintu');
        break;
      case 'antrean':
        tulis(AWALAN_ANTREAN + aktif, String(ev.data.jumlah));
        break;
      case 'pilih-pintu':
        tampilPilih();
        break;
      case 'muat-ulang':
        muat(aktif);
        break;
      case 'buka-luar':
        window.open(ev.data.url, '_blank', 'noopener,noreferrer');
        break;
      case 'versi':
        break;   // diterima, diabaikan (diagnosa nanti)
      case 'buka-tiket':
        if (!K.pintu[aktif].tiket || !K.tujuan) break;   // hanya pintu bertanda tiket (Korwil)
        var t = K.tujuan[ev.data.tujuan];
        var u = P.alamatTiket(t, ev.data.menu, ev.data.tiket);
        if (u) bukaLapis(u, t.nama);
        break;
    }
  });

  // K1.4/K1.5: tombol "Pasang aplikasi" (Chrome Android). Hanya muncul bila browser menawarkan pemasangan
  // (belum terpasang, dibuka di tab biasa). Tawaran disimpan walau sedang di dalam pintu, lalu tombol
  // tampil setiap kali menu dibuka (K1.5). Sesudah terpasang atau dibuka dari ikon, tombol tidak pernah muncul.
  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();
    tawaranPasang = ev;
    tampilPasang();
  });
  el.pasang.addEventListener('click', function () {
    if (!tawaranPasang) return;
    var t = tawaranPasang; tawaranPasang = null;
    tampilPasang();
    try { t.prompt(); } catch (e) { /* abaikan */ }
  });
  window.addEventListener('appinstalled', function () { tawaranPasang = null; tampilPasang(); });

  window.addEventListener('popstate', function () {
    if (bingkai2) { tutupLapis(); tandaiRiwayat(aktif); return; }   // lapis kedua: Kembali menutup lapis dulu
    if (aktif) tampilPilih();
  });

  window.addEventListener('online', function () { if (aktif && !el.sinyal.hidden) muat(aktif); });
  el.cobaLagi.addEventListener('click', function () { if (aktif) muat(aktif); });
  el.gantiPintu.addEventListener('click', tampilPilih);
  el.kembali.addEventListener('click', tutupLapis);

  for (var i = 0; i < el.versi.length; i++) el.versi[i].textContent = K.versi;

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* kerangka tetap jalan tanpa SW */ });
  }

  // ---- mulai ----
  var cari = new URLSearchParams(location.search);
  var awal = cari.get('pilih') === '1' ? null : pintuTersimpan();
  if (!pintuTersimpan()) hapus(KUNCI_PINTU);   // pilihan lama yang tidak sah lagi (mis. pintu ditutup)
  if (awal) muat(awal); else tampilPilih();
})();
