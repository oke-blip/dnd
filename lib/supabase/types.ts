import type { Character } from "@/lib/dnd/types";
import type {
  AudioSettings,
  GameplaySettings,
  VideoSettings,
} from "@/lib/state/settings";

export interface ProfileRow {
  id: string;
  display_name: string | null;
  created_at: string;
}

export interface CharacterRow {
  id: string;
  profile_id: string;
  slot: 1 | 2 | 3;
  data: Character;
  updated_at: string;
}

export interface SettingsRow {
  profile_id: string;
  audio: AudioSettings;
  video: VideoSettings;
  gameplay: GameplaySettings;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: { id: string; display_name?: string | null };
        Update: { display_name?: string | null };
        Relationships: [];
      };
      characters: {
        Row: CharacterRow;
        Insert: Omit<CharacterRow, "updated_at">;
        Update: Partial<Omit<CharacterRow, "id">>;
        Relationships: [];
      };
      settings: {
        Row: SettingsRow;
        Insert: Omit<SettingsRow, "updated_at">;
        Update: Partial<Omit<SettingsRow, "profile_id">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
