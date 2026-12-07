import { useEffect, useRef, useState, type RefObject } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { isKategori, KATEGORI } from "../../constants/data";
import { useTiket } from "../../context/TiketContext";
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
  onChange: (field: keyof FormTiket, value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isValid: boolean;
  errorMsg: string;
  refNama: RefObject<ComponentRef<typeof TextInput> | null>;
  refRuangan: RefObject<ComponentRef<typeof TextInput> | null>;
  refDeskripsi: RefObject<ComponentRef<typeof TextInput> | null>;
}

function FormTiketView({
  form,
  onChange,
  onSubmit,
  onCancel,
  isValid,
  errorMsg,
  refNama,
  refRuangan,
  refDeskripsi,
}: FormTiketViewProps) {
  const { styles, colors } = useTema();
  const [kategoriTerbuka, setKategoriTerbuka] = useState(false);

  return (
    <View style={styles.formCard}>
      <Text style={styles.formTitle}>Buat tiket baru</Text>
      <TextInput
        ref={refNama}
        placeholder="Nama pelapor"
        placeholderTextColor={colors.inkSubtle}
        style={styles.input}
        value={form.nama}
        onChangeText={(v) => onChange("nama", v)}
        returnKeyType="next"
        onSubmitEditing={() => refRuangan.current?.focus()}
      />
      <TextInput
        ref={refRuangan}
        placeholder="Ruangan"
        placeholderTextColor={colors.inkSubtle}
        style={styles.input}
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
        style={[styles.input, styles.descriptionInput]}
        value={form.deskripsi}
        onChangeText={(v) => onChange("deskripsi", v)}
      />
      <View style={styles.categoryField}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: kategoriTerbuka }}
          onPress={() => setKategoriTerbuka((v) => !v)}
          style={styles.categorySelector}
        >
          <View style={styles.dropdownLabelRow}>
            <MaterialCommunityIcons name="tag-outline" size={18} color={colors.inkSubtle} />
            <Text
              style={
                form.kategori
                  ? styles.categorySelectedText
                  : styles.categoryPlaceholderText
              }
            >
              {form.kategori || "Pilih kategori"}
            </Text>
            <MaterialCommunityIcons name={kategoriTerbuka ? "chevron-up" : "chevron-down"} size={20} color={colors.inkSubtle} />
          </View>
        </Pressable>
        {kategoriTerbuka && (
          <View style={styles.categoryOptions}>
            <FlatList
              data={KATEGORI}
              keyExtractor={(item) => item}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <Pressable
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
                </Pressable>
              )}
            />
          </View>
        )}
      </View>
      {errorMsg.length > 0 && <Text style={styles.errorText}>{errorMsg}</Text>}
      <View style={styles.buttonColumn}>
        <Pressable
          accessibilityRole="button"
          onPress={onSubmit}
          style={[styles.submitButton, !isValid && styles.submitButtonDisabled]}
        >
          <Text style={styles.submitText}>Kirim Tiket</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryText}>Batal</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function Buat() {
  const router = useRouter();
  const { tambahTiket, setPesan } = useTiket();
  const { styles } = useTema();
  const [form, setForm] = useState<FormTiket>(FORM_AWAL);
  const [submitted, setSubmitted] = useState(false);
  
  const refNama = useRef<ComponentRef<typeof TextInput>>(null);
  const refRuangan = useRef<ComponentRef<typeof TextInput>>(null);
  const refDeskripsi = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (submitted) setSubmitted(false);
  }, [form]);

  const valid = formValid(form);

  const updateForm = (field: keyof FormTiket, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  // Router menutup modal setelah tiket valid ditambahkan.
  const kirimTiket = async () => {
    setSubmitted(true);
    if (!valid || !isKategori(form.kategori)) return;
    try {
      await tambahTiket({
        nama: form.nama.trim(),
        ruangan: form.ruangan.trim(),
        deskripsi: form.deskripsi.trim(),
        kategori: form.kategori,
      });
      setPesan("Tiket berhasil dikirim");
      router.dismiss();
    } catch (err) {
      setSubmitted(true);
      setPesan(err instanceof Error ? err.message : "Tiket gagal dikirim.");
    }
  };

  const batal = () => router.dismiss();

  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <View style={styles.container}>
        <FormTiketView
          form={form}
          onChange={updateForm}
          onSubmit={kirimTiket}
          onCancel={batal}
          isValid={valid}
          errorMsg={submitted ? getErrorMsg(form) : ""}
          refNama={refNama}
          refRuangan={refRuangan}
          refDeskripsi={refDeskripsi}
        />
      </View>
    </SafeAreaView>
  );
}