"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const BANNER_SPRING = { type: "spring" as const, stiffness: 520, damping: 22 };

export function CombatResultBanner({
  show,
  variant,
}: {
  show: boolean;
  variant: "hit" | "miss";
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-50 grid place-items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <motion.div
            className={cn(
              "rounded border bg-black/75 px-6 py-2.5 text-2xl font-display tracking-[0.22em] shadow-[0_0_40px_rgba(0,0,0,0.6)]",
              variant === "hit"
                ? "border-emerald-300 text-emerald-300"
                : "border-[var(--color-parchment-dim)] text-[var(--color-parchment)]",
            )}
            initial={{ opacity: 0, scale: 0.55, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -8 }}
            transition={BANNER_SPRING}
          >
            {variant === "hit" ? "HIT" : "MISS"}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
