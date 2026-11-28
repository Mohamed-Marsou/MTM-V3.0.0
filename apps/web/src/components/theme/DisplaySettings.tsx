"use client";

import { switchPreference, type Preference } from "@/lib/prefs";
import SkySwitch from "./SkySwitch";
import { useDeviceReducedMotion, useSwitchedOff } from "./usePrefs";

function Switch({ preference, label, on, off }: { preference: Preference; label: string; on: string; off: string }) {
  const switchedOff = useSwitchedOff(preference);
  return (
    <div className="seg" role="group" aria-label={label}>
      <button type="button" aria-pressed={!switchedOff} onClick={() => switchPreference(preference, false)}>
        {on}
      </button>
      <button type="button" aria-pressed={switchedOff} onClick={() => switchPreference(preference, true)}>
        {off}
      </button>
    </div>
  );
}

/** Sky, motion and pointer, in the footer and on the accessibility page. */
export default function DisplaySettings() {
  const reduced = useDeviceReducedMotion();
  return (
    <>
      <span className="skyLabel">Choose your sky</span>
      <SkySwitch />
      <span className="skyLabel">Motion</span>
      {reduced ? (
        <p className="settingNote">Off, as your device asks.</p>
      ) : (
        <Switch preference="motion" label="Motion" on="Playing" off="Paused" />
      )}
      {/* Only a mouse or pen has a pointer to choose. */}
      <div className="pointerSetting">
        <span className="skyLabel">Pointer</span>
        <Switch preference="pointer" label="Pointer" on="Sun" off="System" />
      </div>
    </>
  );
}
