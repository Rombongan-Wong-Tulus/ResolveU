import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "./supabase";


export async function daftarPushToken(userId?: string): Promise<string> {
  if (!Device.isDevice) {
    throw new Error("Push notification hanya dapat diuji pada perangkat fisik.");
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("resolveu-alerts", {
      name: "Notifikasi ResolveU",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: "custom_sound.wav",
    });
  }

  const current = await Notifications.getPermissionsAsync();
  let status = current.status;
  if (status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }
  if (status !== "granted") {
    throw new Error("Izin notifikasi diperlukan.");
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new Error("EAS projectId belum dikonfigurasi.");

  const result = await Notifications.getExpoPushTokenAsync({ projectId });
  if (userId) {
    const { error } = await supabase.from("push_tokens").upsert({
      user_id: userId,
      token: result.data,
      platform: Platform.OS === "ios" ? "ios" : "android",
      is_active: true,
    }, { onConflict: "user_id,token" });
    if (error) throw new Error(`Token gagal disimpan: ${error.message}`);
  }
  return result.data;
}

// Nonaktifkan token perangkat ini saat logout; bersifat best-effort tanpa menggagalkan logout.
export async function nonaktifkanPushTokenPerangkat(userId?: string): Promise<void> {
  if (!userId || Platform.OS === "web" || !Device.isDevice) return;
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) return;
    const permission = await Notifications.getPermissionsAsync();
    if (permission.status !== "granted") return;
    const result = await Notifications.getExpoPushTokenAsync({ projectId });
    await supabase
      .from("push_tokens")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("token", result.data);
  } catch {
    // Kegagalan menonaktifkan token tidak boleh menghalangi logout.
  }
}
