"use client";

import * as React from "react";
import { Footprints, Sparkles, Swords, Wand2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { SoundButton } from "@/components/sound-button";
import {
  ActionMenuPopover,
  type ActionMenuItem,
} from "@/components/combat/action-menu-popover";

export interface CombatActionBarProps {
  moveRemaining: number;
  moveMax: number;
  spellSlotsLeft: number;
  spellSlotsMax: number;
  attackItems: ActionMenuItem[];
  cantripItems: ActionMenuItem[];
  spellItems: ActionMenuItem[];
  selectedAttackId: string | null;
  selectedCantripId: string | null;
  selectedSpellId: string | null;
  actionKind: "attack" | "cantrip" | "spell" | "move";
  onSelectAttack: (id: string) => void;
  onSelectCantrip: (id: string) => void;
  onSelectSpell: (id: string) => void;
  onMoveMode: () => void;
  onStrike: () => void;
  strikeDisabled?: boolean;
  strikeLabel?: string;
  menusDisabled?: boolean;
  openMenu?: "attack" | "cantrip" | "spell" | null;
  onOpenMenu?: (menu: "attack" | "cantrip" | "spell" | null) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function CombatActionBar({
  moveRemaining,
  moveMax,
  spellSlotsLeft,
  spellSlotsMax,
  attackItems,
  cantripItems,
  spellItems,
  selectedAttackId,
  selectedCantripId,
  selectedSpellId,
  actionKind,
  onSelectAttack,
  onSelectCantrip,
  onSelectSpell,
  onMoveMode,
  onStrike,
  strikeDisabled,
  strikeLabel = "Strike",
  menusDisabled,
  openMenu,
  onOpenMenu,
  collapsed,
  onToggleCollapse,
}: CombatActionBarProps) {
  return (
    <div
      className="pointer-events-auto ornate-panel tactical-frame px-3 py-2"
      data-coach-target="action-bar"
    >
      <button
        type="button"
        className="mb-2 flex w-full items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]"
        onClick={onToggleCollapse}
      >
        <span>Actions</span>
        <span className="text-[var(--color-parchment-dim)]">{collapsed ? "Show" : "Hide"}</span>
      </button>

      {!collapsed && (
        <div className="flex flex-wrap items-end gap-2">
          <button
            type="button"
            data-coach-target="move-btn"
            disabled={menusDisabled}
            onClick={onMoveMode}
            className={cn(
              "flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs transition-colors transition-game duration-200",
              actionKind === "move"
                ? "border-sky-400/70 bg-sky-500/15 text-sky-200"
                : "border-[var(--color-gold)]/25 text-[var(--color-parchment-dim)] hover:border-[var(--color-gold)]/50",
            )}
          >
            <Footprints className="h-3.5 w-3.5" />
            Move
          </button>

          <ActionMenuPopover
            label="Attack"
            coachTarget="attack-menu"
            items={attackItems}
            selectedId={selectedAttackId}
            onSelect={onSelectAttack}
            disabled={menusDisabled}
            open={openMenu === "attack"}
            onOpenChange={(o) => onOpenMenu?.(o ? "attack" : null)}
          />

          <ActionMenuPopover
            label="Cantrips"
            coachTarget="cantrip-menu"
            items={cantripItems}
            selectedId={selectedCantripId}
            onSelect={onSelectCantrip}
            disabled={menusDisabled || cantripItems.length === 0}
            open={openMenu === "cantrip"}
            onOpenChange={(o) => onOpenMenu?.(o ? "cantrip" : null)}
          />

          <ActionMenuPopover
            label="Spells"
            coachTarget="spell-menu"
            items={spellItems}
            selectedId={selectedSpellId}
            onSelect={onSelectSpell}
            disabled={menusDisabled || spellItems.length === 0}
            open={openMenu === "spell"}
            onOpenChange={(o) => onOpenMenu?.(o ? "spell" : null)}
          />

          <div className="flex flex-col gap-1 rounded border border-[var(--color-gold)]/20 px-2 py-1 text-[10px] text-[var(--color-parchment-dim)]">
            <span className="inline-flex items-center gap-1">
              <Footprints className="h-3 w-3" />
              {moveRemaining}/{moveMax} ft
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              Slots {spellSlotsLeft}/{spellSlotsMax}
            </span>
          </div>

          <SoundButton
            variant="primary"
            size="sm"
            data-coach-target="strike-btn"
            className="min-w-[5.5rem]"
            disabled={strikeDisabled}
            onClick={onStrike}
          >
            {actionKind === "attack" && <Swords className="h-3.5 w-3.5" />}
            {actionKind === "cantrip" && <Zap className="h-3.5 w-3.5" />}
            {actionKind === "spell" && <Wand2 className="h-3.5 w-3.5" />}
            {strikeLabel}
          </SoundButton>
        </div>
      )}
    </div>
  );
}
