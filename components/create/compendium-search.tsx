"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function CompendiumSearch({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative shrink-0">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--color-parchment-dim)]" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 pl-9 text-sm"
        aria-label={placeholder}
      />
    </div>
  );
}

export function filterByQuery<T extends { name: string }>(
  items: readonly T[],
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.name.toLowerCase().replace(/[^a-z0-9]/g, "").includes(q.replace(/\s/g, "")),
  );
}
