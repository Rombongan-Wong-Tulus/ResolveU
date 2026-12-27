import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

type WebhookPayload = { record?: { id?: string } };
type NotificationRecord = { id: string; recipient_id: string; tiket_id: string | null; title: string; body: string };

type ExpoMessage = {
  to: string;
  title: string;
  body: string;
  sound: "custom_sound.wav";
  channelId: "resolveu-alerts";
  data: { screen?: string; tiket_id: string | null };
};

Deno.serve(async (request) => {
  try {
    const payload = await request.json() as WebhookPayload;
    const notificationId = payload.record?.id;
    console.log("webhook received", { hasRecordId: Boolean(notificationId) });
    if (!notificationId) return Response.json({ error: "record.id wajib diisi" }, { status: 400 });

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    let notification: NotificationRecord | null = null;
    let notificationError: { message: string } | null = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const result = await supabase.from("notifications").select("id,recipient_id,tiket_id,title,body").eq("id", notificationId).maybeSingle<NotificationRecord>();
      notification = result.data;
      notificationError = result.error;
      if (notification) break;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    if (notificationError) throw notificationError;
    if (!notification) throw new Error("Notifikasi tidak ditemukan setelah 3 percobaan.");
    console.log("notification loaded", { hasTicketId: Boolean(notification.tiket_id) });

    const { data: tokens, error: tokenError } = await supabase
      .from("push_tokens")
      .select("token")
      .eq("user_id", notification.recipient_id)
      .eq("is_active", true);
    if (tokenError) throw tokenError;
    console.log("active tokens loaded", { count: tokens?.length ?? 0 });

    const messages: ExpoMessage[] = (tokens ?? []).map(({ token }) => ({
      to: token,
      title: notification.title,
      body: notification.body,
      sound: "custom_sound.wav",
      channelId: "resolveu-alerts",
      data: {
        screen: notification.tiket_id ? `/tiket/${notification.tiket_id}` : undefined,
        tiket_id: notification.tiket_id,
      },
    }));
    if (messages.length === 0) return Response.json({ sent: 0 });

    const expoResponse = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messages),
    });
    const expoBody = await expoResponse.json().catch(() => null);
    if (!expoResponse.ok) throw new Error(`Expo Push API gagal (${expoResponse.status}): ${JSON.stringify(expoBody)}`);
    const errors = Array.isArray(expoBody?.data) ? expoBody.data.filter((item: { status?: string }) => item.status === "error") : [];
    if (errors.length > 0) return Response.json({ sent: messages.length - errors.length, errors });
    return Response.json({ sent: messages.length });
  } catch (error) {
    const detail = error instanceof Error
      ? { message: error.message }
      : typeof error === "object" && error !== null
        ? {
            message: "Supabase atau layanan eksternal mengembalikan error.",
            code: "code" in error ? error.code : undefined,
            details: "details" in error ? error.details : undefined,
            hint: "hint" in error ? error.hint : undefined,
          }
        : { message: String(error) };
    console.error("send-push-notification failed", detail);
    return Response.json({ error: detail }, { status: 500 });
  }
});
