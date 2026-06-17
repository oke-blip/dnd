"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type TextSpeed = "slow" | "normal" | "fast";

export interface AudioSettings {
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
}

export interface VideoSettings {
  resolutionScale: number;
  reduceMotion: boolean;
  vignette: boolean;
}

export interface GameplaySettings {
  textSpeed: TextSpeed;
  autosave: boolean;
  showTooltips: boolean;
}

export interface SettingsState {
  audio: AudioSettings;
  video: VideoSettings;
  gameplay: GameplaySettings;
  hydrated: boolean;
  setAudio: (patch: Partial<AudioSettings>) => void;
  setVideo: (patch: Partial<VideoSettings>) => void;
  setGameplay: (patch: Partial<GameplaySettings>) => void;
  resetDefaults: () => void;
  markHydrated: () => void;
}

const DEFAULT_AUDIO: AudioSettings = {
  master: 0.7,
  music: 0.6,
  sfx: 0.8,
  muted: false,
};

const DEFAULT_VIDEO: VideoSettings = {
  resolutionScale: 1,
  reduceMotion: false,
  vignette: true,
};

const DEFAULT_GAMEPLAY: GameplaySettings = {
  textSpeed: "normal",
  autosave: true,
  showTooltips: true,
};

export { DEFAULT_AUDIO, DEFAULT_VIDEO, DEFAULT_GAMEPLAY };

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      audio: DEFAULT_AUDIO,
      video: DEFAULT_VIDEO,
      gameplay: DEFAULT_GAMEPLAY,
      hydrated: false,
      setAudio: (patch) =>
        set((state) => ({ audio: { ...state.audio, ...patch } })),
      setVideo: (patch) =>
        set((state) => ({ video: { ...state.video, ...patch } })),
      setGameplay: (patch) =>
        set((state) => ({ gameplay: { ...state.gameplay, ...patch } })),
      resetDefaults: () =>
        set({
          audio: DEFAULT_AUDIO,
          video: DEFAULT_VIDEO,
          gameplay: DEFAULT_GAMEPLAY,
        }),
      markHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "mm.settings",
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? (undefined as unknown as Storage)
          : localStorage,
      ),
      partialize: (state) => ({
        audio: state.audio,
        video: state.video,
        gameplay: state.gameplay,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    },
  ),
);
