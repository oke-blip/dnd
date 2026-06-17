"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { STARTER_RACES, VARIANT_RACES, getRace } from "@/lib/dnd/races";
import { CompendiumSearch, filterByQuery } from "@/components/create/compendium-search";
import { useWizardStore } from "@/lib/state/wizard";
import { cn } from "@/lib/utils";
import { WizardFooter } from "@/components/create/wizard-footer";
import {
  ForgeBody,
  ForgeListColumn,
  ForgePreviewAside,
  ForgeScroll,
  ForgeStepIntro,
  ForgeStepRoot,
} from "@/components/create/forge-layout";
import { ABILITIES, type Race } from "@/lib/dnd/types";
import { useAudio } from "@/components/audio-provider";
import { KeywordText } from "@/components/create/keyword-text";
import { buildGlossary } from "@/lib/dnd/glossary";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function StepRace({ slot }: { slot: number }) {
  const raceId = useWizardStore((s) => s.draft.raceId);
  const setRace = useWizardStore((s) => s.setRace);
  const [previewId, setPreviewId] = React.useState<string | null>(raceId);
  const [query, setQuery] = React.useState("");
  const { playSfx } = useAudio();

  const starter = React.useMemo(
    () => filterByQuery(STARTER_RACES, query),
    [query],
  );
  const variant = React.useMemo(
    () => filterByQuery(VARIANT_RACES, query),
    [query],
  );

  const preview = getRace(previewId ?? raceId ?? "human");
  const hoverLocked = !!raceId;
  const handleHoverPreview = (id: string) => {
    if (!hoverLocked) setPreviewId(id);
  };

  return (
    <ForgeStepRoot>
      <ForgeBody>
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 overflow-hidden">
          <ForgeListColumn>
            <ForgeStepIntro
              title="Choose a Bloodline"
              description="Bloodline gives you your bones, your reach, and the songs your ancestors sing under your breath."
            >
              <CompendiumSearch
                value={query}
                onChange={setQuery}
                placeholder="Search bloodlines…"
              />
            </ForgeStepIntro>

            <ForgeScroll className="space-y-4">
              {starter.length > 0 && (
                <RaceTier
                  title="Starter Bloodlines"
                  races={starter}
                  selectedId={raceId}
                  onSelect={(id) => {
                    setRace(id);
                    setPreviewId(id);
                    playSfx("uiSelect");
                  }}
                  onHover={handleHoverPreview}
                />
              )}
              {variant.length > 0 && (
                <RaceTier
                  title="Variant Bloodlines"
                  races={variant}
                  selectedId={raceId}
                  onSelect={(id) => {
                    setRace(id);
                    setPreviewId(id);
                    playSfx("uiSelect");
                  }}
                  onHover={handleHoverPreview}
                />
              )}
              {starter.length === 0 && variant.length === 0 && (
                <p className="text-sm italic text-center text-[var(--color-parchment-dim)] py-8">
                  No bloodlines match &ldquo;{query}&rdquo;
                </p>
              )}
            </ForgeScroll>
          </ForgeListColumn>

          <ForgePreviewAside>
            {preview ? <RacePreview race={preview} /> : null}
          </ForgePreviewAside>
        </div>
      </ForgeBody>

      <WizardFooter
        slot={slot}
        step={1}
        canAdvance={!!raceId}
        hint={
          raceId ? "Continue to your class" : "Select a bloodline to continue"
        }
      />
    </ForgeStepRoot>
  );
}

function RaceTier({
  title,
  races,
  selectedId,
  onSelect,
  onHover,
}: {
  title: string;
  races: readonly Race[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string) => void;
}) {
  return (
    <section>
      <h3 className="font-display text-[11px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-2">
        {title}
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
        {races.map((r) => (
          <RaceCard
            key={r.id}
            race={r}
            selected={selectedId === r.id}
            onSelect={() => onSelect(r.id)}
            onHover={() => onHover(r.id)}
          />
        ))}
      </div>
    </section>
  );
}

function RaceCard({
  race,
  selected,
  onSelect,
  onHover,
}: {
  race: Race;
  selected: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  const { playSfx } = useAudio();
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => {
        onHover();
        playSfx("uiHover");
      }}
      onFocus={onHover}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "parchment-frame p-3 text-left transition-all cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
        selected
          ? "border-[var(--color-gold)] shadow-[0_0_24px_rgba(201,162,78,0.35)] bg-[var(--color-ink-3)]/70"
          : "hover:border-[var(--color-gold)]/70",
      )}
    >
      <div className="flex items-center justify-between">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="font-display tracking-[0.12em] uppercase text-[var(--color-parchment)] text-sm">
                {race.name}
              </h4>
            </TooltipTrigger>
            <TooltipContent>
              Racial traits: {race.traits.slice(0, 4).join(", ")}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <p className="text-[11px] italic text-[var(--color-parchment-dim)] mt-0.5 line-clamp-2 leading-snug">
        {race.tagline}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {race.asiMode !== "fixed" ? (
          <span className="text-mono text-[10px] px-1 py-0.5 border border-[var(--color-gold)]/30 bg-[var(--color-ink)]/60 text-[var(--color-gold)]">
            Flexible ASI
          </span>
        ) : (
          Object.entries(race.abilityBonuses).map(([ab, val]) => (
            <span
              key={ab}
              className="text-mono text-[10px] px-1 py-0.5 border border-[var(--color-gold)]/30 bg-[var(--color-ink)]/60 text-[var(--color-gold)]"
            >
              +{val} {ab}
            </span>
          ))
        )}
      </div>
    </motion.button>
  );
}

function RacePreview({ race }: { race: Race }) {
  const portrait =
    race.preferredPortrait ?? "/assets/portraits/portrait-stub-02.png";
  return (
    <div className="ornate-panel flex-1 min-h-0 h-full flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-gold)]/40 shrink-0">
        <Image
          src={portrait}
          alt={`${race.name} preview`}
          fill
          sizes="320px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink)]/95 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-3 right-3">
          <div className="font-display text-xl text-[var(--color-parchment)] tracking-wider drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            {race.name}
          </div>
          <div className="text-[11px] italic text-[var(--color-parchment-2)] truncate">
            {race.tagline}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
        <p className="text-xs leading-relaxed text-[var(--color-parchment-2)] italic">
          <KeywordText
            text={race.lore}
            glossary={buildGlossary({ raceId: race.id })}
          />
        </p>

        <div>
          <h5 className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-1">
            Racial Traits
          </h5>
          <ul className="space-y-0.5">
            {race.traits.map((t) => (
              <li
                key={t}
                className="text-xs text-[var(--color-parchment)] leading-snug"
              >
                · {t}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-1">
            Special Power
          </h5>
          <p className="text-xs text-[var(--color-parchment)] leading-snug">
            {race.specialPower}
          </p>
        </div>

        <div>
          <h5 className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-1">
            Ability Bonuses
          </h5>
          {race.asiMode !== "fixed" ? (
            <p className="text-xs text-[var(--color-parchment-dim)] italic">
              Flexible — assign during the Outfit step.
              {Object.keys(race.abilityBonuses).length > 0 &&
                ` Fixed: ${Object.entries(race.abilityBonuses)
                  .map(([a, v]) => `+${v} ${a}`)
                  .join(", ")}.`}
            </p>
          ) : (
          <div className="grid grid-cols-6 gap-1">
            {ABILITIES.map((a) => {
              const bonus = race.abilityBonuses[a] ?? 0;
              return (
                <div
                  key={a}
                  className={cn(
                    "text-center text-mono text-[10px] py-0.5 border",
                    bonus > 0
                      ? "border-[var(--color-gold)] text-[var(--color-gold-bright)] bg-[var(--color-gold)]/10"
                      : "border-[var(--color-gold)]/15 text-[var(--color-parchment-dim)]",
                  )}
                >
                  <div className="text-[9px]">{a}</div>
                  <div>{bonus > 0 ? `+${bonus}` : "—"}</div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
