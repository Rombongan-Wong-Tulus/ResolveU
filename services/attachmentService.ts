import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as MediaLibrary from "expo-media-library";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { supabase } from "./supabase";
import type { JenisLampiran } from "../types/database";

export type FotoPilihan = { uri: string; fileName: string; mimeType: string };

async function pilih(source: "camera" | "gallery"): Promise<FotoPilihan | null> {
  const permission = source === "camera"
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error("Izin kamera atau galeri diperlukan.");
  const result = source === "camera"
    ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 })
    : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, fileName: asset.fileName ?? `foto-${Date.now()}.jpg`, mimeType: asset.mimeType ?? "image/jpeg" };
}

export const ambilFoto = () => pilih("camera");
export const pilihFotoGaleri = () => pilih("gallery");

export async function pilihFotoDokumen(): Promise<FotoPilihan | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ["image/jpeg", "image/png"], copyToCacheDirectory: true });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, fileName: asset.name, mimeType: asset.mimeType ?? "image/jpeg" };
}

async function bacaArrayBuffer(foto: FotoPilihan): Promise<ArrayBuffer> {
  if (Platform.OS === "web") {
    const response = await fetch(foto.uri);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ""}`);
    }
    return response.arrayBuffer();
  }
  return new File(foto.uri).arrayBuffer();
}

export async function unggahFoto(tiketId: string, userId: string, foto: FotoPilihan, jenis: JenisLampiran) {
  if (!foto.uri) throw new Error("Lokasi foto tidak tersedia.");
  const contentType = foto.mimeType || "image/jpeg";
  let bytes: ArrayBuffer;
  try {
    bytes = await bacaArrayBuffer(foto);
  } catch (err) {
    console.log("foto.uri:", foto.uri);
    const pesanAsli = err instanceof Error ? err.message : String(err);
    throw new Error(`Foto tidak dapat dibaca dari perangkat: ${pesanAsli}`);
  }

  const safeName = foto.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${tiketId}/${userId}/${Date.now()}-${safeName}`;
  const storage = supabase.storage.from("ticket-attachments");

  let upload;
  try {
    upload = await storage.upload(path, bytes, { contentType, upsert: false });
  } catch (err) {
    console.log("foto.uri:", foto.uri);
    const pesanAsli = err instanceof Error ? err.message : String(err);
    throw new Error(`Foto gagal diunggah: ${pesanAsli}`);
  }
  if (upload.error) {
    console.log("foto.uri:", foto.uri);
    throw new Error(`Foto gagal diunggah: ${upload.error.message}`);
  }

  let inserted;
  try {
    inserted = await supabase
      .from("ticket_attachments")
      .insert({
        tiket_id: tiketId,
        uploaded_by: userId,
        file_path: path,
        file_name: foto.fileName,
        mime_type: contentType,
        jenis,
      })
      .select("*")
      .single();
  } catch (err) {
    console.log("foto.uri:", foto.uri);
    await storage.remove([path]);
    const pesanAsli = err instanceof Error ? err.message : String(err);
    throw new Error(`Data foto gagal disimpan: ${pesanAsli}`);
  }
  if (inserted.error) {
    console.log("foto.uri:", foto.uri);
    await storage.remove([path]);
    throw new Error(`Data foto gagal disimpan: ${inserted.error.message}`);
  }
  return inserted.data;
}

export async function ambilLampiran(tiketId: string) {
  const result = await supabase.from("ticket_attachments").select("*").eq("tiket_id", tiketId).order("created_at", { ascending: true });
  if (result.error) throw new Error(`Lampiran gagal dimuat: ${result.error.message}`);
  return Promise.all((result.data ?? []).map(async (item) => {
    const signed = await supabase.storage.from("ticket-attachments").createSignedUrl(item.file_path, 3600);
    if (signed.error || !signed.data?.signedUrl) return { ...item, url: "", error: signed.error?.message ?? "Foto tidak tersedia." };
    return { ...item, url: signed.data.signedUrl, error: "" };
  }));
}

export type HasilUnduhFoto = "berhasil" | "izin-ditolak";

export async function unduhFotoKeGaleri(url: string, fileName: string): Promise<HasilUnduhFoto> {
  if (!url) throw new Error("Foto tidak tersedia.");
  const izin = await MediaLibrary.requestPermissionsAsync(true, ["photo"]);
  if (!izin.granted) return "izin-ditolak";
  const namaAman = (fileName || `foto-${Date.now()}.jpg`).replace(/[^a-zA-Z0-9._-]/g, "_");
  const file = await File.downloadFileAsync(
    url,
    new File(Paths.cache, `${Date.now()}-${namaAman}`),
    { idempotent: true },
  );
  await MediaLibrary.Asset.create(file.uri);
  return "berhasil";
}
