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

function labelRole(role: Role) {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin";
  return "User";
}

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
      ListHeaderComponent={<View><View style={styles.pageHeading}><MaterialCommunityIcons name="account-group-outline" size={24} color={colors.inkMuted} /><View><Text style={styles.pageTitle}>Kelola Pengguna</Text><Text style={styles.pageSubtitle}>Atur akses dan role akun</Text></View></View>{error ? <Text style={styles.errorText}>{error}</Text> : null}</View>}
      ListEmptyComponent={<Text style={styles.emptyText}>{loading ? "Memuat pengguna..." : "Belum ada pengguna."}</Text>}
      renderItem={({ item }) => <View style={styles.ticketCard}>
        <Text style={styles.ticketName}>{item.nama ?? "Tanpa nama"}</Text>
        <View style={styles.userRoleRow}>
          <MaterialCommunityIcons name="shield-account-outline" size={18} color={colors.inkSubtle} />
          <Text style={styles.ticketDetail}>{labelRole(item.role)}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: roleTerbuka === item.id }} onPress={() => setRoleTerbuka(roleTerbuka === item.id ? null : item.id)} style={styles.roleDropdown}>
          <View style={styles.dropdownLabelRow}>
            <Text style={styles.filterDropdownText}>{roleTerbuka === item.id ? "Tutup pilihan" : "Pilih role"}</Text>
            <MaterialCommunityIcons name={roleTerbuka === item.id ? "chevron-up" : "chevron-down"} size={20} color={colors.inkSubtle} />
          </View>
        </Pressable>
        {roleTerbuka === item.id && <View style={styles.categoryOptions}>
          <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "user")} style={[styles.categoryOption, item.role === "user" && styles.categoryOptionSelected]}><Text style={styles.categoryOptionText}>User</Text>{item.role === "user" ? <MaterialCommunityIcons name="check" size={18} color={colors.primary} /> : null}</Pressable>
          <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "admin")} style={[styles.categoryOption, item.role === "admin" && styles.categoryOptionSelected]}><Text style={styles.categoryOptionText}>Admin</Text>{item.role === "admin" ? <MaterialCommunityIcons name="check" size={18} color={colors.primary} /> : null}</Pressable>
          <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "super_admin")} style={[styles.categoryOption, item.role === "super_admin" && styles.categoryOptionSelected]}><Text style={styles.categoryOptionText}>Super Admin</Text>{item.role === "super_admin" ? <MaterialCommunityIcons name="check" size={18} color={colors.primary} /> : null}</Pressable>
        </View>}
      </View>}
    />
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.secondaryButton}><Text style={styles.secondaryText}>Kembali</Text></Pressable>
  </SafeAreaView>;
}
