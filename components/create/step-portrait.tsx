"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Check, RefreshCw, Dices } from "lucide-react";
import { v4 as uuid } from "uuid";
import { useWizardStore } from "@/lib/state/wizard";
import { useSlotsStore } from "@/lib/state/slots";
import { Textarea } from "@/components/ui/textarea";
import { SoundButton } from "@/components/sound-button";
import { WizardFooter } from "@/components/create/wizard-footer";
import {
  ForgeBody,
  ForgeScroll,
  ForgeStepRoot,
} from "@/components/create/forge-layout";
import { cn } from "@/lib/utils";
import { useAudio } from "@/components/audio-provider";
import type { PortraitResult } from "@/lib/providers/images";
import { finalize } from "@/lib/dnd/rules";
import { suggestPortraitPrompt } from "@/lib/dnd/suggestions";
import type { Character } from "@/lib/dnd/types";
import { getRace } from "@/lib/dnd/races";
import { getClass } from "@/lib/dnd/classes";
import { getBackground } from "@/lib/dnd/backgrounds";

export function StepPortrait({ slot }: { slot: number }) {
  const draft = useWizardStore((s) => s.draft);
  const setPortraitPrompt = useWizardStore((s) => s.setPortraitPrompt);
  const setPortraitUrl = useWizardStore((s) => s.setPortraitUrl);
  const saveSlot = useSlotsStore((s) => s.saveSlot);
  const router = useRouter();
  const { playSfx } = useAudio();

  const [variants, setVariants] = React.useState<PortraitResult[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [loadedCount, setLoadedCount] = React.useState(0);

  // Reset loaded count when variants change
  React.useEffect(() => {
    setLoadedCount(0);
  }, [variants]);

  const characterReady =
    !!draft.raceId &&
    !!draft.classId &&
    !!draft.backgroundId &&
    draft.name.trim().length > 0;

  const finalScores = React.useMemo(
    () =>
      finalize({
        raceId: draft.raceId,
        classId: draft.classId,
        backgroundId: draft.backgroundId,
        baseScores: draft.baseScores,
        racialAsi: draft.racialAsi,
      }),
    [draft.raceId, draft.classId, draft.backgroundId, draft.baseScores, draft.racialAsi],
  );

  const generateSuggestion = () => {
    const next = suggestPortraitPrompt({
      raceId: draft.raceId,
      classId: draft.classId,
      backgroundId: draft.backgroundId,
      name: draft.name,
      abilities: finalScores,
    });
    setPortraitPrompt(next);
    playSfx("uiClick");
  };

  const generate = React.useCallback(
    async (forceNewSeed = false) => {
      if (!draft.portraitPrompt.trim()) {
        playSfx("uiError");
        setError("Describe your misfit first.");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/portraits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: draft.portraitPrompt,
            seed: forceNewSeed
              ? Math.random().toString(36).slice(2)
              : `${draft.raceId}:${draft.classId}:${draft.name}`,
          }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? "Generation failed.");
        }
        const data = await res.json();
        setVariants(data.results as PortraitResult[]);
        setPortraitUrl(null);
        playSfx("uiSelect");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Generation failed.");
        playSfx("uiError");
      } finally {
        setLoading(false);
      }
    },
    [
      draft.portraitPrompt,
      draft.raceId,
      draft.classId,
      draft.name,
      setPortraitUrl,
      playSfx,
    ],
  );

  const forge = async () => {
    if (!draft.portraitUrl || !characterReady || !draft.slot) return;
    setSaving(true);
    try {
      const character: Character = {
        id: uuid(),
        slot: draft.slot,
        name: draft.name.trim(),
        raceId: draft.raceId!,
        classId: draft.classId!,
        backgroundId: draft.backgroundId!,
        level: 1,
        abilities: finalScores,
        skillProficiencies: [...draft.skillProficiencies],
        cantripIds: [...draft.cantripIds],
        spellIds: [...draft.spellIds],
        inventory: [...draft.inventory],
        portraitUrl: draft.portraitUrl,
        portraitPrompt: draft.portraitPrompt.trim(),
        createdAt: new Date().toISOString(),
      };
      await saveSlot(draft.slot, character);
      playSfx("uiSelect");
      // IMPORTANT: do NOT reset the wizard draft here. Doing so synchronously
      // re-renders this still-mounted step page; its reachability useEffect
      // would then see an empty draft and `router.replace` us to step/1
      // — racing the `router.push('/slots')` below. The /slots screen takes
      // responsibility for clearing the draft once the navigation lands.
      router.push(`/slots`);
    } catch (err) {
      console.error(err);
      setError("Could not save your misfit. Please try again.");
      playSfx("uiError");
      setSaving(false);
    }
  };

  const race = getRace(draft.raceId ?? "");
  const cls = getClass(draft.classId ?? "");
  const background = getBackground(draft.backgroundId ?? "");

  return (
    <ForgeStepRoot>
      <ForgeBody>
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[360px_1fr] gap-4 overflow-hidden">
          <aside className="min-h-0 flex flex-col overflow-hidden max-lg:max-h-[min(44vh,360px)] lg:max-h-none">
            <ForgeScroll className="flex flex-col gap-3 lg:overflow-y-auto">
          <div className="ornate-panel p-3 shrink-0">
            <h3 className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
              {draft.name || "Unnamed Misfit"}
            </h3>
            <ul className="mt-1.5 text-xs grid grid-cols-3 gap-2 text-[var(--color-parchment-2)]">
              <Mini label="Race" value={race?.name ?? "—"} />
              <Mini label="Class" value={cls?.name ?? "—"} />
              <Mini label="Background" value={background?.name ?? "—"} />
            </ul>
            {draft.skillProficiencies.length > 0 && (
              <p className="mt-2 text-[10px] text-[var(--color-parchment-dim)]">
                Skills: {draft.skillProficiencies.join(", ")}
              </p>
            )}
          </div>

          <div className="ornate-panel p-3 flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between shrink-0">
              <label
                htmlFor="portrait-prompt"
                className="block font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]"
              >
                Describe Your Misfit
              </label>
              <SoundButton
                type="button"
                variant="ghost"
                size="sm"
                clickSfx="uiClick"
                onClick={generateSuggestion}
                disabled={!characterReady}
                title={
                  characterReady
                    ? "Compose a coherent suggestion from your selections"
                    : "Complete earlier steps first"
                }
              >
                <Dices className="h-3.5 w-3.5" />
                Random Suggestion
              </SoundButton>
            </div>
            <Textarea
              id="portrait-prompt"
              value={draft.portraitPrompt}
              maxLength={600}
              onChange={(e) => setPortraitPrompt(e.target.value)}
              placeholder="Click 'Random Suggestion' to build one from your selections, or write your own."
              className="flex-1 min-h-0 mt-2 resize-none"
            />
            <div className="shrink-0 flex justify-between text-[10px] text-mono uppercase tracking-[0.18em] text-[var(--color-parchment-dim)] mt-1.5">
              <span>{draft.portraitPrompt.length} / 600</span>
              <span className="italic normal-case tracking-normal">
                A Darkest-Dungeon style preamble is added by the system.
              </span>
            </div>
          </div>

          <SoundButton
            variant="primary"
            size="md"
            className="w-full shrink-0"
            onClick={() => generate(false)}
            disabled={loading || !draft.portraitPrompt.trim()}
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Conjuring…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate 4 Variants
              </>
            )}
          </SoundButton>

          {error && (
            <div className="shrink-0 border border-[var(--color-blood-bright)]/50 bg-[var(--color-blood)]/15 text-[var(--color-parchment)] text-xs px-3 py-2">
              {error}
            </div>
          )}
            </ForgeScroll>
          </aside>

          <section className="min-h-0 flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 overflow-hidden">
            <AnimatePresence mode="popLayout">
              {variants.length === 0
                ? Array.from({ length: 4 }).map((_, i) => (
                    <PortraitSkeleton
                      key={`empty-${i}`}
                      loading={loading}
                    />
                  ))
                : variants.map((v, i) => {
                    const isRendered = i <= loadedCount;
                    return isRendered ? (
                      <PortraitVariant
                        key={`${v.id}-${i}`}
                        variant={v}
                        selected={draft.portraitUrl === v.url}
                        onSelect={() => {
                          setPortraitUrl(v.url);
                          playSfx("uiSelect");
                        }}
                        onLoad={() => setLoadedCount(c => Math.max(c, i + 1))}
                        onError={() => setLoadedCount(c => Math.max(c, i + 1))}
                      />
                    ) : (
                      <PortraitSkeleton key={`pending-${i}`} loading={true} />
                    );
                  })}
            </AnimatePresence>
          </div>

          {variants.length > 0 && (
            <div className="mt-2 flex justify-center shrink-0">
              <SoundButton
                variant="ghost"
                size="sm"
                onClick={() => generate(true)}
                disabled={loading}
                clickSfx="uiBack"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate (new seed)
              </SoundButton>
            </div>
          )}
        </section>
        </div>
      </ForgeBody>

      <WizardFooter
        slot={slot}
        step={5}
        canAdvance={!!draft.portraitUrl && characterReady && !saving}
        advanceLabel={saving ? "Forging…" : "Forge Misfit"}
        onAdvance={forge}
        hint={
          !characterReady
            ? "Earlier steps are incomplete"
            : !variants.length
              ? "Generate portrait variants to continue"
              : !draft.portraitUrl
                ? "Select one of the four portraits"
                : `Forge your misfit into Slot ${slot}`
        }
      />
    </ForgeStepRoot>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <li>
      <div className="text-mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
        {label}
      </div>
      <div className="text-xs text-[var(--color-parchment)] truncate">
        {value}
      </div>
    </li>
  );
}

function PortraitSkeleton({ loading }: { loading: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        "relative min-h-0 border border-[var(--color-gold)]/25 overflow-hidden",
        "bg-[linear-gradient(135deg,rgba(20,18,27,0.6)_25%,rgba(11,10,15,0.7)_25%,rgba(11,10,15,0.7)_50%,rgba(20,18,27,0.6)_50%,rgba(20,18,27,0.6)_75%,rgba(11,10,15,0.7)_75%)]",
        "bg-[length:24px_24px]",
      )}
    >
      <div className="absolute inset-0 grid place-items-center text-center text-[var(--color-parchment-dim)]">
        {loading ? (
          <div className="flex flex-col items-center">
            <RefreshCw className="h-5 w-5 animate-spin text-[var(--color-gold)] mb-1.5" />
            <div className="text-mono text-[10px] uppercase tracking-[0.2em]">
              Sketching…
            </div>
          </div>
        ) : (
          <div className="text-mono text-[10px] uppercase tracking-[0.2em] px-3">
            Awaiting prompt
          </div>
        )}
      </div>
    </motion.div>
  );
}

function PortraitVariant({
  variant,
  selected,
  onSelect,
  onLoad,
  onError,
}: {
  variant: PortraitResult;
  selected: boolean;
  onSelect: () => void;
  onLoad?: () => void;
  onError?: () => void;
}) {
  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      whileHover={{ y: -2 }}
      onClick={onSelect}
      className={cn(
        "relative min-h-0 overflow-hidden border-2 transition-all cursor-pointer group",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
        selected
          ? "border-[var(--color-gold)] shadow-[0_0_24px_rgba(201,162,78,0.5)]"
          : "border-[var(--color-gold)]/30 hover:border-[var(--color-gold)]/80",
      )}
    >
      <img
        src={variant.url}
        alt="Portrait variant"
        className="absolute inset-0 w-full h-full object-cover"
        onLoad={onLoad}
        onError={(e) => {
          // If Pollinations rate limits, fallback to a placeholder or retry
          e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${variant.id}`;
          if (onError) onError();
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      {selected && (
        <div className="absolute top-2 right-2 h-7 w-7 bg-[var(--color-gold)] text-[var(--color-ink)] grid place-items-center">
          <Check className="h-4 w-4" />
        </div>
      )}
    </motion.button>
  );
}
