import { ActivityIndicator, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTema } from "../context/ThemeContext";

export function Loading({ pesan = "Memuat tiket..." }: { pesan?: string }) {
  const { styles, colors } = useTema();

  // Tampilkan indikator dan pesan di tengah layar.
  return (
    <View style={styles.centeredContainer}>
      <MaterialCommunityIcons name="loading" size={24} color={colors.primary} />
      <ActivityIndicator size="small" color={colors.primary} />
      <Text style={styles.loadingText}>{pesan}</Text>
    </View>
  );
}
