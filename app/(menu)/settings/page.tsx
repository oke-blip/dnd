"use client";

import * as React from "react";
import { PageHeader } from "@/components/menu/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SoundButton } from "@/components/sound-button";
import {
  Screen,
  ScreenHeader,
  ScreenBody,
  ScreenFooter,
} from "@/components/ui/screen";
import { useSettingsStore, type TextSpeed, DEFAULT_AUDIO, DEFAULT_VIDEO, DEFAULT_GAMEPLAY } from "@/lib/state/settings";
import { usePersistHydrated } from "@/lib/hooks/use-persist-hydrated";

export default function SettingsPage() {
  return (
    <Screen>
      <ScreenHeader>
        <PageHeader
          title="Settings"
          subtitle="Tune the world to your liking — every adventurer travels differently."
        />
      </ScreenHeader>

      <ScreenBody>
        <div className="h-full max-w-3xl mx-auto px-6 py-4 flex flex-col">
          <div className="ornate-panel p-5 flex-1 min-h-0 flex flex-col">
            <Tabs
              defaultValue="audio"
              className="flex flex-col flex-1 min-h-0"
            >
              <TabsList className="w-full justify-center shrink-0">
                <TabsTrigger value="audio">Audio</TabsTrigger>
                <TabsTrigger value="video">Video</TabsTrigger>
                <TabsTrigger value="gameplay">Gameplay</TabsTrigger>
              </TabsList>

              <TabsContent
                value="audio"
                className="flex-1 min-h-0 overflow-y-auto pr-1"
              >
                <AudioPanel />
              </TabsContent>
              <TabsContent
                value="video"
                className="flex-1 min-h-0 overflow-y-auto pr-1"
              >
                <VideoPanel />
              </TabsContent>
              <TabsContent
                value="gameplay"
                className="flex-1 min-h-0 overflow-y-auto pr-1"
              >
                <GameplayPanel />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </ScreenBody>

      <ScreenFooter>
        <div className="max-w-3xl mx-auto px-6 py-3 flex justify-end">
          <ResetButton />
        </div>
      </ScreenFooter>
    </Screen>
  );
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-3 py-3 border-b border-[var(--color-gold)]/15 last:border-0">
      <div>
        <div className="font-display text-sm tracking-[0.12em] uppercase text-[var(--color-parchment)]">
          {label}
        </div>
        {hint && (
          <div className="text-xs italic text-[var(--color-parchment-dim)] mt-0.5">
            {hint}
          </div>
        )}
      </div>
      <div className="md:min-w-[260px]">{children}</div>
    </div>
  );
}

function AudioPanel() {
  const settingsHydrated = usePersistHydrated(useSettingsStore);
  const { audio: storedAudio, setAudio } = useSettingsStore();
  const audio = settingsHydrated ? storedAudio : DEFAULT_AUDIO;
  return (
    <div>
      <Row label="Master Volume" hint="Overall loudness of the world.">
        <SliderControl
          value={audio.master}
          onChange={(v) => setAudio({ master: v })}
        />
      </Row>
      <Row label="Music" hint="Ambient tracks: tavern, dungeon, the long road.">
        <SliderControl
          value={audio.music}
          onChange={(v) => setAudio({ music: v })}
        />
      </Row>
      <Row label="Effects" hint="Clicks, dice, the hiss of a torch.">
        <SliderControl
          value={audio.sfx}
          onChange={(v) => setAudio({ sfx: v })}
        />
      </Row>
      <Row label="Mute" hint="Silence the world entirely.">
        <Switch
          checked={audio.muted}
          onCheckedChange={(v) => setAudio({ muted: v })}
        />
      </Row>
    </div>
  );
}

function VideoPanel() {
  const settingsHydrated = usePersistHydrated(useSettingsStore);
  const { video: storedVideo, setVideo } = useSettingsStore();
  const video = settingsHydrated ? storedVideo : DEFAULT_VIDEO;
  return (
    <div>
      <Row label="Resolution Scale" hint="Lower if your machine struggles.">
        <SliderControl
          value={video.resolutionScale}
          min={0.5}
          max={1.5}
          step={0.05}
          onChange={(v) => setVideo({ resolutionScale: v })}
          format={(v) => `${Math.round(v * 100)}%`}
        />
      </Row>
      <Row label="Reduce Motion" hint="Disables parallax pans and slow zooms.">
        <Switch
          checked={video.reduceMotion}
          onCheckedChange={(v) => setVideo({ reduceMotion: v })}
        />
      </Row>
      <Row label="Vignette" hint="The candle-dark frame around the screen.">
        <Switch
          checked={video.vignette}
          onCheckedChange={(v) => setVideo({ vignette: v })}
        />
      </Row>
    </div>
  );
}

const TEXT_SPEED_OPTIONS: { value: TextSpeed; label: string }[] = [
  { value: "slow", label: "Slow" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Fast" },
];

function GameplayPanel() {
  const settingsHydrated = usePersistHydrated(useSettingsStore);
  const { gameplay: storedGameplay, setGameplay } = useSettingsStore();
  const gameplay = settingsHydrated ? storedGameplay : DEFAULT_GAMEPLAY;
  return (
    <div>
      <Row
        label="Text Speed"
        hint="How quickly dialogue scrolls when the campaign begins."
      >
        <div className="flex gap-2 justify-end">
          {TEXT_SPEED_OPTIONS.map((opt) => (
            <SoundButton
              key={opt.value}
              variant={
                gameplay.textSpeed === opt.value ? "primary" : "secondary"
              }
              size="sm"
              onClick={() => setGameplay({ textSpeed: opt.value })}
            >
              {opt.label}
            </SoundButton>
          ))}
        </div>
      </Row>
      <Row label="Autosave" hint="Persist your slot every meaningful action.">
        <Switch
          checked={gameplay.autosave}
          onCheckedChange={(v) => setGameplay({ autosave: v })}
        />
      </Row>
      <Row
        label="Tooltips"
        hint="Hover hints across the character creation forge."
      >
        <Switch
          checked={gameplay.showTooltips}
          onCheckedChange={(v) => setGameplay({ showTooltips: v })}
        />
      </Row>
    </div>
  );
}

interface SliderControlProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}

function SliderControl({
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  format,
}: SliderControlProps) {
  return (
    <div className="flex items-center gap-3 justify-end">
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
        className="w-44"
      />
      <span className="text-mono text-xs text-[var(--color-gold)] w-12 text-right">
        {format ? format(value) : `${Math.round(value * 100)}%`}
      </span>
    </div>
  );
}

function ResetButton() {
  const reset = useSettingsStore((s) => s.resetDefaults);
  return (
    <SoundButton
      variant="ghost"
      size="sm"
      onClick={reset}
      clickSfx="uiBack"
    >
      Restore Defaults
    </SoundButton>
  );
}
