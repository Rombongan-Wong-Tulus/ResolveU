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
export type JenisLampiran = "laporan" | "respons";
export type AttachmentRow = { id: string; tiket_id: string; uploaded_by: string; file_path: string; file_name: string; mime_type: string; jenis: JenisLampiran; created_at: string };
export type NotificationRow = { id: string; recipient_id: string; tiket_id: string | null; type: string; title: string; body: string; is_read: boolean; created_at: string };
export type PushTokenRow = { id: string; user_id: string; token: string; platform: "android" | "ios"; is_active: boolean; created_at: string; updated_at: string };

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
    createdAt: row.created_at,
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
      ticket_attachments: {
        Row: AttachmentRow;
        Insert: Omit<AttachmentRow, "id" | "created_at"> & Partial<Pick<AttachmentRow, "id" | "created_at">>;
        Update: Partial<AttachmentRow>;
        Relationships: [];
      };
      notifications: {
        Row: NotificationRow;
        Insert: Omit<NotificationRow, "id" | "created_at"> & Partial<Pick<NotificationRow, "id" | "created_at">>;
        Update: Partial<NotificationRow>;
        Relationships: [];
      };
      push_tokens: {
        Row: PushTokenRow;
        Insert: Omit<PushTokenRow, "id" | "created_at" | "updated_at"> & Partial<Pick<PushTokenRow, "id" | "created_at" | "updated_at">>;
        Update: Partial<PushTokenRow>;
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
        Args: { ticket_id: string; expected_status: Status; next_status: Status; next_response: string };
        Returns: TiketRow;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
