"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Dices, Shield, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { SoundButton } from "@/components/sound-button";
import { useSlotsStore } from "@/lib/state/slots";
import { TurnActionBar } from "@/components/combat/turn-action-bar";
import { BattleSlidePanel } from "@/components/combat/battle-panel";
import { CombatResultBanner } from "@/components/combat/combat-banners";
import {
  CombatCoachmarks,
  CombatCoachReset,
  nextCoachStep,
  type CombatCoachStep,
} from "@/components/combat/combat-coachmarks";
import { DiceRollPanel, type RollPhase } from "@/components/combat/dice-roll-panel";
import { DamageFlashSprite, FloatingDamage, SlashEffect } from "@/components/combat/slash-effect";
import { GameConfirmModal } from "@/components/ui/game-confirm-modal";
import { usePersistHydrated } from "@/lib/hooks/use-persist-hydrated";
import {
  actionKindFromTactical,
  buildCantripActions,
  buildSkillActions,
  buildSpellActions,
  buildStrikeActions,
  type ActionHub,
  type TacticalAction,
  type TurnMode,
} from "@/lib/combat/action-economy";
import {
  calculateDistanceFt,
  cellKey,
  canTargetCell,
  targetableCellKeys,
  movementCostFt,
  reachableCellKeys,
  type MovementPassability,
} from "@/lib/combat";
import {
  canCastLeveledSpell,
  getLevelOneSpellSlots,
} from "@/lib/combat/spell-slots";

type ActionKind = "move" | "attack" | "spell" | "cantrip";
type TutorialStep = 1 | 2 | 3 | 4 | 5 | 6;

type Point = { x: number; y: number };
type LogEntry = { id: number; text: string };
type PendingConfirm =
  | { kind: "move"; destination: Point }
  | { kind: "attack" }
  | null;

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
const DELAY_AFTER_STRIKE_MS = 700;
const DELAY_POST_ROLL_MS = 1000;
const DELAY_RESULT_BANNER_MS = 500;
const DELAY_BEFORE_ATTACK_FX_MS = 500;
const DELAY_POST_ATTACK_FX_MS = 200;
const DELAY_SLASH_ANIM_MS = 500;
const DELAY_HIT_SPRITE_MS = 100;
const DELAY_FLOATING_DAMAGE_MS = 1500;
const ENEMY_ATK_BONUS = 3;
const SCREEN_SHAKE_DAMAGE_THRESHOLD = 7;

/** Full-cover obstacles on the tutorial map (block movement + LOS). */
const TUTORIAL_OBSTACLE_CELLS: Point[] = [
  { x: 8, y: 2 },
  { x: 8, y: 3 },
  { x: 5, y: 8 },
  { x: 6, y: 8 },
  { x: 7, y: 8 },
];

type TurnOwner = "player" | "enemy";

function sleep(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}

function gridDistanceFt(a: Point, b: Point) {
  return calculateDistanceFt(a, b);
}

function gridDistanceCells(a: Point, b: Point) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

function riggedD20() {
  return 11 + Math.floor(Math.random() * 10);
}

function riggedD6() {
  return 3 + Math.floor(Math.random() * 4);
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
  const [slot, setSlot] = React.useState<1 | 2 | 3 | null>(null);
  const [playerPos, setPlayerPos] = React.useState<Point>({ x: 10, y: 5 });
  const [enemyPos] = React.useState<Point>({ x: 6, y: 5 });
  const [camera, setCamera] = React.useState({
    x: -460,
    y: -280,
    scale: CAMERA_BASE_SCALE,
  });
  const [dragging, setDragging] = React.useState(false);
  const [turnMode, setTurnMode] = React.useState<TurnMode>("choose");
  const [actionHub, setActionHub] = React.useState<ActionHub>(null);
  const [selectedTacticalAction, setSelectedTacticalAction] =
    React.useState<TacticalAction | null>(null);
  const [coachStep, setCoachStep] = React.useState<CombatCoachStep>("move");
  const [tutorialStep, setTutorialStep] = React.useState<TutorialStep>(1);
  const [actionUsed, setActionUsed] = React.useState(false);
  const [moveRemaining, setMoveRemaining] = React.useState(DEFAULT_MOVE_FT);
  const [attackResolved, setAttackResolved] = React.useState(false);
  const [enemyHp, setEnemyHp] = React.useState(ENEMY_MAX_HP);
  const [playerHp, setPlayerHp] = React.useState(PLAYER_MAX_HP);
  const [turnOwner, setTurnOwner] = React.useState<TurnOwner>("player");
  const [spellSlotsLeft, setSpellSlotsLeft] = React.useState(0);
  const [spellSlotsMax, setSpellSlotsMax] = React.useState(0);
  const [rollValue, setRollValue] = React.useState<number | null>(null);
  const [damageRoll, setDamageRoll] = React.useState<{ d1: number; d2: number } | null>(
    null,
  );
  const [rollLabel, setRollLabel] = React.useState("D20 Roll");
  const [rolling, setRolling] = React.useState(false);
  const [rollPhase, setRollPhase] = React.useState<RollPhase>("none");
  const [combatBanner, setCombatBanner] = React.useState<"hit" | "miss" | null>(null);
  const [screenShake, setScreenShake] = React.useState(false);
  const [damageFlashTarget, setDamageFlashTarget] = React.useState<"player" | "enemy" | null>(
    null,
  );
  const [slashOnEnemy, setSlashOnEnemy] = React.useState(false);
  const [slashOnPlayer, setSlashOnPlayer] = React.useState(false);
  const [floatingPlayerDamage, setFloatingPlayerDamage] = React.useState<number | null>(
    null,
  );
  const [floatingEnemyDamage, setFloatingEnemyDamage] = React.useState<number | null>(null);
  const [pendingConfirm, setPendingConfirm] = React.useState<PendingConfirm>(null);
  const enemyTurnLock = React.useRef(false);
  const [uiOpen, setUiOpen] = React.useState({ log: false, dice: false, actionBar: true });
  const [log, setLog] = React.useState<LogEntry[]>([
    { id: 1, text: "Your turn — choose Move or Action." },
  ]);
  const dragRef = React.useRef<Point | null>(null);
  const logIdRef = React.useRef(2);
  const viewportRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = Number(params.get("slot"));
    if (raw === 1 || raw === 2 || raw === 3) setSlot(raw);
  }, []);

  const slotsHydrated = usePersistHydrated(useSlotsStore);
  const slots = useSlotsStore((s) => s.slots);
  const playerChar = slot && slotsHydrated ? slots[slot] : undefined;
  const playerName = playerChar?.name || "Misfit";

  const strikeActions = React.useMemo(
    () => buildStrikeActions(playerChar),
    [playerChar],
  );
  const skillActions = React.useMemo(
    () => buildSkillActions(playerChar?.classId),
    [playerChar?.classId],
  );
  const cantripActions = React.useMemo(
    () => buildCantripActions(playerChar?.cantripIds ?? []),
    [playerChar?.cantripIds],
  );
  const spellActions = React.useMemo(
    () => buildSpellActions(playerChar?.spellIds ?? [], spellSlotsLeft),
    [playerChar?.spellIds, spellSlotsLeft],
  );

  const playerAc =
    PLAYER_BASE_AC + Math.floor(((playerChar?.abilities?.DEX ?? 12) - 10) / 2);
  const enemyAlive = enemyHp > 0;
  const playerAlive = playerHp > 0;
  const playerTurn = tutorialStep < 6 && turnOwner === "player";

  const actionKind: ActionKind = (() => {
    if (!selectedTacticalAction) {
      return turnMode === "move" ? "move" : "attack";
    }
    const kind = actionKindFromTactical(selectedTacticalAction);
    if (kind === "skill") return "attack";
    return kind;
  })();

  const obstacleBlocked = React.useMemo(
    () => new Set(TUTORIAL_OBSTACLE_CELLS.map((c) => cellKey(c))),
    [],
  );

  const gridBounds = React.useMemo(
    () => ({ columns: GRID_W, rows: GRID_H }),
    [],
  );

  const movementPassability = React.useMemo((): MovementPassability => {
    const unitBlocked = new Set<string>();
    if (enemyAlive) unitBlocked.add(cellKey(enemyPos));
    return {
      terrainBlocked: obstacleBlocked,
      unitBlocked,
    };
  }, [enemyAlive, enemyPos, obstacleBlocked]);

  const movementOpts = React.useMemo(
    () => ({
      bounds: gridBounds,
      passability: movementPassability,
      excludeOrigin: true as const,
    }),
    [gridBounds, movementPassability],
  );

  const addLog = React.useCallback((text: string) => {
    setLog((prev) => [...prev, { id: logIdRef.current++, text }]);
  }, []);

  const coachOpts = React.useMemo(
    () => ({
      hasCantrips: cantripActions.length > 0,
      hasSpells: spellActions.length > 0,
      hasSkills: skillActions.length > 0,
    }),
    [cantripActions.length, spellActions.length, skillActions.length],
  );

  const advanceCoach = React.useCallback(
    (from: CombatCoachStep) => {
      const next = nextCoachStep(from, coachOpts);
      if (next) setCoachStep(next);
    },
    [coachOpts],
  );

  React.useEffect(() => {
    const max = getLevelOneSpellSlots(playerChar?.classId);
    setSpellSlotsMax(max);
    setSpellSlotsLeft(max);
  }, [playerChar?.classId]);

  const mapW = GRID_W * CELL_PX;
  const mapH = GRID_H * CELL_PX;

  const startEnemyRollAnimation = React.useCallback(async () => {
    setRolling(true);
    for (let i = 0; i < 12; i += 1) {
      setRollValue(Math.floor(Math.random() * 20) + 1);
      await sleep(70);
    }
    setRolling(false);
  }, []);

  const finishTutorial = React.useCallback(() => {
    setAttackResolved(true);
    setTutorialStep(6);
    setRollPhase("none");
    setTurnOwner("player");
    addLog("Tutorial completed.");
  }, [addLog]);

  const startRollAnimation = React.useCallback(async () => {
    setRolling(true);
    for (let i = 0; i < 10; i += 1) {
      setRollValue(Math.floor(Math.random() * 20) + 1);
      await sleep(55);
    }
    setRollValue(Math.floor(Math.random() * 20) + 1);
    setRolling(false);
  }, []);

  const playCombatBanner = React.useCallback(async (variant: "hit" | "miss") => {
    setCombatBanner(variant);
    await sleep(DELAY_RESULT_BANNER_MS);
    setCombatBanner(null);
  }, []);

  const applyDamageSequence = React.useCallback(
    async (
      target: "player" | "enemy",
      damage: number,
      applyHp: () => void,
    ) => {
      await sleep(DELAY_BEFORE_ATTACK_FX_MS);
      if (target === "enemy") setSlashOnEnemy(true);
      else setSlashOnPlayer(true);
      await sleep(DELAY_SLASH_ANIM_MS);
      if (target === "enemy") setSlashOnEnemy(false);
      else setSlashOnPlayer(false);
      await sleep(DELAY_POST_ATTACK_FX_MS);

      applyHp();
      if (target === "enemy") setFloatingEnemyDamage(damage);
      else setFloatingPlayerDamage(damage);
      setDamageFlashTarget(target);

      if (damage >= SCREEN_SHAKE_DAMAGE_THRESHOLD) {
        setScreenShake(true);
        await sleep(380);
        setScreenShake(false);
      } else {
        await sleep(DELAY_HIT_SPRITE_MS);
      }
      setDamageFlashTarget(null);
      await sleep(DELAY_FLOATING_DAMAGE_MS);
      if (target === "enemy") setFloatingEnemyDamage(null);
      else setFloatingPlayerDamage(null);
    },
    [],
  );

  const runEnemyTurn = React.useCallback(async () => {
    if (enemyTurnLock.current) return;
    enemyTurnLock.current = true;
    setTurnOwner("enemy");
    setRollPhase("enemy-turn");
    setRollLabel("Ghoul — Attack Roll");
    setRollValue(null);
    setDamageRoll(null);
    setUiOpen((v) => ({ ...v, dice: true, log: true }));
    addLog("Ghoul's turn begins.");
    await sleep(700);

    await startEnemyRollAnimation();
    const d20 = Math.floor(Math.random() * 20) + 1;
    setRollValue(d20);
    setRolling(false);
    await sleep(DELAY_POST_ROLL_MS);

    const total = d20 + ENEMY_ATK_BONUS;
    const hit = total >= playerAc;
    addLog(`Ghoul rolled ${d20} + ${ENEMY_ATK_BONUS} = ${total}. ${hit ? "HIT!" : "MISS."}`);
    await playCombatBanner(hit ? "hit" : "miss");

    if (hit) {
      setRollLabel("Ghoul — Damage Roll");
      setRollValue(null);
      await sleep(400);
      await startEnemyRollAnimation();
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const damage = d1 + d2;
      setDamageRoll({ d1, d2 });
      setRollValue(damage);
      setRolling(false);
      addLog(`Ghoul damage: ${d1} + ${d2} = ${damage}.`);
      await sleep(DELAY_POST_ROLL_MS);

      await applyDamageSequence("player", damage, () => {
        setPlayerHp((hp) => Math.max(0, hp - damage));
      });
    }

    enemyTurnLock.current = false;
    finishTutorial();
  }, [
    addLog,
    applyDamageSequence,
    finishTutorial,
    playCombatBanner,
    playerAc,
    startEnemyRollAnimation,
  ]);

  const afterPlayerAttack = React.useCallback(
    async (enemyStillAlive: boolean) => {
      if (enemyStillAlive) {
        await runEnemyTurn();
      } else {
        finishTutorial();
      }
    },
    [finishTutorial, runEnemyTurn],
  );

  const enemyDistFt = gridDistanceFt(playerPos, enemyPos);
  const enemyTargetable =
    !!selectedTacticalAction &&
    enemyAlive &&
    canTargetCell(
      playerPos,
      enemyPos,
      selectedTacticalAction.rangeFt,
      obstacleBlocked,
    );

  const selectedActionLabel = selectedTacticalAction?.label ?? "Action";
  const targetRangeFt = selectedTacticalAction?.rangeFt ?? 0;

  const canMoveTo = (cell: Point) => {
    if (cell.x < 0 || cell.y < 0 || cell.x >= GRID_W || cell.y >= GRID_H) return false;
    if (!playerTurn || turnMode !== "move" || tutorialStep >= 3) return false;
    return (
      movementCostFt(playerPos, cell, moveRemaining, movementOpts) !== null
    );
  };

  const handleCellClick = (cell: Point) => {
    if (!playerAlive || !enemyAlive || !playerTurn || pendingConfirm) return;

    if (turnMode === "move") {
      if (!canMoveTo(cell)) return;
      setPendingConfirm({ kind: "move", destination: cell });
      return;
    }

    if (turnMode === "target") {
      const isEnemyCell = cell.x === enemyPos.x && cell.y === enemyPos.y;
      if (!isEnemyCell || !enemyTargetable || !selectedTacticalAction) {
        addLog("Invalid target — out of range or blocked by line of sight.");
        return;
      }
      setPendingConfirm({ kind: "attack" });
    }
  };

  const executeMove = (cell: Point) => {
    const ft = movementCostFt(playerPos, cell, moveRemaining, movementOpts);
    if (ft === null) return;
    setPlayerPos(cell);
    setMoveRemaining((v) => Math.max(0, v - ft));
    addLog(`${playerName} moves ${ft} ft.`);

    const distToEnemyFt = gridDistanceFt(cell, enemyPos);
    if (distToEnemyFt <= 5) {
      addLog("Ghoul is within melee reach.");
      if (coachStep === "move") advanceCoach("move");
    } else {
      addLog(`Ghoul is ${distToEnemyFt} ft away.`);
    }

    if (moveRemaining - ft <= 0) {
      setTurnMode("choose");
    }
  };

  const cancelPendingConfirm = () => {
    setPendingConfirm(null);
  };

  const chooseMove = () => {
    if (moveRemaining <= 0) {
      addLog("No movement remaining.");
      return;
    }
    setTurnMode("move");
    setActionHub(null);
    setSelectedTacticalAction(null);
    if (coachStep === "move") setCoachStep("move");
  };

  const chooseAction = () => {
    if (actionUsed) {
      addLog("Main action already spent.");
      return;
    }
    setTurnMode("action-hub");
    setActionHub(null);
    setSelectedTacticalAction(null);
    if (coachStep === "move") advanceCoach("move");
    if (coachStep === "attack-menu") advanceCoach("attack-menu");
  };

  const selectHub = (hub: ActionHub) => {
    setActionHub(hub);
    setTurnMode("action-pick");
    setSelectedTacticalAction(null);
    if (hub === "strike" && coachStep === "attack-menu") advanceCoach("attack-menu");
    if (hub === "cantrips" && coachStep === "cantrips") advanceCoach("cantrips");
    if (hub === "spells" && coachStep === "spells") advanceCoach("spells");
  };

  const selectTacticalAction = (action: TacticalAction) => {
    if (action.disabled) return;
    setSelectedTacticalAction(action);
    setTurnMode("target");
    addLog(`Prepared: ${action.label} (${action.rangeFt} ft). Select the ghoul or confirm target.`);
    if (coachStep === "pick-action") advanceCoach("pick-action");
  };

  const backTurnUi = () => {
    if (turnMode === "target") {
      setTurnMode("action-pick");
      setSelectedTacticalAction(null);
      return;
    }
    if (turnMode === "action-pick") {
      setTurnMode("action-hub");
      setActionHub(null);
      setSelectedTacticalAction(null);
      return;
    }
    setTurnMode("choose");
    setActionHub(null);
    setSelectedTacticalAction(null);
  };

  const requestStrike = () => {
    if (!enemyAlive || !playerAlive || pendingConfirm || !selectedTacticalAction) return;
    if (actionUsed) {
      addLog("Main action already used.");
      return;
    }
    if (!enemyTargetable) {
      addLog(
        `${selectedActionLabel} cannot reach the ghoul (${enemyDistFt} ft, LOS blocked, or out of range).`,
      );
      return;
    }
    if (selectedTacticalAction.usesSlot && !canCastLeveledSpell(spellSlotsLeft)) {
      addLog("No spell slots remaining.");
      return;
    }
    setPendingConfirm({ kind: "attack" });
  };

  const executeStrike = async () => {
    setActionUsed(true);
    setTurnMode("choose");
    setActionHub(null);
    setCoachStep("strike");
    setTutorialStep(3);
    setRollLabel("Attack Roll — click Roll D20");
    setRollValue(null);
    setDamageRoll(null);
    setRollPhase("attack-prompt");
    setUiOpen((v) => ({ ...v, dice: true, log: true }));
    addLog(`${selectedActionLabel} declared. Roll your attack.`);
    await sleep(DELAY_AFTER_STRIKE_MS);
  };

  const confirmPendingAction = () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === "move") {
      executeMove(pendingConfirm.destination);
    } else {
      void executeStrike();
    }
    setPendingConfirm(null);
  };

  const pendingMoveFt =
    pendingConfirm?.kind === "move"
      ? movementCostFt(
          playerPos,
          pendingConfirm.destination,
          moveRemaining,
          movementOpts,
        ) ?? 0
      : 0;

  const handleRollAttack = async () => {
    if (rollPhase !== "attack-prompt" || rolling) return;

    setRolling(true);
    setRollLabel("Rolling D20…");
    await sleep(400);
    await startRollAnimation();
    const d20 = riggedD20();
    setRollValue(d20);
    setRolling(false);
    setRollPhase("attack-done");
    await sleep(DELAY_POST_ROLL_MS);

    const atkBonus = selectedTacticalAction?.atkBonus ?? (actionKind === "attack" ? 4 : actionKind === "cantrip" ? 5 : 6);
    const total = d20 + atkBonus;
    const hit = total >= ENEMY_AC;

    if (actionKind === "spell" || selectedTacticalAction?.usesSlot) {
      const nextSlots = Math.max(0, spellSlotsLeft - 1);
      setSpellSlotsLeft(nextSlots);
      addLog(`Spell slot used. ${nextSlots}/${spellSlotsMax} remaining.`);
    }

    addLog(
      `${selectedActionLabel}: rolled ${d20} + ${atkBonus} = ${total}. ${hit ? "HIT!" : "MISS."}`,
    );

    await playCombatBanner(hit ? "hit" : "miss");

    if (hit) {
      setRollLabel("Damage Roll — click Roll 2D6");
      setRollValue(null);
      setRollPhase("damage-prompt");
      setTutorialStep(4);
      addLog("Hit confirmed. Roll damage.");
    } else {
      setRollPhase("none");
      addLog("Your attack missed. Ghoul's turn.");
      await afterPlayerAttack(enemyHp > 0);
    }
  };

  const handleRollDamage = async () => {
    if (rollPhase !== "damage-prompt" || rolling) return;

    setRolling(true);
    setRollLabel("Rolling 2D6…");
    await sleep(400);
    await startRollAnimation();
    const d1 = riggedD6();
    const d2 = riggedD6();
    const damage = d1 + d2;
    setRollValue(damage);
    setDamageRoll({ d1, d2 });
    setRolling(false);
    setRollPhase("damage-done");
    await sleep(DELAY_POST_ROLL_MS);

    addLog(`Damage: ${d1} + ${d2} = ${damage}.`);
    const newEnemyHp = Math.max(0, enemyHp - damage);

    await applyDamageSequence("enemy", damage, () => {
      setEnemyHp(newEnemyHp);
    });

    setRollPhase("none");
    setTutorialStep(5);
    addLog(newEnemyHp > 0 ? "Ghoul's counter-attack incoming…" : "Ghoul falls!");
    await afterPlayerAttack(newEnemyHp > 0);
  };

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 80 : 40;
      const pan = (dx: number, dy: number) =>
        setCamera((c) =>
          clampCameraToBounds(
            { ...c, x: c.x + dx, y: c.y + dy },
            viewportRef.current,
            mapW,
            mapH,
          ),
        );
      if (e.key.toLowerCase() === "w") pan(0, step);
      if (e.key.toLowerCase() === "s") pan(0, -step);
      if (e.key.toLowerCase() === "a") pan(step, 0);
      if (e.key.toLowerCase() === "d") pan(-step, 0);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mapH, mapW]);

  const rangeCellSet = React.useMemo(() => {
    if (!playerTurn || tutorialStep >= 3) return new Set<string>();

    if (turnMode === "move" && moveRemaining > 0) {
      return reachableCellKeys(playerPos, moveRemaining, movementOpts);
    }

    if (
      (turnMode === "target" || turnMode === "action-pick") &&
      selectedTacticalAction
    ) {
      return targetableCellKeys(
        playerPos,
        selectedTacticalAction.rangeFt,
        obstacleBlocked,
        gridBounds,
      );
    }

    return new Set<string>();
  }, [
    gridBounds,
    moveRemaining,
    movementOpts,
    obstacleBlocked,
    playerPos,
    playerTurn,
    selectedTacticalAction,
    turnMode,
    tutorialStep,
  ]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-grid-cell]")) return;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.abs(dx) + Math.abs(dy) < 4) return;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setCamera((c) =>
      clampCameraToBounds({ ...c, x: c.x + dx, y: c.y + dy }, viewportRef.current, mapW, mapH),
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    dragRef.current = null;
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
      return clampCameraToBounds(
        {
          x: mouseX - worldX * nextScale,
          y: mouseY - worldY * nextScale,
          scale: nextScale,
        },
        viewportRef.current,
        mapW,
        mapH,
      );
    });
  };

  const tutorialPrompt =
    tutorialStep >= 3
      ? rollPhase === "attack-prompt"
        ? "Click Roll D20 in the dice panel."
        : rollPhase === "damage-prompt"
          ? "Click Roll 2D6 for damage."
          : rollPhase === "enemy-turn"
            ? "Ghoul's turn — watch the dice."
            : tutorialStep === 6
              ? "Tutorial complete."
              : "Combat in progress…"
      : turnMode === "choose"
        ? "Choose Move or Action."
        : turnMode === "move"
          ? "Select a blue tile to move."
          : turnMode === "target" && selectedTacticalAction
            ? enemyTargetable
              ? `Target ghoul with ${selectedActionLabel}.`
              : `${selectedActionLabel} — no valid target (range/LOS).`
            : selectedTacticalAction
              ? `Ready: ${selectedActionLabel}`
              : "Pick an action from the hub.";

  return (
    <section className="relative h-full w-full overflow-hidden bg-[var(--color-ink)]">
      <div
        ref={viewportRef}
        data-coach-target="combat-map"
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
          }}
        >
          <div
            className={cn("relative h-full w-full", screenShake && "screen-shake")}
            style={{
              backgroundImage: `url(${MAP_SRC})`,
              backgroundSize: "100% 100%",
            }}
          >
          <div
            className="absolute inset-0 pointer-events-none"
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
              const isObstacle = obstacleBlocked.has(key);
              const moveCell = turnMode === "move" && inRange;
              const targetCell =
                (turnMode === "target" || turnMode === "action-pick") && inRange;
              const isPendingMove =
                pendingConfirm?.kind === "move" &&
                pendingConfirm.destination.x === x &&
                pendingConfirm.destination.y === y;
              return (
                <button
                  key={key}
                  type="button"
                  data-grid-cell
                  className={cn(
                    "absolute z-10 border border-transparent",
                    isObstacle && "bg-stone-700/55 ring-1 ring-stone-500/40",
                    moveCell && "grid-tile-move bg-sky-500/35 hover:bg-sky-400/45 cursor-pointer",
                    targetCell && "grid-tile-attack bg-red-500/20",
                    isPendingMove && "ring-2 ring-[var(--color-gold-bright)] bg-sky-300/40",
                    isEnemyCell &&
                      turnMode === "target" &&
                      enemyTargetable &&
                      "ring-2 ring-red-400/90 cursor-crosshair bg-red-500/35",
                    isEnemyCell &&
                      turnMode === "target" &&
                      !enemyTargetable &&
                      "ring-2 ring-[var(--color-parchment-dim)]/40 opacity-60",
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
            className="pointer-events-none absolute z-20"
            style={{
              width: CELL_PX * 0.84,
              height: CELL_PX * 0.84,
              left: playerPos.x * CELL_PX + CELL_PX * 0.08,
              top: playerPos.y * CELL_PX + CELL_PX * 0.08,
            }}
          >
            <DamageFlashSprite active={damageFlashTarget === "player"} className="tactical-frame overflow-hidden rounded-sm border border-[var(--color-gold)]">
              {playerChar?.portraitUrl ? (
                <img
                  src={playerChar.portraitUrl}
                  alt={playerName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center bg-[var(--color-gold)]/25 text-[10px]">
                  PC
                </div>
              )}
              <SlashEffect active={slashOnPlayer} />
              <FloatingDamage
                amount={floatingPlayerDamage ?? 0}
                active={floatingPlayerDamage !== null}
              />
            </DamageFlashSprite>
          </div>
          <div
            className="pointer-events-none absolute z-20"
            style={{
              width: CELL_PX * 0.9,
              height: CELL_PX * 0.9,
              left: enemyPos.x * CELL_PX + CELL_PX * 0.05,
              top: enemyPos.y * CELL_PX + CELL_PX * 0.05,
            }}
          >
            <DamageFlashSprite active={damageFlashTarget === "enemy"} className="tactical-frame overflow-visible rounded-sm border border-red-400/70">
              <img
                src={GHOUL_SRC}
                alt="Ghoul"
                className="h-full w-full rounded-sm object-cover"
                style={{ opacity: enemyAlive ? 1 : 0.35 }}
              />
              <SlashEffect active={slashOnEnemy} />
              <FloatingDamage
                amount={floatingEnemyDamage ?? 0}
                active={floatingEnemyDamage !== null}
              />
            </DamageFlashSprite>
          </div>
          </div>
        </div>
      </div>

      <CombatCoachmarks
        step={tutorialStep < 6 ? coachStep : null}
        hasCantrips={coachOpts.hasCantrips}
        hasSpells={coachOpts.hasSpells}
        hasSkills={coachOpts.hasSkills}
        onNext={() => advanceCoach(coachStep)}
      />

      <div className="pointer-events-none absolute inset-x-0 top-3 z-30 flex justify-center px-3">
        <BattleSlidePanel from="top" delay={0.05}>
          <div className="pointer-events-auto ornate-panel px-3 py-1.5 text-center">
          <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.16em]">
            <span
              className={cn(
                turnOwner === "player"
                  ? "text-[var(--color-gold-bright)]"
                  : "text-[var(--color-parchment-dim)]",
              )}
            >
              {playerName}
            </span>
            <span className="text-[var(--color-parchment-dim)]">vs</span>
            <span
              className={cn(
                turnOwner === "enemy"
                  ? "text-[var(--color-gold-bright)]"
                  : "text-[var(--color-parchment-dim)]",
              )}
            >
              Ghoul
            </span>
          </div>
          <p className="text-[11px] text-[var(--color-parchment-2)]">{tutorialPrompt}</p>
          </div>
        </BattleSlidePanel>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-40 w-[14rem]">
        <BattleSlidePanel from="left" delay={0.12}>
          <div className="pointer-events-auto ornate-panel tactical-frame p-2.5">
          <div className="flex gap-2">
            <div className="h-12 w-12 shrink-0 overflow-hidden tactical-frame border border-[var(--color-gold)]/40">
              {playerChar?.portraitUrl ? (
                <img src={playerChar.portraitUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center text-[9px] text-[var(--color-parchment-dim)]">
                  —
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-display">{playerName}</div>
              <div className="mt-1 h-1.5 overflow-hidden rounded bg-[var(--color-ink-2)]">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${(playerHp / PLAYER_MAX_HP) * 100}%` }}
                />
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[9px] text-[var(--color-parchment-dim)]">
                <span>
                  HP {playerHp}/{PLAYER_MAX_HP}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[var(--color-gold)]">
                  <Shield className="h-3 w-3" />
                  {playerAc}
                </span>
              </div>
            </div>
          </div>
          </div>
        </BattleSlidePanel>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-1/2 z-40 w-[min(42rem,calc(100vw-1.5rem))] -translate-x-1/2">
        <BattleSlidePanel from="bottom" delay={0.18}>
        <TurnActionBar
          moveRemaining={moveRemaining}
          moveMax={DEFAULT_MOVE_FT}
          spellSlotsLeft={spellSlotsLeft}
          spellSlotsMax={spellSlotsMax}
          actionUsed={actionUsed}
          turnMode={turnMode}
          actionHub={actionHub}
          selectedAction={selectedTacticalAction}
          strikeActions={strikeActions}
          skillActions={skillActions}
          cantripActions={cantripActions}
          spellActions={spellActions}
          enemyTargetable={enemyTargetable}
          targetRangeFt={targetRangeFt}
          disabled={
            !playerAlive ||
            !enemyAlive ||
            tutorialStep >= 3 ||
            turnOwner === "enemy" ||
            pendingConfirm !== null ||
            rolling ||
            rollPhase !== "none"
          }
          onChooseMove={chooseMove}
          onChooseAction={chooseAction}
          onSelectHub={selectHub}
          onBack={backTurnUi}
          onSelectAction={selectTacticalAction}
          onEnterTarget={requestStrike}
          collapsed={!uiOpen.actionBar}
          onToggleCollapse={() =>
            setUiOpen((v) => ({ ...v, actionBar: !v.actionBar }))
          }
        />
        </BattleSlidePanel>
      </div>

      <div className="pointer-events-none absolute right-3 top-16 z-40 flex w-[min(17rem,28vw)] flex-col gap-1.5">
        <BattleSlidePanel from="right" delay={0.1} className="flex flex-col gap-1.5">
        <CollapsiblePanel
          title="Log"
          icon={<Dices className="h-3 w-3" />}
          open={uiOpen.log}
          onToggle={() => setUiOpen((v) => ({ ...v, log: !v.log }))}
        >
          <div className="game-scroll max-h-36 space-y-0.5 overflow-y-auto text-[11px] text-[var(--color-parchment-2)]">
            {log.slice(-10).map((entry) => (
              <p key={entry.id}>{entry.text}</p>
            ))}
          </div>
        </CollapsiblePanel>
        <CollapsiblePanel
          title="Dice"
          open={uiOpen.dice || rollPhase !== "none"}
          onToggle={() => setUiOpen((v) => ({ ...v, dice: !v.dice }))}
        >
          <DiceRollPanel
            rollLabel={rollLabel}
            rollValue={rollValue}
            damageRoll={damageRoll}
            rolling={rolling}
            rollPhase={rollPhase}
            onRollAttack={handleRollAttack}
            onRollDamage={handleRollDamage}
          />
        </CollapsiblePanel>
        <div className="pointer-events-auto text-right">
          <CombatCoachReset />
        </div>
        </BattleSlidePanel>
      </div>

      <div className="pointer-events-none absolute left-3 top-12 z-20 rounded bg-black/40 px-2 py-0.5 text-[9px] text-[var(--color-parchment-dim)]">
        WASD / drag to pan · scroll to zoom
      </div>

      <CombatResultBanner show={combatBanner === "hit"} variant="hit" />
      <CombatResultBanner show={combatBanner === "miss"} variant="miss" />

      {tutorialStep === 6 && (
        <div className="absolute inset-0 z-50 grid place-items-center bg-black/55">
          <div className="ornate-panel max-w-sm p-5 text-center">
            <h2 className="text-lg text-[var(--color-gold-bright)]">Tutorial Completed</h2>
            <p className="mt-2 text-sm text-[var(--color-parchment-2)]">
              You learned movement, action menus, spell slots, and combat rolls.
            </p>
            <SoundButton className="mt-4" variant="primary" onClick={() => router.push("/slots")}>
              Return to Save Slots
            </SoundButton>
          </div>
        </div>
      )}
      {!enemyAlive && tutorialStep < 6 && <CenterBanner text="Enemy Defeated" tone="gold" />}

      <GameConfirmModal
        open={pendingConfirm?.kind === "move"}
        title="Confirm Move?"
        description={`March ${playerName} to the highlighted tile?`}
        detail={
          pendingConfirm?.kind === "move"
            ? `${pendingMoveFt} ft · ${moveRemaining - pendingMoveFt} ft remaining after`
            : undefined
        }
        tone="tactical"
        confirmLabel="March"
        cancelLabel="Hold"
        onConfirm={confirmPendingAction}
        onCancel={cancelPendingConfirm}
      />
      <GameConfirmModal
        open={pendingConfirm?.kind === "attack"}
        title="Confirm Attack?"
        description={`Strike the Ghoul with ${selectedActionLabel}?`}
        detail="This spends your main action for this turn."
        tone="danger"
        confirmLabel="Strike"
        cancelLabel="Hold"
        onConfirm={confirmPendingAction}
        onCancel={cancelPendingConfirm}
      />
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
        className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--color-gold)] transition-colors transition-game duration-150 hover:bg-[var(--color-gold)]/5"
        onClick={onToggle}
      >
        <span className="inline-flex items-center gap-1.5">
          {icon}
          {title}
        </span>
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>
      {open && (
        <div className="border-t border-[var(--color-gold)]/15 px-2.5 py-2">{children}</div>
      )}
    </div>
  );
}

function CenterBanner({ text, tone }: { text: string; tone: "gold" | "blood" }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 grid place-items-center">
      <div
        className={cn(
          "rounded border px-4 py-2 text-lg font-display uppercase tracking-wider",
          tone === "gold"
            ? "border-[var(--color-gold)] bg-black/65 text-[var(--color-gold-bright)]"
            : "border-[var(--color-blood-bright)] bg-black/65 text-[var(--color-blood-bright)]",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <Swords className="h-4 w-4" />
          {text}
        </span>
      </div>
    </div>
  );
}
