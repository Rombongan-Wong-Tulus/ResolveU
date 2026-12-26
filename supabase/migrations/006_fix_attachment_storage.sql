-- Perbaikan akses Storage lampiran foto berdasarkan kepemilikan tiket.
insert into storage.buckets (id, name, public)
values ('ticket-attachments', 'ticket-attachments', false)
on conflict (id) do update set public = false;

drop policy if exists "Akses lampiran ticket" on storage.objects;
drop policy if exists "Unggah lampiran ticket" on storage.objects;
drop policy if exists "Baca lampiran tiket" on storage.objects;
drop policy if exists "Upload lampiran tiket" on storage.objects;

create policy "Baca lampiran tiket"
on storage.objects for select
to authenticated
using (
  bucket_id = 'ticket-attachments'
  and exists (
    select 1
    from public.tiket t
    where t.id::text = (storage.foldername(name))[1]
      and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))
  )
);

create policy "Upload lampiran tiket"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'ticket-attachments'
  and exists (
    select 1
    from public.tiket t
    where t.id::text = (storage.foldername(name))[1]
      and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))
  )
  and (storage.foldername(name))[2] = auth.uid()::text
);

grant select, insert on public.ticket_attachments to authenticated;

drop policy if exists "Lampiran sesuai akses tiket" on public.ticket_attachments;
drop policy if exists "Pengguna mengunggah lampiran sesuai akses" on public.ticket_attachments;

create policy "Lampiran sesuai akses tiket"
on public.ticket_attachments for select
to authenticated
using (
  exists (
    select 1 from public.tiket t
    where t.id = tiket_id
      and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))
  )
);

create policy "Pengguna mengunggah lampiran sesuai akses"
on public.ticket_attachments for insert
to authenticated
with check (
  uploaded_by = auth.uid()
  and exists (
    select 1 from public.tiket t
    where t.id = tiket_id
      and (t.user_id = auth.uid() or public.user_role() in ('admin', 'super_admin'))
  )
);
