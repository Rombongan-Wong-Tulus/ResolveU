import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { daftarPushToken } from "../../services/pushNotificationService";

export default function PushNotification() {
  const { styles, colors } = useTema();
  const { user } = useAuth();
  const [token, setToken] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const daftar = async () => {
    setLoading(true);
    setStatus("");
    try {
      if (!user) throw new Error("Sesi pengguna tidak ditemukan.");
      setToken(await daftarPushToken(user.id));
      setStatus("Perangkat berhasil didaftarkan.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Registrasi push gagal.");
    } finally {
      setLoading(false);
    }
  };

  const salin = async () => {
    if (!token) return;
    await Clipboard.setStringAsync(token);
    setStatus("Token berhasil disalin.");
  };

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.pushIntro}>Perangkat didaftarkan otomatis saat login. Tekan tombol di bawah untuk menampilkan token.</Text>
        <Text style={styles.pushLabel}>Expo Push Token</Text>
        <View style={[styles.input, styles.fieldSpacing]}>
          <Text
            selectable={token.length > 0}
            style={token ? styles.pushTokenText : styles.pushTokenPlaceholder}
          >
            {token || "Token belum ditampilkan"}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !token }}
          onPress={() => void salin()}
          disabled={!token}
          style={[styles.secondaryButton, !token && styles.submitButtonDisabled]}
        >
          <MaterialCommunityIcons name="content-copy" size={20} color={colors.ink} />
          <Text style={styles.secondaryText}>Salin token</Text>
        </Pressable>
        <View style={styles.fieldSpacing} />
        <Pressable
          accessibilityRole="button"
          onPress={() => void daftar()}
          disabled={loading}
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        >
          {loading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.submitText}>Daftarkan perangkat</Text>}
        </Pressable>
        {status.length > 0 && <Text style={styles.pushStatus}>{status}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
