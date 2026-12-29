import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (request) => {
  try {
    const { ticket_id } = await request.json();
    if (typeof ticket_id !== "string") return new Response("ticket_id wajib diisi", { status: 400 });
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: ticket, error: ticketError } = await supabase.from("tiket").select("id,nama_pelapor,kategori").eq("id", ticket_id).single();
    if (ticketError) throw ticketError;
    const { data: profiles, error: profileError } = await supabase.from("profiles").select("id").in("role", ["admin", "super_admin"]);
    if (profileError) throw profileError;
    const ids = (profiles ?? []).map((profile) => profile.id);
    const { data: recipients, error: tokenError } = ids.length === 0
      ? { data: [], error: null }
      : await supabase.from("push_tokens").select("token").in("user_id", ids);
    if (tokenError) throw tokenError;
    const messages = (recipients ?? []).map((recipient) => ({ to: recipient.token, sound: "default", title: "Tiket baru", body: `${ticket.nama_pelapor} membuat laporan ${ticket.kategori}`, data: { screen: `/tiket/${ticket.id}` } }));
    if (messages.length > 0) await fetch("https://exp.host/--/api/v2/push/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(messages) });
    return Response.json({ sent: messages.length });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Gagal mengirim notifikasi" }, { status: 500 });
  }
});
