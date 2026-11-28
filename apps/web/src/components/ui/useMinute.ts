"use client";

import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
  const timer = window.setInterval(onTick, 10000);
  return () => window.clearInterval(timer);
}

/** The current minute, or null while the page is still the built file. */
export function useMinute(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 60000),
    () => null,
  );
}
