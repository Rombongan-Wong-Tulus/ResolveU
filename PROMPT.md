# DESIGN.md - ResolveU (clean)

Gaya: datar, lapang, konten lebih penting daripada dekorasi.
Mockup layout: `design/baru-1-login.png` sampai `design/baru-4-lainnya.png`.

Urutan acuan jika berbeda: perilaku kode yang ada > DESIGN.md > gambar.
Gambar hanya menggambar tema gelap. Teks dan data di gambar hanya contoh.

## Warna

Tema mengikuti perangkat dan bisa diganti dari menu.

| Token | Terang | Gelap | Pemakaian |
|---|---|---|---|
| canvas | #ffffff | #000000 | latar layar |
| ink | #111111 | #f5f5f5 | teks utama, ikon |
| inkSubtle | #737373 | #8e8e8e | keterangan, placeholder |
| soft | #f2f3f5 | #1a1a1a | input, avatar, tombol sekunder, menu |
| hairline | #e8e8e8 | #262626 | garis pemisah |
| primary | #0a66ff | #0a66ff | tombol utama, link, titik belum dibaca |
| onPrimary | #ffffff | #ffffff | teks/ikon di atas primary |
| open | #ef4444 | #ef4444 | status Open, error, hapus |
| proses | #f59e0b | #f59e0b | status Proses |
| selesai | #27a644 | #27a644 | status Selesai |

## Tipografi (font sistem)

| Gaya | Ukuran / berat |
|---|---|
| Judul header | 18 / 600 |
| Judul item, tab, tombol, subjudul | 14 / 600 |
| Isi dan input | 14 / 400, lineHeight 22 untuk paragraf |
| Keterangan | 12 / 400 |

## Ukuran

- Jarak: 4, 8, 12, 16, 24, 32. Margin samping 16 (login 24).
- Radius: 12 untuk tombol, input, gambar, menu. Pill penuh hanya untuk
  avatar, titik status, dan kolom composer.
- Target sentuh minimal 44.

## Brand

- Tulisan "ResolveU" selalu gambar, bukan komponen Text.
- Tema gelap: `image/ResolveU-Text-Dark.png` (tulisan putih).
- Tema terang: `image/ResolveU-Text-Light.png` (tulisan hitam).
- resizeMode contain. Header 128x32, login/register 200x50.
- Logo `image/ResolveU-Logo.png`: header 28x28, login/register 64x64.

## Komponen

- Header beranda: logo + tulisan di kiri; bell-outline dan menu (ikon 26,
  area sentuh 44) di kanan.
- Header layar lain: panah kembali bawaan Stack + judul.
- Composer: avatar 40 (ikon account), pill tinggi 40
  "Ada kendala apa hari ini?", ikon camera-outline 26, hairline di bawah.
- Tab status: 4 sama lebar, "Semua 3", "Open 1", "Proses 1", "Selesai 1";
  tab aktif bergaris bawah 2px warna ink.
- Baris list: tanpa kotak, padding 12/16, jarak 12. Avatar 48 (soft),
  ikon 22. Titik status 10 di kanan bawah avatar, tepi 3 warna canvas.
  Judul 1 baris, keterangan 1 baris, teks kanan 12 inkSubtle.
- Ikon kategori: WiFi wifi, Komputer monitor, Printer printer-outline,
  Akun account-outline.
- Input: latar soft, tanpa border, tinggi minimal 48, padding samping 16.
- Tombol utama: primary, tinggi 48. Sekunder: soft. Link/batal: teks primary.
  Hapus: teks dan ikon warna open, tanpa latar.
- Tombol Foto/Galeri/Berkas: 3 sama lebar, tinggi 64, latar soft,
  ikon di atas teks.
- Pesan error: ikon alert-circle-outline + teks warna open.

## Larangan

Tanpa shadow, elevation, gradient, glass, blur, emoji, atau kartu bertumpuk.
