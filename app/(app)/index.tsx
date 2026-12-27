import { useEffect, useMemo, useState } from "react";
import { FlatList, Image, Modal, Pressable, RefreshControl, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { IKON_KATEGORI, isStatus, STATUS, Status, Tiket } from "../../constants/data";
import { useTiket } from "../../context/TiketContext";
import { useTema } from "../../context/ThemeContext";
import { STATUS_COLORS } from "../../constants/styles";
import { Loading } from "../../components/Loading";
import { ErrorMessage } from "../../components/ErrorMessage";
import { useAuth } from "../../context/AuthContext";
import { waktuRelatif } from "../../utils/waktu";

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
  const waktu = waktuRelatif(item.createdAt);

  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/tiket/${item.id}`)} style={styles.ticketRow}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name={IKON_KATEGORI[item.kategori]} size={22} color={colors.ink} />
        </View>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] }]} />
      </View>
      <View style={styles.rowContent}>
        <Text style={styles.rowTitle} numberOfLines={1}>{item.nama}</Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {waktu ? `${item.ruangan} · ${waktu}` : item.ruangan}
        </Text>
      </View>
      <Text style={styles.rowMeta}>{item.status}</Text>
    </Pressable>
  );
}

export default function Index() {
  const router = useRouter();
  const { styles, colors, darkMode, toggleTema } = useTema();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  // Hook membaca filter status dari query param, misal /?status=Open.
  const { status } = useLocalSearchParams<{ status?: string }>();
  const { tiket, loading, error, muatUlang, pesan, setPesan } = useTiket();
  const { user, role, signOut } = useAuth();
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

  const tutupMenu = () => setMenuTerbuka(false);

  const bukaHalaman = (path: "/pengguna" | "/push" | "/referensi") => {
    tutupMenu();
    router.push(path);
  };

  const keluar = () => {
    tutupMenu();
    void signOut();
  };

  const renderTab = (pilihan: FilterStatus) => {
    const aktif = filterAktif === pilihan;
    const jumlah = pilihan === "Semua" ? tiket.length : jumlahPerStatus[pilihan];
    return (
      <Pressable
        key={pilihan}
        accessibilityRole="button"
        onPress={() => pilihFilter(pilihan)}
        style={[styles.tabButton, aktif && styles.tabButtonActive]}
      >
        <Text style={[styles.tabText, aktif && styles.tabTextActive]}>{pilihan} {jumlah}</Text>
      </Pressable>
    );
  };

  // Tampilkan indikator saat data tiket sedang dimuat dari API.
  if (loading) {
    return (
      <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
        <Loading />
      </SafeAreaView>
    );
  }

  // Tampilkan pesan error dan tombol coba lagi jika gagal memuat tiket.
  if (error) {
    return (
      <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
        <ErrorMessage pesan={error} onCoba={muatUlang} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
      <View style={styles.homeHeader}>
        <View style={styles.brandRow}>
          <Image source={require("../../image/ResolveU-Logo.png")} style={styles.headerLogo} resizeMode="contain" />
          <Image
            source={darkMode ? require("../../image/ResolveU-Text-Dark.png") : require("../../image/ResolveU-Text-Light.png")}
            style={styles.headerWordmark}
            resizeMode="contain"
          />
        </View>
        <View style={styles.homeHeaderActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buka notifikasi"
            onPress={() => router.push("/notifikasi")}
            style={styles.iconButton}
          >
            <MaterialCommunityIcons name="bell-outline" size={26} color={colors.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buka menu"
            onPress={() => setMenuTerbuka(true)}
            style={styles.iconButton}
          >
            <MaterialCommunityIcons name="menu" size={26} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <View style={styles.composer}>
        <View style={styles.composerAvatar}>
          <MaterialCommunityIcons name="account" size={22} color={colors.ink} />
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/buat")} style={styles.composerPill}>
          <Text style={styles.composerPlaceholder} numberOfLines={1}>Ada kendala apa hari ini?</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Buat tiket dengan foto"
          onPress={() => router.push("/buat")}
          style={styles.iconButton}
        >
          <MaterialCommunityIcons name="camera-outline" size={26} color={colors.ink} />
        </Pressable>
      </View>

      <FlatList
        style={styles.safeArea}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        data={tiketTersaring}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={muatUlang} tintColor={colors.inkSubtle} />}
        ListHeaderComponent={
          <View>
            {pesan.length > 0 && (
              <View style={styles.notificationBanner}>
                <Text style={styles.notificationText}>{pesan}</Text>
              </View>
            )}
            <View style={styles.tabsRow}>
              {renderTab("Semua")}
              {renderTab("Open")}
              {renderTab("Proses")}
              {renderTab("Selesai")}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>Tidak ada tiket dengan status ini.</Text>
        }
        renderItem={({ item }) => <KartuTiket item={item} />}
      />

      <Modal visible={menuTerbuka} transparent animationType="none" onRequestClose={tutupMenu}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityRole="button" accessibilityLabel="Tutup menu" onPress={tutupMenu} style={styles.modalBackdrop} />
          <SafeAreaView edges={["top"]} pointerEvents="box-none" style={styles.modalLayer}>
            <View style={styles.menuPanel}>
              <View style={styles.menuProfile}>
                <View style={styles.menuProfileAvatar}>
                  <MaterialCommunityIcons name="account" size={20} color={colors.ink} />
                </View>
                <View style={styles.menuProfileText}>
                  <Text style={styles.menuName} numberOfLines={1}>{namaPengguna}</Text>
                  <Text style={styles.menuRole}>{labelRole(role)}</Text>
                </View>
              </View>
              <View style={styles.menuDivider} />
              {role === "super_admin" && (
                <Pressable accessibilityRole="button" onPress={() => bukaHalaman("/pengguna")} style={styles.menuItem}>
                  <MaterialCommunityIcons name="account-group-outline" size={22} color={colors.ink} />
                  <Text style={styles.menuItemText}>Kelola pengguna</Text>
                </Pressable>
              )}
              <Pressable accessibilityRole="button" onPress={() => bukaHalaman("/push")} style={styles.menuItem}>
                <MaterialCommunityIcons name="cellphone-message" size={22} color={colors.ink} />
                <Text style={styles.menuItemText}>Push notification</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => bukaHalaman("/referensi")} style={styles.menuItem}>
                <MaterialCommunityIcons name="database-outline" size={22} color={colors.ink} />
                <Text style={styles.menuItemText}>Contoh tiket (API)</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={toggleTema} style={styles.menuItem}>
                <MaterialCommunityIcons name={darkMode ? "weather-sunny" : "weather-night"} size={22} color={colors.ink} />
                <Text style={styles.menuItemText}>{darkMode ? "Mode terang" : "Mode gelap"}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={keluar} style={styles.menuItem}>
                <MaterialCommunityIcons name="logout" size={22} color={colors.ink} />
                <Text style={styles.menuItemText}>Keluar</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
