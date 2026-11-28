"use client";

import { useSyncExternalStore } from "react";
import { deviceReducesMotion, motionOff } from "@/lib/motion";
import { isSwitchedOff, subscribePrefs, type Preference } from "@/lib/prefs";

const no = () => false;

/** True once the visitor has switched this off. */
export function useSwitchedOff(preference: Preference): boolean {
  return useSyncExternalStore(subscribePrefs, () => isSwitchedOff(preference), no);
}

/** True while the device itself asks for less motion. */
export function useDeviceReducedMotion(): boolean {
  return useSyncExternalStore(subscribePrefs, deviceReducesMotion, no);
}

/** True while anything asks the page to hold still. Redraws when that changes. */
export function useMotionOff(): boolean {
  return useSyncExternalStore(subscribePrefs, motionOff, no);
}
