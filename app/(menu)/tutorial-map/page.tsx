"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Dices, Shield, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { SoundButton } from "@/components/sound-button";
import { useSlotsStore } from "@/lib/state/slots";
import { getSpellById } from "@/lib/dnd/spells";
import { getItem } from "@/lib/dnd/items";

type ActionMode = "move" | "attack" | "spell" | "cantrip";
type TutorialStep = 1 | 2 | 3 | 4 | 5 | 6;

type Point = {
  x: number;
  y: number;
};

type LogEntry = {
  id: number;
  text: string;
};

const MAP_SRC = "/assets/maps/tutorial-map.jpg";
const GHOUL_SRC = "/assets/monsters/ghoul.jpg";
const GRID_W = 18;
const GRID_H = 12;
const CELL_PX = 96;
const DEFAULT_MOVE_FT = 30;
const ENEMY_AC = 12;
const ENEMY_MAX_HP = 24;
const PLAYER_BASE_AC = 14;
const PLAYER_MAX_HP = 28;
const CAMERA_BASE_SCALE = 2.05;
const CAMERA_MIN_SCALE = 1.15;
const CAMERA_MAX_SCALE = 3.25;

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

function distance(a: Point, b: Point) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function riggedD20() {
  return 11 + Math.floor(Math.random() * 10);
}

function riggedD6() {
  return 3 + Math.floor(Math.random() * 4);
}

function getLevelOneSlots(classId: string | null | undefined) {
  const id = (classId ?? "").toLowerCase();
  if (
    id.includes("wizard") ||
    id.includes("cleric") ||
    id.includes("druid") ||
    id.includes("bard") ||
    id.includes("sorcerer") ||
    id.includes("warlock")
  ) {
    return 2;
  }
  return 0;
}

function clampCameraToBounds(
  cam: { x: number; y: number; scale: number },
  viewport: HTMLDivElement | null,
  mapW: number,
  mapH: number,
) {
  if (!viewport) return cam;
  const rect = viewport.getBoundingClientRect();
  const scaledW = mapW * cam.scale;
  const scaledH = mapH * cam.scale;

  const minX = Math.min(0, rect.width - scaledW);
  const maxX = scaledW < rect.width ? (rect.width - scaledW) / 2 : 0;
  const minY = Math.min(0, rect.height - scaledH);
  const maxY = scaledH < rect.height ? (rect.height - scaledH) / 2 : 0;

  return {
    ...cam,
    x: clamp(cam.x, minX, maxX),
    y: clamp(cam.y, minY, maxY),
  };
}

export default function TutorialMapPage() {
  const router = useRouter();
  const slots = useSlotsStore((s) => s.slots);
  const [slot, setSlot] = React.useState<1 | 2 | 3 | null>(null);
  // Spawn close enough that a single 30 ft move can reach melee range (tutorial step 1).
  const [playerPos, setPlayerPos] = React.useState<Point>({ x: 10, y: 5 });
  const [enemyPos] = React.useState<Point>({ x: 6, y: 5 });
  const [camera, setCamera] = React.useState({
    x: -460,
    y: -280,
    scale: CAMERA_BASE_SCALE,
  });
  const [dragging, setDragging] = React.useState(false);
  const [mode, setMode] = React.useState<ActionMode>("move");
  const [tutorialStep, setTutorialStep] = React.useState<TutorialStep>(1);
  const [actionUsed, setActionUsed] = React.useState(false);
  const [bonusUsed, setBonusUsed] = React.useState(false);
  const [moveRemaining, setMoveRemaining] = React.useState(DEFAULT_MOVE_FT);
  const [movedThisStep, setMovedThisStep] = React.useState(false);
  const [attackResolved, setAttackResolved] = React.useState(false);
  const [enemyHp, setEnemyHp] = React.useState(ENEMY_MAX_HP);
  const [playerHp] = React.useState(PLAYER_MAX_HP);
  const [spellSlotsLeft, setSpellSlotsLeft] = React.useState(0);
  const [spellSlotsMax, setSpellSlotsMax] = React.useState(0);
  const [rollValue, setRollValue] = React.useState<number | null>(null);
  const [damageRoll, setDamageRoll] = React.useState<{ d1: number; d2: number } | null>(
    null,
  );
  const [rollLabel, setRollLabel] = React.useState("D20 Roll");
  const [rolling, setRolling] = React.useState(false);
  const [hitFlash, setHitFlash] = React.useState(false);
  const [attackFx, setAttackFx] = React.useState(false);
  const [uiOpen, setUiOpen] = React.useState({
    log: false,
    dice: false,
    actionBar: true,
  });
  const [log, setLog] = React.useState<LogEntry[]>([
    { id: 1, text: "Step 1: Move to a highlighted blue tile." },
  ]);
  const dragRef = React.useRef<Point | null>(null);
  const dragMovedRef = React.useRef(false);
  const logIdRef = React.useRef(2);
  const viewportRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = Number(params.get("slot"));
    if (raw === 1 || raw === 2 || raw === 3) setSlot(raw);
  }, []);

  const playerChar = slot ? slots[slot] : undefined;
  const playerName = playerChar?.name || "Misfit";
  const cantripIds = playerChar?.cantripIds ?? [];
  const spellIds = playerChar?.spellIds ?? [];
  const cantrips = cantripIds
    .map((id) => getSpellById(id))
    .filter((s): s is NonNullable<ReturnType<typeof getSpellById>> => !!s);
  const spells = spellIds
    .map((id) => getSpellById(id))
    .filter((s): s is NonNullable<ReturnType<typeof getSpellById>> => !!s);
  const attacks = (playerChar?.inventory ?? [])
    .map((id) => getItem(id)?.name)
    .filter((v): v is string => !!v)
    .filter((name) => /sword|axe|mace|dagger|bow|staff|spear|hammer/i.test(name));
  const skills = playerChar?.skillProficiencies ?? [];

  const playerAc =
    PLAYER_BASE_AC + Math.floor(((playerChar?.abilities?.DEX ?? 12) - 10) / 2);
  const enemyAlive = enemyHp > 0;
  const playerAlive = playerHp > 0;

  const addLog = React.useCallback((text: string) => {
    setLog((prev) => [...prev, { id: logIdRef.current++, text }]);
  }, []);

  React.useEffect(() => {
    const max = getLevelOneSlots(playerChar?.classId);
    setSpellSlotsMax(max);
    setSpellSlotsLeft(max);
  }, [playerChar?.classId]);

  const mapW = GRID_W * CELL_PX;
  const mapH = GRID_H * CELL_PX;

  const startRollAnimation = React.useCallback(async () => {
    setRolling(true);
    for (let i = 0; i < 10; i += 1) {
      setRollValue(Math.floor(Math.random() * 20) + 1);
      await new Promise((r) => window.setTimeout(r, 55));
    }
    const finalRoll = Math.floor(Math.random() * 20) + 1;
    setRollValue(finalRoll);
    setRolling(false);
    return finalRoll;
  }, []);

  const attackRangeCells =
    mode === "attack" ? 1 : mode === "cantrip" ? 4 : mode === "spell" ? 6 : 1;
  const enemyDist = distance(playerPos, enemyPos);
  const enemyInRange = enemyDist <= attackRangeCells;
  const playerTurn = tutorialStep < 6;

  const canMoveTo = (cell: Point) => {
    if (cell.x < 0 || cell.y < 0 || cell.x >= GRID_W || cell.y >= GRID_H) return false;
    if (!playerTurn || mode !== "move" || tutorialStep !== 1) return false;
    const d = distance(playerPos, cell);
    if (d === 0) return false;
    return d * 5 <= moveRemaining;
  };

  const handleCellClick = (cell: Point) => {
    if (!playerAlive || !enemyAlive || !playerTurn) return;
    if (tutorialStep !== 1 || mode !== "move") return;
    if (!canMoveTo(cell)) return;

    const steps = distance(playerPos, cell);
    const nextPos = cell;
    setPlayerPos(nextPos);
    setMoveRemaining((v) => Math.max(0, v - steps * 5));
    setMovedThisStep(true);
    addLog(`${playerName} moves ${steps * 5} ft.`);

    const distToEnemy = distance(nextPos, enemyPos);
    if (distToEnemy <= 1) {
      setTutorialStep(2);
      setMode("attack");
      addLog("Step 2: You are in range. Start the tutorial attack.");
    } else {
      addLog(`Step 1: Move closer (${distToEnemy * 5} ft to enemy).`);
    }
  };

  const doTutorialAttack = async () => {
    if (!enemyAlive || !playerAlive) return;
    if (!movedThisStep) {
      addLog("Move first to continue the tutorial.");
      return;
    }
    if (tutorialStep !== 2) return;
    if (actionUsed) {
      addLog("Main Action already used this turn.");
      return;
    }
    if (!enemyInRange) {
      addLog(`${playerName} is out of range (${enemyDist * 5} ft).`);
      return;
    }

    if (mode === "spell" && spellSlotsLeft <= 0) {
      addLog("No spell slots remaining.");
      return;
    }

    setTutorialStep(3);
    setRollLabel("Attack Roll (Rigged D20)");
    setUiOpen((v) => ({ ...v, dice: true, log: true }));
    await startRollAnimation();
    const d20 = riggedD20();
    setRollValue(d20);
    const atkBonus = mode === "attack" ? 4 : mode === "cantrip" ? 5 : 6;
    const total = d20 + atkBonus;
    const hit = total >= ENEMY_AC;
    setHitFlash(hit);
    window.setTimeout(() => setHitFlash(false), 700);
    setActionUsed(true);
    if (mode === "spell") {
      setSpellSlotsLeft((v) => Math.max(0, v - 1));
    }
    addLog(`${playerName} rolled ${d20} + ${atkBonus} = ${total}. ${hit ? "HIT!" : "MISS."}`);

    if (!hit) {
      setTutorialStep(6);
      setAttackResolved(true);
      addLog("Tutorial Completed. Returning to Save Slots is now available.");
      return;
    }

    setTutorialStep(4);
    setRollLabel("Damage Roll (Rigged 2D6)");
    await startRollAnimation();
    const d1 = riggedD6();
    const d2 = riggedD6();
    setDamageRoll({ d1, d2 });
    const damage = d1 + d2;
    addLog(`Damage roll: ${d1} + ${d2} = ${damage}.`);
    setEnemyHp((hp) => Math.max(0, hp - damage));

    setTutorialStep(5);
    setAttackFx(true);
    addLog("Step 5: Attack animation placeholder triggered.");
    window.setTimeout(() => {
      setAttackFx(false);
      setAttackResolved(true);
      setTutorialStep(6);
      addLog("Tutorial Completed. Return to Save Slots.");
    }, 1100);
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 80 : 40;
      if (e.key.toLowerCase() === "w") {
        setCamera((c) =>
          clampCameraToBounds({ ...c, y: c.y + step }, viewportRef.current, mapW, mapH),
        );
      }
      if (e.key.toLowerCase() === "s") {
        setCamera((c) =>
          clampCameraToBounds({ ...c, y: c.y - step }, viewportRef.current, mapW, mapH),
        );
      }
      if (e.key.toLowerCase() === "a") {
        setCamera((c) =>
          clampCameraToBounds({ ...c, x: c.x + step }, viewportRef.current, mapW, mapH),
        );
      }
      if (e.key.toLowerCase() === "d") {
        setCamera((c) =>
          clampCameraToBounds({ ...c, x: c.x - step }, viewportRef.current, mapW, mapH),
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mapH, mapW]);

  const rangeCellSet = React.useMemo(() => {
    if (!playerTurn) return new Set<string>();
    const set = new Set<string>();
    if (tutorialStep === 1 && mode === "move") {
      const maxCells = Math.floor(moveRemaining / 5);
      for (let y = 0; y < GRID_H; y += 1) {
        for (let x = 0; x < GRID_W; x += 1) {
          if (distance(playerPos, { x, y }) <= maxCells && distance({ x, y }, playerPos) > 0) {
            set.add(`${x},${y}`);
          }
        }
      }
      return set;
    }
    if (tutorialStep >= 2 && mode !== "move") {
      for (let y = 0; y < GRID_H; y += 1) {
        for (let x = 0; x < GRID_W; x += 1) {
          if (distance(playerPos, { x, y }) <= attackRangeCells) set.add(`${x},${y}`);
        }
      }
    }
    return set;
  }, [attackRangeCells, mode, moveRemaining, playerPos, playerTurn, tutorialStep]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-grid-cell]")) return;

    dragMovedRef.current = false;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.abs(dx) + Math.abs(dy) < 4) return;

    dragMovedRef.current = true;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setCamera((c) =>
      clampCameraToBounds({ ...c, x: c.x + dx, y: c.y + dy }, viewportRef.current, mapW, mapH),
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    dragRef.current = null;
    dragMovedRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const view = viewportRef.current;
    if (!view) return;
    const rect = view.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const zoomDelta = e.deltaY < 0 ? 0.14 : -0.14;

    setCamera((current) => {
      const nextScale = clamp(current.scale + zoomDelta, CAMERA_MIN_SCALE, CAMERA_MAX_SCALE);
      const worldX = (mouseX - current.x) / current.scale;
      const worldY = (mouseY - current.y) / current.scale;
      const next = {
        x: mouseX - worldX * nextScale,
        y: mouseY - worldY * nextScale,
        scale: nextScale,
      };
      return clampCameraToBounds(next, viewportRef.current, mapW, mapH);
    });
  };

  const tutorialPrompt =
    tutorialStep === 1
      ? "Step 1: Move to any blue tile in range."
      : tutorialStep === 2
        ? "Step 2: Start your tutorial attack."
        : tutorialStep === 3
          ? "Step 3: Rigged D20 attack roll (11-20)."
          : tutorialStep === 4
            ? "Step 4: Rigged 2D6 damage roll (3-6 each)."
            : tutorialStep === 5
              ? "Step 5: Attack animation placeholder."
              : "Step 6: Tutorial completed.";

  return (
    <section className="relative h-full w-full overflow-hidden bg-[var(--color-ink)]">
      <div
        ref={viewportRef}
        className="absolute inset-0 touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onWheel={onWheel}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            width: mapW,
            height: mapH,
            transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
            transformOrigin: "top left",
            backgroundImage: `url(${MAP_SRC})`,
            backgroundSize: "100% 100%",
            imageRendering: "auto",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(216,207,182,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(216,207,182,0.18) 1px, transparent 1px)",
              backgroundSize: `${CELL_PX}px ${CELL_PX}px`,
            }}
          />

          {Array.from({ length: GRID_H }).map((_, y) =>
            Array.from({ length: GRID_W }).map((__, x) => {
              const key = `${x},${y}`;
              const inRange = rangeCellSet.has(key);
              const isEnemyCell = enemyPos.x === x && enemyPos.y === y;
              const moveCell = tutorialStep === 1 && mode === "move" && inRange && playerTurn;
              const attackCell = tutorialStep >= 2 && mode !== "move" && inRange && playerTurn;
              return (
                <button
                  key={key}
                  type="button"
                  data-grid-cell
                  className={cn(
                    "absolute z-10 border border-transparent transition-colors pointer-events-auto",
                    moveCell && "bg-sky-500/30 hover:bg-sky-400/40 cursor-pointer",
                    attackCell && "bg-red-500/22",
                    isEnemyCell && mode !== "move" && enemyInRange && "ring-2 ring-red-400/70",
                  )}
                  style={{
                    width: CELL_PX,
                    height: CELL_PX,
                    left: x * CELL_PX,
                    top: y * CELL_PX,
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCellClick({ x, y });
                  }}
                />
              );
            }),
          )}

          <div
            className="absolute z-20 rounded-sm border border-[var(--color-gold)] bg-[var(--color-gold)]/30 pointer-events-none"
            style={{
              width: CELL_PX * 0.84,
              height: CELL_PX * 0.84,
              left: playerPos.x * CELL_PX + CELL_PX * 0.08,
              top: playerPos.y * CELL_PX + CELL_PX * 0.08,
              overflow: "hidden",
            }}
          >
            {playerChar?.portraitUrl ? (
              <img
                src={playerChar.portraitUrl}
                alt={`${playerName} token`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center bg-[var(--color-gold)]/25 text-[10px] text-black">
                PC
              </div>
            )}
          </div>
          <img
            src={GHOUL_SRC}
            alt="Ghoul enemy token"
            className="absolute z-20 rounded-sm border border-red-400/70 object-cover bg-black/30 pointer-events-none"
            style={{
              width: CELL_PX * 0.9,
              height: CELL_PX * 0.9,
              left: enemyPos.x * CELL_PX + CELL_PX * 0.05,
              top: enemyPos.y * CELL_PX + CELL_PX * 0.05,
              opacity: enemyAlive ? 1 : 0.35,
            }}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute left-0 right-0 top-4 z-30 flex justify-center">
        <div className="pointer-events-auto ornate-panel px-4 py-2">
          <div className="flex items-center gap-3 text-xs mb-1">
            {([
              { id: "player", label: playerName },
              { id: "enemy", label: "Ghoul" },
            ] as const).map((item) => (
              <div
                key={item.id}
                className={cn(
                  "rounded border px-3 py-1 text-mono uppercase tracking-[0.18em]",
                  item.id === "player"
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]"
                    : "border-[var(--color-gold)]/30 text-[var(--color-parchment-dim)]",
                )}
              >
                {item.label}
              </div>
            ))}
          </div>
          <div className="text-center text-[11px] text-[var(--color-parchment-2)]">
            {tutorialPrompt}
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-5 z-40 w-[18rem]">
        <div className="pointer-events-auto ornate-panel p-3">
          <div className="flex gap-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden border border-[var(--color-gold)]/50 bg-[var(--color-ink-3)]">
              {playerChar?.portraitUrl ? (
                <img src={playerChar.portraitUrl} alt={playerName} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-[10px] text-[var(--color-parchment-dim)]">
                  No Portrait
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-sm">{playerName}</div>
              <div className="mt-2 h-2 overflow-hidden rounded bg-[var(--color-ink-2)]">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300"
                  style={{ width: `${(playerHp / PLAYER_MAX_HP) * 100}%` }}
                />
              </div>
              <div className="mt-1 text-[10px] text-[var(--color-parchment-dim)]">
                HP {playerHp}/{PLAYER_MAX_HP}
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-[var(--color-gold)]">
                <Shield className="h-3.5 w-3.5" />
                AC {playerAc}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-1/2 z-40 w-[min(58rem,92vw)] -translate-x-1/2">
        <div className="pointer-events-auto ornate-panel px-4 py-3">
          <button
            type="button"
            className="mb-2 flex w-full items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]"
            onClick={() =>
              setUiOpen((v) => ({
                ...v,
                actionBar: !v.actionBar,
              }))
            }
          >
            <span>Action Bar</span>
            {uiOpen.actionBar ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {uiOpen.actionBar && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_auto_auto_auto]">
            <ActionGroup
              title="Main Action"
              actions={[
                {
                  id: "attack",
                  label: `Attack (${(attacks[0] ?? "Unarmed").slice(0, 14)})`,
                },
                { id: "spell", label: `Spells (${spells.length})` },
                { id: "cantrip", label: `Cantrips (${cantrips.length})` },
              ]}
              active={mode}
              onSelect={(v) => setMode(v as ActionMode)}
              disabled={!playerAlive || !enemyAlive || actionUsed || tutorialStep < 2}
            />
            <ActionGroup
              title="Bonus Action"
              actions={[{ id: "move", label: `Skills (${skills.length})` }]}
              active={mode}
              onSelect={(v) => {
                if (tutorialStep === 1) setMode(v as ActionMode);
              }}
              disabled={!playerAlive || !enemyAlive || bonusUsed || tutorialStep !== 1}
            />
            <div className="flex items-center justify-center rounded border border-[var(--color-gold)]/25 px-3 py-2 text-xs text-[var(--color-parchment)]">
              Movement {moveRemaining}/{DEFAULT_MOVE_FT} ft
            </div>
            <div className="flex items-center justify-center rounded border border-[var(--color-gold)]/25 px-3 py-2 text-xs text-[var(--color-parchment)]">
              Slots L1 {spellSlotsLeft}/{spellSlotsMax}
            </div>
            <SoundButton
              variant="primary"
              size="md"
              className="w-full md:w-auto"
              onClick={doTutorialAttack}
              disabled={tutorialStep !== 2 || attackResolved || actionUsed}
            >
              Start Attack Tutorial
            </SoundButton>
            </div>
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute right-4 top-20 z-40 flex w-[min(20rem,30vw)] flex-col items-stretch gap-2">
        <CollapsiblePanel
          title="Combat Log"
          icon={<Dices className="h-3.5 w-3.5" />}
          open={uiOpen.log}
          onToggle={() => setUiOpen((v) => ({ ...v, log: !v.log }))}
        >
          <div className="game-scroll max-h-52 overflow-y-auto space-y-1 text-xs text-[var(--color-parchment-2)]">
            {log.slice(-12).map((entry) => (
              <p key={entry.id}>{entry.text}</p>
            ))}
          </div>
        </CollapsiblePanel>

        <CollapsiblePanel
          title={rollLabel}
          open={uiOpen.dice}
          onToggle={() => setUiOpen((v) => ({ ...v, dice: !v.dice }))}
        >
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "grid h-24 w-24 place-items-center rounded-full border-2 text-3xl font-display",
                rolling
                  ? "animate-pulse border-[var(--color-gold-bright)] text-[var(--color-gold-bright)]"
                  : "border-[var(--color-gold)]/45 text-[var(--color-parchment)]",
              )}
            >
              {rollValue ?? "—"}
            </div>
            {damageRoll && (
              <p className="mt-2 text-xs text-[var(--color-parchment-2)]">
                2D6: {damageRoll.d1} + {damageRoll.d2} = {damageRoll.d1 + damageRoll.d2}
              </p>
            )}
            <p className="mt-3 text-center text-[10px] text-[var(--color-parchment-dim)]">
              Attack math appears in the combat log.
            </p>
          </div>
        </CollapsiblePanel>
      </div>

      <div className="pointer-events-none absolute left-3 top-3 z-50 rounded bg-black/45 px-2 py-1 text-[10px] text-[var(--color-parchment-dim)]">
        Pan map: WASD or drag mouse
      </div>

      {!enemyAlive && (
        <CenterBanner text="Enemy Defeated" tone="gold" />
      )}
      {!playerAlive && (
        <CenterBanner text="You Have Fallen" tone="blood" />
      )}
      {hitFlash && (
        <div className="pointer-events-none absolute inset-0 z-50 grid place-items-center">
          <div className="rounded border border-emerald-300 bg-black/70 px-6 py-2 text-3xl font-display tracking-[0.15em] text-emerald-300">
            HIT
          </div>
        </div>
      )}
      {attackFx && (
        <div className="pointer-events-none absolute inset-0 z-40 grid place-items-center">
          <div className="rounded border border-[var(--color-gold)]/70 bg-black/60 px-4 py-2 text-sm uppercase tracking-[0.14em] text-[var(--color-gold)]">
            Attack Animation Placeholder
          </div>
        </div>
      )}
      {tutorialStep === 6 && (
        <div className="absolute inset-0 z-50 grid place-items-center bg-black/55">
          <div className="ornate-panel max-w-md p-5 text-center">
            <h2 className="text-xl text-[var(--color-gold-bright)]">Tutorial Completed</h2>
            <p className="mt-2 text-sm text-[var(--color-parchment-2)]">
              You completed movement, attack roll, damage roll, and battle flow.
            </p>
            <SoundButton className="mt-4" variant="primary" onClick={() => router.push("/slots")}>
              Return to Save Slots
            </SoundButton>
          </div>
        </div>
      )}
    </section>
  );
}

function CollapsiblePanel({
  title,
  icon,
  open,
  onToggle,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="pointer-events-auto ornate-panel overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-[var(--color-gold)] hover:bg-[var(--color-gold)]/5"
        onClick={onToggle}
      >
        <span className="inline-flex min-w-0 items-center gap-2 truncate">
          {icon}
          <span className="truncate">{title}</span>
        </span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        )}
      </button>
      {open && <div className="border-t border-[var(--color-gold)]/15 px-3 py-3">{children}</div>}
    </div>
  );
}

function ActionGroup({
  title,
  actions,
  active,
  onSelect,
  disabled,
}: {
  title: string;
  actions: Array<{ id: string; label: string }>;
  active: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]">
        {title}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(a.id)}
            className={cn(
              "rounded border px-2.5 py-1 text-xs transition-colors",
              active === a.id
                ? "border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-gold-bright)]"
                : "border-[var(--color-gold)]/25 text-[var(--color-parchment-dim)] hover:border-[var(--color-gold)]/55",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CenterBanner({ text, tone }: { text: string; tone: "gold" | "blood" }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 grid place-items-center">
      <div
        className={cn(
          "rounded border px-5 py-2 text-xl font-display uppercase tracking-[0.16em] shadow-xl",
          tone === "gold"
            ? "border-[var(--color-gold)] bg-black/65 text-[var(--color-gold-bright)]"
            : "border-[var(--color-blood-bright)] bg-black/65 text-[var(--color-blood-bright)]",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <Swords className="h-5 w-5" />
          {text}
        </span>
      </div>
    </div>
  );
}
