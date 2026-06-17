"use client";

import * as React from "react";
import { useAudio } from "@/components/audio-provider";
import type { MusicName } from "@/lib/audio/bus";

/**
 * Declarative wrapper that plays a single ambient music track while mounted.
 * Place near the root of a route group to set its mood.
 */
export function AmbienceLayer({ track }: { track: MusicName }) {
  const { playMusic, unlocked } = useAudio();
  React.useEffect(() => {
    if (unlocked) playMusic(track);
  }, [track, unlocked, playMusic]);
  return null;
}
