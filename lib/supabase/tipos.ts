// Tipos de la base de datos (generados desde Supabase; se regeneran al cambiar el esquema).

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: { PostgrestVersion: "14.18" };
  public: {
    Tables: {
      dias: {
        Row: { cerrado: boolean; elegidas: string[]; energia: string | null; fecha: string; hechas: number; pasos: number; user_id: string };
        Insert: { cerrado?: boolean; elegidas?: string[]; energia?: string | null; fecha: string; hechas?: number; pasos?: number; user_id?: string };
        Update: { cerrado?: boolean; elegidas?: string[]; energia?: string | null; fecha?: string; hechas?: number; pasos?: number; user_id?: string };
        Relationships: [];
      };
      profiles: {
        Row: { contado: string | null; creado_en: string; dias_respiro: number; momento: string | null; user_id: string };
        Insert: { contado?: string | null; creado_en?: string; dias_respiro?: number; momento?: string | null; user_id: string };
        Update: { contado?: string | null; creado_en?: string; dias_respiro?: number; momento?: string | null; user_id?: string };
        Relationships: [];
      };
      tareas: {
        Row: {
          creado_en: string;
          esfuerzo: string;
          estado: string;
          guardada: string;
          hecha_en: string | null;
          id: string;
          min: number;
          origen_pasos: string | null;
          pasos: Json | null;
          titulo: string;
          user_id: string;
          variante: number;
        };
        Insert: {
          creado_en?: string;
          esfuerzo: string;
          estado: string;
          guardada: string;
          hecha_en?: string | null;
          id?: string;
          min?: number;
          origen_pasos?: string | null;
          pasos?: Json | null;
          titulo: string;
          user_id?: string;
          variante?: number;
        };
        Update: {
          creado_en?: string;
          esfuerzo?: string;
          estado?: string;
          guardada?: string;
          hecha_en?: string | null;
          id?: string;
          min?: number;
          origen_pasos?: string | null;
          pasos?: Json | null;
          titulo?: string;
          user_id?: string;
          variante?: number;
        };
        Relationships: [];
      };
      uso_ia: {
        Row: { dia: string; llamadas: number; user_id: string };
        Insert: { dia: string; llamadas?: number; user_id: string };
        Update: { dia?: string; llamadas?: number; user_id?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      borrar_mi_cuenta: { Args: Record<string, never>; Returns: undefined };
      reservar_ia: { Args: { p_dia: string }; Returns: number };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
