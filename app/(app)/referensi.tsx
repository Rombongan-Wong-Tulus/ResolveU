import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { muatTiket } from "../../services/tiketService";
import { IKON_KATEGORI, type Tiket } from "../../constants/data";
import { useTema } from "../../context/ThemeContext";
import { STATUS_COLORS } from "../../constants/styles";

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
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={items}
        refreshing={loading}
        onRefresh={muat}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.centeredContainer}>
            <MaterialCommunityIcons name={error ? "alert-circle-outline" : "database-outline"} size={28} color={error ? colors.open : colors.inkSubtle} />
            <Text style={error ? styles.errorText : styles.emptyText}>{loading ? "Memuat data API..." : error || "Tidak ada tiket."}</Text>
            {!loading && error ? <Pressable onPress={muat} style={styles.secondaryButton}><Text style={styles.secondaryText}>Coba lagi</Text></Pressable> : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.ticketRow}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <MaterialCommunityIcons name={IKON_KATEGORI[item.kategori]} size={22} color={colors.ink} />
              </View>
              <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] }]} />
            </View>
            <View style={styles.rowContent}>
              <Text style={styles.rowTitle} numberOfLines={1}>{item.deskripsi}</Text>
              <Text style={styles.rowSubtitle} numberOfLines={1}>{item.ruangan} · {item.kategori}</Text>
            </View>
            <Text style={styles.rowMeta}>{item.status}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
