import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { useTema } from "../../context/ThemeContext";
import { supabase } from "../../services/supabase";
import { isRole, type Role } from "../../types/roles";

type Profil = { id: string; nama: string | null; role: Role };

function labelRole(role: Role) {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin";
  return "User";
}

export default function Pengguna() {
  const { role, user } = useAuth();
  const { styles, colors } = useTema();
  const [data, setData] = useState<Profil[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleTerbuka, setRoleTerbuka] = useState<string | null>(null);
  const [sedangProses, setSedangProses] = useState<string | null>(null);
  const prosesRef = useRef(false);

  const muat = async () => {
    setLoading(true);
    const result = await supabase.from("profiles").select("id, nama, role").order("created_at", { ascending: false });
    if (result.error) setError(result.error.message);
    else setData((result.data ?? []) as Profil[]);
    setLoading(false);
  };

  useEffect(() => { if (role === "super_admin") void muat(); }, [role]);

  const ubahRole = async (profil: Profil, next: Role) => {
    if (prosesRef.current) return;
    if (profil.id === user?.id) {
      setError("Tidak dapat mengubah role akun sendiri.");
      return;
    }
    if (profil.role === next) {
      setRoleTerbuka(null);
      return;
    }
    prosesRef.current = true;
    setSedangProses(profil.id);
    setError("");
    try {
      const result = await supabase
        .from("profiles")
        .update({ role: next })
        .eq("id", profil.id)
        .select("id, role")
        .maybeSingle();
      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (!result.data || !isRole(result.data.role)) {
        setError("Role pengguna gagal diubah: tidak ada baris yang berubah.");
        return;
      }
      const roleBaru = result.data.role;
      setData((items) =>
        items.map((item) => (item.id === profil.id ? { ...item, role: roleBaru } : item)),
      );
      setRoleTerbuka(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Role pengguna gagal diubah.");
    } finally {
      prosesRef.current = false;
      setSedangProses(null);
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
          const akunSendiri = item.id === user?.id;
          const sibuk = sedangProses !== null;
          const opsi = [
            { value: "user" as const, label: "User" },
            { value: "admin" as const, label: "Admin" },
            { value: "super_admin" as const, label: "Super Admin" },
          ];
          return (
            <View>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: terbuka, disabled: akunSendiri }}
                disabled={akunSendiri}
                onPress={() => setRoleTerbuka(terbuka ? null : item.id)}
                style={[styles.userRow, akunSendiri && styles.userRowDisabled]}
              >
                <View style={styles.avatar}>
                  <MaterialCommunityIcons name="account" size={22} color={colors.ink} />
                </View>
                <View style={styles.rowContent}>
                  <Text style={styles.rowTitle} numberOfLines={1}>{item.nama ?? "Tanpa nama"}</Text>
                  <Text style={styles.rowSubtitle} numberOfLines={1}>
                    {labelRole(item.role)}{akunSendiri ? " · Akun Anda" : ""}
                  </Text>
                </View>
                {akunSendiri ? null : (
                  <MaterialCommunityIcons name={terbuka ? "chevron-up" : "chevron-down"} size={22} color={colors.inkSubtle} />
                )}
              </Pressable>
              {terbuka && !akunSendiri && (
                <View style={styles.roleOptions}>
                  {opsi.map((pilihan) => (
                    <Pressable
                      key={pilihan.value}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: sibuk }}
                      disabled={sibuk}
                      onPress={() => void ubahRole(item, pilihan.value)}
                      style={[
                        styles.categoryOption,
                        item.role === pilihan.value && styles.categoryOptionSelected,
                        sibuk && styles.submitButtonDisabled,
                      ]}
                    >
                      <Text style={styles.categoryOptionText}>{pilihan.label}</Text>
                      {item.role === pilihan.value ? (
                        <MaterialCommunityIcons name="check" size={18} color={colors.primary} />
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
