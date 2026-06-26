"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Sparkles, PlayCircle, Flame } from "lucide-react";
import { PageHeader } from "@/components/menu/page-header";
import { AmbienceLayer } from "@/components/menu/ambience-layer";
import { SoundButton } from "@/components/sound-button";
import { GameConfirmModal } from "@/components/ui/game-confirm-modal";
import { CharacterSummary } from "@/components/character/character-summary";
import {
  Screen,
  ScreenHeader,
  ScreenBody,
} from "@/components/ui/screen";
import { useSlotsStore } from "@/lib/state/slots";
import { useWizardStore } from "@/lib/state/wizard";
import { usePersistHydrated } from "@/lib/hooks/use-persist-hydrated";
import { cn } from "@/lib/utils";

const SLOT_IDS = [1, 2, 3] as const;
const FORGE_HIGHLIGHT_MS = 4500;

export default function SlotsPage() {
  const {
    loading,
    error,
    syncFromCloud,
    deleteSlot,
    recentlyForgedSlot,
    acknowledgeForge,
  } = useSlotsStore();
  const resetWizard = useWizardStore((s) => s.reset);
  const router = useRouter();
  const [freshSlot, setFreshSlot] = React.useState<1 | 2 | 3 | null>(null);
  const [deleteConfirmSlot, setDeleteConfirmSlot] = React.useState<1 | 2 | 3 | null>(
    null,
  );
  const slotsHydrated = usePersistHydrated(useSlotsStore);
  const slots = useSlotsStore((s) => s.slots);
  const displaySlots = slotsHydrated ? slots : ({} as typeof slots);

  // `slots` is hydrated synchronously from localStorage by Zustand persist,
  // so it's already populated on the very first render after the wizard
  // redirects here. We only run a *background* cloud sync (no-op without
  // Supabase) to merge in any characters saved from another device.
  React.useEffect(() => {
    syncFromCloud();
  }, [syncFromCloud]);

  // Pick up the "just forged" signal from the store, mirror it into local
  // state for the highlight animation, then clear the store flag so we
  // don't re-highlight on a back-navigation. Also clear the wizard draft
  // *here* (rather than in the wizard itself) so we avoid racing the
  // step page's reachability self-redirect during the navigation transition.
  React.useEffect(() => {
    if (recentlyForgedSlot) {
      setFreshSlot(recentlyForgedSlot);
      acknowledgeForge();
      resetWizard();
      const timer = window.setTimeout(
        () => setFreshSlot(null),
        FORGE_HIGHLIGHT_MS,
      );
      return () => window.clearTimeout(timer);
    }
  }, [recentlyForgedSlot, acknowledgeForge, resetWizard]);

  const startNew = (slot: 1 | 2 | 3) => {
    resetWizard(slot);
    router.push(`/create/${slot}/step/1`);
  };

  return (
    <Screen>
      <AmbienceLayer track="tavern" />
      <ScreenHeader>
        <PageHeader
          title="Save Slots"
          subtitle="Three ledgers. Three lives. Pick the page you'd like to live in."
        />
      </ScreenHeader>

      <ScreenBody>
        <div className="h-full max-w-6xl mx-auto px-6 py-4 flex flex-col">
          {error && (
            <div className="mb-3 border border-[var(--color-blood-bright)]/40 bg-[var(--color-blood)]/15 text-[var(--color-parchment)] text-sm px-4 py-2 shrink-0">
              {error}
            </div>
          )}
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-3 gap-4">
            {SLOT_IDS.map((slot, i) => {
              const char = displaySlots[slot];
              const isFresh = freshSlot === slot;
              const hasProgress = !!char?.campaignProgress;
              return (
                <motion.div
                  key={slot}
                  initial={{ opacity: 0, y: 12 }}
                  animate={
                    isFresh
                      ? {
                          opacity: 1,
                          y: 0,
                          boxShadow: [
                            "0 0 0 0 rgba(201, 162, 78, 0)",
                            "0 0 36px 6px rgba(201, 162, 78, 0.55)",
                            "0 0 0 0 rgba(201, 162, 78, 0)",
                          ],
                        }
                      : { opacity: 1, y: 0 }
                  }
                  transition={
                    isFresh
                      ? {
                          duration: 1.4,
                          repeat: 2,
                          repeatType: "loop",
                          ease: "easeInOut",
                        }
                      : { duration: 0.4, delay: 0.05 + i * 0.08 }
                  }
                  className={cn(
                    "blocky-frame p-4 flex flex-col min-h-0 relative",
                    !char && "blocky-frame--empty cursor-pointer group",
                    isFresh &&
                      "border-[var(--color-gold-bright)] before:absolute before:inset-0 before:pointer-events-none before:bg-[radial-gradient(ellipse_at_top,rgba(201,162,78,0.15),transparent_60%)]",
                  )}
                  onClick={!char ? () => startNew(slot) : undefined}
                  role={!char ? "button" : undefined}
                  tabIndex={!char ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (!char && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      startNew(slot);
                    }
                  }}
                >
                  <div className="flex items-center justify-between border-b border-[var(--color-gold)]/30 pb-2 mb-3 shrink-0">
                    <span className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)]">
                      Slot {slot}
                    </span>
                    <AnimatePresence mode="wait">
                      {isFresh ? (
                        <motion.span
                          key="fresh"
                          initial={{ opacity: 0, x: 6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-1 text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold-bright)] candle-flicker"
                        >
                          <Flame className="h-3 w-3" />
                          Newly Forged
                        </motion.span>
                      ) : (
                        <span className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-parchment-dim)]">
                          {char ? "Active" : "Empty"}
                        </span>
                      )}
                    </AnimatePresence>
                  </div>

                  {char ? (
                    <>
                      <div className="flex-1 min-h-0 overflow-y-auto">
                        <CharacterSummary character={char} />
                      </div>
                      <div className="shrink-0 flex gap-2 pt-3">
                        <Link href={`/lobbies?slot=${slot}`} className="flex-1">
                          <SoundButton
                            variant="primary"
                            size="md"
                            className="w-full"
                          >
                            <PlayCircle className="h-4 w-4" />
                            {hasProgress ? "Resume Campaign" : "Enter Tavern"}
                          </SoundButton>
                        </Link>
                        <SoundButton
                          variant="ghost"
                          size="icon"
                          title="Delete slot"
                          clickSfx="uiBack"
                          onClick={() => setDeleteConfirmSlot(slot)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </SoundButton>
                      </div>
                    </>
                  ) : (
                    <EmptyState loading={loading} />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </ScreenBody>

      <GameConfirmModal
        open={deleteConfirmSlot !== null}
        title="Erase This Misfit?"
        description={
          deleteConfirmSlot
            ? `Permanently remove ${
                displaySlots[deleteConfirmSlot]?.name || "this character"
              } from save slot ${deleteConfirmSlot}?`
            : undefined
        }
        detail="This cannot be undone."
        tone="danger"
        confirmLabel="Erase"
        cancelLabel="Keep"
        onConfirm={() => {
          if (deleteConfirmSlot) deleteSlot(deleteConfirmSlot);
          setDeleteConfirmSlot(null);
        }}
        onCancel={() => setDeleteConfirmSlot(null)}
      />
    </Screen>
  );
}

function EmptyState({ loading }: { loading: boolean }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 select-none">
      <Sparkles className="h-9 w-9 text-[var(--color-gold)] candle-glow" />
      <div className="font-display text-base md:text-lg tracking-[0.15em] text-[var(--color-parchment)]">
        Forge a Misfit
      </div>
      <p className="text-xs italic text-[var(--color-parchment-dim)] max-w-[22ch]">
        Click to begin a new life — race, class, background, and a face all your own.
      </p>
      {loading && (
        <span className="text-[10px] text-mono uppercase tracking-[0.25em] text-[var(--color-parchment-dim)] mt-1">
          Checking the ledger…
        </span>
      )}
    </div>
  );
}
