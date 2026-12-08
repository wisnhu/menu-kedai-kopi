# Menu Kedai Kopi — Rekomendasi Sesuai Cuaca ☕🌦️

Aplikasi web sederhana untuk ditampilkan di kedai kopi (layar kasir, tablet di meja, atau TV menu).
Aplikasi ini membaca cuaca terkini di lokasi kedai, lalu menyapa pelanggan dengan ramah dan
merekomendasikan menu yang paling cocok:

| Cuaca | Rekomendasi |
|---|---|
| ☔ Hujan / gerimis | Minuman hangat (cappuccino, kopi tubruk, cokelat panas) |
| 🧊 Panas (terasa ≥ 31°C) | Minuman dingin dan camilan segar |
| 🍂 Sejuk (terasa ≤ 23°C) / berkabut | Kopi panas dan camilan hangat |
| ☀️ Cerah | Minuman segar favorit |
| ⛅ Berawan | Campuran panas dan dingin |

Fitur:
- Tampilan ceria dan cerah. Sapaan mengikuti waktu (pagi/siang/sore/malam), dan warna aksen mengikuti cuaca.
- **Ramalan beberapa jam ke depan**, plus saran seperti "Sekitar pukul 15.00 diperkirakan hujan, nanti cocok dengan Cappuccino Hangat".
- Bagian "Pilihan Barista Hari Ini" dan lencana *Cocok untuk cuaca ini* di daftar menu.
- **Keranjang pesanan**: tambah/kurangi jumlah, total harga otomatis, nama, no. meja, dan catatan. Isi keranjang tetap tersimpan meskipun halaman dimuat ulang.
- **Pesan via WhatsApp**: pesanan dikirim sebagai teks rapi ke nomor WhatsApp kedai.
- **Mode TV** (tombol 📺 di kanan atas): layar penuh dengan slide otomatis menu rekomendasi. Cocok untuk TV menu di dinding. Tekan Esc atau "Keluar" untuk kembali.
- Filter kategori menu.
- Cuaca diperbarui otomatis setiap 15 menit.

Data cuaca dari [Open-Meteo](https://open-meteo.com/) (gratis, tanpa API key). Foto dari [Unsplash](https://unsplash.com/).

## Cara menjalankan

Tidak perlu instalasi. Cukup jalankan server lokal di folder ini:

```powershell
python -m http.server 8080
```

Lalu buka <http://localhost:8080>. Aplikasi ini juga bisa langsung di-hosting di GitHub Pages.

## Menyesuaikan kedai Anda

Semua pengaturan ada di [`menu.js`](menu.js):

- **`KEDAI`**: nama kedai, tagline, **lokasi (lat/lon)**, interval pembaruan cuaca,
  **nomor WhatsApp** (`whatsapp`, mis. `"6281234567890"`), lama tiap slide di mode TV, dan jumlah jam ramalan.
  Cari koordinat kedai di Google Maps (klik kanan pada lokasi → salin koordinat).
  Selama nomor WhatsApp belum diisi, tombol WhatsApp nonaktif dan pelanggan diminta menunjukkan pesanan ke kasir.
- **`MENU`**: nama, kategori, harga, deskripsi, foto, dan `cocok` (cuaca yang pas untuk menu itu).
- **`SUASANA`**: kalimat sapaan/rekomendasi untuk setiap jenis cuaca.

## Struktur

```
index.html   Halaman utama
style.css    Tampilan
menu.js      Pengaturan kedai, daftar menu, dan pesan
app.js       Ambil cuaca, tentukan suasana, tampilkan rekomendasi
```
