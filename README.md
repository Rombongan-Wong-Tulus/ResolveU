# ResolveU

ResolveU adalah aplikasi mobile helpdesk dan ticketing IT kampus berbasis Expo, React Native, TypeScript, Expo Router, dan Supabase.

## Teknologi

- Expo SDK 58 dan React Native
- Expo Router
- TypeScript
- Supabase Auth, Postgres, dan Row Level Security (RLS)
- `expo-secure-store` untuk sesi native
- Expo Notifications dan Expo Push API
- `expo-image-picker` dan `expo-document-picker` untuk lampiran JPG/PNG

## Fitur

- Login dan registrasi pengguna.
- Role `user`, `admin`, dan `super_admin`.
- User membuat tiket dan hanya melihat tiket miliknya.
- Admin melihat dan menangani seluruh tiket.
- Super Admin mengelola pengguna dan role.
- Status tiket `Open`, `Proses`, dan `Selesai`.
- Detail tiket, respons admin, pengingat, dan lampiran foto JPG/PNG.
- Riwayat notifikasi in-app.
- Push notification untuk tiket baru dan perubahan tiket.
- Contoh pemuatan tiket dari API pada layar `Contoh Tiket (API)`.
- Tema terang dan gelap.
- Pull-to-refresh pada daftar data.

## Prasyarat

- Node.js dan npm.
- Akun dan project Supabase.
- EAS CLI jika ingin membuat APK:

```bash
npm install -g eas-cli
```

Push notification dan `expo-document-picker` membutuhkan development build atau APK. Expo Go tidak memuat native module tambahan tersebut secara penuh.

## Instalasi dan konfigurasi

Install dependency:

```bash
npm ci
```

Buat `.env` berdasarkan `.env.example` atau konfigurasi lokal yang tersedia:

```env
EXPO_PUBLIC_SUPABASE_URL=https://project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Jangan memasukkan `SUPABASE_SERVICE_ROLE_KEY`, service-account Firebase, atau secret lain ke source code, `.env` aplikasi, atau Git. `SUPABASE_SERVICE_ROLE_KEY` hanya boleh berada di environment Supabase Edge Function.

## Menjalankan aplikasi

Jalankan Metro:

```bash
npx expo start
```

Jalankan dengan development client:

```bash
npx expo start --dev-client --tunnel
```

Perintah platform:

```bash
npm run android
npm run ios
npm run web
```

Web dapat dipakai untuk login, pembuatan tiket, dan tampilan umum. Push notification native tidak didaftarkan di web.

## Membuat APK

Profile `preview` menghasilkan APK internal:

```bash
eas build --profile preview --platform android
```

Jika dependency native baru ditambahkan atau build cache bermasalah:

```bash
eas build --profile preview --platform android --clear-cache
```

Setelah memasang APK baru, jalankan Metro dengan development client bila diperlukan.

## Push notification

Setelah login pada development build Android/iOS, aplikasi:

1. meminta izin notifikasi;
2. membuat channel Android `resolveu-alerts`;
3. mengambil Expo Push Token;
4. menyimpan token aktif ke `public.push_tokens`.

Pendaftaran manual tersedia pada layar **Push Notification**. Jika token berubah setelah reinstall atau berganti akun, daftarkan perangkat kembali.

### Arsitektur push

```text
Tiket/respons dibuat
  → trigger database mengisi public.notifications
  → Database Webhook INSERT
  → Edge Function send-push-notification
  → Expo Push API
  → FCM/APNs
  → perangkat penerima
```

Function `send-push-notification` membaca ulang record dari `public.notifications`, mengambil token aktif recipient dari `public.push_tokens`, lalu mengirim payload dengan:

- `channelId`: `resolveu-alerts`
- `sound`: `custom_sound.wav`
- `data.screen`: `/tiket/{id}`
- `data.tiket_id`: ID tiket

Webhook yang digunakan:

```text
Table: public.notifications
Event: INSERT
Method: POST
Target: send-push-notification
```

Webhook lama ke `notify-new-ticket` tidak boleh aktif bersamaan agar tidak terjadi notifikasi ganda. Function lama tidak perlu dihapus.

### Pengujian push

1. Login User pada satu development build.
2. Login Admin pada development build lain.
3. Pastikan izin notifikasi aktif.
4. Pastikan token aktif tersimpan di `public.push_tokens`.
5. Buat tiket sebagai User dan cek push Admin.
6. Ubah status atau beri respons sebagai Admin dan cek push User.
7. Ketuk notifikasi dan pastikan aplikasi membuka detail tiket.
8. Periksa log `send-push-notification` jika webhook gagal.

## Database Supabase

Untuk database baru, gunakan snapshot:

```text
supabase/schema.sql
```

Untuk database yang sudah berjalan, jalankan migration satu kali secara berurutan:

```text
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_roles.sql
supabase/migrations/003_set_super_admin.sql
supabase/migrations/004_ticket_handling.sql
supabase/migrations/005_attachments_notifications.sql
supabase/migrations/006_fix_attachment_storage.sql
supabase/migrations/007_fix_user_ticket_insert.sql
supabase/migrations/008_push_tokens.sql
```

Jangan menjalankan `schema.sql` dan seluruh migration pada database yang sama. `supabase/seed_demo.sql` bersifat opsional.

Pastikan `service_role` dapat membaca tabel yang digunakan Edge Function:

```sql
grant usage on schema public to service_role;
grant select on table public.notifications to service_role;
grant select on table public.push_tokens to service_role;
```

Verifikasi:

```sql
select table_name, privilege_type
from information_schema.role_table_grants
where grantee = 'service_role'
  and table_schema = 'public'
  and table_name in ('notifications', 'push_tokens')
  and privilege_type = 'SELECT';
```

## Role dan akses

- **User**: membuat tiket dan hanya melihat tiket miliknya; tidak dapat mengubah atau menghapus tiket.
- **Admin**: melihat dan menangani seluruh tiket; tidak dapat menghapus tiket atau mengubah role.
- **Super Admin**: memiliki akses penuh sesuai policy, termasuk pengelolaan role pengguna.

Semua aturan akses wajib dilindungi RLS. Kontrol UI bukan pengganti policy database. Akun baru selalu memiliki role `user`; role admin ditetapkan manual melalui Supabase SQL Editor.

Contoh menetapkan role:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'admin@example.com'
);
```

Logout lalu login kembali setelah role diubah.

## Struktur utama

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
│   ├── tiket/[id].tsx
│   ├── notifikasi.tsx
│   ├── pengguna.tsx
│   ├── push.tsx
│   └── referensi.tsx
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
├── functions/
│   ├── notify-new-ticket/
│   └── send-push-notification/
├── migrations/
├── schema.sql
└── seed_demo.sql
```

## Aturan implementasi

- Style UI dibuat melalui `StyleSheet.create()` di `constants/styles.ts`.
- Gunakan token desain dari `DESIGN.md`.
- Daftar data menggunakan `FlatList`, bukan `.map()` untuk rendering daftar.
- Jangan menyimpan secret atau token privat di repository.
- RLS tetap menjadi lapisan keamanan utama.

## Verifikasi

TypeScript:

```bash
npx tsc --noEmit
```

Export Android:

```bash
npx expo export --platform android
```
