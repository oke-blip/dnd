"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AmbienceLayer } from "@/components/menu/ambience-layer";
import { SoundButton } from "@/components/sound-button";
import { Divider } from "@/components/ui/divider";

type Phase = "boot" | "loading" | "ready" | "menu";

const TIPS = [
  "The dice remember.",
  "A torch is also a weapon. So is a story.",
  "Listen for the tavern bell — it sometimes tolls in reverse.",
  "Every misfit is someone the world tried to fold smaller.",
  "Death is a long word in our tongue. Use it sparingly.",
] as const;

export default function MenuRoot() {
  const [phase, setPhase] = React.useState<Phase>("boot");
  const [progress, setProgress] = React.useState(0);
  const [tip, setTip] = React.useState<string>(TIPS[0]);

  React.useEffect(() => {
    setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);
  }, []);

  React.useEffect(() => {
    setPhase("loading");
    let p = 0;
    const id = window.setInterval(() => {
      p += Math.random() * 9 + 3;
      if (p >= 100) {
        p = 100;
        window.clearInterval(id);
        setProgress(100);
        window.setTimeout(() => setPhase("ready"), 400);
        window.setTimeout(() => setPhase("menu"), 1200);
      } else {
        setProgress(p);
      }
    }, 180);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <AmbienceLayer track="menu" />
      <AnimatePresence mode="wait">
        {phase !== "menu" ? (
          <LoadingScreen key="loading" progress={progress} tip={tip} />
        ) : (
          <MainMenu key="menu" />
        )}
      </AnimatePresence>
    </div>
  );
}

function LoadingScreen({ progress, tip }: { progress: number; tip: string }) {
  return (
    <motion.section
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="flex-1 min-h-0 flex flex-col items-center justify-center px-6"
    >
      <div className="max-w-xl w-full text-center space-y-6">
        <motion.h1
          initial={{ opacity: 0, y: -10, letterSpacing: "0.2em" }}
          animate={{ opacity: 1, y: 0, letterSpacing: "0.18em" }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="text-display text-gold candle-flicker text-4xl md:text-5xl"
        >
          Midnight Misfits
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.4, delay: 0.6 }}
          className="font-body italic text-[var(--color-parchment-dim)] text-base md:text-lg"
        >
          &quot;{tip}&quot;
        </motion.p>

        <div className="space-y-2 mt-8">
          <div className="relative h-2 w-full border border-[var(--color-gold)]/40 bg-[var(--color-ink-2)]/80 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[var(--color-blood)] to-[var(--color-gold)]"
              style={{ width: `${progress}%` }}
              transition={{ ease: "linear" }}
            />
          </div>
          <div className="flex justify-between text-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-parchment-dim)]">
            <span>Lighting the lanterns</span>
            <span>{Math.floor(progress)}%</span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

const MENU_LINKS: { label: string; href: string; emphasized?: boolean }[] = [
  { label: "Play", href: "/slots", emphasized: true },
  { label: "Settings", href: "/settings" },
  { label: "Credits", href: "/credits" },
  { label: "Guide", href: "/guide" },
];

function MainMenu() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="flex-1 min-h-0 flex flex-col items-center justify-center px-6"
    >
      <div className="max-w-md w-full text-center">
        <motion.h1
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="text-display text-gold text-4xl md:text-5xl lg:text-6xl candle-flicker"
        >
          Midnight Misfits
        </motion.h1>
        <p className="mt-2 font-body italic text-[var(--color-parchment-dim)] text-sm md:text-base">
          A roll of the dice, a turn of the page, a knock at the tavern door.
        </p>

        <Divider className="my-4" />

        <nav className="flex flex-col gap-2">
          {MENU_LINKS.map((link, i) => (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
            >
              <Link href={link.href}>
                <SoundButton
                  variant={link.emphasized ? "primary" : "menu"}
                  size="lg"
                  className="w-full"
                >
                  {link.label}
                </SoundButton>
              </Link>
            </motion.div>
          ))}
        </nav>

        <p className="mt-6 text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-parchment-dim)]">
          Phase 1 · The Forge
        </p>
      </div>
    </motion.section>
  );
}
