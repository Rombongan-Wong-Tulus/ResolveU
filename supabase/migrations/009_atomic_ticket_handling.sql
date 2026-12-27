-- ResolveU migration 009: penanganan tiket atomik dan policy hapus lampiran.
-- Jalankan pada database lama setelah migration 008.

-- Fungsi baru menerima status yang diharapkan agar perubahan status atomik.
create or replace function public.update_ticket_handling(
  ticket_id uuid,
  expected_status text,
  next_status text,
  next_response text
)
returns public.tiket
language plpgsql
security definer
set search_path = public
as $$
declare
  peran_pengguna text;
  updated_ticket public.tiket;
begin
  peran_pengguna := public.user_role();
  if peran_pengguna is null or peran_pengguna not in ('admin', 'super_admin') then
    raise exception 'Hanya admin yang dapat menangani tiket';
  end if;

  if expected_status is null
    or next_status is null
    or not (
      (expected_status = 'Open' and next_status = 'Proses')
      or (expected_status = 'Proses' and next_status = 'Selesai')
    ) then
    raise exception 'Transisi status tiket tidak valid';
  end if;

  update public.tiket
  set status = next_status,
      admin_response = coalesce(nullif(trim(next_response), ''), admin_response),
      handled_by = auth.uid(),
      handled_at = now()
  where id = ticket_id
    and status = expected_status
  returning * into updated_ticket;

  if not found then
    raise exception 'Status tiket sudah berubah atau tiket tidak ditemukan';
  end if;

  return updated_ticket;
end;
$$;

revoke all on function public.update_ticket_handling(uuid, text, text, text) from public;
revoke all on function public.update_ticket_handling(uuid, text, text, text) from anon;
grant execute on function public.update_ticket_handling(uuid, text, text, text) to authenticated;

revoke all on function public.update_ticket_handling(uuid, text, text) from public;
revoke all on function public.update_ticket_handling(uuid, text, text) from anon;
drop function if exists public.update_ticket_handling(uuid, text, text);

-- Pengunggah hanya boleh menghapus file di folder user-nya sendiri.
drop policy if exists "Hapus lampiran milik sendiri" on storage.objects;
create policy "Hapus lampiran milik sendiri"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'ticket-attachments'
  and (storage.foldername(name))[2] = auth.uid()::text
);
