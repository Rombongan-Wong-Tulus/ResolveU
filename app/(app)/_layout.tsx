import { Stack, useRouter } from "expo-router";
import { Platform, Pressable, Text, View } from "react-native";
import { useEffect } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useTema } from "../../context/ThemeContext";
import { buatHeaderOptions } from "../../constants/styles";
import { daftarPushToken } from "../../services/pushNotificationService";

function HeaderTitle() {
  const { user, role } = useAuth();
  const { styles, colors } = useTema();
  const nama = user?.user_metadata?.nama || user?.email || "Pengguna";
  const label = role === "super_admin" ? "Super Admin" : role === "admin" ? "Admin" : "User";

  return (
    <View style={styles.headerProfileTitle}>
      <View style={styles.headerProfileAvatar}>
        <MaterialCommunityIcons name="account" size={18} color={colors.inkMuted} />
      </View>
      <View style={styles.headerProfileText}>
        <Text style={styles.headerProfileName} numberOfLines={1} ellipsizeMode="tail">Hi! {nama}</Text>
        <Text style={styles.headerProfileRole}>{label}</Text>
      </View>
    </View>
  );
}

function HeaderActions() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { darkMode, toggleTema, styles } = useTema();
  return (
    <View style={styles.headerActions}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={darkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
        onPress={toggleTema}
        style={styles.themeButton}
      >
        <View style={styles.headerActionContent}>
          <MaterialCommunityIcons name={darkMode ? "weather-sunny" : "weather-night"} size={18} color={styles.themeButtonText.color} />
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Buka push notification" onPress={() => router.push("/push")} style={styles.themeButton}><MaterialCommunityIcons name="cellphone-message" size={18} color={styles.themeButtonText.color} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Buka notifikasi" onPress={() => router.push("/notifikasi")} style={styles.themeButton}><MaterialCommunityIcons name="bell-outline" size={18} color={styles.themeButtonText.color} /></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Keluar dari akun" onPress={signOut} style={styles.themeButton}>
        <View style={styles.headerActionContent}>
          <MaterialCommunityIcons name="logout" size={18} color={styles.themeButtonText.color} />
        </View>
      </Pressable>
    </View>
  );
}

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
      <Stack.Screen name="index" options={{ headerTitle: () => <HeaderTitle />, headerRight: () => <HeaderActions /> }} />
      <Stack.Screen name="buat" options={{ title: "Buat Tiket", presentation: "modal" }} />
      <Stack.Screen name="tiket/[id]" options={{ title: "Detail Tiket" }} />
      <Stack.Screen name="pengguna" options={{ title: "Pengguna" }} />
      <Stack.Screen name="notifikasi" options={{ title: "Notifikasi" }} />
      <Stack.Screen name="push" options={{ title: "Push Notification" }} />
      <Stack.Screen name="referensi" options={{ title: "Contoh Tiket (API)" }} />
    </Stack>
  );
}
