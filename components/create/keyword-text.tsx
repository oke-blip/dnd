"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export interface KeywordDef {
  term: string;
  definition: string;
}

export function KeywordText({
  text,
  glossary,
  className,
}: {
  text: string;
  glossary: KeywordDef[];
  className?: string;
}) {
  const rendered = React.useMemo(() => {
    let segments: Array<string | KeywordDef> = [text];
    for (const def of glossary) {
      const re = new RegExp(`\\b(${escapeRegExp(def.term)})\\b`, "i");
      segments = segments.flatMap((seg) => {
        if (typeof seg !== "string") return [seg];
        const m = seg.match(re);
        if (!m || m.index === undefined) return [seg];
        const before = seg.slice(0, m.index);
        const hit = seg.slice(m.index, m.index + m[0].length);
        const after = seg.slice(m.index + m[0].length);
        const out: Array<string | KeywordDef> = [];
        if (before) out.push(before);
        out.push({ ...def, term: hit });
        if (after) out.push(after);
        return out;
      });
    }
    return segments;
  }, [text, glossary]);

  return (
    <span className={className}>
      {rendered.map((seg, idx) =>
        typeof seg === "string" ? (
          <React.Fragment key={`txt-${idx}`}>{seg}</React.Fragment>
        ) : (
          <Dialog key={`kw-${idx}`}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="underline decoration-dotted decoration-[var(--color-gold)]/60 underline-offset-2 cursor-pointer text-[var(--color-gold-bright)]"
                aria-label={`Explain ${seg.term}`}
              >
                {seg.term}
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>{seg.term}</DialogTitle>
                <DialogDescription>Rules Reference</DialogDescription>
              </DialogHeader>
              <p className="text-sm leading-relaxed text-[var(--color-parchment)]">
                {seg.definition}
              </p>
            </DialogContent>
          </Dialog>
        ),
      )}
    </span>
  );
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

