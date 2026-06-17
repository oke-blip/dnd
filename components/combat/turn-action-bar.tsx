"use client";

import * as React from "react";
import {
  ArrowLeft,
  Footprints,
  Sparkles,
  Swords,
  Target,
  Wand2,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SoundButton } from "@/components/sound-button";
import type { ActionHub, TacticalAction, TurnMode } from "@/lib/combat/action-economy";

export interface TurnActionBarProps {
  moveRemaining: number;
  moveMax: number;
  spellSlotsLeft: number;
  spellSlotsMax: number;
  actionUsed: boolean;
  turnMode: TurnMode;
  actionHub: ActionHub;
  selectedAction: TacticalAction | null;
  strikeActions: TacticalAction[];
  skillActions: TacticalAction[];
  cantripActions: TacticalAction[];
  spellActions: TacticalAction[];
  enemyTargetable: boolean;
  targetRangeFt: number;
  disabled?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onChooseMove: () => void;
  onChooseAction: () => void;
  onSelectHub: (hub: ActionHub) => void;
  onBack: () => void;
  onSelectAction: (action: TacticalAction) => void;
  onEnterTarget: () => void;
  onEndTurn?: () => void;
}

function HubButton({
  label,
  icon,
  active,
  disabled,
  coachTarget,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  coachTarget?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      data-coach-target={coachTarget}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex min-w-[6.5rem] flex-col items-start gap-0.5 rounded border px-2.5 py-1.5 text-left text-xs transition-colors transition-game duration-200",
        active
          ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
          : "border-[var(--color-gold)]/25 text-[var(--color-parchment)] hover:border-[var(--color-gold)]/50",
        disabled && "cursor-not-allowed opacity-45",
      )}
    >
      <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] text-[var(--color-parchment-dim)]">
        {icon}
        {label}
      </span>
    </button>
  );
}

export function TurnActionBar({
  moveRemaining,
  moveMax,
  spellSlotsLeft,
  spellSlotsMax,
  actionUsed,
  turnMode,
  actionHub,
  selectedAction,
  strikeActions,
  skillActions,
  cantripActions,
  spellActions,
  enemyTargetable,
  targetRangeFt,
  disabled,
  collapsed,
  onToggleCollapse,
  onChooseMove,
  onChooseAction,
  onSelectHub,
  onBack,
  onSelectAction,
  onEnterTarget,
  onEndTurn,
}: TurnActionBarProps) {
  const hubActions =
    actionHub === "strike"
      ? strikeActions
      : actionHub === "skills"
        ? skillActions
        : actionHub === "cantrips"
          ? cantripActions
          : actionHub === "spells"
            ? spellActions
            : [];

  const canMove = moveRemaining > 0 && !disabled;
  const canAct = !actionUsed && !disabled;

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
        <span>Turn · Action Economy</span>
        <span className="text-[var(--color-parchment-dim)]">{collapsed ? "Show" : "Hide"}</span>
      </button>

      {!collapsed && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-[10px] text-[var(--color-parchment-dim)]">
            <span className="inline-flex items-center gap-1 rounded border border-sky-400/30 px-2 py-0.5 text-sky-200">
              <Footprints className="h-3 w-3" />
              Move {moveRemaining}/{moveMax} ft
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded border px-2 py-0.5",
                actionUsed
                  ? "border-[var(--color-parchment-dim)]/30 text-[var(--color-parchment-dim)]"
                  : "border-[var(--color-gold)]/35 text-[var(--color-gold-bright)]",
              )}
            >
              <Swords className="h-3 w-3" />
              Action {actionUsed ? "Spent" : "Ready"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              Slots {spellSlotsLeft}/{spellSlotsMax}
            </span>
          </div>

          {turnMode === "choose" && (
            <div className="flex flex-wrap items-center gap-2">
              <SoundButton
                variant="secondary"
                size="sm"
                data-coach-target="turn-move-btn"
                disabled={!canMove}
                onClick={onChooseMove}
              >
                <Footprints className="h-3.5 w-3.5" />
                Move
              </SoundButton>
              <SoundButton
                variant="secondary"
                size="sm"
                data-coach-target="turn-action-btn"
                disabled={!canAct}
                onClick={onChooseAction}
              >
                <Swords className="h-3.5 w-3.5" />
                Action
              </SoundButton>
            </div>
          )}

          {turnMode === "move" && (
            <p className="text-[10px] italic text-sky-200/90">
              Select a highlighted tile within {moveRemaining} ft. Press Back to cancel.
            </p>
          )}

          {(turnMode === "action-hub" || turnMode === "action-pick") && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <SoundButton variant="ghost" size="sm" onClick={onBack}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </SoundButton>
                <HubButton
                  label="Basic Strike"
                  icon={<Swords className="h-3 w-3" />}
                  coachTarget="attack-menu"
                  active={actionHub === "strike"}
                  disabled={!canAct}
                  onClick={() => onSelectHub("strike")}
                />
                <HubButton
                  label="Class Skills"
                  icon={<Target className="h-3 w-3" />}
                  coachTarget="skill-menu"
                  active={actionHub === "skills"}
                  disabled={!canAct || skillActions.length === 0}
                  onClick={() => onSelectHub("skills")}
                />
                <HubButton
                  label="Cantrips"
                  icon={<Zap className="h-3 w-3" />}
                  coachTarget="cantrip-menu"
                  active={actionHub === "cantrips"}
                  disabled={!canAct || cantripActions.length === 0}
                  onClick={() => onSelectHub("cantrips")}
                />
                <HubButton
                  label="Spells"
                  icon={<Wand2 className="h-3 w-3" />}
                  coachTarget="spell-menu"
                  active={actionHub === "spells"}
                  disabled={!canAct || spellActions.length === 0}
                  onClick={() => onSelectHub("spells")}
                />
              </div>

              {actionHub && (
                <div className="max-h-28 overflow-y-auto game-scroll rounded border border-[var(--color-gold)]/20">
                  {hubActions.length === 0 ? (
                    <p className="px-3 py-2 text-xs italic text-[var(--color-parchment-dim)]">
                      None available.
                    </p>
                  ) : (
                    hubActions.map((action) => (
                      <button
                        key={action.id}
                        type="button"
                        data-coach-target="pick-action"
                        disabled={action.disabled || !canAct}
                        title={action.disabled ? action.disabledReason : undefined}
                        onClick={() => onSelectAction(action)}
                        className={cn(
                          "flex w-full flex-col gap-0.5 border-b border-[var(--color-gold)]/10 px-3 py-2 text-left text-xs transition-colors transition-game duration-150 last:border-0",
                          selectedAction?.id === action.id &&
                            selectedAction.category === action.category
                            ? "bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]"
                            : "text-[var(--color-parchment)] hover:bg-[var(--color-gold)]/8",
                          action.disabled && "cursor-not-allowed opacity-40",
                        )}
                      >
                        <span className="font-medium">{action.label}</span>
                        <span className="text-[10px] text-[var(--color-parchment-dim)]">
                          {action.meta}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {turnMode === "target" && selectedAction && (
            <div className="flex flex-wrap items-center gap-2">
              <SoundButton variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </SoundButton>
              <div className="min-w-0 flex-1 text-[10px] text-[var(--color-parchment-2)]">
                <span className="font-display text-[var(--color-gold)]">
                  {selectedAction.label}
                </span>
                <span className="text-[var(--color-parchment-dim)]">
                  {" "}
                  · {targetRangeFt} ft
                  {enemyTargetable ? " · Target in sight" : " · No valid target"}
                </span>
              </div>
              <SoundButton
                variant="primary"
                size="sm"
                data-coach-target="strike-btn"
                disabled={!enemyTargetable || actionUsed}
                onClick={onEnterTarget}
              >
                <Swords className="h-3.5 w-3.5" />
                Confirm Target
              </SoundButton>
            </div>
          )}

          {turnMode !== "choose" && turnMode !== "target" && (
            <button
              type="button"
              className="text-[10px] italic text-[var(--color-parchment-dim)] hover:text-[var(--color-parchment)]"
              onClick={onBack}
            >
              ← Return to Move / Action choice
            </button>
          )}
        </div>
      )}
    </div>
  );
}
