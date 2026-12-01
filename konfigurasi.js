/* Kerangka LSGP · konfigurasi pintu. Alamat tetap di kode (RENCANA bagian 2); ganti alamat = versi kerangka baru.
   origin: daftar origin persis bingkai pintu (diukur saat uji). Kosong = cadangan pola Apps Script + cek event.source.
   siap: false = pintu tampil "Segera" dan tidak bisa dipilih (Bengkel menunggu ALLOWALL di MRO, sesudah 6e). */
var LSGP_KERANGKA = {
  versi: 'K1.0',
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
      siap: false
    }
  },
  tungguSiapMs: 12000
};
