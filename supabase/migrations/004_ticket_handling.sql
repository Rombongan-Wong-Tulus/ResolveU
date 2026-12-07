-- ResolveU migration 004: menambahkan data penanganan tiket.
-- Jalankan pada database lama setelah migration 003.
-- Aman dijalankan ulang karena memakai IF NOT EXISTS.
-- Data laporan asli tidak diubah.

alter table public.tiket
  add column if not exists admin_response text,
  add column if not exists handled_by uuid references auth.users(id) on delete set null,
  add column if not exists handled_at timestamptz;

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
