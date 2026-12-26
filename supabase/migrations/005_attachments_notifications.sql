-- Lampiran foto tiket dan notification role-based.
insert into storage.buckets (id, name, public) values ('ticket-attachments', 'ticket-attachments', false) on conflict (id) do nothing;

drop policy if exists "Akses lampiran ticket" on storage.objects;
create policy "Akses lampiran ticket" on storage.objects for select to authenticated using (bucket_id = 'ticket-attachments' and (public.user_role() in ('admin', 'super_admin') or (storage.foldername(name))[1] in (select id::text from public.tiket where user_id = auth.uid())));
drop policy if exists "Unggah lampiran ticket" on storage.objects;
create policy "Unggah lampiran ticket" on storage.objects for insert to authenticated with check (bucket_id = 'ticket-attachments' and (public.user_role() in ('admin', 'super_admin') or (storage.foldername(name))[1] in (select id::text from public.tiket where user_id = auth.uid())));
create table if not exists public.ticket_attachments (
  id uuid primary key default gen_random_uuid(),
  tiket_id uuid not null references public.tiket(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  mime_type text not null default 'image/jpeg',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  tiket_id uuid references public.tiket(id) on delete cascade,
  type text not null check (type in ('ticket_created', 'ticket_updated')),
  title text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.ticket_attachments enable row level security;
alter table public.notifications enable row level security;
grant select, insert on public.ticket_attachments to authenticated;
grant select, update on public.notifications to authenticated;

drop policy if exists "Lampiran sesuai akses tiket" on public.ticket_attachments;
create policy "Lampiran sesuai akses tiket" on public.ticket_attachments for select to authenticated
using (exists (select 1 from public.tiket t where t.id = tiket_id and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))));

drop policy if exists "Pengguna mengunggah lampiran sesuai akses" on public.ticket_attachments;
create policy "Pengguna mengunggah lampiran sesuai akses" on public.ticket_attachments for insert to authenticated
with check (uploaded_by = auth.uid() and exists (select 1 from public.tiket t where t.id = tiket_id and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))));

drop policy if exists "Pengguna melihat notifikasinya" on public.notifications;
create policy "Pengguna melihat notifikasinya" on public.notifications for select to authenticated using (recipient_id = auth.uid());
drop policy if exists "Pengguna membaca notifikasinya" on public.notifications;
create policy "Pengguna membaca notifikasinya" on public.notifications for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

create index if not exists ticket_attachments_ticket_idx on public.ticket_attachments(tiket_id, created_at);
create index if not exists notifications_recipient_idx on public.notifications(recipient_id, created_at desc);

create or replace function public.notify_ticket_created() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (recipient_id, tiket_id, type, title, body)
  select id, new.id, 'ticket_created', 'Tiket baru dibuat', new.nama_pelapor || ' membuat laporan ' || new.kategori
  from public.profiles where role in ('admin', 'super_admin');
  return new;
end;
$$;
drop trigger if exists tiket_created_notification on public.tiket;
create trigger tiket_created_notification after insert on public.tiket for each row execute procedure public.notify_ticket_created();

create or replace function public.notify_ticket_updated() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.admin_response is distinct from old.admin_response or new.status is distinct from old.status then
    insert into public.notifications (recipient_id, tiket_id, type, title, body)
    values (new.user_id, new.id, 'ticket_updated', 'Tiket diperbarui', 'Respons atau status tiket Anda telah diperbarui');
  end if;
  return new;
end;
$$;
drop trigger if exists tiket_updated_notification on public.tiket;
create trigger tiket_updated_notification after update on public.tiket for each row execute procedure public.notify_ticket_updated();
