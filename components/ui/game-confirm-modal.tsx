"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SoundButton } from "@/components/sound-button";
import { cn } from "@/lib/utils";

export interface GameConfirmModalProps {
  open: boolean;
  title: string;
  description?: string;
  detail?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Visual emphasis — danger for attacks/destructive actions. */
  tone?: "default" | "danger" | "tactical";
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Stylized tactical-RPG confirmation prompt. Never use native browser dialogs.
 */
export function GameConfirmModal({
  open,
  title,
  description,
  detail,
  confirmLabel = "Yes",
  cancelLabel = "No",
  tone = "default",
  onConfirm,
  onCancel,
}: GameConfirmModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  const accent =
    tone === "danger"
      ? "var(--color-blood-bright)"
      : tone === "tactical"
        ? "var(--color-midnight-2)"
        : "var(--color-gold-bright)";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-confirm-title"
        >
          <motion.button
            type="button"
            aria-label="Cancel"
            className="absolute inset-0 bg-black/70 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
          />
          <motion.div
            className={cn(
              "relative z-10 w-full max-w-md ornate-panel",
              "shadow-[0_0_80px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(201,162,78,0.15)]",
            )}
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 480, damping: 20 }}
          >
            <div className="pointer-events-none absolute inset-3 border border-[var(--color-gold)]/15" />
            <div className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-[var(--color-gold)]/70" />
            <div className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-[var(--color-gold)]/70" />
            <div className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[var(--color-gold)]/70" />
            <div className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[var(--color-gold)]/70" />

            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
              }}
            />

            <div className="relative px-6 py-5 text-center">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[var(--color-gold)]/75">
                {tone === "tactical" ? "Battle Command" : "Confirm Action"}
              </p>
              <h2
                id="game-confirm-title"
                className="mt-2 font-display text-xl tracking-[0.14em] text-[var(--color-gold-bright)]"
                style={{ textShadow: "0 0 18px rgba(201, 162, 78, 0.25)" }}
              >
                {title}
              </h2>
              {description && (
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-parchment-2)]">
                  {description}
                </p>
              )}
              {detail && (
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-parchment-dim)]">
                  {detail}
                </p>
              )}
              <div className="mt-6 flex justify-center gap-3">
                <SoundButton variant="secondary" size="md" onClick={onCancel}>
                  {cancelLabel}
                </SoundButton>
                <SoundButton
                  variant="primary"
                  size="md"
                  className={cn(
                    tone === "danger" &&
                      "bg-[var(--color-blood-bright)] hover:bg-[var(--color-blood)]",
                  )}
                  onClick={onConfirm}
                >
                  {confirmLabel}
                </SoundButton>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
