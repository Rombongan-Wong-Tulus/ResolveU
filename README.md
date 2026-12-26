# ResolveU

ResolveU adalah aplikasi **Helpdesk & Ticketing IT Kampus** berbasis Expo, React Native, TypeScript, dan Supabase. Pengguna dapat membuat tiket gangguan IT, sedangkan Admin dan Super Admin dapat menangani tiket sesuai role dan kebijakan RLS.

## Stack

- Expo SDK 58
- React Native 0.88
- TypeScript
- Expo Router
- Supabase Auth dan Postgres
- Supabase Row Level Security (RLS)
- Expo SecureStore untuk sesi native
- Expo Notifications dan Expo Push Notifications

## Fitur

- Login dan registrasi melalui Supabase Auth.
- Sesi native disimpan dengan `expo-secure-store`.
- Role `user`, `admin`, dan `super_admin`.
- User membuat tiket dan melihat tiketnya sendiri.
- Admin menangani seluruh tiket dan memperbarui status.
- Super Admin memiliki akses penuh sesuai policy database.
- Status tiket: `Open`, `Proses`, dan `Selesai`.
- Detail tiket, respons admin, dan lampiran foto.
- Riwayat notifikasi in-app.
- Push notification otomatis:
  - tiket baru dikirim ke Admin/Super Admin;
  - respons atau perubahan status dikirim ke pemilik tiket.
- Push token didaftarkan otomatis setelah login di Android/iOS.
- Tombol pendaftaran perangkat tetap tersedia sebagai opsi manual/cadangan.
- Tema terang dan gelap mengikuti perangkat, dengan pilihan untuk mengganti tema.
- Pull-to-refresh pada daftar tiket.

## Prasyarat

- Node.js dan npm.
- Akun/proyek Supabase.
- Android development build untuk pengujian push notification.
- Firebase/FCM dan kredensial EAS yang sudah dikonfigurasi untuk project.

> Expo Go tidak direkomendasikan untuk push notification Android karena notification channel dan modul native dapat berbeda. Gunakan development build ResolveU.

## Menjalankan Project

Install dependency:

```bash
npm ci
```

Buat file `.env` dari `.env.example`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Jangan memasukkan `SUPABASE_SERVICE_ROLE_KEY` ke aplikasi atau repository.

Jalankan Metro:

```bash
npx expo start
```

Untuk development build:

```bash
npx expo start --dev-client --tunnel
```

Perintah lain:

```bash
npm run android
npm run ios
npm run web
```

Web dapat digunakan untuk login dan membuat tiket, tetapi push notification native tidak didaftarkan di web.

## Push Notification

Setelah login pada development build Android/iOS, aplikasi otomatis:

1. Meminta izin notifikasi jika diperlukan.
2. Membuat notification channel Android.
3. Mengambil Expo Push Token.
4. Menyimpan token aktif ke tabel `public.push_tokens` berdasarkan user yang sedang login.

Pendaftaran otomatis tidak berjalan di web. Jika izin pernah ditolak, aktifkan izin notifikasi ResolveU dari pengaturan perangkat. Tombol **Daftarkan Perangkat** di halaman Push Notification dapat digunakan untuk mencoba pendaftaran ulang.

### Arsitektur push

```text
Tiket/respons dibuat
  → trigger database membuat record public.notifications
  → Database Webhook INSERT
  → Edge Function send-push-notification
  → Expo Push API
  → FCM/Android atau APNs/iOS
  → perangkat penerima
```

Edge Function menggunakan `SUPABASE_SERVICE_ROLE_KEY` hanya di environment Supabase untuk membaca token aktif. Key tersebut tidak boleh disimpan di client, `.env` aplikasi, atau Git.

### Pengujian push

- Login User pada satu perangkat.
- Login Admin pada development build perangkat lain.
- Pastikan izin notifikasi diizinkan.
- Buat tiket sebagai User.
- Pastikan Admin menerima push.
- Berikan respons atau ubah status sebagai Admin.
- Pastikan User menerima push.

Jika token berubah karena reinstall atau berganti akun, buka halaman Push Notification dan daftarkan ulang perangkat.

## Database Supabase

Untuk database baru, jalankan snapshot:

```text
supabase/schema.sql
```

Untuk database yang sudah berjalan, jalankan migration sesuai urutan dan hanya sekali:

```text
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_roles.sql
supabase/migrations/003_set_super_admin.sql
supabase/migrations/004_ticket_handling.sql
supabase/migrations/005_attachments_notifications.sql
supabase/migrations/006_*.sql
supabase/migrations/007_fix_user_ticket_insert.sql
supabase/migrations/008_push_tokens.sql
```

Jangan menjalankan `schema.sql` dan seluruh migration pada database yang sama. `supabase/seed_demo.sql` bersifat opsional.

Migration push token membuat tabel `push_tokens`, policy RLS, index, dan constraint token. Edge Function juga membutuhkan privilege berikut:

```sql
grant usage on schema public to service_role;

grant select, update
on table public.push_tokens
to service_role;

grant select
on table public.notifications
to service_role;
```

Database Webhook harus diarahkan ke Edge Function `send-push-notification` dengan konfigurasi:

```text
Table: public.notifications
Event: INSERT
Method: POST
Target: send-push-notification
```

## Model Role dan Akses

- **User**: membuat tiket dan hanya melihat tiket miliknya. Tidak dapat mengubah atau menghapus tiket.
- **Admin**: melihat dan menangani seluruh tiket, termasuk memperbarui status. Tidak dapat menghapus tiket atau mengubah role.
- **Super Admin**: akses penuh terhadap tiket dan pengelolaan pengguna sesuai policy yang tersedia.

Semua akses wajib dilindungi oleh RLS. Kontrol UI bukan pengganti policy database. Akun baru selalu mendapat role `user`; role Admin atau Super Admin ditetapkan manual melalui Supabase SQL Editor.

Contoh menetapkan role:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'admin@example.com'
);
```

Logout lalu login kembali setelah role diubah.

## Struktur Utama

```text
app/
├── _layout.tsx
├── (auth)/
│   ├── _layout.tsx
│   └── login.tsx
├── (app)/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── buat.tsx
│   ├── push.tsx
│   ├── notifikasi.tsx
│   ├── pengguna.tsx
│   └── tiket/[id].tsx
└── [...unmatched].tsx

components/
├── ErrorMessage.tsx
└── Loading.tsx

constants/
├── data.ts
└── styles.ts

context/
├── AuthContext.tsx
├── ThemeContext.tsx
└── TiketContext.tsx

services/
├── attachmentService.ts
├── notificationService.ts
├── pushNotificationService.ts
├── secureStorage.ts
├── supabase.ts
└── tiketSupabase.ts

supabase/
├── schema.sql
├── seed_demo.sql
└── migrations/

types/
├── database.ts
└── roles.ts
```

## Aturan Implementasi

- Style komponen dibuat melalui `StyleSheet.create()` di `constants/styles.ts`.
- Gunakan token desain dari `DESIGN.md`.
- Daftar data menggunakan `FlatList`, bukan `.map()` untuk rendering daftar.
- Jangan memasukkan service-role key, Firebase service-account key, atau token rahasia ke source code.
- RLS database tetap menjadi lapisan keamanan utama.

## Verifikasi

```bash
npx tsc --noEmit
npx expo export --platform web --output-dir ./dist-check
```
