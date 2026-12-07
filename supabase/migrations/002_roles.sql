-- Jalankan setelah schema.sql di Supabase SQL Editor.
-- Akun baru selalu menjadi user. Admin dan super_admin ditetapkan manual.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text,
  role text not null default 'user'
    check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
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
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

grant usage on schema public to authenticated;
grant select, update, delete on public.profiles to authenticated;
grant execute on function public.user_role() to authenticated;

alter table public.profiles enable row level security;
drop policy if exists "Profil sendiri dapat dilihat" on public.profiles;
create policy "Profil sendiri dapat dilihat"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.user_role() in ('admin', 'super_admin'));

drop policy if exists "Super admin mengubah profil" on public.profiles;
create policy "Super admin mengubah profil"
  on public.profiles for update to authenticated
  using (public.user_role() = 'super_admin')
  with check (public.user_role() = 'super_admin');

drop policy if exists "Super admin menghapus profil" on public.profiles;
create policy "Super admin menghapus profil"
  on public.profiles for delete to authenticated
  using (public.user_role() = 'super_admin');

-- Ganti policy tiket lama agar admin dan super admin dapat menangani semua tiket.
drop policy if exists "Pengguna dapat melihat tiket miliknya" on public.tiket;
drop policy if exists "Pengguna dapat membuat tiket atas namanya" on public.tiket;
drop policy if exists "Pengguna dapat mengubah tiket miliknya" on public.tiket;
drop policy if exists "Pengguna dapat menghapus tiket miliknya" on public.tiket;

create policy "Role dapat melihat tiket"
  on public.tiket for select to authenticated
  using (user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'));

create policy "Pengguna membuat tiket sendiri"
  on public.tiket for insert to authenticated
  with check (user_id = auth.uid());

create policy "Admin dan super admin mengubah tiket"
  on public.tiket for update to authenticated
  using (public.user_role() in ('admin', 'super_admin'))
  with check (public.user_role() in ('admin', 'super_admin'));

create policy "Super admin menghapus tiket"
  on public.tiket for delete to authenticated
  using (public.user_role() = 'super_admin');
