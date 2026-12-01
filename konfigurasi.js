/* Kerangka LSGP · konfigurasi pintu. Alamat tetap di kode (RENCANA bagian 2); ganti alamat = versi kerangka baru.
   origin: daftar origin persis bingkai pintu (diukur saat uji). Kosong = cadangan pola Apps Script + cek event.source.
   siap: false = pintu tampil "Segera" dan tidak bisa dipilih. */
var LSGP_KERANGKA = {
  versi: 'K1.5',
  pintu: {
    ops: {
      nama: 'Ops lapangan',
      ket: 'Pengawas, wakil, Korlap, koordinator lapangan',
      url: 'https://script.google.com/macros/s/AKfycbyRhPZ7BWCxYsvgELDn3954WOOlnlujdEd5e0pRd24GQmd9L6i832xzgs3hOciIF98iMg/exec?app=shift&wadah=lsgp',
      origin: [],
      siap: true
    },
    bengkel: {
      nama: 'Bengkel',
      ket: 'Mekanik (Portal Mekanik)',
      url: 'https://script.google.com/macros/s/AKfycbzS6R1tdWtCja5ITUYgaftL4KS1OQNF2Z56p998pUQ8pADTfUZomMcKkxQxNAkqZ_tvRw/exec?app=mekanik',
      origin: [],
      siap: true    // MRO 1.18.0 (V95) ALLOWALL + pesan v1, diuji dari app.lsgp.co.id 1 Des; dinyalakan atas izin Dave "Boleh nyalakan"
    },
    korwil: {
      nama: 'Korwil',
      ket: 'Koordinator dan wakil koordinator wilayah',
      url: 'https://script.google.com/macros/s/AKfycbyRhPZ7BWCxYsvgELDn3954WOOlnlujdEd5e0pRd24GQmd9L6i832xzgs3hOciIF98iMg/exec?app=shift&wadah=lsgp&beranda=korwil',
      origin: [],
      siap: false,   // menunggu beranda korwil di Ops (T7) dan tiket di Izin/BA04 (T3)
      tiket: true    // hanya pintu ini yang boleh mengirim 'buka-tiket'
    }
  },
  // K1.2: tujuan 'buka-tiket'. Alamat dan kueri menu TETAP di sini; pintu hanya mengirim kata menu dan tiket.
  tujuan: {
    IZIN: {
      nama: 'Izin',
      url: 'https://script.google.com/macros/s/AKfycbyZgUxREKpdAEgv-tzL8dsT4Wl8-WVSX-X9iY9W6tRerjyuVsc6yP3hCvgZqbgPjVSd/exec',
      menu: { izin: 'hal=portal&menu=izin', resign: 'hal=portal&menu=resign' }
    },
    BA04: {
      nama: 'BA04',
      url: 'https://script.google.com/macros/s/AKfycbzG6mZ0nTlGPHPwPwsH3dojlW-QIOILkcPl1nrQgMN_CP6AILgewwzgiPgmA8ppsIVeSA/exec',   // bentuk tanpa domain; dicek T3 saat ALLOWALL + tiket
      menu: { kasus: 'hal=case&saring=perlu', lapor: 'page=lapor' }
    }
  },
  tungguSiapMs: 12000
};
