import { PageHeader } from "@/components/menu/page-header";
import {
  Screen,
  ScreenHeader,
  ScreenBody,
} from "@/components/ui/screen";

export const metadata = {
  title: "Credits — Midnight Misfits",
};

const CREDITS: { role: string; people: string[] }[] = [
  { role: "Game Design", people: ["Midnight Misfits Studio"] },
  { role: "Narrative & Worldbuilding", people: ["Midnight Misfits Studio"] },
  { role: "Code & Engineering", people: ["You", "Cursor"] },
  { role: "Art Direction", people: ["Painterly Dark Fantasy"] },
  { role: "Reference Art", people: ["AI-assisted concept passes"] },
  { role: "Rules Reference", people: ["D&D 5e SRD (CC-BY 4.0)"] },
  {
    role: "Standing on the Shoulders Of",
    people: [
      "Next.js, React, Tailwind",
      "Radix UI, Framer Motion",
      "Howler.js, Zustand",
      "Supabase",
    ],
  },
];

export default function CreditsPage() {
  return (
    <Screen>
      <ScreenHeader>
        <PageHeader title="Credits" subtitle="No misfit walks the road alone." />
      </ScreenHeader>

      <ScreenBody>
        <div className="h-full max-w-3xl mx-auto px-6 py-4 flex flex-col">
          <div className="ornate-panel p-6 flex-1 min-h-0 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              {CREDITS.map((c) => (
                <div key={c.role}>
                  <h3 className="font-display text-[11px] uppercase tracking-[0.25em] text-[var(--color-gold)]">
                    {c.role}
                  </h3>
                  <ul className="mt-1.5 space-y-0.5">
                    {c.people.map((p) => (
                      <li
                        key={p}
                        className="text-[var(--color-parchment)] text-sm md:text-base"
                      >
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="text-center text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-parchment-dim)] mt-8">
              For everyone who rolls a misfit and means it.
            </p>
          </div>
        </div>
      </ScreenBody>
    </Screen>
  );
}
