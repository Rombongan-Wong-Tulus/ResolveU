-- ResolveU migration 010: jenis lampiran laporan awal atau respons admin.
-- Jalankan pada database lama setelah migration 009.
-- Mengubah policy insert: lampiran respons hanya untuk admin/super_admin.

alter table public.ticket_attachments
  add column if not exists jenis text not null default 'laporan';

-- Data lama: lampiran yang diunggah bukan oleh pembuat tiket adalah respons admin.
update public.ticket_attachments a
set jenis = 'respons'
from public.tiket t
where a.tiket_id = t.id
  and a.uploaded_by <> t.user_id
  and a.jenis = 'laporan';

alter table public.ticket_attachments
  drop constraint if exists ticket_attachments_jenis_check;

alter table public.ticket_attachments
  add constraint ticket_attachments_jenis_check
  check (jenis in ('laporan', 'respons'));

-- Ganti policy insert yang lama: syarat lama tetap berlaku, ditambah
-- lampiran respons hanya boleh dibuat admin atau super_admin.
drop policy if exists "Pengguna mengunggah lampiran sesuai akses" on public.ticket_attachments;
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
  and (jenis <> 'respons' or public.user_role() in ('admin', 'super_admin'))
);
