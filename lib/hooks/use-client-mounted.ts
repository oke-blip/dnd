"use client";

import * as React from "react";

/** True only after the component has mounted on the client. */
export function useClientMounted(): boolean {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  return mounted;
}
