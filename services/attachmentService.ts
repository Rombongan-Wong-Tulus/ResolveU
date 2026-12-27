import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { Blob } from "expo-blob";
import { supabase } from "./supabase";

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

// Catatan: unggah memakai Blob dari expo-blob dan perlu diuji pada perangkat fisik.
export async function unggahFoto(tiketId: string, userId: string, foto: FotoPilihan) {
  if (!foto.uri) throw new Error("Lokasi foto tidak tersedia.");
  const response = await fetch(foto.uri);
  if (!response.ok) throw new Error("Foto tidak dapat dibaca dari perangkat.");
  const bytes = await response.arrayBuffer();
  const blob = new Blob([bytes], { type: foto.mimeType || "image/jpeg" });
  const safeName = foto.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${tiketId}/${userId}/${Date.now()}-${safeName}`;
  const storage = supabase.storage.from("ticket-attachments");
  const upload = await storage.upload(path, blob, { contentType: foto.mimeType || "image/jpeg", upsert: false });
  if (upload.error) throw new Error(`Foto gagal diunggah: ${upload.error.message}`);
  const inserted = await supabase.from("ticket_attachments").insert({ tiket_id: tiketId, uploaded_by: userId, file_path: path, file_name: foto.fileName, mime_type: foto.mimeType || "image/jpeg" }).select("*").single();
  if (inserted.error) {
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
