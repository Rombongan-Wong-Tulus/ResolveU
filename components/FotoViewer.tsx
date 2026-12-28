import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, Modal, Pressable, Text, View, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTema } from "../context/ThemeContext";
import { buatLebarHalamanViewer, colorsDark } from "../constants/styles";
import { unduhFotoKeGaleri } from "../services/attachmentService";

export interface FotoViewerItem {
  id: string;
  url: string;
  file_name: string;
  error?: string;
}

interface FotoViewerProps {
  visible: boolean;
  judul: string;
  fotos: FotoViewerItem[];
  initialIndex: number;
  onClose: () => void;
}

interface PesanViewer {
  teks: string;
  jenis: "sukses" | "error";
}

export function FotoViewer({ visible, judul, fotos, initialIndex, onClose }: FotoViewerProps) {
  const { styles } = useTema();
  const { width } = useWindowDimensions();
  const [indeks, setIndeks] = useState(initialIndex);
  const [mengunduh, setMengunduh] = useState(false);
  const [pesan, setPesan] = useState<PesanViewer | null>(null);
  const [fotoGagal, setFotoGagal] = useState<Record<string, boolean>>({});
  const lebarHalaman = useMemo(() => buatLebarHalamanViewer(width), [width]);

  useEffect(() => {
    if (!visible) return;
    const awal = fotos.length > 0 ? Math.min(Math.max(initialIndex, 0), fotos.length - 1) : 0;
    setIndeks(awal);
    setMengunduh(false);
    setPesan(null);
    setFotoGagal({});
  }, [visible, initialIndex, judul, fotos.length]);

  if (!visible) return null;

  const awal = fotos.length > 0 ? Math.min(Math.max(initialIndex, 0), fotos.length - 1) : 0;
  const fotoAktif = fotos[indeks];
  const fotoTersedia = Boolean(fotoAktif?.url && !fotoGagal[fotoAktif.id]);
  const unduhBisa = fotoTersedia && !mengunduh;

  const unduhFoto = async () => {
    if (!fotoAktif || !unduhBisa) return;
    setMengunduh(true);
    setPesan(null);
    try {
      const hasil = await unduhFotoKeGaleri(fotoAktif.url, fotoAktif.file_name);
      if (hasil === "izin-ditolak") {
        setPesan({ teks: "Izin galeri diperlukan untuk menyimpan foto", jenis: "error" });
      } else {
        setPesan({ teks: "Foto tersimpan di galeri", jenis: "sukses" });
      }
    } catch (err) {
      setPesan({
        teks: err instanceof Error ? err.message : "Foto gagal diunduh.",
        jenis: "error",
      });
    } finally {
      setMengunduh(false);
    }
  };

  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <SafeAreaView edges={["top", "bottom"]} style={styles.viewerRoot}>
        <View style={styles.viewerHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup foto"
            onPress={onClose}
            style={styles.viewerCloseButton}
          >
            <MaterialCommunityIcons name="close" size={24} color={colorsDark.ink} />
          </Pressable>
          <Text style={styles.viewerTitle} numberOfLines={1}>
            {`${judul} · ${fotos.length > 0 ? indeks + 1 : 0} / ${fotos.length}`}
          </Text>
          <View style={styles.viewerHeaderSpacer} />
        </View>

        <View style={styles.viewerBody}>
          {fotos.length > 0 ? (
            <FlatList
              key={`${judul}-${awal}`}
              data={fotos}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              initialScrollIndex={awal}
              getItemLayout={(_, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              onMomentumScrollEnd={(event) => {
                const posisi = Math.round(event.nativeEvent.contentOffset.x / width);
                setIndeks(Math.min(Math.max(posisi, 0), fotos.length - 1));
                setPesan(null);
              }}
              renderItem={({ item }) => {
                const rusak = !item.url || Boolean(fotoGagal[item.id]);
                return (
                  <View style={[styles.viewerPage, lebarHalaman]}>
                    {rusak ? (
                      <Text style={styles.viewerPageError}>
                        {item.error || "Foto tidak tersedia."}
                      </Text>
                    ) : (
                      <Image
                        source={{ uri: item.url }}
                        style={styles.viewerImage}
                        resizeMode="contain"
                        onError={() =>
                          setFotoGagal((current) =>
                            current[item.id] ? current : { ...current, [item.id]: true },
                          )
                        }
                      />
                    )}
                  </View>
                );
              }}
            />
          ) : (
            <View style={styles.viewerPage}>
              <Text style={styles.viewerPageError}>Foto tidak tersedia.</Text>
            </View>
          )}
        </View>

        {fotos.length > 0 && (
          <FlatList
            data={fotos}
            horizontal
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => `dot-${item.id}`}
            style={styles.viewerDotsList}
            contentContainerStyle={styles.viewerDots}
            renderItem={({ index }) => (
              <View
                style={[
                  styles.viewerDot,
                  index === indeks ? styles.viewerDotActive : null,
                ]}
              />
            )}
          />
        )}

        <View style={styles.viewerFooter}>
          {pesan && (
            <View style={styles.viewerStatusBox}>
              <MaterialCommunityIcons
                name={pesan.jenis === "sukses" ? "check-circle-outline" : "alert-circle-outline"}
                size={20}
                color={pesan.jenis === "sukses" ? colorsDark.selesai : colorsDark.open}
              />
              <Text
                style={[
                  styles.viewerStatusText,
                  pesan.jenis === "sukses"
                    ? styles.viewerStatusSuccessText
                    : styles.viewerStatusErrorText,
                ]}
              >
                {pesan.teks}
              </Text>
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mengunduh ? "Mengunduh foto" : "Unduh foto"}
            disabled={!unduhBisa}
            onPress={() => void unduhFoto()}
            style={[
              styles.viewerDownloadButton,
              !unduhBisa && styles.viewerDownloadDisabled,
            ]}
          >
            {mengunduh ? (
              <ActivityIndicator color={colorsDark.onPrimary} />
            ) : (
              <MaterialCommunityIcons name="download" size={20} color={colorsDark.onPrimary} />
            )}
            <Text style={styles.viewerDownloadText}>
              {mengunduh ? "Mengunduh..." : "Unduh foto"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
