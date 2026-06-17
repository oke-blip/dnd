import * as React from "react";
import { AudioProvider } from "@/components/audio-provider";
import { StaticBackdrop } from "@/components/menu/static-backdrop";
import { AudioUnlockHint } from "@/components/menu/audio-unlock-hint";
import { PageTransition } from "@/components/ui/page-transition";

const MENU_BACKDROP = "/assets/backdrops/backdrop-misty-01.png";

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AudioProvider>
      <StaticBackdrop src={MENU_BACKDROP} />
      <main className="relative z-10 h-[100dvh] flex flex-col overflow-hidden">
        <PageTransition>{children}</PageTransition>
      </main>
      <AudioUnlockHint />
    </AudioProvider>
  );
}
