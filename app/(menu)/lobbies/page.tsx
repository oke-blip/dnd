"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Plus, Shield, Swords, Sparkles, LogIn } from "lucide-react";
import { PageHeader } from "@/components/menu/page-header";
import { AmbienceLayer } from "@/components/menu/ambience-layer";
import { SoundButton } from "@/components/sound-button";
import {
  Screen,
  ScreenHeader,
  ScreenBody,
} from "@/components/ui/screen";
import { cn } from "@/lib/utils";

// Mock Data for Lobbies (Phase 1)
const MOCK_LOBBIES = [
  {
    id: "lobby-1",
    name: "The Prancing Pony",
    host: "DungeonMaster99",
    players: 3,
    maxPlayers: 4,
    status: "Waiting",
    type: "Campaign",
  },
  {
    id: "lobby-2",
    name: "Caverns of Despair",
    host: "GrimReaper",
    players: 4,
    maxPlayers: 4,
    status: "Full",
    type: "One-Shot",
  },
  {
    id: "lobby-3",
    name: "Goblin Ambush",
    host: "RookieRanger",
    players: 1,
    maxPlayers: 5,
    status: "Waiting",
    type: "Skirmish",
  },
];

function LobbiesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slot = searchParams.get("slot") || "1"; // Default to slot 1 if not provided
  
  const [selectedLobby, setSelectedLobby] = React.useState<string | null>(null);
  const [isCreating, setIsCreating] = React.useState(false);

  const handleJoin = (lobbyId: string) => {
    // Go to waiting room first — not directly to game
    router.push(`/lobbies/${lobbyId}?slot=${slot}`);
  };

  const handleCreate = () => {
    // Create a new lobby and enter as host into the waiting room
    const newLobbyId = `lobby-${Date.now()}`;
    router.push(`/lobbies/${newLobbyId}?slot=${slot}&host=true&name=My+Adventure`);
  };

  return (
    <Screen>
        <AmbienceLayer track="tavern" />
        <ScreenHeader>
          <PageHeader
            title="The Rusty Tankard"
            subtitle="Gather your party. The adventure begins at the tavern table."
            backHref="/slots"
          />
        </ScreenHeader>

        <ScreenBody>
          <div className="h-full max-w-5xl mx-auto px-6 py-4 flex flex-col md:flex-row gap-6">
            
            {/* LOBBY LIST */}
            <div className="flex-1 flex flex-col min-h-0 blocky-frame p-4 relative">
              <div className="flex items-center justify-between border-b border-[var(--color-gold)]/30 pb-2 mb-4 shrink-0">
                <span className="text-mono text-[10px] uppercase tracking-[0.25em] text-[var(--color-gold)] flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Active Tables
                </span>
                <SoundButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCreating(true)}
                  className="text-[10px] uppercase tracking-widest"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Host Table
                </SoundButton>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {MOCK_LOBBIES.map((lobby, i) => {
                  const isFull = lobby.players >= lobby.maxPlayers;
                  const isSelected = selectedLobby === lobby.id;

                  return (
                    <motion.div
                      key={lobby.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={() => !isFull && setSelectedLobby(lobby.id)}
                      className={cn(
                        "p-3 border border-[var(--color-ink-3)] bg-[var(--color-ink-2)]/50 transition-all cursor-pointer relative overflow-hidden group",
                        !isFull && "hover:border-[var(--color-gold)]/50",
                        isSelected && "border-[var(--color-gold-bright)] bg-[var(--color-gold)]/5",
                        isFull && "opacity-60 cursor-not-allowed grayscale"
                      )}
                    >
                      {isSelected && (
                        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(201,162,78,0.1),transparent_70%)]" />
                      )}
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          {lobby.type === "Campaign" ? (
                            <Shield className="h-4 w-4 text-[var(--color-gold)]" />
                          ) : (
                            <Swords className="h-4 w-4 text-[var(--color-blood)]" />
                          )}
                          <h3 className="font-display text-lg text-[var(--color-parchment)] group-hover:text-[var(--color-parchment-bright)] transition-colors">
                            {lobby.name}
                          </h3>
                        </div>
                        <div className="text-mono text-[10px] uppercase text-[var(--color-parchment-dim)]">
                          {lobby.players}/{lobby.maxPlayers}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-xs text-[var(--color-parchment-dim)] font-body italic">
                        <span>Host: {lobby.host}</span>
                        <span className={cn(isFull && "text-[var(--color-blood-bright)]")}>
                          {isFull ? "Table Full" : lobby.status}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* LOBBY DETAILS / ACTIONS */}
            <div className="w-full md:w-80 flex flex-col shrink-0 gap-4">
              <div className="blocky-frame p-4 flex-1 flex flex-col items-center justify-center text-center">
                <AnimatePresence mode="wait">
                  {isCreating ? (
                    <motion.div
                      key="creating"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center w-full"
                    >
                      <Sparkles className="h-10 w-10 text-[var(--color-gold-bright)] mb-4 candle-glow" />
                      <h2 className="font-display text-xl text-[var(--color-parchment)] mb-2">
                        Host a New Game
                      </h2>
                      <p className="text-sm text-[var(--color-parchment-dim)] italic mb-6">
                        Gather your friends and start a new campaign from scratch.
                      </p>
                      <div className="w-full space-y-3">
                        <SoundButton
                          variant="primary"
                          className="w-full"
                          onClick={handleCreate}
                        >
                          Start Hosting
                        </SoundButton>
                        <SoundButton
                          variant="ghost"
                          className="w-full"
                          onClick={() => setIsCreating(false)}
                        >
                          Cancel
                        </SoundButton>
                      </div>
                    </motion.div>
                  ) : selectedLobby ? (
                    <motion.div
                      key="joining"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center w-full"
                    >
                      <LogIn className="h-10 w-10 text-[var(--color-gold)] mb-4" />
                      <h2 className="font-display text-xl text-[var(--color-parchment)] mb-2">
                        Join the Table
                      </h2>
                      <p className="text-sm text-[var(--color-parchment-dim)] italic mb-6">
                        Grab a chair and prepare your character sheet. The adventure awaits.
                      </p>
                      <SoundButton
                        variant="primary"
                        className="w-full"
                        onClick={() => handleJoin(selectedLobby)}
                      >
                        Enter Lobby
                      </SoundButton>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center opacity-60"
                    >
                      <Users className="h-12 w-12 text-[var(--color-parchment-dim)] mb-4" />
                      <p className="font-display text-lg tracking-widest text-[var(--color-parchment-dim)]">
                        Select a Table
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

          </div>
        </ScreenBody>
      </Screen>
  );
}

export default function LobbiesPage() {
  return (
    <React.Suspense fallback={<div className="text-[var(--color-parchment)] p-10 text-center">Entering the Tavern...</div>}>
      <LobbiesPageContent />
    </React.Suspense>
  );
}
