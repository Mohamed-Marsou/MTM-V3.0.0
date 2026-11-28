"use client";

import { setTheme, type ThemeChoice } from "@/lib/theme";
import { useThemeChoice } from "./useTheme";

const SKIES: { id: ThemeChoice; label: string }[] = [
  { id: "light", label: "Day" },
  { id: "dark", label: "Night" },
  { id: "auto", label: "Auto" },
];

export default function SkySwitch() {
  const choice = useThemeChoice();
  return (
    <div className="seg" role="group" aria-label="Theme">
      {SKIES.map((sky) => (
        <button key={sky.id} type="button" aria-pressed={choice === sky.id} onClick={(event) => setTheme(sky.id, event.currentTarget)}>
          {sky.label}
        </button>
      ))}
    </div>
  );
}
