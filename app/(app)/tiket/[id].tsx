import { ActivityIndicator, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as Notifications from "expo-notifications";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Image } from "react-native";
import { ambilFoto, ambilLampiran, pilihFotoDokumen, pilihFotoGaleri, unggahFoto, type FotoPilihan } from "../../../services/attachmentService";
import { ambilTiketById } from "../../../services/tiketSupabase";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { statusBerikutnya, type Tiket } from "../../../constants/data";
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
  const [foto, setFoto] = useState<FotoPilihan | null>(null);
  const [lampiran, setLampiran] = useState<Array<{ id: string; url: string; file_name: string; error?: string }>>([]);
  const [menyimpan, setMenyimpan] = useState(false);
  const [notificationId, setNotificationId] = useState<string | null>(null);
  const [pesanNotif, setPesanNotif] = useState<string | null>(null);
  const [tiketFallback, setTiketFallback] = useState<Tiket | null>(null);
  const [memuatFallback, setMemuatFallback] = useState(false);
  const menyimpanRef = useRef(false);
  const tiketDitemukan = tiket.find((item) => item.id === id) ?? tiketFallback;
  useEffect(() => {
    if (!id || tiket.some((item) => item.id === id)) return;
    setMemuatFallback(true);
    void ambilTiketById(id)
      .then(setTiketFallback)
      .catch(() => setTiketFallback(null))
      .finally(() => setMemuatFallback(false));
  }, [id, tiket]);
  useEffect(() => { if (id) void ambilLampiran(id).then(setLampiran).catch(() => setLampiran([])); }, [id]);

  const statusSelanjutnya = tiketDitemukan
    ? statusBerikutnya(tiketDitemukan.status)
    : null;

  const kembali = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  // Status diperbarui bersama notifikasi untuk ditampilkan di daftar.
  const perbaruiStatus = async () => {
    if (!tiketDitemukan || !statusSelanjutnya || menyimpanRef.current) return;
    menyimpanRef.current = true;
    try {
      setMenyimpan(true);
      await ubahStatus(tiketDitemukan.id, statusSelanjutnya, responsAdmin);
      const currentUser = (await import("../../../services/supabase")).supabase.auth.getUser();
      const { data: authData } = await currentUser;
      if (foto && authData.user) { await unggahFoto(tiketDitemukan.id, authData.user.id, foto); setFoto(null); setLampiran(await ambilLampiran(tiketDitemukan.id)); }
      setPesan("Status tiket diperbarui");
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Status gagal diperbarui.");
    } finally {
      menyimpanRef.current = false;
      setMenyimpan(false);
    }
  };

  const ingatkanSaya = async () => {
    if (!tiketDitemukan) return;
    if (notificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
        setNotificationId(null);
      } catch (e) {
        setPesanNotif("Gagal batal pengingat lama: " + (e instanceof Error ? e.message : String(e)));
        return;
      }
    }
    try {
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("resolveu_reminder", {
          name: "Pengingat Tiket",
          importance: Notifications.AndroidImportance.MAX,
        });
      }
      const { status: statusPerizinan } = await Notifications.getPermissionsAsync();
      if (statusPerizinan !== "granted") {
        const { status: permintaan } = await Notifications.requestPermissionsAsync();
        if (permintaan !== "granted") {
          setPesanNotif("Izin notifikasi ditolak");
          return;
        }
      }
      const scheduledId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Pengingat tiket",
          body: tiketDitemukan.nama,
          data: { screen: `/tiket/${id}` },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
          channelId: "resolveu_reminder",
        },
      });
      setNotificationId(scheduledId);
      setPesanNotif("Pengingat dijadwalkan (5 detik)");
    } catch (e) {
      setPesanNotif("Gagal menjadwalkan: " + (e instanceof Error ? e.message : String(e)));
    }
  };

  const batalkanPengingat = async () => {
    if (!notificationId) return;
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      setNotificationId(null);
      setPesanNotif("Pengingat dibatalkan");
    } catch (e) {
      setPesanNotif("Gagal membatalkan: " + (e instanceof Error ? e.message : String(e)));
    }
  };

  const hapusTiket = async () => {
    if (!tiketDitemukan || menyimpanRef.current) return;
    menyimpanRef.current = true;
    setMenyimpan(true);
    try {
      await hapus(tiketDitemukan.id);
      router.replace("/");
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Tiket gagal dihapus.");
    } finally {
      menyimpanRef.current = false;
      setMenyimpan(false);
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

  if (memuatFallback) {
    return (
      <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
        <Loading pesan="Memuat detail tiket..." />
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
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.detailSection}>
          <Text style={styles.detailSectionTitle}>Info Tiket</Text>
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
          {lampiran.length > 0 && <View style={styles.photoGallery}>{lampiran.map((item) => item.url ? <Image key={item.id} source={{ uri: item.url }} style={styles.photoImage} /> : <Text key={item.id} style={styles.errorText}>{item.error ?? "Foto tidak tersedia."}</Text>)}</View>}
          {tiketDitemukan.adminResponse && (
            <View style={styles.deskripsiBlock}>
              <Text style={styles.ticketDetail}>Respons Admin</Text>
              <Text style={styles.ticketDescription}>{tiketDitemukan.adminResponse}</Text>
            </View>
          )}
        </View>
        <View style={styles.buttonColumn}>
          <Pressable accessibilityRole="button" onPress={() => void ingatkanSaya()} style={styles.submitButton}>
            <Text style={styles.submitText}>Ingatkan saya</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void batalkanPengingat()} disabled={!notificationId} style={[styles.secondaryButton, !notificationId && styles.submitButtonDisabled]}>
            <Text style={styles.secondaryText}>Batalkan pengingat</Text>
          </Pressable>
          {(role === "admin" || role === "super_admin") && (
            <TextInput
              multiline
              placeholder="Tulis respons penanganan"
              placeholderTextColor={colors.inkSubtle}
              value={responsAdmin}
              accessibilityLabel="Respons admin"
              textAlignVertical="top"
              onChangeText={setResponsAdmin}
              style={styles.input}
            />
          )}
          {(role === "admin" || role === "super_admin") && <View style={styles.photoActions}>
             <Pressable accessibilityRole="button" onPress={() => void ambilFoto().then(setFoto)} style={[styles.secondaryButton, styles.photoAction]}><MaterialCommunityIcons name="camera-outline" size={20} color={colors.ink} /><Text style={styles.secondaryText}>Foto</Text></Pressable>
             <Pressable accessibilityRole="button" onPress={() => void pilihFotoGaleri().then(setFoto)} style={[styles.secondaryButton, styles.photoAction]}><MaterialCommunityIcons name="image-multiple-outline" size={20} color={colors.ink} /><Text style={styles.secondaryText}>Galeri</Text></Pressable>
             <Pressable accessibilityRole="button" onPress={() => void pilihFotoDokumen().then(setFoto)} style={[styles.secondaryButton, styles.photoAction]}><MaterialCommunityIcons name="file-image-outline" size={20} color={colors.ink} /><Text style={styles.secondaryText}>Berkas</Text></Pressable>
           </View>}
          {foto ? <Image source={{ uri: foto.uri }} style={styles.photoImage} /> : null}
          {(role === "admin" || role === "super_admin") && statusSelanjutnya && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void perbaruiStatus()}
              disabled={menyimpan}
              style={styles.submitButton}
            >
              <View style={styles.buttonContent}>
                <MaterialCommunityIcons name="progress-check" size={20} color={colors.onPrimary} />
                {menyimpan ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.submitText}>Ubah ke {statusSelanjutnya}</Text>}
              </View>
            </Pressable>
          )}
          {role === "super_admin" && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void hapusTiket()}
              disabled={menyimpan}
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
          {pesanNotif && <Text style={styles.notificationText}>{pesanNotif}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
