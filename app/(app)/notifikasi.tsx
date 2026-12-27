import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../../context/ThemeContext";
import { ambilNotifikasi, tandaiNotifikasi, type AppNotification } from "../../services/notificationService";

export default function Notifikasi() {
  const { styles, colors } = useTema();
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const muat = async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await ambilNotifikasi());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Notifikasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void muat(); }, []);

  const bukaNotifikasi = (item: AppNotification) => {
    if (!item.is_read) {
      void tandaiNotifikasi(item.id);
      setItems((current) => current.map((value) => value.id === item.id ? { ...value, is_read: true } : value));
    }
    if (item.tiket_id) router.push(`/tiket/${item.tiket_id}`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.container}
        data={items}
        refreshing={loading}
        onRefresh={() => void muat()}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.centeredContainer}>
            <MaterialCommunityIcons name={error ? "alert-circle-outline" : "bell-outline"} size={24} color={error ? colors.open : colors.inkSubtle} />
            <Text style={error ? styles.errorText : styles.emptyText}>{error || (loading ? "Memuat notifikasi..." : "Belum ada notifikasi.")}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={[styles.notificationItem, !item.is_read && styles.notificationUnread]} onPress={() => bukaNotifikasi(item)}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            <Text style={styles.notificationBody}>{item.body}</Text>
            <Text style={styles.notificationDate}>{new Date(item.created_at).toLocaleString()}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}
