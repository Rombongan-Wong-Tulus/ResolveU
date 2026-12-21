-- Perbaiki insert tiket user tanpa mempercayakan user_id dari client.
grant insert, select on public.tiket to authenticated;

drop policy if exists "Pengguna membuat tiket sendiri" on public.tiket;
create policy "Pengguna membuat tiket sendiri"
on public.tiket for insert to authenticated
with check (user_id = auth.uid());

-- Notification tidak boleh menggagalkan insert tiket jika ada masalah pada notification.
create or replace function public.notify_ticket_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    insert into public.notifications (recipient_id, tiket_id, type, title, body)
    select id, new.id, 'ticket_created', 'Tiket baru dibuat',
      new.nama_pelapor || ' membuat laporan ' || new.kategori
    from public.profiles
    where role in ('admin', 'super_admin');
  exception when others then
    raise warning 'Notification tiket gagal dibuat: %', sqlerrm;
  end;
  return new;
end;
$$;
