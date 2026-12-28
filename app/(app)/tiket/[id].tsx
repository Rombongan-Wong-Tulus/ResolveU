import { ActivityIndicator, Alert, FlatList, Image, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import * as Notifications from "expo-notifications";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { ambilFoto, ambilLampiran, pilihFotoDokumen, pilihFotoGaleri, unggahFoto, type FotoPilihan } from "../../../services/attachmentService";
import { ambilTiketById } from "../../../services/tiketSupabase";
import { supabase } from "../../../services/supabase";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { IKON_KATEGORI, statusBerikutnya, type Tiket } from "../../../constants/data";
import { useTiket } from "../../../context/TiketContext";
import { useAuth } from "../../../context/AuthContext";
import { useTema } from "../../../context/ThemeContext";
import { STATUS_COLORS } from "../../../constants/styles";
import { Loading } from "../../../components/Loading";
import { FotoViewer } from "../../../components/FotoViewer";
import { waktuRelatif } from "../../../utils/waktu";
import type { JenisLampiran } from "../../../types/database";

type LampiranItem = {
  id: string;
  url: string;
  file_name: string;
  jenis: JenisLampiran;
  error: string;
};

interface DaftarFotoProps {
  fotos: LampiranItem[];
  fotoGagal: Record<string, boolean>;
  onGagal: (id: string) => void;
  onBuka: (index: number) => void;
}

function DaftarFoto({ fotos, fotoGagal, onGagal, onBuka }: DaftarFotoProps) {
  const { styles, colors } = useTema();
  if (fotos.length === 0) return null;

  return (
    <FlatList
      data={fotos}
      scrollEnabled={false}
      keyExtractor={(item) => item.id}
      style={styles.photoGridList}
      contentContainerStyle={styles.photoGrid}
      renderItem={({ item, index }) => {
        const rusak = !item.url || Boolean(fotoGagal[item.id]);
        if (rusak) {
          return (
            <View style={styles.photoThumbError}>
              <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.open} />
              <Text style={styles.photoThumbErrorText}>
                {item.error || "Foto tidak tersedia."}
              </Text>
            </View>
          );
        }
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Buka foto ${index + 1}`}
            onPress={() => onBuka(index)}
            style={styles.photoThumbButton}
          >
            <Image
              source={{ uri: item.url }}
              style={styles.photoThumb}
              onError={() => onGagal(item.id)}
            />
          </Pressable>
        );
      }}
    />
  );
}

export default function DetailTiket() {
  // Hook mengambil id dari URL, misal /tiket/1 -> "1".
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { styles, colors } = useTema();
  const { role } = useAuth();
  const { tiket, loading, ubahStatus, hapus, setPesan } = useTiket();
  const [responsAdmin, setResponsAdmin] = useState("");
  const [foto, setFoto] = useState<FotoPilihan | null>(null);
  const [lampiran, setLampiran] = useState<LampiranItem[]>([]);
  const [fotoGagal, setFotoGagal] = useState<Record<string, boolean>>({});
  const [viewer, setViewer] = useState<{ kelompok: JenisLampiran; index: number } | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [notificationId, setNotificationId] = useState<string | null>(null);
  const [pesanNotif, setPesanNotif] = useState<string | null>(null);
  const [tiketFallback, setTiketFallback] = useState<Tiket | null>(null);
  const [memuatFallback, setMemuatFallback] = useState(false);
  const [errorStatus, setErrorStatus] = useState("");
  const [errorFoto, setErrorFoto] = useState("");
  const memprosesRef = useRef(false);
  const timerPengingatRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tiketDitemukan = tiket.find((item) => item.id === id) ?? tiketFallback;
  useEffect(() => {
    if (!id || tiket.some((item) => item.id === id)) return;
    setMemuatFallback(true);
    void ambilTiketById(id)
      .then(setTiketFallback)
      .catch(() => setTiketFallback(null))
      .finally(() => setMemuatFallback(false));
  }, [id, tiket]);
  useEffect(() => {
    if (!id) return;
    setFotoGagal({});
    void ambilLampiran(id).then(setLampiran).catch(() => setLampiran([]));
  }, [id]);
  useEffect(() => {
    if (!pesanSukses) return;
    const timer = setTimeout(() => setPesanSukses(""), 2500);
    return () => clearTimeout(timer);
  }, [pesanSukses]);
  useEffect(() => {
    return () => {
      if (timerPengingatRef.current) {
        clearTimeout(timerPengingatRef.current);
        timerPengingatRef.current = null;
      }
    };
  }, []);

  const bersihkanTimerPengingat = () => {
    if (timerPengingatRef.current) {
      clearTimeout(timerPengingatRef.current);
      timerPengingatRef.current = null;
    }
  };

  const fotoLaporan = useMemo(
    () => lampiran.filter((item) => item.jenis === "laporan"),
    [lampiran],
  );
  const fotoRespons = useMemo(
    () => lampiran.filter((item) => item.jenis === "respons"),
    [lampiran],
  );
  const waktuLaporan = tiketDitemukan ? waktuRelatif(tiketDitemukan.createdAt) : "";
  const waktuRespons = tiketDitemukan ? waktuRelatif(tiketDitemukan.handledAt) : "";
  const adaTeksRespons = Boolean(tiketDitemukan?.adminResponse?.trim());
  const adaRespons = adaTeksRespons || fotoRespons.length > 0;
  const judulViewer = viewer?.kelompok === "laporan" ? "Laporan awal" : "Respons admin";
  const fotoViewer = viewer?.kelompok === "laporan" ? fotoLaporan : fotoRespons;
  const tandaiFotoGagal = (fotoId: string) => {
    setFotoGagal((current) => (current[fotoId] ? current : { ...current, [fotoId]: true }));
  };

  const statusSelanjutnya = tiketDitemukan
    ? statusBerikutnya(tiketDitemukan.status)
    : null;

  const kembali = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  // Satu tombol penanganan: unggah foto (jika ada) dulu, lalu ubah status beserta respons.
  const kirimPenanganan = async () => {
    if (!tiketDitemukan || !statusSelanjutnya || memprosesRef.current) return;
    memprosesRef.current = true;
    setMemproses(true);
    setErrorStatus("");
    setErrorFoto("");
    const idTiket = tiketDitemukan.id;
    const statusTujuan = statusSelanjutnya;
    const teksBaru = responsAdmin.trim();
    let fotoTerunggah = false;

    try {
      if (foto) {
        try {
          const { data: authData, error: authError } = await supabase.auth.getUser();
          if (authError) throw new Error(authError.message);
          if (!authData.user) {
            throw new Error("Sesi pengguna tidak tersedia. Silakan login kembali.");
          }
          await unggahFoto(idTiket, authData.user.id, foto, "respons");
          fotoTerunggah = true;
          setFoto(null);
          setFotoGagal({});
        } catch (err) {
          setErrorFoto(err instanceof Error ? err.message : "Foto gagal diunggah.");
          return;
        }
      }

      const responsLama = tiketDitemukan.adminResponse ?? "";
      const barisBaru = `${statusTujuan}: ${teksBaru}`;
      const responsGabungan =
        teksBaru.length === 0
          ? ""
          : responsLama.trim().length > 0
            ? `${responsLama}\n\n${barisBaru}`
            : barisBaru;

      try {
        const diperbarui = await ubahStatus(
          idTiket,
          tiketDitemukan.status,
          statusTujuan,
          responsGabungan,
        );
        setTiketFallback((current) =>
          current && current.id === diperbarui.id ? diperbarui : current,
        );
        setResponsAdmin("");
        setPesanSukses("Status tiket diperbarui");
        if (fotoTerunggah) {
          try {
            setLampiran(await ambilLampiran(idTiket));
          } catch {
            setErrorFoto("Foto terunggah, tetapi daftar lampiran gagal dimuat ulang.");
          }
        }
      } catch (err) {
        // Ambil ulang detail dari database agar status yang tampil sesuai.
        try {
          const segar = await ambilTiketById(idTiket);
          if (segar) {
            setTiketFallback((current) =>
              current && current.id === segar.id ? segar : current,
            );
          }
        } catch {
          // Error utama tetap ditampilkan meski pengambilan ulang gagal.
        }
        if (fotoTerunggah) {
          try {
            setLampiran(await ambilLampiran(idTiket));
          } catch {
            // Daftar lampiran akan dimuat ulang saat halaman dibuka kembali.
          }
          setErrorStatus(
            "Foto berhasil diunggah, tetapi status tiket gagal diperbarui. Silakan coba lagi.",
          );
        } else {
          setErrorStatus(err instanceof Error ? err.message : "Status gagal diperbarui.");
        }
      }
    } finally {
      memprosesRef.current = false;
      setMemproses(false);
    }
  };

  const pilihFoto = async (sumber: "camera" | "gallery" | "dokumen") => {
    if (memprosesRef.current) return;
    setErrorFoto("");
    try {
      const hasil =
        sumber === "camera"
          ? await ambilFoto()
          : sumber === "gallery"
            ? await pilihFotoGaleri()
            : await pilihFotoDokumen();
      // Batal memilih foto tidak mengubah foto yang sudah ada.
      if (hasil) setFoto(hasil);
    } catch (err) {
      const pesan =
        err instanceof Error
          ? err.message
          : sumber === "camera"
            ? "Kamera gagal dibuka."
            : sumber === "gallery"
              ? "Galeri gagal dibuka."
              : "Berkas gagal dibuka.";
      setErrorFoto(pesan);
    }
  };

  const ingatkanSaya = async () => {
    if (!tiketDitemukan) return;
    if (notificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
        setNotificationId(null);
        bersihkanTimerPengingat();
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
      bersihkanTimerPengingat();
      timerPengingatRef.current = setTimeout(() => {
        timerPengingatRef.current = null;
        setNotificationId(null);
      }, 5000);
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
      bersihkanTimerPengingat();
      setPesanNotif("Pengingat dibatalkan");
    } catch (e) {
      setPesanNotif("Gagal membatalkan: " + (e instanceof Error ? e.message : String(e)));
    }
  };

  const hapusTiket = async () => {
    if (!tiketDitemukan || memprosesRef.current) return;
    memprosesRef.current = true;
    setMemproses(true);
    try {
      await hapus(tiketDitemukan.id);
      setPesan("Tiket dihapus");
      router.replace("/");
    } catch (err) {
      setPesan(err instanceof Error ? err.message : "Tiket gagal dihapus.");
    } finally {
      memprosesRef.current = false;
      setMemproses(false);
    }
  };

  const konfirmasiHapus = () => {
    if (!tiketDitemukan || memprosesRef.current) return;
    Alert.alert("Hapus tiket ini?", "Tiket tidak bisa dikembalikan.", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: () => void hapusTiket() },
    ]);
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

        <View style={styles.detailSection}>
          <View style={styles.sectionHeaderRow}>
            <MaterialCommunityIcons name="account-outline" size={18} color={colors.ink} />
            <Text style={styles.sectionHeaderTitle}>Laporan awal</Text>
            {waktuLaporan.length > 0 && (
              <Text style={styles.sectionHeaderTime}>{waktuLaporan}</Text>
            )}
          </View>
          <Text style={styles.detailDescription}>{tiketDitemukan.deskripsi}</Text>
          <DaftarFoto
            fotos={fotoLaporan}
            fotoGagal={fotoGagal}
            onGagal={tandaiFotoGagal}
            onBuka={(index) => setViewer({ kelompok: "laporan", index })}
          />
        </View>

        <View style={styles.detailSection}>
          <View style={styles.sectionHeaderRow}>
            <MaterialCommunityIcons name="wrench-outline" size={18} color={colors.ink} />
            <Text style={styles.sectionHeaderTitle}>Respons admin</Text>
            {waktuRespons.length > 0 && (
              <Text style={styles.sectionHeaderTime}>{waktuRespons}</Text>
            )}
          </View>
          {!adaRespons && (
            <Text style={styles.responseEmpty}>Belum ada respons dari admin.</Text>
          )}
          {adaTeksRespons && (
            <Text style={styles.detailBody}>{tiketDitemukan.adminResponse}</Text>
          )}
          <DaftarFoto
            fotos={fotoRespons}
            fotoGagal={fotoGagal}
            onGagal={tandaiFotoGagal}
            onBuka={(index) => setViewer({ kelompok: "respons", index })}
          />
        </View>

        <View style={styles.reminderRow}>
          <Pressable accessibilityRole="button" onPress={() => void ingatkanSaya()} style={styles.reminderButton}>
            <MaterialCommunityIcons name="bell-ring-outline" size={20} color={colors.ink} />
            <Text style={styles.reminderText}>Ingatkan (5 detik)</Text>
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
          tiketDitemukan.status === "Selesai" ? (
            <Text style={styles.detailFinished}>Tiket sudah selesai.</Text>
          ) : (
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
                <Text style={styles.photoSectionLabel}>Foto respons</Text>
                <View style={styles.photoActions}>
                  <Pressable accessibilityRole="button" disabled={memproses} onPress={() => void pilihFoto("camera")} style={[styles.photoAction, memproses && styles.submitButtonDisabled]}><MaterialCommunityIcons name="camera-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Foto</Text></Pressable>
                  <Pressable accessibilityRole="button" disabled={memproses} onPress={() => void pilihFoto("gallery")} style={[styles.photoAction, memproses && styles.submitButtonDisabled]}><MaterialCommunityIcons name="image-multiple-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Galeri</Text></Pressable>
                  <Pressable accessibilityRole="button" disabled={memproses} onPress={() => void pilihFoto("dokumen")} style={[styles.photoAction, memproses && styles.submitButtonDisabled]}><MaterialCommunityIcons name="file-image-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Berkas</Text></Pressable>
                </View>
                {foto ? (
                  <View style={styles.photoPreview}>
                    <Image source={{ uri: foto.uri }} style={styles.photoImage} />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Hapus foto terpilih"
                      disabled={memproses}
                      onPress={() => setFoto(null)}
                      style={styles.photoRemove}
                    >
                      <MaterialCommunityIcons name="close" size={18} color={colors.ink} />
                    </Pressable>
                  </View>
                ) : null}
              </View>
              {errorFoto.length > 0 && (
                <View style={styles.errorRow}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.open} />
                  <Text style={styles.errorText}>{errorFoto}</Text>
                </View>
              )}
            </>
          )
        )}

        {pesanSukses.length > 0 && (
          <Text style={styles.detailSuccess}>{pesanSukses}</Text>
        )}

        {errorStatus.length > 0 && (
          <View style={styles.errorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.open} />
            <Text style={styles.errorText}>{errorStatus}</Text>
          </View>
        )}

        <View style={styles.detailActions}>
          {bolehTangani && statusSelanjutnya && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void kirimPenanganan()}
              disabled={memproses}
              style={[styles.submitButton, memproses && styles.submitButtonDisabled]}
            >
              <View style={styles.buttonContent}>
                <MaterialCommunityIcons name="progress-check" size={20} color={colors.onPrimary} />
                {memproses ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.submitText}>Kirim dan ubah ke {statusSelanjutnya}</Text>}
              </View>
            </Pressable>
          )}
          {role === "super_admin" && (
            <Pressable
              accessibilityRole="button"
              onPress={konfirmasiHapus}
              disabled={memproses}
              style={[styles.deleteButton, memproses && styles.submitButtonDisabled]}
            >
              <MaterialCommunityIcons name="delete-outline" size={20} color={colors.open} />
              <Text style={styles.deleteText}>Hapus tiket</Text>
            </Pressable>
          )}
        </View>
        {pesanNotif && <Text style={styles.detailNotice}>{pesanNotif}</Text>}
      </ScrollView>
      <FotoViewer
        visible={viewer !== null}
        judul={judulViewer}
        fotos={fotoViewer}
        initialIndex={viewer?.index ?? 0}
        onClose={() => setViewer(null)}
      />
    </SafeAreaView>
  );
}
