"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Backpack } from "lucide-react";
import { AbilityBuilder } from "@/components/create/ability-builder";
import { SkillPicker } from "@/components/create/skill-picker";
import { useWizardStore } from "@/lib/state/wizard";
import { WizardFooter } from "@/components/create/wizard-footer";
import {
  ForgeBody,
  ForgeDualPane,
  ForgeScroll,
  ForgeStepRoot,
} from "@/components/create/forge-layout";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RacialAsiPicker } from "@/components/create/racial-asi-picker";
import { validateAbilityAssignment } from "@/lib/dnd/ability-generation";
import { getClass } from "@/lib/dnd/classes";
import {
  getSpellSelectionRequirements,
  validateRacialAsi,
  validateSkillPicks,
  validateSpellSelections,
} from "@/lib/dnd/rules";
import {
  INVENTORY_LIMIT,
  type SpellDefinition,
  type ItemCategory,
  type InventoryItem,
} from "@/lib/dnd/types";
import {
  INVENTORY_ITEMS,
  getAllowedInventoryIds,
  getItem,
  totalSlotCost,
} from "@/lib/dnd/items";
import { getCantripsForClass, getLevelOneSpellsForClass } from "@/lib/dnd/spells";
import { cn } from "@/lib/utils";
import { useAudio } from "@/components/audio-provider";

const CATEGORIES: { id: ItemCategory; label: string }[] = [
  { id: "weapon", label: "Weapons" },
  { id: "item", label: "Items" },
  { id: "medicine", label: "Medicine" },
];

export function StepAttributesInventory({ slot }: { slot: number }) {
  const draft = useWizardStore((s) => s.draft);
  const setName = useWizardStore((s) => s.setName);
  const setAbilityMethod = useWizardStore((s) => s.setAbilityMethod);
  const assignStandardArrayValue = useWizardStore(
    (s) => s.assignStandardArrayValue,
  );
  const adjustPointBuy = useWizardStore((s) => s.adjustPointBuy);
  const toggleSkill = useWizardStore((s) => s.toggleSkill);
  const toggleCantrip = useWizardStore((s) => s.toggleCantrip);
  const toggleSpell = useWizardStore((s) => s.toggleSpell);
  const toggleInventory = useWizardStore((s) => s.toggleInventory);
  const { playSfx } = useAudio();

  const cls = getClass(draft.classId ?? "");
  const abilityValidation = validateAbilityAssignment(
    draft.abilityMethod,
    draft.baseScores,
  );
  const racialValidation = validateRacialAsi(
    draft.raceId,
    draft.racialAsi,
  );
  const skillValidation = cls
    ? validateSkillPicks(
        draft.skillProficiencies,
        cls.proficiencies.skills,
        cls.skillPickCount,
      )
    : { valid: false, reason: "Select a class first." };
  const spellValidation = validateSpellSelections({
    classId: draft.classId,
    cantripIds: draft.cantripIds,
    spellIds: draft.spellIds,
  });
  const spellRequirements = getSpellSelectionRequirements(draft.classId);
  const cantripOptions = React.useMemo(
    () => getCantripsForClass(draft.classId),
    [draft.classId],
  );
  const spellOptions = React.useMemo(
    () => getLevelOneSpellsForClass(draft.classId),
    [draft.classId],
  );
  const allowedInventoryIds = React.useMemo(
    () =>
      new Set(
        getAllowedInventoryIds({
          raceId: draft.raceId,
          classId: draft.classId,
          backgroundId: draft.backgroundId,
        }),
      ),
    [draft.raceId, draft.classId, draft.backgroundId],
  );
  const illegalInventory = draft.inventory.some((id) => !allowedInventoryIds.has(id));

  const inventoryWeight = totalSlotCost(draft.inventory);
  const remaining = INVENTORY_LIMIT - inventoryWeight;
  const overweight = inventoryWeight > INVENTORY_LIMIT;
  const trimmedName = draft.name.trim();
  const canAdvance =
    trimmedName.length > 0 &&
    abilityValidation.valid &&
    racialValidation.valid &&
    skillValidation.valid &&
    spellValidation.valid &&
    !illegalInventory &&
    !overweight;

  const advanceHint = !trimmedName
    ? "Name your misfit to continue"
    : overweight
      ? "Trim your pack to ten slots or fewer"
      : !abilityValidation.valid
        ? abilityValidation.reason
        : !racialValidation.valid
          ? racialValidation.reason
          : !skillValidation.valid
            ? skillValidation.reason
            : !spellValidation.valid
              ? spellValidation.reason
              : illegalInventory
                ? "Some equipment choices are not legal for this race/class/background."
          : "Continue to your portrait";

  return (
    <ForgeStepRoot>
      <ForgeBody>
        <ForgeDualPane
          left={
            <ForgeScroll className="flex flex-col gap-3">
              <NamePanel name={draft.name} setName={setName} />
              {draft.raceId && <RacialAsiPicker raceId={draft.raceId} />}
              <AbilityBuilder
                method={draft.abilityMethod}
                baseScores={draft.baseScores}
                raceId={draft.raceId}
                classId={draft.classId}
                backgroundId={draft.backgroundId}
                racialAsi={draft.racialAsi}
                onMethodChange={setAbilityMethod}
                onAssignStandard={assignStandardArrayValue}
                onAdjustPointBuy={adjustPointBuy}
              />
              {cls && (
                <SkillPicker
                  options={cls.proficiencies.skills}
                  selected={draft.skillProficiencies}
                  requiredCount={cls.skillPickCount}
                  onToggle={toggleSkill}
                />
              )}
              {(spellRequirements.cantrips > 0 || spellRequirements.spells > 0) && (
                <SpellSelectionPanel
                  cantripOptions={cantripOptions}
                  spellOptions={spellOptions}
                  selectedCantripIds={draft.cantripIds}
                  selectedSpellIds={draft.spellIds}
                  requiredCantrips={spellRequirements.cantrips}
                  requiredSpells={spellRequirements.spells}
                  onToggleCantrip={toggleCantrip}
                  onToggleSpell={toggleSpell}
                />
              )}
            </ForgeScroll>
          }
          right={
            <InventoryPanel
              inventory={draft.inventory}
              weight={inventoryWeight}
              remaining={remaining}
              overweight={overweight}
              allowedInventoryIds={allowedInventoryIds}
              onToggle={(id) => {
                if (!allowedInventoryIds.has(id)) {
                  playSfx("uiError");
                  return;
                }
                const cost = getItem(id)?.slotCost ?? 0;
                const alreadyIn = draft.inventory.includes(id);
                if (!alreadyIn && cost > remaining) {
                  playSfx("uiError");
                  return;
                }
                toggleInventory(id);
                playSfx(alreadyIn ? "uiBack" : "uiClick");
              }}
            />
          }
        />
      </ForgeBody>

      <WizardFooter
        slot={slot}
        step={4}
        canAdvance={canAdvance}
        hint={advanceHint}
      />
    </ForgeStepRoot>
  );
}

function SpellSelectionPanel({
  cantripOptions,
  spellOptions,
  selectedCantripIds,
  selectedSpellIds,
  requiredCantrips,
  requiredSpells,
  onToggleCantrip,
  onToggleSpell,
}: {
  cantripOptions: SpellDefinition[];
  spellOptions: SpellDefinition[];
  selectedCantripIds: string[];
  selectedSpellIds: string[];
  requiredCantrips: number;
  requiredSpells: number;
  onToggleCantrip: (spellId: string) => void;
  onToggleSpell: (spellId: string) => void;
}) {
  return (
    <div className="ornate-panel shrink-0 flex flex-col">
      <div className="shrink-0 px-3 py-2 border-b border-[var(--color-gold)]/15">
        <h3 className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
          Spellcasting
        </h3>
        <p className="text-[10px] italic text-[var(--color-parchment-dim)] mt-1">
          Choose {requiredCantrips} cantrips and {requiredSpells} level-1 spells.
        </p>
      </div>

      <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        <SpellColumn
          title={`Cantrips (${selectedCantripIds.length}/${requiredCantrips})`}
          spells={cantripOptions}
          selected={selectedCantripIds}
          max={requiredCantrips}
          onToggle={onToggleCantrip}
        />
        <SpellColumn
          title={`Level 1 (${selectedSpellIds.length}/${requiredSpells})`}
          spells={spellOptions}
          selected={selectedSpellIds}
          max={requiredSpells}
          onToggle={onToggleSpell}
        />
      </div>
    </div>
  );
}

function SpellColumn({
  title,
  spells,
  selected,
  max,
  onToggle,
}: {
  title: string;
  spells: SpellDefinition[];
  selected: string[];
  max: number;
  onToggle: (id: string) => void;
}) {
  const atLimit = selected.length >= max;
  return (
    <div className="min-h-0 flex flex-col gap-1">
      <h4 className="text-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
        {title}
      </h4>
      <div className="max-h-52 overflow-y-auto game-scroll space-y-1 pr-1">
        {spells.map((s) => {
          const isSelected = selected.includes(s.id);
          const disabled = !isSelected && atLimit;
          return (
            <button
              key={s.id}
              type="button"
              disabled={disabled}
              onClick={() => onToggle(s.id)}
              className={cn(
                "w-full text-left p-2 border text-xs transition-colors",
                isSelected
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-parchment)]"
                  : "border-[var(--color-gold)]/20 text-[var(--color-parchment-2)] hover:border-[var(--color-gold)]/60",
                disabled && "opacity-40 cursor-not-allowed",
              )}
            >
              <div className="font-display tracking-[0.06em]">{s.name}</div>
              <div className="text-[10px] text-[var(--color-parchment-dim)] line-clamp-2">
                {s.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function NamePanel({
  name,
  setName,
}: {
  name: string;
  setName: (v: string) => void;
}) {
  return (
    <div className="ornate-panel p-4 shrink-0 space-y-1.5">
      <label
        htmlFor="character-name"
        className="block font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-gold)]"
      >
        Name Your Misfit
      </label>
      <Input
        id="character-name"
        value={name}
        maxLength={32}
        placeholder="e.g. Halbrek of the Twin Veins"
        onChange={(e) => setName(e.target.value)}
        className="h-10"
      />
    </div>
  );
}

function InventoryPanel({
  inventory,
  weight,
  remaining,
  overweight,
  allowedInventoryIds,
  onToggle,
}: {
  inventory: string[];
  weight: number;
  remaining: number;
  overweight: boolean;
  allowedInventoryIds: Set<string>;
  onToggle: (id: string) => void;
}) {
  const selectedCountByCategory = React.useMemo(() => {
    const m: Record<ItemCategory, number> = { weapon: 0, item: 0, medicine: 0 };
    for (const id of inventory) {
      const it = getItem(id);
      if (it) m[it.category] += 1;
    }
    return m;
  }, [inventory]);

  return (
    <div className="ornate-panel flex-1 min-h-0 flex flex-col overflow-hidden h-full">
      <div className="shrink-0 px-3 pt-3 pb-2 border-b border-[var(--color-gold)]/15">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Backpack className="h-4 w-4 text-[var(--color-gold)]" />
            <h3 className="font-display text-[11px] uppercase tracking-[0.2em] text-[var(--color-parchment)]">
              Starting Pack
            </h3>
          </div>
          <div
            className={cn(
              "text-mono text-[10px] uppercase tracking-[0.2em]",
              overweight
                ? "text-[var(--color-blood-bright)]"
                : "text-[var(--color-gold)]",
            )}
          >
            {weight} / {INVENTORY_LIMIT} slots
          </div>
        </div>
        <SlotsBar weight={weight} />
      </div>

      <Tabs
        defaultValue="weapon"
        className="flex flex-col flex-1 min-h-0 overflow-hidden"
      >
        <TabsList className="w-full justify-start px-3 pt-2 shrink-0 border-b border-[var(--color-gold)]/15">
          {CATEGORIES.map((cat) => (
            <TabsTrigger key={cat.id} value={cat.id} className="px-3 py-1.5">
              <span>{cat.label}</span>
              {selectedCountByCategory[cat.id] > 0 && (
                <span className="ml-2 text-mono text-[10px] px-1 border border-[var(--color-gold)]/40 text-[var(--color-gold)]">
                  {selectedCountByCategory[cat.id]}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {CATEGORIES.map((cat) => {
          const items = INVENTORY_ITEMS.filter((i) => i.category === cat.id);
          return (
            <TabsContent
              key={cat.id}
              value={cat.id}
              className="game-scroll flex-1 min-h-0 overflow-y-auto mt-0 p-3 data-[state=inactive]:hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {items.map((item) => (
                  <InventoryRow
                    key={item.id}
                    item={item}
                    selected={inventory.includes(item.id)}
                    disabled={
                      !allowedInventoryIds.has(item.id) ||
                      (!inventory.includes(item.id) && item.slotCost > remaining)
                    }
                    onToggle={() => onToggle(item.id)}
                  />
                ))}
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

function SlotsBar({ weight }: { weight: number }) {
  const slots = Array.from({ length: INVENTORY_LIMIT }, (_, i) => i);
  return (
    <div className="flex gap-1 mt-2">
      {slots.map((i) => (
        <div
          key={i}
          className={cn(
            "flex-1 h-1.5 border border-[var(--color-gold)]/30",
            i < weight ? "bg-[var(--color-gold)]" : "bg-[var(--color-ink-2)]",
            i >= INVENTORY_LIMIT && "bg-[var(--color-blood-bright)]",
          )}
        />
      ))}
    </div>
  );
}

function InventoryRow({
  item,
  selected,
  disabled,
  onToggle,
}: {
  item: InventoryItem;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.98 }}
      disabled={disabled}
      className={cn(
        "text-left p-2 border transition-colors cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)]",
        selected
          ? "border-[var(--color-gold)] bg-[var(--color-gold)]/10"
          : "border-[var(--color-gold)]/20 bg-[var(--color-ink)]/40 hover:border-[var(--color-gold)]/60",
        disabled && "opacity-40 cursor-not-allowed",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-display text-xs tracking-[0.08em] text-[var(--color-parchment)] leading-snug">
          {item.name}
        </span>
        <span className="text-mono text-[10px] px-1 py-0.5 border border-[var(--color-gold)]/40 text-[var(--color-gold)] shrink-0">
          {item.slotCost}
        </span>
      </div>
      <p className="text-[10px] italic text-[var(--color-parchment-dim)] mt-1 leading-snug line-clamp-2">
        {item.description}
      </p>
    </motion.button>
  );
}
