"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import { useWizardStore } from "@/lib/state/wizard";
import { cn } from "@/lib/utils";
import { WizardFooter } from "@/components/create/wizard-footer";
import {
  ForgeBody,
  ForgeScroll,
  ForgeStepIntro,
  ForgeStepRoot,
} from "@/components/create/forge-layout";
import type { Background } from "@/lib/dnd/types";
import { useAudio } from "@/components/audio-provider";
import { CompendiumSearch, filterByQuery } from "@/components/create/compendium-search";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { KeywordText } from "@/components/create/keyword-text";
import { buildGlossary } from "@/lib/dnd/glossary";

export function StepBackground({ slot }: { slot: number }) {
  const backgroundId = useWizardStore((s) => s.draft.backgroundId);
  const setBackground = useWizardStore((s) => s.setBackground);
  const { playSfx } = useAudio();
  const [localSearch, setLocalSearch] = React.useState("");
  const options = filterByQuery(BACKGROUNDS, localSearch);

  return (
    <ForgeStepRoot>
      <ForgeBody className="max-w-5xl">
        <ForgeStepIntro
          title="Choose a Background"
          description="Your background reflects who you were before adventuring: old training, social ties, and practical skills."
        >
          <CompendiumSearch
            value={localSearch}
            onChange={setLocalSearch}
            placeholder="Search backgrounds…"
          />
        </ForgeStepIntro>
        <ForgeScroll>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pb-1">
            {options.map((b) => (
              <BackgroundCard
                key={b.id}
                background={b}
                selected={backgroundId === b.id}
                onSelect={() => {
                  setBackground(b.id);
                  playSfx("uiSelect");
                }}
              />
            ))}
          </div>
        </ForgeScroll>
      </ForgeBody>

      <WizardFooter
        slot={slot}
        step={3}
        canAdvance={!!backgroundId}
        hint={
          backgroundId
            ? "Continue to ability scores, spells, and equipment"
            : "Select a background to continue"
        }
      />
    </ForgeStepRoot>
  );
}

function BackgroundCard({
  background,
  selected,
  onSelect,
}: {
  background: Background;
  selected: boolean;
  onSelect: () => void;
}) {
  const { playSfx } = useAudio();
  const [expanded, setExpanded] = React.useState(false);
  const description =
    background.description || "Background details from the compendium.";
  const canExpand = description.length > 220;

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={() => playSfx("uiHover")}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "parchment-frame p-4 text-left transition-all cursor-pointer flex flex-col gap-2",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
        selected
          ? "border-[var(--color-gold)] shadow-[0_0_24px_rgba(201,162,78,0.35)] bg-[var(--color-ink-3)]/70"
          : "hover:border-[var(--color-gold)]/70",
      )}
    >
      <h3 className="font-display tracking-[0.15em] uppercase text-[var(--color-parchment)] text-base">
        {background.name}
      </h3>
      <p
        className={cn(
          "text-xs text-[var(--color-parchment-2)] leading-relaxed",
          !expanded && "line-clamp-4",
        )}
      >
        <KeywordText
          text={description}
          glossary={buildGlossary({ backgroundId: background.id })}
        />
      </p>
      {canExpand && (
        <button
          type="button"
          className="self-start text-[10px] text-[var(--color-gold)] hover:text-[var(--color-gold-bright)] underline underline-offset-2"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
        >
          {expanded ? "Show Less" : "Read More"}
        </button>
      )}
      <div className="mt-auto">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="inline-block text-mono text-[10px] px-1 py-0.5 border border-[var(--color-gold)]/30 bg-[var(--color-ink)]/60 text-[var(--color-gold)]">
                Feature: {background.feature}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {background.feature}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </motion.div>
  );
}

