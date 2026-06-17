import { PageHeader } from "@/components/menu/page-header";
import {
  Screen,
  ScreenHeader,
  ScreenBody,
} from "@/components/ui/screen";
import { GUIDE } from "@/content/guide";

export const metadata = {
  title: "Guide — Midnight Misfits",
};

export default function GuidePage() {
  return (
    <Screen>
      <ScreenHeader>
        <PageHeader
          title="The Misfit's Guide"
          subtitle="A traveler's primer to the rules that haunt our dice."
        />
      </ScreenHeader>

      <ScreenBody>
        <div className="h-full max-w-4xl mx-auto px-6 py-4 flex flex-col">
          <div className="ornate-panel p-5 flex-1 min-h-0 overflow-y-auto space-y-6">
            {GUIDE.map((section) => (
              <section key={section.title}>
                <h2 className="font-display text-lg md:text-xl text-gold tracking-wider">
                  {section.title}
                </h2>
                <p className="mt-1 italic text-[var(--color-parchment-dim)] text-xs md:text-sm">
                  {section.blurb}
                </p>
                <dl className="mt-3 space-y-2">
                  {section.entries.map((e) => (
                    <div
                      key={e.term}
                      className="grid grid-cols-[140px_1fr] md:grid-cols-[180px_1fr] gap-3 md:gap-4 items-baseline border-b border-[var(--color-gold)]/10 pb-2 last:border-0"
                    >
                      <dt className="font-display text-[11px] md:text-xs tracking-[0.1em] uppercase text-[var(--color-parchment)]">
                        {e.term}
                      </dt>
                      <dd className="text-[13px] md:text-sm text-[var(--color-parchment-2)] leading-snug">
                        {e.summary}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </ScreenBody>
    </Screen>
  );
}
