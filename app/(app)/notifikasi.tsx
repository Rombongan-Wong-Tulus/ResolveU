import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../../context/ThemeContext";
import { ambilNotifikasi, tandaiNotifikasi, type AppNotification } from "../../services/notificationService";

export default function Notifikasi() {
  const { styles } = useTema();
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const muat = async () => { setLoading(true); try { setItems(await ambilNotifikasi()); } catch (err) { setError(err instanceof Error ? err.message : "Notifikasi gagal dimuat."); } finally { setLoading(false); } };
  useEffect(() => { void muat(); }, []);
  return <SafeAreaView style={styles.safeArea}><FlatList contentContainerStyle={styles.container} data={items} refreshing={loading} onRefresh={() => void muat()} keyExtractor={(item) => item.id} ListEmptyComponent={<Text style={styles.emptyText}>{error || (loading ? "Memuat notifikasi..." : "Belum ada notifikasi.")}</Text>} renderItem={({ item }) => <Pressable style={[styles.notificationItem, !item.is_read && styles.notificationUnread]} onPress={() => { if (!item.is_read) { void tandaiNotifikasi(item.id); setItems((current) => current.map((value) => value.id === item.id ? { ...value, is_read: true } : value)); } if (item.tiket_id) router.push(`/tiket/${item.tiket_id}`); }}><Text style={styles.notificationTitle}>{item.title}</Text><Text style={styles.notificationBody}>{item.body}</Text><Text style={styles.notificationDate}>{new Date(item.created_at).toLocaleString()}</Text></Pressable>} /></SafeAreaView>;
}
