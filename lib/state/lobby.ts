/**
 * Local lobby state for Phase 1 (no backend).
 * Simulates a real waiting room with mock players joining over time.
 */

export interface LobbyPlayer {
  id: string;
  name: string;
  characterName: string;
  characterClass: string;
  characterRace: string;
  isHost: boolean;
  isReady: boolean;
  isYou: boolean;
  joinedAt: number;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  text: string;
  timestamp: number;
  isSystem: boolean;
}

export interface LobbyState {
  id: string;
  name: string;
  maxPlayers: number;
  type: "Campaign" | "One-Shot" | "Skirmish";
  players: LobbyPlayer[];
  chat: ChatMessage[];
  startedAt: number | null;
}

// Mock NPC players that will "join" the lobby over time
const MOCK_NPCS: Omit<LobbyPlayer, "id" | "joinedAt">[] = [
  {
    name: "GrimReaper42",
    characterName: "Zara Shadowbane",
    characterClass: "Rogue",
    characterRace: "Half-Elf",
    isHost: false,
    isReady: false,
    isYou: false,
  },
  {
    name: "DragonSlayer99",
    characterName: "Thorin Ironforge",
    characterClass: "Fighter",
    characterRace: "Dwarf",
    isHost: false,
    isReady: false,
    isYou: false,
  },
  {
    name: "MysticWitch",
    characterName: "Seraphina Vale",
    characterClass: "Wizard",
    characterRace: "Elf",
    isHost: false,
    isReady: false,
    isYou: false,
  },
];

const NPC_CHAT_LINES = [
  "Ready when you are!",
  "Let's get this adventure started! ⚔️",
  "Did someone say dragon? I'm in.",
  "I brought extra healing potions. No need to thank me.",
  "First time in a dungeon. This'll be fun, right? 😅",
  "My character has a great backstory. Ask me later.",
  "Is the DM going easy on us tonight?",
];

export function createLobbyState(
  lobbyId: string,
  isHost: boolean,
  lobbyName: string,
  yourName: string,
  characterName: string,
  characterClass: string,
  characterRace: string,
): LobbyState {
  const you: LobbyPlayer = {
    id: "you",
    name: yourName || "You",
    characterName: characterName || "Unknown Hero",
    characterClass: characterClass || "Adventurer",
    characterRace: characterRace || "Human",
    isHost,
    isReady: false,
    isYou: true,
    joinedAt: Date.now(),
  };

  const systemMsg: ChatMessage = {
    id: "sys-1",
    playerId: "system",
    playerName: "Tavern Keeper",
    text: isHost
      ? `${yourName} has opened a new table. Waiting for adventurers...`
      : `${yourName} has joined the table.`,
    timestamp: Date.now(),
    isSystem: true,
  };

  return {
    id: lobbyId,
    name: lobbyName || "The Adventure Begins",
    maxPlayers: 4,
    type: "Campaign",
    players: [you],
    chat: [systemMsg],
    startedAt: null,
  };
}

export function addMockPlayer(
  state: LobbyState,
  npcIndex: number,
): LobbyState {
  if (npcIndex >= MOCK_NPCS.length) return state;
  const npc = MOCK_NPCS[npcIndex];
  const player: LobbyPlayer = {
    ...npc,
    id: `npc-${npcIndex}`,
    joinedAt: Date.now(),
  };
  const joinMsg: ChatMessage = {
    id: `sys-join-${npcIndex}`,
    playerId: "system",
    playerName: "Tavern Keeper",
    text: `${npc.name} has pulled up a chair.`,
    timestamp: Date.now() + 10,
    isSystem: true,
  };
  return {
    ...state,
    players: [...state.players, player],
    chat: [...state.chat, joinMsg],
  };
}

export function makeNpcReady(state: LobbyState, npcId: string): LobbyState {
  const player = state.players.find((p) => p.id === npcId);
  if (!player) return state;
  const chatMsg: ChatMessage = {
    id: `chat-ready-${npcId}`,
    playerId: npcId,
    playerName: player.name,
    text: NPC_CHAT_LINES[Math.floor(Math.random() * NPC_CHAT_LINES.length)],
    timestamp: Date.now(),
    isSystem: false,
  };
  return {
    ...state,
    players: state.players.map((p) =>
      p.id === npcId ? { ...p, isReady: true } : p,
    ),
    chat: [...state.chat, chatMsg],
  };
}
