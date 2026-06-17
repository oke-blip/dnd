"use client";

import { Howl, Howler } from "howler";

export type SfxName = "uiHover" | "uiClick" | "uiBack" | "uiSelect" | "uiError";
export type MusicName = "tavern" | "dungeon" | "menu";

interface SoundEntry {
  howl: Howl;
  channel: "music" | "sfx";
  baseVolume: number;
}

const SFX_SOURCES: Record<SfxName, { src: string; baseVolume: number }> = {
  uiHover: { src: "/audio/ui-hover.mp3", baseVolume: 0.3 },
  uiClick: { src: "/audio/ui-click.mp3", baseVolume: 0.5 },
  uiBack: { src: "/audio/ui-back.mp3", baseVolume: 0.4 },
  uiSelect: { src: "/audio/ui-select.mp3", baseVolume: 0.5 },
  uiError: { src: "/audio/ui-error.mp3", baseVolume: 0.45 },
};

const MUSIC_SOURCES: Record<MusicName, { src: string; baseVolume: number }> = {
  tavern: { src: "/audio/ambience-tavern.mp3", baseVolume: 0.5 },
  dungeon: { src: "/audio/ambience-dungeon.mp3", baseVolume: 0.4 },
  menu: { src: "/audio/ambience-menu.mp3", baseVolume: 0.5 },
};

class AudioBus {
  private sfx = new Map<SfxName, SoundEntry>();
  private music = new Map<MusicName, SoundEntry>();
  private currentMusic: MusicName | null = null;
  private unlocked = false;

  private master = 0.7;
  private musicVolume = 0.6;
  private sfxVolume = 0.8;
  private muted = false;

  /** One-shot unlock on first user gesture (browser autoplay policy). */
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    // Howler handles audio context resume internally on first interaction;
    // this method exists so call sites are explicit about intent.
    Howler.autoUnlock = true;
  }

  applyVolumes(opts: {
    master?: number;
    music?: number;
    sfx?: number;
    muted?: boolean;
  }) {
    if (opts.master !== undefined) this.master = opts.master;
    if (opts.music !== undefined) this.musicVolume = opts.music;
    if (opts.sfx !== undefined) this.sfxVolume = opts.sfx;
    if (opts.muted !== undefined) this.muted = opts.muted;
    Howler.mute(this.muted);
    Howler.volume(this.master);
    for (const entry of this.music.values()) {
      entry.howl.volume(entry.baseVolume * this.musicVolume);
    }
    for (const entry of this.sfx.values()) {
      entry.howl.volume(entry.baseVolume * this.sfxVolume);
    }
  }

  private ensureSfx(name: SfxName): SoundEntry {
    let entry = this.sfx.get(name);
    if (!entry) {
      const src = SFX_SOURCES[name];
      entry = {
        howl: new Howl({
          src: [src.src],
          volume: src.baseVolume * this.sfxVolume,
          preload: true,
          // Files may be absent during early dev — fail silently.
          onloaderror: () => {
            /* swallow */
          },
          onplayerror: () => {
            /* swallow */
          },
        }),
        channel: "sfx",
        baseVolume: src.baseVolume,
      };
      this.sfx.set(name, entry);
    }
    return entry;
  }

  private ensureMusic(name: MusicName): SoundEntry {
    let entry = this.music.get(name);
    if (!entry) {
      const src = MUSIC_SOURCES[name];
      entry = {
        howl: new Howl({
          src: [src.src],
          volume: src.baseVolume * this.musicVolume,
          loop: true,
          html5: true,
          onloaderror: () => {
            /* swallow */
          },
          onplayerror: () => {
            /* swallow */
          },
        }),
        channel: "music",
        baseVolume: src.baseVolume,
      };
      this.music.set(name, entry);
    }
    return entry;
  }

  playSfx(name: SfxName) {
    if (!this.unlocked) return;
    try {
      this.ensureSfx(name).howl.play();
    } catch {
      /* swallow */
    }
  }

  playMusic(name: MusicName) {
    if (!this.unlocked) return;
    if (this.currentMusic === name) return;
    this.stopMusic();
    try {
      const entry = this.ensureMusic(name);
      entry.howl.play();
      this.currentMusic = name;
    } catch {
      /* swallow */
    }
  }

  stopMusic() {
    if (this.currentMusic) {
      const entry = this.music.get(this.currentMusic);
      entry?.howl.fade(entry.howl.volume(), 0, 600);
      setTimeout(() => entry?.howl.stop(), 650);
    }
    this.currentMusic = null;
  }
}

let busInstance: AudioBus | null = null;

export function getAudioBus(): AudioBus {
  if (!busInstance) {
    busInstance = new AudioBus();
  }
  return busInstance;
}
