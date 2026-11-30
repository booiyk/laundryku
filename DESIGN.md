# LaundryKu — desain v9

## Arah visual

Situs memakai editorial monokrom dengan nuansa kertas: permukaan gading, tinta arang, serif miring sebagai aksen, garis tipis, dan foto hitam-putih. Komposisi dibuat lebih lapang dan berurutan: kenali layanan, hitung estimasi, lalu kirim order. Tidak ada gradien berwarna, badge angka yang tidak terverifikasi, atau testimoni yang ditampilkan sebagai bukti nyata.

## Token

| Token | Nilai | Kegunaan |
| --- | --- | --- |
| `--ink` | `#171715` | Teks dan bidang gelap |
| `--ink-soft` | `#3c3b37` | Teks sekunder |
| `--mute` | `#68665f` | Label dan catatan |
| `--paper` | `#f5f3ee` | Latar utama |
| `--white` | `#fffefa` | Kartu dan kontrol |
| `--wash` | `#ebe9e2` | Bidang lembut |
| `--line` | `#d9d7cf` | Garis pemisah |

Tipografi utama Inter Tight self-hosted. Georgia dipakai hanya sebagai kontras editorial pada kata miring. Tombol dan form punya fokus keyboard yang jelas, dan kontrol stepper berukuran nyaman untuk sentuhan.

## Struktur halaman

- Header sticky dengan navigasi dan tautan menuju kalkulator.
- Hero editorial dengan ringkasan minimum berat, express, dan radius antar-jemput; foto handuk sebagai visual hasil layanan.
- Form kalkulator: layanan kiloan, berat, stepper tambahan, nama, pilihan antar-jemput, alamat, estimasi, dan kelanjutan ke WhatsApp.
- Daftar harga per kilo dan satuan.
- Tiga langkah pemesanan, galeri foto, dan pelacakan order demo.
- FAQ, ajakan order, footer operasional demo, dan tombol WhatsApp mengambang.

## Gerak dan aksesibilitas

Gerak hanya berupa transisi kecil pada tombol dan FAQ; semua fungsi tetap dapat digunakan tanpa animasi. Pembaruan pelacakan diumumkan sebagai status, hasil input ditampilkan sebagai teks, dan semua kontrol dapat digunakan dengan keyboard.

## Catatan data

Harga, alamat, jam, nomor WhatsApp, radius layanan, kebijakan, foto, dan kode pelacakan di halaman merupakan konten demo. Jangan memperlakukannya sebagai klaim operasional aktual.

## Cache aset

Nilai query `?v=` pada CSS dan kedua berkas JavaScript di `index.html` harus dinaikkan setelah masing-masing aset berubah untuk mencegah campuran versi cache.
