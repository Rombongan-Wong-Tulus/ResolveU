import { ActivityIndicator, Image, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as Notifications from "expo-notifications";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { ambilFoto, ambilLampiran, pilihFotoDokumen, pilihFotoGaleri, unggahFoto, type FotoPilihan } from "../../../services/attachmentService";
import { ambilTiketById } from "../../../services/tiketSupabase";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { IKON_KATEGORI, statusBerikutnya, type Tiket } from "../../../constants/data";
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
      await ubahStatus(tiketDitemukan.id, tiketDitemukan.status, statusSelanjutnya, responsAdmin);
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

  const bolehTangani = role === "admin" || role === "super_admin";

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.screenContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.detailHeaderRow}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name={IKON_KATEGORI[tiketDitemukan.kategori]} size={22} color={colors.ink} />
            </View>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: STATUS_COLORS[tiketDitemukan.status] },
              ]}
            />
          </View>
          <View style={styles.detailHeaderText}>
            <Text style={styles.rowTitle} numberOfLines={1}>{tiketDitemukan.nama}</Text>
            <Text style={styles.rowSubtitle} numberOfLines={1}>
              {tiketDitemukan.ruangan} · {tiketDitemukan.kategori}
            </Text>
          </View>
          <Text style={styles.rowMeta}>{tiketDitemukan.status}</Text>
        </View>

        <Text style={styles.detailDescription}>{tiketDitemukan.deskripsi}</Text>

        {lampiran.length > 0 && (
          <View style={styles.attachments}>
            {lampiran.map((item) => item.url ? (
              <Image key={item.id} source={{ uri: item.url }} style={styles.photoImage} />
            ) : (
              <View key={item.id} style={styles.errorRow}>
                <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.open} />
                <Text style={styles.errorText}>{item.error ?? "Foto tidak tersedia."}</Text>
              </View>
            ))}
          </View>
        )}

        {tiketDitemukan.adminResponse && (
          <>
            <Text style={styles.detailSubTitle}>Respons Admin</Text>
            <Text style={styles.detailBody}>{tiketDitemukan.adminResponse}</Text>
          </>
        )}

        <View style={styles.reminderRow}>
          <Pressable accessibilityRole="button" onPress={() => void ingatkanSaya()} style={styles.reminderButton}>
            <MaterialCommunityIcons name="bell-ring-outline" size={20} color={colors.ink} />
            <Text style={styles.reminderText}>Ingatkan saya</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => void batalkanPengingat()}
            disabled={!notificationId}
            style={[styles.reminderButton, !notificationId && styles.submitButtonDisabled]}
          >
            <MaterialCommunityIcons name="bell-off-outline" size={20} color={colors.ink} />
            <Text style={styles.reminderText}>Batalkan</Text>
          </Pressable>
        </View>

        {bolehTangani && (
          <>
            <Text style={styles.detailSectionTitle}>Penanganan</Text>
            <TextInput
              multiline
              placeholder="Tulis respons penanganan"
              placeholderTextColor={colors.inkSubtle}
              value={responsAdmin}
              accessibilityLabel="Respons admin"
              textAlignVertical="top"
              onChangeText={setResponsAdmin}
              style={[styles.input, styles.descriptionInput, styles.fieldSpacing]}
            />
            <View style={styles.photoField}>
              <View style={styles.photoActions}>
                <Pressable accessibilityRole="button" onPress={() => void ambilFoto().then(setFoto)} style={styles.photoAction}><MaterialCommunityIcons name="camera-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Foto</Text></Pressable>
                <Pressable accessibilityRole="button" onPress={() => void pilihFotoGaleri().then(setFoto)} style={styles.photoAction}><MaterialCommunityIcons name="image-multiple-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Galeri</Text></Pressable>
                <Pressable accessibilityRole="button" onPress={() => void pilihFotoDokumen().then(setFoto)} style={styles.photoAction}><MaterialCommunityIcons name="file-image-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Berkas</Text></Pressable>
              </View>
              {foto ? <View style={styles.photoPreview}><Image source={{ uri: foto.uri }} style={styles.photoImage} /></View> : null}
            </View>
          </>
        )}

        <View style={styles.detailActions}>
          {bolehTangani && statusSelanjutnya && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void perbaruiStatus()}
              disabled={menyimpan}
              style={[styles.submitButton, menyimpan && styles.submitButtonDisabled]}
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
              style={styles.deleteButton}
            >
              <MaterialCommunityIcons name="delete-outline" size={20} color={colors.open} />
              <Text style={styles.deleteText}>Hapus tiket</Text>
            </Pressable>
          )}
        </View>
        {pesanNotif && <Text style={styles.detailNotice}>{pesanNotif}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
