-- Jalankan opsional setelah akun rico@rico.rico dibuat melalui Supabase Auth.
insert into public.tiket (user_id, nama_pelapor, ruangan, deskripsi, kategori, status)
select u.id, 'Rico', 'Ruang ' || ((n % 20) + 1), 'Data demo tiket ' || n,
  (array['WiFi', 'Komputer', 'Printer', 'Akun'])[((n - 1) % 4) + 1],
  (array['Open', 'Proses', 'Selesai'])[((n - 1) % 3) + 1]
from generate_series(1, 1000) as n
cross join lateral (select id from auth.users where email = 'rico@rico.rico' limit 1) as u;
