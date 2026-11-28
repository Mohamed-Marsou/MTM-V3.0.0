"use client";

import { useSyncExternalStore } from "react";
import { readTheme, readThemeChoice, subscribeTheme, type Theme, type ThemeChoice } from "@/lib/theme";

export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, readTheme, () => "dark");
}

/** What the visitor picked: day, night, or whatever the device says. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribeTheme, readThemeChoice, () => "auto");
}
