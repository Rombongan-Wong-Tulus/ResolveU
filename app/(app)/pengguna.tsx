import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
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
  const { role } = useAuth();
  const { styles, colors } = useTema();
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

  if (role !== "super_admin") {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <View style={styles.centeredContainer}>
          <Text style={styles.emptyText}>Akses khusus super admin.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={data}
        keyExtractor={(item) => item.id}
        refreshing={loading}
        onRefresh={muat}
        ListHeaderComponent={
          error ? (
            <View style={styles.listError}>
              <View style={styles.errorRow}>
                <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.open} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            </View>
          ) : undefined
        }
        ListEmptyComponent={<Text style={styles.emptyText}>{loading ? "Memuat pengguna..." : "Belum ada pengguna."}</Text>}
        renderItem={({ item }) => {
          const terbuka = roleTerbuka === item.id;
          return (
            <View>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: terbuka }}
                onPress={() => setRoleTerbuka(terbuka ? null : item.id)}
                style={styles.userRow}
              >
                <View style={styles.avatar}>
                  <MaterialCommunityIcons name="account" size={22} color={colors.ink} />
                </View>
                <View style={styles.rowContent}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{item.nama ?? "Tanpa nama"}</Text>
                  <Text style={styles.rowSubtitle} numberOfLines={1}>{labelRole(item.role)}</Text>
                </View>
                <MaterialCommunityIcons name={terbuka ? "chevron-up" : "chevron-down"} size={22} color={colors.inkSubtle} />
              </Pressable>
              {terbuka && (
                <View style={styles.roleOptions}>
                  <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "user")} style={[styles.categoryOption, item.role === "user" && styles.categoryOptionSelected]}><Text style={styles.categoryOptionText}>User</Text>{item.role === "user" ? <MaterialCommunityIcons name="check" size={18} color={colors.primary} /> : null}</Pressable>
                  <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "admin")} style={[styles.categoryOption, item.role === "admin" && styles.categoryOptionSelected]}><Text style={styles.categoryOptionText}>Admin</Text>{item.role === "admin" ? <MaterialCommunityIcons name="check" size={18} color={colors.primary} /> : null}</Pressable>
                  <Pressable accessibilityRole="button" onPress={() => void ubahRole(item, "super_admin")} style={[styles.categoryOption, item.role === "super_admin" && styles.categoryOptionSelected]}><Text style={styles.categoryOptionText}>Super Admin</Text>{item.role === "super_admin" ? <MaterialCommunityIcons name="check" size={18} color={colors.primary} /> : null}</Pressable>
                </View>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
