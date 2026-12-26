-- ResolveU migration 003: menetapkan satu akun sebagai super_admin.
-- Jalankan setelah 001_initial_schema.sql dan 002_roles.sql.
-- Ganti email di bawah dengan email akun yang sudah terdaftar di Supabase Auth.
-- Aman dijalankan ulang.

update public.profiles
set role = 'super_admin'
where id = (
  select id from auth.users where email = 'superadmin@gmail.com'
);
