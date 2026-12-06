# Mlijoan

Aplikasi PWA untuk warung sayur dan kebutuhan rumah tangga, dibangun menggunakan HTML, CSS, dan JavaScript tanpa proses build.

## Menjalankan secara lokal

Dari folder project, jalankan Python 3:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

- Toko pelanggan: http://127.0.0.1:4173/index.html
- Dashboard admin: http://127.0.0.1:4173/admin.html
- Pengelolaan banner: http://127.0.0.1:4173/admin.html#banners

Gunakan server HTTP tersebut, bukan membuka HTML langsung melalui `file://`. Pemasangan PWA memerlukan HTTPS atau localhost.

## Fitur

- Katalog satu kartu per produk dengan pilihan varian kemasan, harga, dan stok terpisah.
- Keranjang, akun lokal, favorit, pesanan, serta unggah bukti pembayaran.
- POS melalui pilihan produk atau scanner barcode USB/Bluetooth mode keyboard dengan akhiran Enter; F2 memfokuskan input pencarian.
- Hingga tiga foto produk dan label barcode Code 39 yang bisa dicetak.
- Banner beranda berganti setiap tiga detik dan dikelola melalui admin.
- Pengaturan rekening, QRIS, koordinat warung, jangkauan, dan ongkir.
- Manifest, service worker, ikon PWA, dan cache aset untuk penggunaan offline setelah kunjungan awal.

Atur rekening, gambar QRIS resmi, dan koordinat warung melalui **Pengaturan Admin**. Lokasi GPS memerlukan izin browser/perangkat; alamat dan titik dapat dikoreksi sebelum disimpan.

## Penyimpanan dan batas penggunaan

Versi ini adalah aplikasi lokal berbasis `localStorage`. Akun, katalog yang diedit, foto unggahan, pengaturan, serta transaksi tersimpan pada origin dan browser yang dipakai. Data tersebut tidak ikut tersimpan ke GitHub dan tidak tersinkron antarperangkat.

Belum ada backend, autentikasi atau otorisasi admin di server, verifikasi pembayaran otomatis, maupun integrasi kurir. Halaman admin dapat dibuka langsung. Sebelum digunakan untuk transaksi produksi, tambahkan backend, kontrol akses, penyimpanan bersama, dan integrasi pembayaran yang sesuai. Mengunggah kode ke GitHub tidak dengan sendirinya menyediakan layanan tersebut.

## Pengujian

Pengujian menggunakan test runner bawaan Node.js. Jalankan dengan Node.js 20 atau lebih baru:

```sh
node --test tests/*.test.cjs
```

Pengujian mencakup transaksi dan rollback penyimpanan, stok tiap varian, pembatalan pesanan, promo, pembayaran, unggah bukti, akun lokal, serta simulasi GPS. Scanner fisik dan GPS perangkat tetap perlu diperiksa pada perangkat tujuan.

Folder `artifacts/` berisi hasil pemeriksaan lokal dan tidak diunggah ke repository.
