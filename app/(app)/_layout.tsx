import { Stack } from "expo-router";
import { Platform } from "react-native";
import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTema } from "../../context/ThemeContext";
import { buatHeaderOptions } from "../../constants/styles";
import { daftarPushToken } from "../../services/pushNotificationService";

export default function AppLayout() {
  const { colors } = useTema();
  const { user } = useAuth();

  useEffect(() => {
    if (Platform.OS !== "web" && user?.id) {
      void daftarPushToken(user.id).catch(() => undefined);
    }
  }, [user?.id]);

  return (
    <Stack screenOptions={buatHeaderOptions(colors)}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="buat" options={{ title: "Buat tiket" }} />
      <Stack.Screen name="tiket/[id]" options={{ title: "Detail tiket" }} />
      <Stack.Screen name="pengguna" options={{ title: "Kelola pengguna" }} />
      <Stack.Screen name="notifikasi" options={{ title: "Notifikasi" }} />
      <Stack.Screen name="push" options={{ title: "Push notification" }} />
      <Stack.Screen name="referensi" options={{ title: "Contoh tiket (API)" }} />
    </Stack>
  );
}
