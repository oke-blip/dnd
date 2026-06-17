"use client";

import * as React from "react";
import {
  usePersistHydrated,
  type PersistStoreApi,
} from "@/lib/hooks/use-persist-hydrated";

export function PersistHydrationGate({
  store,
  children,
  fallback = null,
}: {
  store: PersistStoreApi;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const hydrated = usePersistHydrated(store);
  if (!hydrated) return <>{fallback}</>;
  return <>{children}</>;
}
