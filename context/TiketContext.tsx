import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Status, Tiket } from "../constants/data";
import { useAuth } from "./AuthContext";
import { ambilTiketById, ambilTiketSaya, buatTiketBaru, hapusTiket, ubahStatusTiket } from "../services/tiketSupabase";

interface TiketContextValue {
  tiket: Tiket[];
  loading: boolean;
  refreshing: boolean;
  error: string;
  muatUlang: () => void;
  tambahTiket: (input: Pick<Tiket, "nama" | "ruangan" | "deskripsi" | "kategori">) => Promise<Tiket>;
  ubahStatus: (id: string, expectedStatus: Status, status: Status, adminResponse: string) => Promise<Tiket>;
  hapus: (id: string) => Promise<void>;
  pesan: string;
  setPesan: (pesan: string) => void;
}

const TiketContext = createContext<TiketContextValue | undefined>(undefined);

export function TiketProvider({ children }: { children: ReactNode }) {
  // State data tiket, indikator loading, dan pesan error dari API.
  const [tiket, setTiket] = useState<Tiket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");
  const { session, role } = useAuth();
  const requestIdRef = useRef(0);
  const tiketRef = useRef<Tiket[]>([]);

  useEffect(() => {
    tiketRef.current = tiket;
  }, [tiket]);

  const muat = async (mode: "awal" | "refresh") => {
    // Setiap permintaan mendapat id baru agar respons lama dapat diabaikan.
    const requestId = ++requestIdRef.current;
    if (!session) {
      setTiket([]);
      setError("");
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (mode === "awal") setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const data = await ambilTiketSaya();
      if (requestId !== requestIdRef.current) return;
      setTiket(data);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : "Gagal mengambil tiket.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  const muatUlang = () => {
    void muat(tiketRef.current.length === 0 ? "awal" : "refresh");
  };

  // Panggil muatUlang saat aplikasi pertama kali dibuka.
  useEffect(() => {
    void muat("awal");
    return () => {
      // Batalkan respons yang belum selesai saat sesi berubah atau unmount.
      requestIdRef.current += 1;
    };
  }, [session?.user.id, role]);

  const tambahTiket = async (input: Pick<Tiket, "nama" | "ruangan" | "deskripsi" | "kategori">) => {
    const baru = await buatTiketBaru(input);
    setTiket((saatIni) => [baru, ...saatIni]);
    return baru;
  };

  const ubahStatus = async (id: string, expectedStatus: Status, status: Status, adminResponse: string) => {
    // Simpan hanya tiket yang diubah untuk rollback bila gagal.
    const sebelumnya = tiketRef.current.find((item) => item.id === id);
    setTiket((saatIni) => saatIni.map((item) => (item.id === id ? { ...item, status } : item)));
    try {
      const diperbarui = await ubahStatusTiket(id, expectedStatus, status, adminResponse);
      setTiket((saatIni) => saatIni.map((item) => (item.id === id ? diperbarui : item)));
      return diperbarui;
    } catch (err) {
      // Ambil ulang tiket dari database agar status terbaru tetap sinkron.
      let segar: Tiket | null = null;
      try {
        segar = await ambilTiketById(id);
      } catch {
        segar = null;
      }
      if (segar) {
        const segarTiket = segar;
        setTiket((saatIni) =>
          saatIni.map((item) => (item.id === id ? segarTiket : item)),
        );
      } else if (sebelumnya) {
        setTiket((saatIni) => saatIni.map((item) => (item.id === id ? sebelumnya : item)));
      }
      throw err;
    }
  };

  const hapus = async (id: string) => {
    if (role !== "super_admin") {
      throw new Error("Hanya super admin yang dapat menghapus tiket.");
    }
    const daftarSebelumnya = tiketRef.current;
    const posisi = daftarSebelumnya.findIndex((item) => item.id === id);
    const dihapus = posisi >= 0 ? daftarSebelumnya[posisi] : undefined;
    setTiket((saatIni) => saatIni.filter((item) => item.id !== id));
    try {
      await hapusTiket(id);
    } catch (err) {
      if (dihapus) {
        // Kembalikan hanya tiket yang gagal dihapus pada posisi semula.
        setTiket((saatIni) => {
          if (saatIni.some((item) => item.id === id)) return saatIni;
          const next = [...saatIni];
          next.splice(Math.min(posisi, next.length), 0, dihapus);
          return next;
        });
      }
      throw err;
    }
  };

  return (
    <TiketContext.Provider
      value={{
        tiket,
        loading,
        refreshing,
        error,
        muatUlang,
        tambahTiket,
        ubahStatus,
        hapus,
        pesan,
        setPesan,
      }}
    >
      {children}
    </TiketContext.Provider>
  );
}

// Hook untuk membaca tiket dari context bersama.
export function useTiket() {
  const context = useContext(TiketContext);
  if (!context) throw new Error("useTiket harus dipakai di dalam TiketProvider");
  return context;
}
