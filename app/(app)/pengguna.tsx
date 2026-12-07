import { useEffect, useState } from "react";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { useTema } from "../../context/ThemeContext";
import { supabase } from "../../services/supabase";
import type { Role } from "../../types/roles";

type Profil = { id: string; nama: string | null; role: Role };

export default function Pengguna() {
  const router = useRouter();
  const { role } = useAuth();
  const { styles, colors, darkMode } = useTema();
  const [data, setData] = useState<Profil[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleTerbuka, setRoleTerbuka] = useState<string | null>(null);

  const muat = async () => {
    setLoading(true);
    const result = await supabase.from("profiles").select("id, nama, role").order("created_at", { ascending: false });
    if (result.error) setError(result.error.message);
    else setData((result.data ?? []) as Profil[]);
    setLoading(false);
  };

  useEffect(() => { if (role === "super_admin") void muat(); }, [role]);

  const ubahRole = async (profil: Profil, next: Role) => {
    const result = await supabase.from("profiles").update({ role: next }).eq("id", profil.id);
    if (result.error) setError(result.error.message);
    else {
      setData((items) => items.map((item) => item.id === profil.id ? { ...item, role: next } : item));
      setRoleTerbuka(null);
    }
  };

  if (role !== "super_admin") return <SafeAreaView style={styles.safeArea}><View style={styles.centeredContainer}><Text style={styles.emptyText}>Akses khusus super admin.</Text></View></SafeAreaView>;
  return <SafeAreaView style={styles.safeArea}>
    <FlatList
      contentContainerStyle={styles.container}
      data={data}
      keyExtractor={(item) => item.id}
      refreshing={loading}
      onRefresh={muat}
      ListHeaderComponent={<View><View style={styles.brandRow}><Image source={require("../../image/ResolveU-Logo.png")} style={styles.headerLogo} resizeMode="contain" /><Image source={darkMode ? require("../../image/ResolveU-Text-Dark.png") : require("../../image/ResolveU-Text-Light.png")} style={styles.headerWordmark} resizeMode="contain" /><MaterialCommunityIcons name="account-group-outline" size={20} color={colors.inkSubtle} /><Text style={styles.title}>Pengguna</Text></View>{error ? <Text style={styles.errorText}>{error}</Text> : null}</View>}
      ListEmptyComponent={<Text style={styles.emptyText}>{loading ? "Memuat pengguna..." : "Belum ada pengguna."}</Text>}
      renderItem={({ item }) => <View style={styles.ticketCard}>
        <Text style={styles.ticketName}>{item.nama ?? "Tanpa nama"}</Text>
        <Text style={styles.ticketDetail}>Role: {item.role}</Text>
        <Pressable accessibilityRole="button" onPress={() => setRoleTerbuka(roleTerbuka === item.id ? null : item.id)} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>{roleTerbuka === item.id ? "Tutup pilihan" : "Pilih role"}</Text>
        </Pressable>
        {roleTerbuka === item.id && <View style={styles.categoryOptions}>
          <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "user")} style={styles.categoryOption}><Text style={styles.categoryOptionText}>user</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "admin")} style={styles.categoryOption}><Text style={styles.categoryOptionText}>admin</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "super_admin")} style={styles.categoryOption}><Text style={styles.categoryOptionText}>super_admin</Text></Pressable>
        </View>}
      </View>}
    />
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.secondaryButton}><Text style={styles.secondaryText}>Kembali</Text></Pressable>
  </SafeAreaView>;
}
