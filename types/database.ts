import type { Kategori, Status, Tiket } from "../constants/data";
import type { Role } from "./roles";

export type TiketRow = {
  id: string;
  user_id: string;
  nama_pelapor: string;
  ruangan: string;
  deskripsi: string;
  kategori: Kategori;
  status: Status;
  admin_response: string | null;
  handled_by: string | null;
  handled_at: string | null;
  created_at: string;
}

export type TiketInsert = Pick<
  TiketRow,
  "nama_pelapor" | "ruangan" | "deskripsi" | "kategori"
> &
  Partial<Pick<TiketRow, "id" | "user_id" | "status" | "admin_response" | "handled_by" | "handled_at" | "created_at">>;

export type TiketUpdate = Partial<TiketInsert>;

export function keTiket(row: TiketRow): Tiket {
  return {
    id: row.id,
    nama: row.nama_pelapor,
    ruangan: row.ruangan,
    deskripsi: row.deskripsi,
    kategori: row.kategori,
    status: row.status,
    adminResponse: row.admin_response,
    handledAt: row.handled_at,
  };
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; nama: string | null; role: Role; created_at: string };
        Insert: { id: string; nama?: string | null; role?: Role; created_at?: string };
        Update: { nama?: string | null; role?: Role };
        Relationships: [];
      };
      tiket: {
        Row: TiketRow;
        Insert: TiketInsert;
        Update: TiketUpdate;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      update_ticket_handling: {
        Args: { ticket_id: string; next_status: Status; next_response: string };
        Returns: TiketRow;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
