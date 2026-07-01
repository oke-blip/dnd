"use client";

import * as React from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Users,
  Check,
  Clock,
  Swords,
  Send,
  Copy,
  CheckCheck,
  Shield,
  Skull,
  Wand2,
} from "lucide-react";
import { Screen, ScreenHeader, ScreenBody } from "@/components/ui/screen";
import { PageHeader } from "@/components/menu/page-header";
import { AmbienceLayer } from "@/components/menu/ambience-layer";
import { SoundButton } from "@/components/sound-button";
import { cn } from "@/lib/utils";
import {
  createLobbyState,
  addMockPlayer,
  makeNpcReady,
  type LobbyState,
  type ChatMessage,
} from "@/lib/state/lobby";
import { useSlotsStore } from "@/lib/state/slots";

const CLASS_ICONS: Record<string, React.ReactNode> = {
  Fighter: <Shield className="h-4 w-4" />,
  Rogue: <Skull className="h-4 w-4" />,
  Wizard: <Wand2 className="h-4 w-4" />,
  Cleric: <Shield className="h-4 w-4" />,
  Ranger: <Swords className="h-4 w-4" />,
  Paladin: <Shield className="h-4 w-4" />,
  Barbarian: <Swords className="h-4 w-4" />,
  Druid: <Wand2 className="h-4 w-4" />,
  Warlock: <Wand2 className="h-4 w-4" />,
  Sorcerer: <Wand2 className="h-4 w-4" />,
  Bard: <Wand2 className="h-4 w-4" />,
  Monk: <Swords className="h-4 w-4" />,
};

const LOBBY_NAMES_BY_ID: Record<string, string> = {
  "lobby-1": "The Prancing Pony",
  "lobby-2": "Caverns of Despair",
  "lobby-3": "Goblin Ambush",
};

function LobbyWaitingRoom() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const lobbyId = params.id as string;
  const slot = Math.min(
    3,
    Math.max(1, parseInt(searchParams.get("slot") ?? "1", 10)),
  ) as 1 | 2 | 3;
  const isHost = searchParams.get("host") === "true";
  const lobbyNameParam = searchParams.get("name") ?? LOBBY_NAMES_BY_ID[lobbyId] ?? "The Adventure Begins";

  const slots = useSlotsStore((s) => s.slots);
  const character = slots[slot];

  const [lobby, setLobby] = React.useState<LobbyState | null>(null);
  const [chatInput, setChatInput] = React.useState("");
  const [codeCopied, setCodeCopied] = React.useState(false);
  const [isStarting, setIsStarting] = React.useState(false);
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  // Short invite code derived from the lobby ID
  const inviteCode = lobbyId.slice(-6).toUpperCase().replace("-", "");

  // Initialize lobby state
  React.useEffect(() => {
    const state = createLobbyState(
      lobbyId,
      isHost,
      lobbyNameParam,
      character?.name ?? "Adventurer",
      character?.name ?? "Unknown Hero",
      character?.classId ?? "Adventurer",
      character?.raceId ?? "Human",
    );
    setLobby(state);
  }, [lobbyId, isHost, lobbyNameParam, character]);

  // Simulate other players joining over time
  React.useEffect(() => {
    if (!lobby) return;

    const timers: ReturnType<typeof setTimeout>[] = [];

    // NPC 0 joins after 4s
    timers.push(setTimeout(() => {
      setLobby((prev) => prev ? addMockPlayer(prev, 0) : prev);
    }, 4000));

    // NPC 0 marks ready after 9s
    timers.push(setTimeout(() => {
      setLobby((prev) => prev ? makeNpcReady(prev, "npc-0") : prev);
    }, 9000));

    // NPC 1 joins after 13s
    timers.push(setTimeout(() => {
      setLobby((prev) => prev ? addMockPlayer(prev, 1) : prev);
    }, 13000));

    // NPC 1 marks ready after 17s
    timers.push(setTimeout(() => {
      setLobby((prev) => prev ? makeNpcReady(prev, "npc-1") : prev);
    }, 17000));

    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!lobby]);

  // Auto-scroll chat
  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lobby?.chat]);

  const handleMarkReady = () => {
    setLobby((prev) =>
      prev
        ? {
            ...prev,
            players: prev.players.map((p) =>
              p.isYou ? { ...p, isReady: !p.isReady } : p,
            ),
            chat: [
              ...prev.chat,
              {
                id: `chat-you-ready-${Date.now()}`,
                playerId: "you",
                playerName: character?.name ?? "You",
                text: prev.players.find((p) => p.isYou)?.isReady
                  ? "Actually, give me a moment..."
                  : "I'm ready! Let's go! 🗡️",
                timestamp: Date.now(),
                isSystem: false,
              },
            ],
          }
        : prev,
    );
  };

  const handleSendChat = () => {
    if (!chatInput.trim() || !lobby) return;
    setLobby((prev) =>
      prev
        ? {
            ...prev,
            chat: [
              ...prev.chat,
              {
                id: `chat-you-${Date.now()}`,
                playerId: "you",
                playerName: character?.name ?? "You",
                text: chatInput.trim(),
                timestamp: Date.now(),
                isSystem: false,
              },
            ],
          }
        : prev,
    );
    setChatInput("");
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(inviteCode).catch(() => {});
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleBeginAdventure = () => {
    setIsStarting(true);
    setTimeout(() => {
      router.push(`/intro?slot=${slot}&lobbyId=${lobbyId}`);
    }, 1500);
  };

  if (!lobby) {
    return (
      <div className="flex-1 grid place-items-center text-[var(--color-parchment-dim)] text-mono text-sm uppercase tracking-widest">
        Entering the Tavern...
      </div>
    );
  }

  const you = lobby.players.find((p) => p.isYou);
  const allReady = lobby.players.length > 1 && lobby.players.every((p) => p.isReady);
  const readyCount = lobby.players.filter((p) => p.isReady).length;

  return (
    <Screen>
      <AmbienceLayer track="tavern" />
      <ScreenHeader>
        <PageHeader
          title={lobby.name}
          subtitle={`Waiting Room · ${lobby.players.length}/${lobby.maxPlayers} at the table`}
          backHref="/lobbies"
        />
      </ScreenHeader>

      <ScreenBody>
        <div className="h-full max-w-6xl mx-auto px-4 py-4 grid grid-cols-1 md:grid-cols-[1fr_320px] gap-4 overflow-hidden">

          {/* LEFT — PARTY MEMBERS */}
          <div className="flex flex-col gap-4 min-h-0">
            {/* Player Slots */}
            <div className="blocky-frame p-4 flex-1 min-h-0">
              <div className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-3 flex items-center gap-2">
                <Users className="h-3.5 w-3.5" />
                Party Members
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Real players */}
                {lobby.players.map((player) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                      "relative p-3 border transition-colors overflow-hidden",
                      player.isReady
                        ? "border-[var(--color-gold)]/60 bg-[var(--color-gold)]/5"
                        : "border-[var(--color-ink-3)] bg-[var(--color-ink-2)]/40",
                      player.isYou && "ring-1 ring-[var(--color-gold)]/30",
                    )}
                  >
                    {player.isReady && (
                      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,78,0.07),transparent_70%)]" />
                    )}
                    <div className="flex items-start gap-3">
                      {/* Avatar placeholder */}
                      <div className="w-10 h-10 border border-[var(--color-gold)]/30 bg-[var(--color-ink-3)] flex items-center justify-center shrink-0 text-[var(--color-gold)]">
                        {CLASS_ICONS[player.characterClass] ?? <Users className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          {player.isHost && (
                            <Crown className="h-3 w-3 text-[var(--color-gold-bright)] shrink-0" />
                          )}
                          <span className="text-mono text-[10px] uppercase tracking-widest text-[var(--color-gold)] truncate">
                            {player.name}
                            {player.isYou && " (You)"}
                          </span>
                        </div>
                        <div className="font-display text-base text-[var(--color-parchment)] truncate">
                          {player.characterName}
                        </div>
                        <div className="text-[10px] italic text-[var(--color-parchment-dim)]">
                          {player.characterRace} · {player.characterClass}
                        </div>
                      </div>
                      <div className="shrink-0">
                        {player.isReady ? (
                          <div className="flex items-center gap-1 text-[10px] text-[var(--color-gold)] font-mono uppercase">
                            <Check className="h-3 w-3" />
                            Ready
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-[10px] text-[var(--color-parchment-dim)] font-mono uppercase">
                            <Clock className="h-3 w-3" />
                            Waiting
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Empty slots */}
                {Array.from({ length: Math.max(0, lobby.maxPlayers - lobby.players.length) }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="p-3 border border-dashed border-[var(--color-ink-3)]/60 bg-[var(--color-ink)]/20 flex items-center gap-3 opacity-40"
                  >
                    <div className="w-10 h-10 border border-[var(--color-ink-3)] flex items-center justify-center">
                      <Users className="h-4 w-4 text-[var(--color-parchment-dim)]" />
                    </div>
                    <span className="text-mono text-[10px] uppercase tracking-widest text-[var(--color-parchment-dim)]">
                      Waiting for adventurer...
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom action bar */}
            <div className="blocky-frame p-4 flex items-center gap-3 shrink-0">
              {/* Ready status indicator */}
              <div className="text-mono text-[11px] uppercase tracking-wider text-[var(--color-parchment-dim)] flex-1">
                {readyCount}/{lobby.players.length} Ready
                {allReady && (
                  <span className="ml-2 text-[var(--color-gold-bright)]">· All Ready!</span>
                )}
              </div>

              {/* Mark Ready button (non-host) */}
              <SoundButton
                variant={you?.isReady ? "ghost" : "secondary"}
                size="sm"
                onClick={handleMarkReady}
                className="shrink-0"
              >
                <Check className="h-3.5 w-3.5" />
                {you?.isReady ? "Unready" : "Mark Ready"}
              </SoundButton>

              {/* Begin Adventure (host only) */}
              {isHost && (
                <SoundButton
                  variant="primary"
                  size="sm"
                  onClick={handleBeginAdventure}
                  disabled={lobby.players.length < 2 || !allReady || isStarting}
                  className="shrink-0"
                >
                  <Swords className="h-3.5 w-3.5" />
                  {isStarting ? "Starting..." : "Begin Adventure"}
                </SoundButton>
              )}
            </div>

            {/* Hint for host */}
            {isHost && !allReady && (
              <p className="text-[10px] italic text-[var(--color-parchment-dim)] text-center -mt-2">
                {lobby.players.length < 2
                  ? "Waiting for at least one more adventurer to join..."
                  : "Waiting for all players to mark Ready before you can begin."}
              </p>
            )}
          </div>

          {/* RIGHT — LOBBY INFO + CHAT */}
          <div className="flex flex-col gap-4 min-h-0">
            {/* Lobby Info */}
            <div className="blocky-frame p-4 shrink-0">
              <div className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-3">
                Table Info
              </div>
              <div className="space-y-2 text-sm">
                <Row label="Type" value={lobby.type} />
                <Row label="Players" value={`${lobby.players.length} / ${lobby.maxPlayers}`} />
                <div className="flex justify-between items-center pt-1">
                  <span className="text-mono text-[10px] uppercase tracking-wider text-[var(--color-parchment-dim)]">
                    Invite Code
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 font-mono text-sm text-[var(--color-gold-bright)] hover:text-[var(--color-gold)] transition-colors"
                  >
                    <span className="tracking-[0.3em]">{inviteCode}</span>
                    {codeCopied ? (
                      <CheckCheck className="h-3.5 w-3.5 text-green-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Chat */}
            <div className="blocky-frame p-4 flex flex-col flex-1 min-h-0">
              <div className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] mb-3 shrink-0">
                Tavern Chatter
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar min-h-0">
                <AnimatePresence initial={false}>
                  {lobby.chat.map((msg) => (
                    <ChatBubble key={msg.id} msg={msg} isYou={msg.playerId === "you"} />
                  ))}
                </AnimatePresence>
                <div ref={chatEndRef} />
              </div>

              {/* Chat input */}
              <div className="flex gap-2 mt-3 shrink-0">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                  placeholder="Say something..."
                  maxLength={120}
                  className="flex-1 bg-[var(--color-ink-2)] border border-[var(--color-ink-3)] text-[var(--color-parchment)] placeholder:text-[var(--color-parchment-dim)] text-xs px-3 py-2 focus:outline-none focus:border-[var(--color-gold)]/50 font-body"
                />
                <button
                  onClick={handleSendChat}
                  disabled={!chatInput.trim()}
                  className="px-3 py-2 bg-[var(--color-gold)]/20 border border-[var(--color-gold)]/40 text-[var(--color-gold)] hover:bg-[var(--color-gold)]/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </ScreenBody>

      {/* Starting overlay */}
      <AnimatePresence>
        {isStarting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-[var(--color-ink)] z-50 flex flex-col items-center justify-center gap-4"
          >
            <Swords className="h-16 w-16 text-[var(--color-gold-bright)] animate-pulse" />
            <p className="font-display text-3xl text-[var(--color-parchment)] tracking-widest">
              The Adventure Begins...
            </p>
            <p className="text-mono text-sm uppercase tracking-[0.3em] text-[var(--color-parchment-dim)]">
              Prepare yourselves, brave souls.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-mono text-[10px] uppercase tracking-wider text-[var(--color-parchment-dim)]">
        {label}
      </span>
      <span className="text-sm text-[var(--color-parchment)]">{value}</span>
    </div>
  );
}

function ChatBubble({ msg, isYou }: { msg: ChatMessage; isYou: boolean }) {
  if (msg.isSystem) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center text-[10px] italic text-[var(--color-parchment-dim)] py-0.5"
      >
        ✦ {msg.text}
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, x: isYou ? 8 : -8 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn("flex flex-col", isYou ? "items-end" : "items-start")}
    >
      <span className="text-[9px] text-mono uppercase tracking-wider text-[var(--color-parchment-dim)] mb-0.5 px-1">
        {msg.playerName}
      </span>
      <div
        className={cn(
          "max-w-[85%] px-3 py-1.5 text-xs font-body",
          isYou
            ? "bg-[var(--color-gold)]/15 border border-[var(--color-gold)]/30 text-[var(--color-parchment)]"
            : "bg-[var(--color-ink-3)] border border-[var(--color-ink-3)] text-[var(--color-parchment-dim)]",
        )}
      >
        {msg.text}
      </div>
    </motion.div>
  );
}

export default function LobbyWaitingRoomPage() {
  return (
    <React.Suspense
      fallback={
        <div className="text-[var(--color-parchment)] p-10 text-center">
          Entering the Waiting Room...
        </div>
      }
    >
      <LobbyWaitingRoom />
    </React.Suspense>
  );
}
