import { useEffect, useMemo } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { isStatus, STATUS, Status, Tiket } from "../../constants/data";
import { useTiket } from "../../context/TiketContext";
import { useTema } from "../../context/ThemeContext";
import { STATUS_COLORS } from "../../constants/styles";
import { Loading } from "../../components/Loading";
import { ErrorMessage } from "../../components/ErrorMessage";
import { useAuth } from "../../context/AuthContext";

const OPSI_FILTER = ["Semua", ...STATUS] as const;
type FilterStatus = (typeof OPSI_FILTER)[number];

function labelRole(role: "user" | "admin" | "super_admin" | null) {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin";
  return "User";
}

function KartuTiket({ item }: { item: Tiket }) {
  const router = useRouter();
  const { styles, colors } = useTema();

  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/tiket/${item.id}`)} style={styles.ticketCard}>
      <View style={styles.ticketHeader}>
        <Text style={styles.ticketName} numberOfLines={1}>{item.nama}</Text>
        <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.ticketInfoRow}>
        <MaterialCommunityIcons name="map-marker-outline" size={16} color={colors.inkSubtle} />
        <Text style={styles.ticketDetail}>{item.ruangan}</Text>
      </View>
      <View style={styles.ticketInfoRow}>
        <MaterialCommunityIcons name="tag-outline" size={16} color={colors.inkSubtle} />
        <Text style={styles.ticketDetail}>{item.kategori}</Text>
      </View>
      <Text style={styles.ticketDescription} numberOfLines={2}>{item.deskripsi}</Text>
    </Pressable>
  );
}

export default function Index() {
  const router = useRouter();
  const { styles, colors, darkMode } = useTema();

  // Hook membaca filter status dari query param, misal /?status=Open.
  const { status } = useLocalSearchParams<{ status?: string }>();
  const { tiket, loading, error, muatUlang, pesan, setPesan } = useTiket();
  const { user, role } = useAuth();
  const namaPengguna = user?.user_metadata?.nama || user?.email || "Pengguna";


  // Hook menghilangkan notifikasi setelah 2,5 detik dan membatalkan timer saat pesan berubah.
  useEffect(() => {
    if (!pesan) return;
    const timer = setTimeout(() => setPesan(""), 2500);
    return () => clearTimeout(timer);
  }, [pesan]);

  // Nilai filter divalidasi dengan isStatus; tidak valid dianggap "Semua".
  const filterAktif: FilterStatus =
    status !== undefined && isStatus(status) ? status : "Semua";

  // Hook menghitung daftar tiket sesuai filter dan jumlah tiap status.
  const tiketTersaring = useMemo(
    () =>
      filterAktif === "Semua"
        ? tiket
        : tiket.filter((item) => item.status === filterAktif),
    [tiket, filterAktif],
  );

  const jumlahPerStatus = useMemo(() => {
    const jumlah: Record<Status, number> = { Open: 0, Proses: 0, Selesai: 0 };
    for (const item of tiket) jumlah[item.status] += 1;
    return jumlah;
  }, [tiket]);

  // Router menyimpan pilihan filter ke query param ("Semua" menghapus filter).
  const pilihFilter = (pilihan: FilterStatus) => {
    router.setParams({ status: pilihan === "Semua" ? undefined : pilihan });
  };

  // Tampilkan indikator saat data tiket sedang dimuat dari API.
  if (loading) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <Loading />
      </SafeAreaView>
    );
  }

  // Tampilkan pesan error dan tombol coba lagi jika gagal memuat tiket.
  if (error) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <ErrorMessage pesan={error} onCoba={muatUlang} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <FlatList
        style={styles.safeArea}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}
        data={tiketTersaring}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={muatUlang} />}
        ListHeaderComponent={
          <View>
            <View style={[styles.header, styles.dashboardHeader]}>
              {role === "super_admin" && (
                <Pressable accessibilityRole="button" onPress={() => router.push("/pengguna")} style={styles.menuOption}>
                  <View style={styles.menuOptionContent}>
                    <MaterialCommunityIcons name="account-group-outline" size={20} color={colors.inkMuted} />
                    <Text style={styles.menuOptionText}>Kelola pengguna</Text>
                  </View>
                </Pressable>
              )}
            </View>
            {pesan.length > 0 && (
              <View style={styles.notificationBanner}>
                <Text style={styles.notificationText}>{pesan}</Text>
              </View>
            )}
            <View style={styles.statusSummaryRow}>
              <Pressable accessibilityRole="button" onPress={() => pilihFilter("Open")} style={styles.statusSummaryCard}>
                <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.open} />
                <Text style={styles.statusSummaryLabel}>Open</Text>
                <Text style={styles.statusSummaryValue}>{jumlahPerStatus.Open}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => pilihFilter("Proses")} style={styles.statusSummaryCard}>
                <MaterialCommunityIcons name="progress-clock" size={20} color={colors.proses} />
                <Text style={styles.statusSummaryLabel}>Proses</Text>
                <Text style={styles.statusSummaryValue}>{jumlahPerStatus.Proses}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => pilihFilter("Selesai")} style={styles.statusSummaryCard}>
                <MaterialCommunityIcons name="check-circle-outline" size={20} color={colors.selesai} />
                <Text style={styles.statusSummaryLabel}>Selesai</Text>
                <Text style={styles.statusSummaryValue}>{jumlahPerStatus.Selesai}</Text>
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push("/buat")} style={styles.submitButton}>
              <View style={styles.buttonContent}>
                <MaterialCommunityIcons name="plus-circle-outline" size={20} color={colors.onPrimary} />
                <Text style={styles.submitText}>Buat Tiket</Text>
              </View>
            </Pressable>
            <View style={styles.ticketSectionHeading}>
              <MaterialCommunityIcons name="ticket-outline" size={20} color={colors.inkMuted} />
              <Text style={styles.dashboardListTitle}>Daftar Tiket</Text>
            </View>
            <View style={styles.filterContent}>
              <FlatList
                horizontal
                data={OPSI_FILTER}
                keyExtractor={(item) => item}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <Pressable accessibilityRole="button" onPress={() => pilihFilter(item)} style={[styles.filterOption, filterAktif === item && styles.filterOptionActive]}>
                    <Text style={[styles.filterOptionText, filterAktif === item && styles.filterOptionTextActive]}>{item}</Text>
                  </Pressable>
                )}
              />
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push("/referensi")} style={styles.secondaryButton}>
              <Text style={styles.secondaryText}>Contoh Tiket (API)</Text>
            </Pressable>

          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>Tidak ada tiket dengan status ini.</Text>
        }
        renderItem={({ item }) => <KartuTiket item={item} />}
      />
    </SafeAreaView>
  );
}