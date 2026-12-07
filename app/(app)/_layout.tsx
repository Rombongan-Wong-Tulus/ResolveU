import { Stack } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useTema } from "../../context/ThemeContext";
import { buatHeaderOptions } from "../../constants/styles";

function HeaderActions() {
  const { signOut } = useAuth();
  const { darkMode, toggleTema, styles } = useTema();
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={darkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
        onPress={toggleTema}
        style={styles.themeButton}
      >
        <View style={styles.headerActionContent}>
          <MaterialCommunityIcons name={darkMode ? "weather-sunny" : "weather-night"} size={18} color={styles.themeButtonText.color} />
          <Text style={styles.themeButtonText}>{darkMode ? "Mode terang" : "Mode gelap"}</Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Keluar dari akun" onPress={signOut} style={styles.themeButton}>
        <View style={styles.headerActionContent}>
          <MaterialCommunityIcons name="logout" size={18} color={styles.themeButtonText.color} />
          <Text style={styles.themeButtonText}>Keluar</Text>
        </View>
      </Pressable>
    </View>
  );
}

export default function AppLayout() {
  const { colors } = useTema();
  return (
    <Stack screenOptions={buatHeaderOptions(colors)}>
      <Stack.Screen name="index" options={{ title: "ResolveU", headerRight: () => <HeaderActions /> }} />
      <Stack.Screen name="buat" options={{ title: "Buat Tiket", presentation: "modal" }} />
      <Stack.Screen name="tiket/[id]" options={{ title: "Detail Tiket" }} />
      <Stack.Screen name="pengguna" options={{ title: "Pengguna" }} />
    </Stack>
  );
}
