import { Pressable, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { statusBerikutnya } from "../../../constants/data";
import { useTiket } from "../../../context/TiketContext";
import { useAuth } from "../../../context/AuthContext";
import { useTema } from "../../../context/ThemeContext";
import { STATUS_COLORS } from "../../../constants/styles";
import { Loading } from "../../../components/Loading";

export default function DetailTiket() {
  // Hook mengambil id dari URL, misal /tiket/1 -> "1".
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { styles, colors } = useTema();
  const { role } = useAuth();
  const { tiket, loading, ubahStatus, hapus, setPesan } = useTiket();
  const [responsAdmin, setResponsAdmin] = useState("");
  const tiketDitemukan = tiket.find((item) => item.id === id);
  const statusSelanjutnya = tiketDitemukan
    ? statusBerikutnya(tiketDitemukan.status)
    : null;

  const kembali = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  // Status diperbarui bersama notifikasi untuk ditampilkan di daftar.
  const perbaruiStatus = async () => {
    if (!tiketDitemukan || !statusSelanjutnya) return;
    try {
      await ubahStatus(tiketDitemukan.id, statusSelanjutnya, responsAdmin);
      setPesan("Status tiket diperbarui");
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Status gagal diperbarui.");
    }
  };

  const hapusTiket = async () => {
    if (!tiketDitemukan) return;
    try {
      await hapus(tiketDitemukan.id);
      router.replace("/");
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Tiket gagal dihapus.");
    }
  };

  // Tampilkan indikator saat data tiket sedang dimuat dari API.
  if (loading) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <Loading />
      </SafeAreaView>
    );
  }

  if (!tiketDitemukan) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <View style={styles.centeredContainer}>
          <Text style={styles.emptyText}>Tiket tidak ditemukan</Text>
          <Pressable
            accessibilityRole="button"
            onPress={kembali}
            style={styles.secondaryButton}
          >
            <View style={styles.buttonContent}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={colors.ink} />
              <Text style={styles.secondaryText}>Kembali</Text>
            </View>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.ticketCard}>
          <View style={styles.ticketHeader}>
            <Text style={styles.ticketName}>{tiketDitemukan.nama}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: STATUS_COLORS[tiketDitemukan.status] },
              ]}
            >
              <Text style={styles.statusText}>{tiketDitemukan.status}</Text>
            </View>
          </View>
          <Text style={styles.ticketDetail}>Ruangan: {tiketDitemukan.ruangan}</Text>
          <Text style={styles.ticketDetail}>Kategori: {tiketDitemukan.kategori}</Text>
          <View style={styles.deskripsiBlock}>
            <Text style={styles.ticketDescription}>{tiketDitemukan.deskripsi}</Text>
          </View>
          {tiketDitemukan.adminResponse && (
            <View style={styles.deskripsiBlock}>
              <Text style={styles.ticketDetail}>Respons Admin</Text>
              <Text style={styles.ticketDescription}>{tiketDitemukan.adminResponse}</Text>
            </View>
          )}
        </View>
        <View style={styles.buttonColumn}>
          {(role === "admin" || role === "super_admin") && (
            <TextInput
              multiline
              placeholder="Tulis respons penanganan"
              placeholderTextColor="#8a8f98"
              value={responsAdmin}
              accessibilityLabel="Respons admin"
              textAlignVertical="top"
              onChangeText={setResponsAdmin}
              style={styles.input}
            />
          )}
          {(role === "admin" || role === "super_admin") && statusSelanjutnya && (
            <Pressable
              accessibilityRole="button"
              onPress={perbaruiStatus}
              style={styles.submitButton}
            >
              <View style={styles.buttonContent}>
                <MaterialCommunityIcons name="progress-check" size={20} color={colors.onPrimary} />
                <Text style={styles.submitText}>Ubah ke {statusSelanjutnya}</Text>
              </View>
            </Pressable>
          )}
          {role === "super_admin" && (
            <Pressable
              accessibilityRole="button"
              onPress={hapusTiket}
              style={styles.secondaryButton}
            >
              <View style={styles.buttonContent}>
                <MaterialCommunityIcons name="delete-outline" size={20} color={colors.ink} />
                <Text style={styles.secondaryText}>Hapus</Text>
              </View>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={kembali}
            style={styles.secondaryButton}
          >
            <View style={styles.buttonContent}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={colors.ink} />
              <Text style={styles.secondaryText}>Kembali</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
