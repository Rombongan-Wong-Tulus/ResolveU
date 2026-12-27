import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { muatTiket } from "../../services/tiketService";
import type { Tiket } from "../../constants/data";
import { useTema } from "../../context/ThemeContext";

export default function Referensi() {
  const { styles, colors } = useTema();
  const [items, setItems] = useState<Tiket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const muat = () => {
    setLoading(true);
    setError("");
    muatTiket()
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : "Gagal memuat data API."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { muat(); }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.container}
        data={items}
        refreshing={loading}
        onRefresh={muat}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<Text style={styles.pageTitle}>Contoh Tiket (API)</Text>}
        ListEmptyComponent={
          <View style={styles.centeredContainer}>
            <MaterialCommunityIcons name={error ? "alert-circle-outline" : "database-outline"} size={24} color={error ? colors.open : colors.inkSubtle} />
            <Text style={error ? styles.errorText : styles.emptyText}>{loading ? "Memuat data API..." : error || "Tidak ada tiket."}</Text>
            {!loading && error ? <Pressable onPress={muat} style={styles.secondaryButton}><Text style={styles.secondaryText}>Coba lagi</Text></Pressable> : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.ticketCard}>
            <Text style={styles.ticketName}>{item.nama}</Text>
            <Text style={styles.ticketDetail}>{item.kategori} · {item.status}</Text>
            <Text style={styles.ticketDescription} numberOfLines={2}>{item.deskripsi}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
