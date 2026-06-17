"use client";

import * as React from "react";

export interface PersistStoreApi {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
  };
}

/**
 * Waits for a Zustand persist store to finish reading localStorage.
 * Prevents SSR/client HTML mismatches on persisted game state.
 */
export function usePersistHydrated(store: PersistStoreApi): boolean {
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    if (store.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return store.persist.onFinishHydration(() => setHydrated(true));
  }, [store]);

  return hydrated;
}
