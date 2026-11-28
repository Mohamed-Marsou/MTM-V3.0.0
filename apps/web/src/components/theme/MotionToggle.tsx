"use client";

import Icon from "@/components/ui/Icon";
import { switchPreference } from "@/lib/prefs";
import { useDeviceReducedMotion, useSwitchedOff } from "./usePrefs";

/**
 * Stops everything that moves by itself, and remembers it. Hidden when the device
 * already asks for less motion, because nothing is moving then.
 */
export default function MotionToggle() {
  const paused = useSwitchedOff("motion");
  const reduced = useDeviceReducedMotion();
  if (reduced) return null;
  const label = paused ? "Play motion" : "Pause motion";

  return (
    <button type="button" className="round motionBtn" aria-label={label} title={label} onClick={() => switchPreference("motion", !paused)}>
      <Icon key={label} name={paused ? "play" : "pause"} />
    </button>
  );
}
