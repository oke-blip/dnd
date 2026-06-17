"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAudio } from "@/components/audio-provider";

/**
 * Tiny prompt nudging the user to click/tap before browsers will let us play
 * any ambience. Disappears the moment audio is unlocked.
 */
export function AudioUnlockHint() {
  const { unlocked } = useAudio();
  return (
    <AnimatePresence>
      {!unlocked && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.5 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 text-xs font-mono uppercase tracking-[0.18em] text-[var(--color-parchment-dim)] border border-[var(--color-gold)]/30 bg-[var(--color-ink)]/80 backdrop-blur"
        >
          Click anywhere to wake the ambience
        </motion.div>
      )}
    </AnimatePresence>
  );
}
