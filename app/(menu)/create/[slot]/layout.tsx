"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { AmbienceLayer } from "@/components/menu/ambience-layer";
import { PersistHydrationGate } from "@/components/ui/persist-hydration-gate";
import { useWizardStore } from "@/lib/state/wizard";

export default function CreateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ slot: string }>();
  const slot = Number(params.slot);
  const draft = useWizardStore((s) => s.draft);
  const setSlot = useWizardStore((s) => s.setSlot);
  const reset = useWizardStore((s) => s.reset);

  // Ensure the persisted draft matches the slot in the URL. If a player navigates
  // to /create/2 with a draft already targeting slot 1, reset it for slot 2.
  React.useEffect(() => {
    if (!Number.isInteger(slot) || slot < 1 || slot > 3) return;
    if (draft.slot !== slot) {
      if (draft.slot !== null) {
        reset(slot as 1 | 2 | 3);
      } else {
        setSlot(slot as 1 | 2 | 3);
      }
    }
    // We intentionally only re-run when the slot in the URL changes.
  }, [slot, draft.slot, reset, setSlot]);

  return (
    <>
      <AmbienceLayer track="tavern" />
      <PersistHydrationGate
        store={useWizardStore}
        fallback={<div className="flex-1 min-h-0 flex flex-col overflow-hidden" />}
      >
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</div>
      </PersistHydrationGate>
    </>
  );
}
