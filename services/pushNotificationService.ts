import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function daftarPushToken(): Promise<string> {
  if (!Device.isDevice) {
    throw new Error("Push notification hanya dapat diuji pada perangkat fisik.");
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("resolveu-alerts", {
      name: "Notifikasi ResolveU",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: "default",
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
  return result.data;
}
