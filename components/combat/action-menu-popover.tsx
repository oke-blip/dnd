"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActionMenuItem {
  id: string;
  label: string;
  meta?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export function ActionMenuPopover({
  label,
  items,
  selectedId,
  onSelect,
  disabled,
  coachTarget,
  open,
  onOpenChange,
}: {
  label: string;
  items: ActionMenuItem[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
  coachTarget?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [isOpen, setOpen]);

  const selected = items.find((i) => i.id === selectedId);

  return (
    <div ref={rootRef} className="relative" data-coach-target={coachTarget}>
      <button
        type="button"
        disabled={disabled || items.length === 0}
        onClick={() => setOpen(!isOpen)}
        className={cn(
          "flex min-w-[7.5rem] items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-left text-xs transition-colors transition-game duration-200",
          isOpen
            ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
            : "border-[var(--color-gold)]/30 text-[var(--color-parchment)] hover:border-[var(--color-gold)]/55",
          (disabled || items.length === 0) && "cursor-not-allowed opacity-45",
        )}
      >
        <span className="truncate">
          <span className="block text-[9px] uppercase tracking-[0.16em] text-[var(--color-parchment-dim)]">
            {label}
          </span>
          <span className="font-medium">{selected?.label ?? "Choose…"}</span>
        </span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 shrink-0 transition-transform transition-game duration-200", isOpen && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute bottom-full left-0 z-50 mb-1.5 w-[min(16rem,calc(100vw-2rem))] overflow-hidden rounded border border-[var(--color-gold)]/35 bg-[var(--color-ink)]/95 shadow-xl backdrop-blur"
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 460, damping: 24 }}
          >
          <ul className="game-scroll max-h-48 overflow-y-auto py-1">
            {items.length === 0 ? (
              <li className="px-3 py-2 text-xs italic text-[var(--color-parchment-dim)]">
                None available
              </li>
            ) : (
              items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={item.disabled}
                    title={item.disabled ? item.disabledReason : undefined}
                    onClick={() => {
                      if (item.disabled) return;
                      onSelect(item.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full flex-col gap-0.5 px-3 py-2 text-left text-xs transition-colors transition-game duration-150",
                      selectedId === item.id
                        ? "bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
                        : "text-[var(--color-parchment)] hover:bg-[var(--color-gold)]/8",
                      item.disabled && "cursor-not-allowed opacity-40",
                    )}
                  >
                    <span className="font-medium">{item.label}</span>
                    {item.meta && (
                      <span className="text-[10px] text-[var(--color-parchment-dim)]">
                        {item.meta}
                      </span>
                    )}
                  </button>
                </li>
              ))
            )}
          </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
