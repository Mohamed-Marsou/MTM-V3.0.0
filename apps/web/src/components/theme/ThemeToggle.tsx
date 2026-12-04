"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Icon from "@/components/ui/Icon";
import { setTheme, syncBrowserColor } from "@/lib/theme";
import { useTheme } from "./useTheme";

export default function ThemeToggle() {
  const theme = useTheme();
  const pathname = usePathname();
  const next = theme === "dark" ? "light" : "dark";

  // A new page brings fresh meta tags, so colour the browser bar again.
  useEffect(() => {
    syncBrowserColor(theme);
  }, [theme, pathname]);

  return (
    <button
      type="button"
      className="round themeBtn"
      aria-label={next === "light" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(event) => setTheme(next, event.currentTarget)}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );
}
