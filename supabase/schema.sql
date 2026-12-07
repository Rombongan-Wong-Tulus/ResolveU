-- ResolveU: snapshot database lengkap untuk database baru.
-- Jalankan file ini pada database baru atau kosong.
-- File ini aman dijalankan ulang: policy dan trigger lama akan diganti.
-- File ini tidak membuat data demo. Untuk data demo, jalankan seed_demo.sql terpisah.
-- Untuk database yang sudah berisi data, gunakan migration di folder migrations.

create extension if not exists pgcrypto;

create table if not exists public.tiket (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nama_pelapor text not null,
  ruangan text not null,
  deskripsi text not null,
  kategori text not null check (kategori in ('WiFi', 'Komputer', 'Printer', 'Akun')),
  status text not null default 'Open' check (status in ('Open', 'Proses', 'Selesai')),
  admin_response text,
  handled_by uuid references auth.users(id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now()
);

alter table public.tiket add column if not exists admin_response text;
alter table public.tiket add column if not exists handled_by uuid references auth.users(id) on delete set null;
alter table public.tiket add column if not exists handled_at timestamptz;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nama, role)
  values (new.id, new.raw_user_meta_data ->> 'nama', 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

insert into public.profiles (id, nama)
select id, coalesce(raw_user_meta_data ->> 'nama', email)
from auth.users
on conflict (id) do nothing;

create or replace function public.user_role()
returns text language sql stable security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

grant usage on schema public to authenticated;
grant select, insert, delete on public.tiket to authenticated;
grant update (status, admin_response, handled_by, handled_at) on public.tiket to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant execute on function public.user_role() to authenticated;

alter table public.tiket enable row level security;
alter table public.profiles enable row level security;

-- Policy dihapus dahulu agar file dapat dijalankan ulang tanpa error 42710.
drop policy if exists "Pengguna dapat melihat tiket miliknya" on public.tiket;
drop policy if exists "Pengguna dapat membuat tiket atas namanya" on public.tiket;
drop policy if exists "Pengguna dapat mengubah tiket miliknya" on public.tiket;
drop policy if exists "Pengguna dapat menghapus tiket miliknya" on public.tiket;
drop policy if exists "Role dapat melihat tiket" on public.tiket;
drop policy if exists "Pengguna membuat tiket sendiri" on public.tiket;
drop policy if exists "Admin dan super admin mengubah tiket" on public.tiket;
drop policy if exists "Super admin menghapus tiket" on public.tiket;
drop policy if exists "Profil sendiri dapat dilihat" on public.profiles;
drop policy if exists "Super admin mengubah profil" on public.profiles;
drop policy if exists "Super admin menghapus profil" on public.profiles;

create policy "Role dapat melihat tiket" on public.tiket for select to authenticated
using (user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'));

create policy "Pengguna membuat tiket sendiri" on public.tiket for insert to authenticated
with check (user_id = auth.uid());

create policy "Admin dan super admin mengubah tiket" on public.tiket for update to authenticated
using (public.user_role() in ('admin', 'super_admin'))
with check (public.user_role() in ('admin', 'super_admin'));

create or replace function public.update_ticket_handling(
  ticket_id uuid,
  next_status text,
  next_response text
)
returns public.tiket
language plpgsql
security definer
set search_path = public
as $$
declare updated_ticket public.tiket;
begin
  if public.user_role() not in ('admin', 'super_admin') then
    raise exception 'Hanya admin yang dapat menangani tiket';
  end if;
  if next_status not in ('Open', 'Proses', 'Selesai') then
    raise exception 'Status tiket tidak valid';
  end if;
  update public.tiket
  set status = next_status,
      admin_response = nullif(trim(next_response), ''),
      handled_by = auth.uid(),
      handled_at = now()
  where id = ticket_id
  returning * into updated_ticket;
  return updated_ticket;
end;
$$;

grant execute on function public.update_ticket_handling(uuid, text, text) to authenticated;

create policy "Super admin menghapus tiket" on public.tiket for delete to authenticated
using (public.user_role() = 'super_admin');

create policy "Profil sendiri dapat dilihat" on public.profiles for select to authenticated
using (id = auth.uid() or public.user_role() in ('admin', 'super_admin'));

create policy "Super admin mengubah profil" on public.profiles for update to authenticated
using (public.user_role() = 'super_admin')
with check (public.user_role() = 'super_admin');

create policy "Super admin menghapus profil" on public.profiles for delete to authenticated
using (public.user_role() = 'super_admin');

create index if not exists tiket_user_id_idx on public.tiket(user_id);
create index if not exists tiket_created_at_idx on public.tiket(created_at desc);
create index if not exists tiket_status_created_at_idx on public.tiket(status, created_at desc);

create table if not exists public.ticket_attachments (
  id uuid primary key default gen_random_uuid(), tiket_id uuid not null references public.tiket(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id) on delete cascade, file_path text not null, file_name text not null,
  mime_type text not null default 'image/jpeg', created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(), recipient_id uuid not null references auth.users(id) on delete cascade,
  tiket_id uuid references public.tiket(id) on delete cascade, type text not null, title text not null, body text not null,
  is_read boolean not null default false, created_at timestamptz not null default now()
);

alter table public.ticket_attachments enable row level security;
alter table public.notifications enable row level security;
grant select, insert on public.ticket_attachments to authenticated;
grant select, update on public.notifications to authenticated;
create policy "Lampiran sesuai akses tiket" on public.ticket_attachments for select to authenticated using (exists (select 1 from public.tiket t where t.id = tiket_id and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))));
create policy "Akses lampiran ticket" on storage.objects for select to authenticated using (bucket_id = 'ticket-attachments' and (public.user_role() in ('admin', 'super_admin') or (storage.foldername(name))[1] in (select id::text from public.tiket where user_id = auth.uid())));
create policy "Pengguna mengunggah lampiran sesuai akses" on public.ticket_attachments for insert to authenticated with check (uploaded_by = auth.uid() and exists (select 1 from public.tiket t where t.id = tiket_id and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))));
create policy "Pengguna melihat notifikasinya" on public.notifications for select to authenticated using (recipient_id = auth.uid());
create policy "Pengguna membaca notifikasinya" on public.notifications for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
