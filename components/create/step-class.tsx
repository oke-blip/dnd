"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CLASSES, STARTER_CLASSES, VARIANT_CLASSES, getClass } from "@/lib/dnd/classes";
import { CompendiumSearch, filterByQuery } from "@/components/create/compendium-search";
import { getRace } from "@/lib/dnd/races";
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
import { ABILITIES, type CharacterClass } from "@/lib/dnd/types";
import { abilityModifier, finalize, formatModifier } from "@/lib/dnd/rules";
import { Stat } from "@/components/ui/stat";
import { useAudio } from "@/components/audio-provider";
import { KeywordText } from "@/components/create/keyword-text";
import { buildGlossary } from "@/lib/dnd/glossary";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function StepClass({ slot }: { slot: number }) {
  const draft = useWizardStore((s) => s.draft);
  const setClass = useWizardStore((s) => s.setClass);
  const [previewId, setPreviewId] = React.useState<string | null>(draft.classId);
  const [query, setQuery] = React.useState("");
  const { playSfx } = useAudio();

  const starter = React.useMemo(
    () => filterByQuery(STARTER_CLASSES, query),
    [query],
  );
  const variant = React.useMemo(
    () => filterByQuery(VARIANT_CLASSES, query),
    [query],
  );

  const preview = getClass(previewId ?? draft.classId ?? CLASSES[0].id);
  const hoverLocked = !!draft.classId;
  const handleHoverPreview = (id: string) => {
    if (!hoverLocked) setPreviewId(id);
  };

  const previewScores = React.useMemo(
    () =>
      finalize({
        raceId: draft.raceId,
        classId: preview?.id ?? draft.classId,
        backgroundId: draft.backgroundId,
        baseScores: draft.baseScores,
        racialAsi: draft.racialAsi,
      }),
    [draft.raceId, draft.classId, draft.backgroundId, draft.baseScores, draft.racialAsi, preview?.id],
  );

  return (
    <ForgeStepRoot>
      <ForgeBody>
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 overflow-hidden">
          <ForgeListColumn>
            <ForgeStepIntro
              title="Choose a Calling"
              description="Bloodline gave you your bones. Calling will give you your edge."
            >
              <CompendiumSearch
                value={query}
                onChange={setQuery}
                placeholder="Search callings…"
              />
            </ForgeStepIntro>
            <ForgeScroll className="space-y-4">
              {starter.length > 0 && (
                <ClassTier
                  title="Core Callings"
                  classes={starter}
                  selectedId={draft.classId}
                  onSelect={(id) => {
                    setClass(id);
                    setPreviewId(id);
                    playSfx("uiSelect");
                  }}
                  onHover={handleHoverPreview}
                />
              )}
              {variant.length > 0 && (
                <ClassTier
                  title="Other Callings"
                  classes={variant}
                  selectedId={draft.classId}
                  onSelect={(id) => {
                    setClass(id);
                    setPreviewId(id);
                    playSfx("uiSelect");
                  }}
                  onHover={handleHoverPreview}
                />
              )}
              {starter.length === 0 && variant.length === 0 && (
                <p className="text-sm italic text-center text-[var(--color-parchment-dim)] py-8">
                  No callings match &ldquo;{query}&rdquo;
                </p>
              )}
            </ForgeScroll>
          </ForgeListColumn>

          <ForgePreviewAside>
            {preview && (
              <ClassPreview
                cls={preview}
                previewScores={previewScores}
                raceName={getRace(draft.raceId ?? "")?.name ?? "—"}
              />
            )}
          </ForgePreviewAside>
        </div>
      </ForgeBody>

      <WizardFooter
        slot={slot}
        step={2}
        canAdvance={!!draft.classId}
        hint={
          draft.classId
            ? "Continue to your background"
            : "Select a calling to continue"
        }
      />
    </ForgeStepRoot>
  );
}

function ClassTier({
  title,
  classes,
  selectedId,
  onSelect,
  onHover,
}: {
  title: string;
  classes: readonly CharacterClass[];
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
        {classes.map((c) => (
          <ClassCard
            key={c.id}
            cls={c}
            selected={selectedId === c.id}
            onSelect={() => onSelect(c.id)}
            onHover={() => onHover(c.id)}
          />
        ))}
      </div>
    </section>
  );
}

function ClassCard({
  cls,
  selected,
  onSelect,
  onHover,
}: {
  cls: CharacterClass;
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
              <h3 className="font-display tracking-[0.12em] uppercase text-[var(--color-parchment)] text-sm">
                {cls.name}
              </h3>
            </TooltipTrigger>
            <TooltipContent>
              Core features: {cls.startingFeatures.slice(0, 3).join(", ")}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <span className="text-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-gold)]">
          d{cls.hitDie}
        </span>
      </div>
      <p className="text-[11px] italic text-[var(--color-parchment-dim)] mt-0.5 line-clamp-2 leading-snug">
        {cls.tagline}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="text-mono text-[10px] px-1 py-0.5 border border-[var(--color-gold)]/30 bg-[var(--color-ink)]/60 text-[var(--color-gold)]">
          {cls.skillPickCount} skills
        </span>
        {cls.savingThrows.map((ab) => (
          <span
            key={ab}
            className="text-mono text-[10px] px-1 py-0.5 border border-[var(--color-gold)]/20 text-[var(--color-parchment-dim)]"
          >
            {ab} save
          </span>
        ))}
      </div>
    </motion.button>
  );
}

function ClassPreview({
  cls,
  previewScores,
  raceName,
}: {
  cls: CharacterClass;
  previewScores: Record<string, number>;
  raceName: string;
}) {
  return (
    <div className="ornate-panel flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="shrink-0 p-4 border-b border-[var(--color-gold)]/20">
        <div className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)]">
          {raceName} · Calling
        </div>
        <div className="font-display text-2xl text-[var(--color-parchment)] tracking-wider mt-0.5">
          {cls.name}
        </div>
        <div className="text-xs italic text-[var(--color-parchment-2)]">
          {cls.tagline}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
        <p className="text-xs leading-relaxed text-[var(--color-parchment-2)] italic">
          <KeywordText
            text={cls.description}
            glossary={buildGlossary({ classId: cls.id })}
          />
        </p>

        <div>
          <h4 className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-1.5">
            Live Ability Preview
          </h4>
          <div className="grid grid-cols-6 gap-1">
            {ABILITIES.map((a) => {
              const score = previewScores[a];
              return (
                <Stat
                  key={a}
                  label={a}
                  value={score}
                  modifier={formatModifier(abilityModifier(score))}
                  emphasis={
                    cls.primaryAbility.includes(a) ||
                    cls.savingThrows.includes(a)
                  }
                />
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-1">
            Starting Features
          </h4>
          <ul className="space-y-0.5">
            {cls.startingFeatures.map((f) => (
              <li key={f} className="text-xs text-[var(--color-parchment)]">
                · <KeywordText text={f} glossary={buildGlossary({ classId: cls.id })} />
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-1.5 text-xs">
          <ProfRow label="Armor" items={cls.proficiencies.armor} />
          <ProfRow label="Weapons" items={cls.proficiencies.weapons} />
          <ProfRow label="Skills" items={cls.proficiencies.skills} />
          <ProfRow label="Kit" items={cls.startingKit} />
        </div>
      </div>
    </div>
  );
}

function ProfRow({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <div className="flex gap-2">
      <span className="text-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)] w-14 shrink-0 pt-0.5">
        {label}
      </span>
      <span className="text-[var(--color-parchment-2)]">
        {items.length > 0 ? items.join(", ") : "—"}
      </span>
    </div>
  );
}
