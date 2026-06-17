"use client";

import * as React from "react";
import { getAudioBus, type MusicName, type SfxName } from "@/lib/audio/bus";
import { useSettingsStore } from "@/lib/state/settings";

interface AudioContextValue {
  unlocked: boolean;
  playSfx: (name: SfxName) => void;
  playMusic: (name: MusicName) => void;
  stopMusic: () => void;
}

const AudioContext = React.createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audio = useSettingsStore((s) => s.audio);
  const [unlocked, setUnlocked] = React.useState(false);

  // Apply volume settings whenever they change.
  React.useEffect(() => {
    getAudioBus().applyVolumes(audio);
  }, [audio]);

  // Unlock audio on the very first user gesture (browser autoplay policy).
  React.useEffect(() => {
    if (unlocked) return;
    const onFirstGesture = () => {
      getAudioBus().unlock();
      getAudioBus().applyVolumes(audio);
      setUnlocked(true);
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true });
    window.addEventListener("keydown", onFirstGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, [unlocked, audio]);

  const value = React.useMemo<AudioContextValue>(
    () => ({
      unlocked,
      playSfx: (name) => getAudioBus().playSfx(name),
      playMusic: (name) => getAudioBus().playMusic(name),
      stopMusic: () => getAudioBus().stopMusic(),
    }),
    [unlocked],
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const ctx = React.useContext(AudioContext);
  if (!ctx) {
    // Render-safe fallback so non-wrapped trees don't crash during SSR.
    return {
      unlocked: false,
      playSfx: () => {},
      playMusic: () => {},
      stopMusic: () => {},
    } satisfies AudioContextValue;
  }
  return ctx;
}
