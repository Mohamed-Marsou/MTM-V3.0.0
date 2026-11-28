"use client";

import { setTheme } from "@/lib/theme";
import { useTheme } from "./useTheme";

export default function SkySwitch() {
  const theme = useTheme();
  return (
    <div className="seg" role="group" aria-label="Theme">
      <button type="button" aria-pressed={theme === "light"} onClick={(event) => setTheme("light", event.currentTarget)}>
        Day
      </button>
      <button type="button" aria-pressed={theme === "dark"} onClick={(event) => setTheme("dark", event.currentTarget)}>
        Night
      </button>
    </div>
  );
}
