import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useTema } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { daftarPushToken } from "../../services/pushNotificationService";

export default function PushNotification() {
  const { styles } = useTema();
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
    <View style={styles.container}>
      <Text style={styles.title}>Push Notification</Text>
      <Text style={styles.subtitle}>Daftarkan perangkat untuk menerima notifikasi ResolveU.</Text>
      {status.length > 0 && <Text style={styles.emptyText}>{status}</Text>}
      {token.length > 0 && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Expo Push Token</Text>
          <Text selectable style={styles.ticketDetail}>{token}</Text>
          <Pressable accessibilityRole="button" onPress={() => void salin()} style={styles.secondaryButton}>
            <Text style={styles.submitText}>Salin Token</Text>
          </Pressable>
        </View>
      )}
      <Pressable accessibilityRole="button" onPress={() => void daftar()} disabled={loading} style={[styles.submitButton, loading && styles.submitButtonDisabled]}>
        {loading ? <ActivityIndicator color={styles.submitText.color} /> : <Text style={styles.submitText}>Daftarkan Perangkat</Text>}
      </Pressable>
    </View>
  );
}
