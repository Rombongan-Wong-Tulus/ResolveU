import { useEffect, useRef, useState, type RefObject } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { FotoPilihan } from "../../services/attachmentService";
import { ambilFoto, pilihFotoGaleri, pilihFotoDokumen, unggahFoto } from "../../services/attachmentService";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { isKategori, KATEGORI, type Tiket } from "../../constants/data";
import { useTiket } from "../../context/TiketContext";
import { useAuth } from "../../context/AuthContext";
import { useTema } from "../../context/ThemeContext";

interface FormTiket {
  nama: string;
  ruangan: string;
  deskripsi: string;
  kategori: string;
}

const FORM_AWAL: FormTiket = {
  nama: "",
  ruangan: "",
  deskripsi: "",
  kategori: "",
};

function getErrorMsg(form: FormTiket): string {
  if (!form.nama.trim()) return "Nama pelapor tidak boleh kosong.";
  if (!form.ruangan.trim()) return "Ruangan tidak boleh kosong.";
  if (!form.deskripsi.trim()) return "Deskripsi masalah tidak boleh kosong.";
  if (!isKategori(form.kategori)) return "Pilih salah satu kategori yang tersedia.";
  return "";
}

function formValid(form: FormTiket) {
  return Boolean(
    form.nama.trim() &&
      form.ruangan.trim() &&
      form.deskripsi.trim() &&
      isKategori(form.kategori),
  );
}

interface FormTiketViewProps {
  form: FormTiket;
  namaPelapor: string;
  onChange: (field: keyof FormTiket, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onSelesaiTanpaFoto: () => void;
  terkunci: boolean;
  isValid: boolean;
  isSubmitting: boolean;
  errorMsg: string;
  refRuangan: RefObject<ComponentRef<typeof TextInput> | null>;
  refDeskripsi: RefObject<ComponentRef<typeof TextInput> | null>;
  foto: FotoPilihan | null;
  onFoto: (next: FotoPilihan | null) => void;
  onFotoError: (message: string) => void;
}

function FormTiketView({
  form,
  namaPelapor,
  onChange,
  onSubmit,
  onCancel,
  onSelesaiTanpaFoto,
  terkunci,
  isValid,
  isSubmitting,
  errorMsg,
  refRuangan,
  refDeskripsi,
  foto,
  onFoto,
  onFotoError,
}: FormTiketViewProps) {
  const { styles, colors } = useTema();
  const [kategoriTerbuka, setKategoriTerbuka] = useState(false);
  const tombolNonaktif = isSubmitting || (terkunci && !foto);

  return (
    <View>
      <View style={styles.reporterRow}>
        <View style={styles.reporterAvatar}>
          <MaterialCommunityIcons name="account" size={22} color={colors.ink} />
        </View>
        <View style={styles.reporterText}>
          <Text style={styles.reporterName} numberOfLines={1}>{namaPelapor}</Text>
          <Text style={styles.reporterSubtitle}>Nama pelapor</Text>
        </View>
      </View>

      <TextInput
        ref={refRuangan}
        placeholder="Ruangan"
        placeholderTextColor={colors.inkSubtle}
        editable={!terkunci}
        style={[styles.input, styles.fieldSpacing, terkunci && styles.inputLocked]}
        value={form.ruangan}
        onChangeText={(v) => onChange("ruangan", v)}
        returnKeyType="next"
        onSubmitEditing={() => refDeskripsi.current?.focus()}
      />
      <TextInput
        ref={refDeskripsi}
        placeholder="Deskripsi masalah"
        placeholderTextColor={colors.inkSubtle}
        multiline
        editable={!terkunci}
        style={[styles.input, styles.descriptionInput, styles.fieldSpacing, terkunci && styles.inputLocked]}
        value={form.deskripsi}
        onChangeText={(v) => onChange("deskripsi", v)}
      />

      <View style={styles.categoryField}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: kategoriTerbuka, disabled: terkunci }}
          disabled={terkunci}
          onPress={() => setKategoriTerbuka((v) => !v)}
          style={[styles.categorySelector, terkunci && styles.inputLocked]}
        >
          <Text
            style={
              form.kategori
                ? styles.categorySelectedText
                : styles.categoryPlaceholderText
            }
          >
            {form.kategori || "Pilih kategori"}
          </Text>
          <MaterialCommunityIcons name={kategoriTerbuka ? "chevron-up" : "chevron-down"} size={22} color={colors.inkSubtle} />
        </Pressable>
        {!terkunci && kategoriTerbuka && (
          <View style={styles.categoryOptions}>
            {KATEGORI.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => {
                  onChange("kategori", item);
                  setKategoriTerbuka(false);
                }}
                style={[
                  styles.categoryOption,
                  form.kategori === item && styles.categoryOptionSelected,
                ]}
              >
                <Text style={styles.categoryOptionText}>{item}</Text>
                {form.kategori === item && <MaterialCommunityIcons name="check" size={18} color={colors.primary} />}
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.photoField}>
        <View style={styles.photoActions}>
          <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={() => void ambilFoto().then((hasil) => { if (hasil) onFoto(hasil); }).catch((err) => onFotoError(err instanceof Error ? err.message : "Kamera gagal dibuka."))} style={[styles.photoAction, isSubmitting && styles.submitButtonDisabled]}><MaterialCommunityIcons name="camera-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Foto</Text></Pressable>
          <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={() => void pilihFotoGaleri().then((hasil) => { if (hasil) onFoto(hasil); }).catch((err) => onFotoError(err instanceof Error ? err.message : "Galeri gagal dibuka."))} style={[styles.photoAction, isSubmitting && styles.submitButtonDisabled]}><MaterialCommunityIcons name="image-multiple-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Galeri</Text></Pressable>
          <Pressable accessibilityRole="button" disabled={isSubmitting} onPress={() => void pilihFotoDokumen().then((hasil) => { if (hasil) onFoto(hasil); }).catch((err) => onFotoError(err instanceof Error ? err.message : "Dokumen gagal dibuka."))} style={[styles.photoAction, isSubmitting && styles.submitButtonDisabled]}><MaterialCommunityIcons name="file-image-outline" size={22} color={colors.ink} /><Text style={styles.photoActionText}>Berkas</Text></Pressable>
        </View>
        {foto ? <View style={styles.photoPreview}><Image source={{ uri: foto.uri }} style={styles.photoImage} /><Pressable accessibilityRole="button" disabled={isSubmitting} accessibilityLabel="Hapus foto" onPress={() => onFoto(null)} style={styles.photoRemove}><MaterialCommunityIcons name="close" size={18} color={colors.ink} /></Pressable></View> : null}
      </View>

      {errorMsg.length > 0 && (
        <View style={styles.errorRow}>
          <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.open} />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      <View style={styles.formActions}>
        <Pressable
          accessibilityRole="button"
          onPress={onSubmit}
          disabled={tombolNonaktif}
          style={[styles.submitButton, (!terkunci && !isValid) || tombolNonaktif ? styles.submitButtonDisabled : null]}
        >
          {isSubmitting ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.submitText}>{terkunci ? "Unggah ulang foto" : "Kirim tiket"}</Text>}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={terkunci ? onSelesaiTanpaFoto : onCancel}
          style={styles.linkButton}
        >
          <Text style={styles.linkText}>{terkunci ? "Selesai tanpa foto" : "Batal"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function Buat() {
  const router = useRouter();
  const { kamera } = useLocalSearchParams<{ kamera?: string }>();
  const { tambahTiket, setPesan } = useTiket();
  const { user } = useAuth();
  const { styles } = useTema();
  const namaPengguna = user?.user_metadata?.nama || user?.email || "Pengguna";
  const [form, setForm] = useState<FormTiket>(() => ({ ...FORM_AWAL, nama: namaPengguna }));
  const [submitted, setSubmitted] = useState(false);
  const [foto, setFoto] = useState<FotoPilihan | null>(null);
  const [tiketTersimpan, setTiketTersimpan] = useState<Tiket | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fotoError, setFotoError] = useState("");
  const [errorTiket, setErrorTiket] = useState("");
  const submittingRef = useRef(false);
  const kameraDijalankanRef = useRef(false);

  const refRuangan = useRef<ComponentRef<typeof TextInput>>(null);
  const refDeskripsi = useRef<ComponentRef<typeof TextInput>>(null);

  const kembali = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  useEffect(() => {
    if (submitted) setSubmitted(false);
  }, [form]);

  // Parameter dari beranda hanya membuka kamera sekali saat layar pertama kali aktif.
  useEffect(() => {
    if (kamera !== "1" || kameraDijalankanRef.current) return;
    kameraDijalankanRef.current = true;
    void ambilFoto()
      .then((hasil) => {
        if (hasil) {
          setFotoError("");
          setFoto(hasil);
        }
      })
      .catch((err) => setFotoError(err instanceof Error ? err.message : "Kamera gagal dibuka."));
  }, [kamera]);

  const valid = formValid(form);
  const terkunci = Boolean(tiketTersimpan);

  const updateForm = (field: keyof FormTiket, value: string) => {
    if (tiketTersimpan) return;
    setErrorTiket("");
    setForm((current) => ({ ...current, [field]: value }));
  };

  const selesaiTanpaFoto = () => {
    if (!tiketTersimpan || submittingRef.current) return;
    setPesan("Tiket berhasil dikirim");
    kembali();
  };

  // Router menutup modal setelah tiket valid ditambahkan.
  const kirimTiket = async () => {
    if (submittingRef.current) return;

    // Jika tiket sudah tersimpan, tombol hanya mencoba ulang upload foto.
    if (tiketTersimpan) {
      if (!foto) {
        setErrorTiket("Pilih foto terlebih dahulu atau pilih selesai tanpa foto.");
        return;
      }
      submittingRef.current = true;
      setIsSubmitting(true);
      setErrorTiket("");
      try {
        if (!user?.id) throw new Error("Sesi pengguna tidak tersedia. Silakan login kembali.");
        await unggahFoto(tiketTersimpan.id, user.id, foto, "laporan");
        setFoto(null);
        setPesan("Tiket berhasil dikirim");
        kembali();
      } catch (err) {
        const pesan = err instanceof Error ? err.message : "Foto gagal diunggah.";
        setErrorTiket(`Tiket sudah terkirim, tetapi foto gagal diunggah ulang: ${pesan}.`);
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitted(true);
    setErrorTiket("");
    setFotoError("");
    if (!valid || !isKategori(form.kategori)) {
      submittingRef.current = false;
      setIsSubmitting(false);
      return;
    }
    try {
      if (!user?.id) throw new Error("Sesi pengguna tidak tersedia. Silakan login kembali.");
      const baru = await tambahTiket({
        nama: form.nama.trim(),
        ruangan: form.ruangan.trim(),
        deskripsi: form.deskripsi.trim(),
        kategori: form.kategori,
      });
      setTiketTersimpan(baru);
      if (foto) {
        try {
          await unggahFoto(baru.id, user.id, foto, "laporan");
        } catch (uploadErr) {
          const pesanUpload = uploadErr instanceof Error ? uploadErr.message : "Foto gagal diunggah.";
          setErrorTiket(`Tiket sudah terkirim, tetapi foto gagal diunggah: ${pesanUpload}. Pilih foto lalu unggah ulang atau selesai tanpa foto.`);
          return;
        }
      }
      setPesan("Tiket berhasil dikirim");
      kembali();
    } catch (err) {
      setErrorTiket(err instanceof Error ? err.message : "Tiket gagal dikirim.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const batal = () => {
    if (submittingRef.current) return;
    kembali();
  };

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.screenContent}
        keyboardShouldPersistTaps="handled"
      >
        <FormTiketView
          form={form}
          namaPelapor={namaPengguna}
          onChange={updateForm}
          onSubmit={kirimTiket}
          onCancel={batal}
          onSelesaiTanpaFoto={selesaiTanpaFoto}
          terkunci={terkunci}
          isValid={valid}
          isSubmitting={isSubmitting}
          errorMsg={errorTiket || fotoError || (submitted && !tiketTersimpan ? getErrorMsg(form) : "")}
          refRuangan={refRuangan}
          refDeskripsi={refDeskripsi}
          foto={foto}
          onFoto={(next) => { setFotoError(""); setFoto(next); }}
          onFotoError={setFotoError}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
