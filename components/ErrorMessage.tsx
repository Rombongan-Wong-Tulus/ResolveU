import { Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTema } from "../context/ThemeContext";

export function ErrorMessage({
  pesan,
  onCoba,
}: {
  pesan: string;
  onCoba: () => void;
}) {
  const { styles, colors } = useTema();

  // Tampilkan pesan dan tombol coba lagi di tengah layar.
  return (
    <View style={styles.centeredContainer}>
      <MaterialCommunityIcons name="alert-circle-outline" size={28} color={colors.open} />
      <Text style={styles.errorMessageText}>{pesan}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onCoba}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryText}>Coba Lagi</Text>
      </Pressable>
    </View>
  );
}
