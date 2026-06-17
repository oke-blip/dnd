"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { SoundButton } from "@/components/sound-button";

const INTRO_TEXT = `The fires of the old world have long turned to ash. What remains is a fractured realm, overrun by shadows, greed, and forgotten magic. In these dark times, salvation does not come from righteous knights or noble kings... It comes from the outcasts. The Misfits.

You are a destined hero, shaped by the harsh realities of your past as an adventurer. Destiny has led you to the doors of the Forge. The path ahead is written in blood and steel.

Awaken, traveler. Gather your strength, prepare your spells, and let the dice decide your fate.`;

const INTRO_AUDIO_SRC = "/assets/audio/forge-intro-voiceover.mp3";
const INTRO_BG_SRC = "/assets/backgrounds/intro.png";
const MOVEMENT_TUTORIAL_PATH = "/tutorial-map";
const SCROLL_START_Y = "132%";
const SCROLL_END_Y = "-72%";

export default function IntroPage() {
  const [slot, setSlot] = React.useState<string | null>(null);
  const [durationSec, setDurationSec] = React.useState(26);
  const [audioDone, setAudioDone] = React.useState(false);
  const [scrollDone, setScrollDone] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const progress = useMotionValue(0);
  const y = useTransform(
    progress,
    (v) => `calc(${SCROLL_START_Y} + (${SCROLL_END_Y} - ${SCROLL_START_Y}) * ${v})`,
  );

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSlot(params.get("slot"));
  }, []);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio
      .play()
      .catch(() => {
        // Autoplay can be blocked before the first user gesture.
      });
  }, []);

  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let rafId = 0;
    const updateProgress = () => {
      const total = durationSec > 0 ? durationSec : 26;
      const ratio = Math.min(Math.max(audio.currentTime / total, 0), 1);
      progress.set(ratio);
      if (ratio >= 1) setScrollDone(true);
      if (!audio.paused && !audio.ended) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };
    const onEnded = () => {
      progress.set(1);
      setScrollDone(true);
    };
    const onPlay = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateProgress);
    };
    const onPause = () => {
      window.cancelAnimationFrame(rafId);
    };

    updateProgress();
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("seeking", updateProgress);
    audio.addEventListener("ended", onEnded);
    return () => {
      window.cancelAnimationFrame(rafId);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("seeking", updateProgress);
      audio.removeEventListener("ended", onEnded);
    };
  }, [durationSec, progress]);

  const proceedHref = slot
    ? `${MOVEMENT_TUTORIAL_PATH}?slot=${encodeURIComponent(slot)}`
    : MOVEMENT_TUTORIAL_PATH;
  const canProceed = audioDone && scrollDone;

  return (
    <section
      className="relative h-full w-full overflow-hidden"
      style={{
        backgroundImage: `url("${INTRO_BG_SRC}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <audio
        ref={audioRef}
        src={INTRO_AUDIO_SRC}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const total = Number.isFinite(e.currentTarget.duration)
            ? e.currentTarget.duration
            : 26;
          setDurationSec(Math.max(8, total));
        }}
        onEnded={() => setAudioDone(true)}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/85" />

      <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-end px-6 pb-8 pt-20">
        <div className="relative h-full w-full overflow-hidden mask-fade-vertical">
          <motion.p
            className="mx-auto max-w-3xl whitespace-pre-line text-center font-body text-lg leading-relaxed text-[var(--color-parchment)] md:text-2xl will-change-transform"
            style={{ y }}
          >
            {INTRO_TEXT}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: canProceed ? 1 : 0, y: canProceed ? 0 : 8 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mt-6"
        >
          {canProceed ? (
            <Link href={proceedHref}>
              <SoundButton variant="primary" size="lg" className="min-w-48">
                Proceed
              </SoundButton>
            </Link>
          ) : (
            <SoundButton variant="primary" size="lg" disabled className="min-w-48">
              Proceed
            </SoundButton>
          )}
        </motion.div>
      </div>
    </section>
  );
}
