# LaundryKu

Landing page demo untuk laundry kiloan di Cirebon. Dibuat dengan HTML, CSS, dan JavaScript biasa: tidak memakai framework, build step, atau backend.

Live demo: https://booiyk.github.io/laundryku/

## Isi

- Hero dengan foto editorial hasil cucian hitam-putih.
- Kalkulator layanan kiloan dengan minimum 3 kg dan stepper tambahan satuan.
- Form order yang menyusun pesan lalu membuka WhatsApp.
- Pelacakan status order lokal dengan kode contoh `LDR-1001`, `LDR-1002`, dan `LDR-1003`.
- Daftar harga, proses pemesanan, galeri, FAQ, dan tombol WhatsApp mengambang.
- Layout responsif dan navigasi keyboard. Animasi gerak tidak diperlukan untuk memakai situs.

## Menjalankan

Buka `index.html` langsung di browser atau sajikan folder ini dengan server statis. Semua aset yang dipakai tersimpan di repo.

## Sebelum digunakan sungguhan

Konten operasional masih berupa data demo. Ganti nomor `WA_NUMBER` di `script.js` dan tautan WhatsApp di `index.html`, lalu sesuaikan alamat, jam operasional, radius layanan, harga, estimasi, kebijakan, dan status order. Foto galeri adalah contoh visual; ganti dengan foto hasil layanan yang sebenarnya bila situs digunakan untuk bisnis.

Pelacakan order hanya membaca objek `DEMO_ORDERS` di browser dan tidak mengambil data pelanggan. Integrasi status sungguhan memerlukan backend.

Setiap perubahan pada CSS atau JavaScript perlu disertai pembaruan nilai `?v=` yang sesuai di `index.html` agar browser mengambil berkas terbaru.

## Deploy

Folder statis ini dapat dipublikasikan melalui GitHub Pages, Vercel, Netlify, atau web server statis lain.
