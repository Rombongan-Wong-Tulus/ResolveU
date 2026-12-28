# AGENTS.md

## Project
ResolveU — Aplikasi Helpdesk & Ticketing IT Kampus
Stack: Expo + TypeScript + Expo Router
Design: Linear dark theme (lihat DESIGN.md)

## Wajib dibaca sebelum menulis kode
- `DESIGN.md` → tokens warna, tipografi, spacing, radius, pattern komponen
- `app/constants/data.ts` → type, interface, data dummy

## Aturan styling (KRITIS)
- SEMUA style lewat `StyleSheet.create()` di `app/constants/styles.ts`
- Inline style HANYA untuk warna background status badge
- WAJIB pakai token dari `DESIGN.md`. Jangan hardcode warna baru.
- TEMA default mengikuti perangkat; palet gelap dan terang didefinisikan di `constants/styles.ts` (`colorsDark`, `colorsLight`). Palet gelap tetap acuan DESIGN.md.
  - Canvas / background: `#010102` (token `colorsDark.canvas`)
  - Card surface: `#0f1011` (token `colorsDark.surface-1`)
  - Text utama: `#f7f8f8` (token `colorsDark.ink`)
  - Text muted: `#d0d6e0` (token `colorsDark.inkMuted`)
  - Text subtle: `#8a8f98` (token `colorsDark.inkSubtle`)
  - Border: `#23252a` (token `colorsDark.hairline`)
  - Primary / CTA: `#5e6ad2` (token `colorsDark.primary`)
- DILARANG pakai drop shadow / elevation. Linear depth = surface ladder + hairline border.
- DILARANG pakai gradient, spotlight card, atau warna chromatic kedua.
- DILARANG pakai emoji di UI.
- Status badge BOLEH pakai warna semantik (pengecualian terdokumentasi di Known Gaps DESIGN.md):
  - Open:    `#ef4444` (merah)
  - Proses:  `#f59e0b` (orange)
  - Selesai: `#27a644` (semantic-success dari DESIGN.md)

## Aturan tipografi
- Font family: `System` (SF Pro Display di iOS, Roboto di Android) — fallback Linear
- Judul:   20–22px, weight 600, letterSpacing -0.4
- Subtitle: 14px, weight 400, color ink-subtle
- Body:     16px, weight 400, color ink
- Caption:  12px, weight 400, color ink-muted

## Aturan radius
- Card:  12px (rounded.lg)
- Input: 8px  (rounded.md)
- Button: 8px (rounded.md)
- Badge: 9999px (rounded.pill)

## Matriks akses role

- **Super Admin**: full access terhadap seluruh tiket dan data pengguna. Dapat melihat dan mengubah tiket semua user, menghapus tiket, serta mengelola role pengguna melalui mekanisme admin yang aman.
- **Admin**: melihat dan menangani seluruh tiket, termasuk memperbarui status. Tidak boleh menghapus tiket atau mengubah role pengguna.
- **User**: membuat tiket dan hanya melihat tiket miliknya sendiri. Tidak boleh membaca tiket user lain, mengubah tiket, atau menghapus tiket.
- Semua aturan akses wajib diproteksi oleh Supabase RLS. Kontrol UI hanya lapisan tambahan.
- Akun baru selalu memiliki role `user`; role `admin` dan `super_admin` ditetapkan manual melalui Supabase SQL Editor.
- Database baru memakai snapshot `supabase/schema.sql`; database yang sudah berjalan memakai migration berurutan di `supabase/migrations/`.
- Seed demo bersifat opsional melalui `supabase/seed_demo.sql`; jangan memasukkan seed besar ke snapshot utama.

## Aturan kode
- Bahasa: TypeScript (.tsx)
- Hanya komponen dasar RN: View, Text, TextInput, Button, Pressable, FlatList
- Dilarang pakai library tambahan (tanpa axios, react-navigation, AsyncStorage, dsb)
- Dilarang pakai gambar eksternal atau database
- Looping data WAJIB pakai FlatList, dilarang `.map()`
- State pakai `useState` untuk data tiket dan input form
- Tidak ada import yang tidak dipakai

## Konflik aturan
Jika prompt user bertentangan dengan `DESIGN.md`, maka `DESIGN.md` yang menang.
Jika `DESIGN.md` bertentangan dengan aturan di file ini, `DESIGN.md` tetap menang.
Khusus status badge: warna merah/orange/hijau DIIZINKAN karena DESIGN.md 
mendokumentasikannya sebagai warna in-product Linear (Known Gaps).

## Struktur file yang diharapkan
- `app/_layout.tsx`
- `app/index.tsx`
- `app/buat.tsx`
- `app/tiket/[id].tsx` → dikerjakan di tahap berikutnya
- `app/[...unmatched].tsx` → dikerjakan di tahap berikutnya
- `context/TiketContext.tsx`
- `constants/data.ts`
- `constants/styles.ts`
- `context/ThemeContext.tsx` (ContextTema)
- `types/api.ts`
- `utils/delay.ts`
- `services/tiketService.ts`
- `components/Loading.tsx`
- `components/ErrorMessage.tsx`

## Modul 2
Modul 2 mengizinkan expo-router (Stack, Link, router), React Hooks (useState, useEffect, useMemo, useContext, useRef), dan Context API.
`useColorScheme` dari react-native boleh dipakai untuk membaca tema perangkat pada ContextTema.

## Modul 3
Modul 3 mengizinkan fetch ke API eksternal, Promise (new Promise, resolve, reject), async/await, .then()/.catch()/.finally(), dan ActivityIndicator dari react-native. Data tiket berasal dari API https://resolveu-api.ricoagista.workers.dev (GET /tiket). Library tambahan (axios, AsyncStorage, dsb) tetap dilarang.

## Modul 4
Modul 4 mengizinkan `@supabase/supabase-js` dan `expo-secure-store` untuk Supabase Auth, Postgres (tabel tiket), dan Row Level Security (RLS). Token wajib memakai adapter SecureStore, bukan `AsyncStorage` atau penyimpanan token manual.

React Context diizinkan untuk `AuthContext`, termasuk state sesi global. `useSegments`, `Redirect`, dan `RefreshControl` dari Expo Router/React Native juga diizinkan.

Auth dan tiket cloud wajib mengikuti `services/supabase.ts`, `services/tiketSupabase.ts`, schema Supabase, serta kebijakan RLS yang ada. Jangan membuat backend atau sistem auth sendiri. Tetap patuhi seluruh aturan styling dan token dari `DESIGN.md`.

### Pengecualian library unduh foto
`expo-media-library` dan `expo-file-system` diizinkan khusus untuk fitur unduh foto tiket ke galeri (izin simpan, unduh signed URL ke cache, lalu simpan sebagai aset galeri). Jangan memakainya untuk auth, penyimpanan token, atau database.

### Struktur file Modul 4
- `app/_layout.tsx`
- `app/(auth)/_layout.tsx`
- `app/(auth)/login.tsx`
- `app/(app)/index.tsx`
- `app/(app)/buat.tsx`
- `app/(app)/tiket/[id].tsx`
- `app/(app)/pengaturan.tsx`
- `app/[...unmatched].tsx`
- `context/AuthContext.tsx`
- `context/TiketContext.tsx`
- `asset/SecureVaultDemo.tsx`
- `services/supabase.ts`
- `services/tiketSupabase.ts`
- `services/secureStorage.ts`
- `types/database.ts`
- `supabase/schema.sql`
- `.env.example`