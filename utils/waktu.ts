// Mengubah timestamp ISO menjadi keterangan waktu singkat untuk daftar.
export function waktuRelatif(iso?: string | null): string {
  if (!iso) return "";
  const waktu = new Date(iso).getTime();
  if (Number.isNaN(waktu)) return "";
  const selisih = Date.now() - waktu;
  if (selisih < 60000) return "baru saja";
  const menit = Math.floor(selisih / 60000);
  if (menit < 60) return `${menit} mnt`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam`;
  const hari = Math.floor(jam / 24);
  if (hari < 7) return `${hari} hari`;
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}
