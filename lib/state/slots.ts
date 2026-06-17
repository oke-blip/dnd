"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Character } from "@/lib/dnd/types";
import {
  ensureAnonymousSession,
  getSupabaseBrowser,
} from "@/lib/supabase/client";

type SlotMap = Partial<Record<1 | 2 | 3, Character>>;

interface SlotsState {
  slots: SlotMap;
  loading: boolean;
  error: string | null;
  /**
   * Set by `saveSlot()` and cleared by `acknowledgeForge()`. The Save Slots
   * screen uses this to play a "newly forged" highlight on the slot the
   * wizard just filled.
   */
  recentlyForgedSlot: 1 | 2 | 3 | null;

  /**
   * Save a character into a slot.
   *
   * In-memory store and localStorage are updated SYNCHRONOUSLY (via Zustand
   * persist middleware). Cloud sync is fire-and-forget — `saveSlot` resolves
   * immediately so the wizard can redirect to /slots without delay. The Save
   * Slots screen therefore sees the new character on the very first render
   * after navigation.
   */
  saveSlot: (slot: 1 | 2 | 3, character: Character) => Promise<void>;
  deleteSlot: (slot: 1 | 2 | 3) => Promise<void>;

  /**
   * Optional background sync that pulls any cloud-only characters into the
   * local store. Never overwrites freshly-saved local data; cloud rows are
   * merged on top of whatever is currently in memory.
   */
  syncFromCloud: () => Promise<void>;
  acknowledgeForge: () => void;
}

export const useSlotsStore = create<SlotsState>()(
  persist(
    (set, get) => ({
      slots: {},
      loading: false,
      error: null,
      recentlyForgedSlot: null,

      acknowledgeForge: () => set({ recentlyForgedSlot: null }),

      saveSlot: async (slot, character) => {
        // ---- 1. Synchronous in-memory + localStorage update ----
        // Zustand persist middleware writes this to localStorage on the same
        // tick, so when the wizard redirects to /slots immediately after, the
        // store and storage are both already pointing at the new character.
        set({
          slots: { ...get().slots, [slot]: character },
          recentlyForgedSlot: slot,
        });

        // ---- 2. Fire-and-forget cloud upsert ----
        // We deliberately do NOT await this. The UI must never wait on a
        // network round-trip to confirm a save the player just made.
        void cloudUpsertSlot(slot, character).catch((err) => {
          console.warn("[slots] cloud save failed (kept locally):", err);
          set({ error: "Saved locally only — cloud sync failed." });
        });
      },

      deleteSlot: async (slot) => {
        const next: SlotMap = { ...get().slots };
        delete next[slot];
        set({ slots: next });

        void cloudDeleteSlot(slot).catch((err) => {
          console.warn("[slots] cloud delete failed:", err);
        });
      },

      syncFromCloud: async () => {
        const supabase = getSupabaseBrowser();
        if (!supabase) return;
        set({ loading: true, error: null });
        try {
          const profileId = await ensureAnonymousSession();
          if (!profileId) {
            set({ loading: false });
            return;
          }
          const { data, error } = await supabase
            .from("characters")
            .select("slot,data")
            .eq("profile_id", profileId);
          if (error) throw error;
          const rows = (data ?? []) as Array<{
            slot: number;
            data: Character;
          }>;
          const fromCloud: SlotMap = {};
          for (const row of rows) {
            fromCloud[row.slot as 1 | 2 | 3] = row.data;
          }
          // Crucially, the local store wins for any slot we already have in
          // memory. We only pull in slots that don't yet exist locally
          // (e.g. another device wrote a character for this profile).
          set({
            slots: { ...fromCloud, ...get().slots },
            loading: false,
          });
        } catch (err) {
          console.warn("[slots] cloud sync failed:", err);
          set({ loading: false });
        }
      },
    }),
    {
      name: "mm.characters.v1",
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? (undefined as unknown as Storage)
          : localStorage,
      ),
      // Only the slots payload is persisted; loading/error/recentlyForgedSlot
      // are session-scoped and should not survive a reload.
      partialize: (state) => ({ slots: state.slots }),
      version: 1,
    },
  ),
);

// ---------------------------------------------------------------------------
// Cloud helpers — kept separate so the store body stays declarative.
// ---------------------------------------------------------------------------

async function cloudUpsertSlot(slot: 1 | 2 | 3, character: Character) {
  const supabase = getSupabaseBrowser();
  if (!supabase) return;
  const profileId = await ensureAnonymousSession();
  if (!profileId) return;
  const { error } = await supabase.from("characters").upsert(
    {
      id: character.id,
      profile_id: profileId,
      slot,
      data: character,
    },
    { onConflict: "profile_id,slot" },
  );
  if (error) throw error;
}

async function cloudDeleteSlot(slot: 1 | 2 | 3) {
  const supabase = getSupabaseBrowser();
  if (!supabase) return;
  const profileId = await ensureAnonymousSession();
  if (!profileId) return;
  const { error } = await supabase
    .from("characters")
    .delete()
    .eq("profile_id", profileId)
    .eq("slot", slot);
  if (error) throw error;
}
