import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "./supabase";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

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
