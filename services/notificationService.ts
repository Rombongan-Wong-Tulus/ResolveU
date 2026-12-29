import { supabase } from "./supabase";

export type AppNotification = { id: string; tiket_id: string | null; type: string; title: string; body: string; is_read: boolean; created_at: string };

export async function ambilNotifikasi(): Promise<AppNotification[]> {
  const result = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
  if (result.error) throw new Error(`Notifikasi gagal dimuat: ${result.error.message}`);
  return (result.data ?? []) as AppNotification[];
}

export async function tandaiNotifikasi(id: string) {
  const result = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
  if (result.error) throw new Error(`Notifikasi gagal diperbarui: ${result.error.message}`);
}

export async function hitungNotifikasiBelumDibaca(): Promise<number> {
  const result = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);
  if (result.error) throw new Error(`Notifikasi gagal dihitung: ${result.error.message}`);
  return result.count ?? 0;
}
