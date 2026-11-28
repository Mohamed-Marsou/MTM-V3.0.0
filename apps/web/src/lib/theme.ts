import { prefersReducedMotion } from "./motion";

export type Theme = "dark" | "light";

export const DEFAULT_THEME: Theme = "dark";

/** The page background of each theme, also used to colour the phone's browser bar. */
export const BROWSER_COLORS: Record<Theme, string> = { dark: "#090a0f", light: "#f9f8fd" };

export const THEME_KEY = "mtm-theme";
export const THEME_EVENT = "mtm:theme";

/**
 * Runs in <head> before the first paint. The saved theme wins; a first visit gets
 * dark and saves it. Other tabs, and pages restored by the back button, follow.
 */
export const themeScript = `(function(){var k="${THEME_KEY}",d=document.documentElement;
function read(){try{var t=localStorage.getItem(k);if(t==="light"||t==="dark")return t;localStorage.setItem(k,"${DEFAULT_THEME}")}catch(e){}return null}
function apply(t){if(t&&d.getAttribute("data-theme")!==t){d.setAttribute("data-theme",t);dispatchEvent(new Event("${THEME_EVENT}"))}}
var first=read();if(first)d.setAttribute("data-theme",first);
addEventListener("storage",function(e){if(e.key===k&&(e.newValue==="light"||e.newValue==="dark"))apply(e.newValue)});
addEventListener("pageshow",function(e){if(e.persisted)apply(read())})})();`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function subscribeTheme(onChange: () => void): () => void {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

export function syncBrowserColor(theme: Theme): void {
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", BROWSER_COLORS[theme]));
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private windows can block storage. The theme still changes for this visit.
  }
}

/** Switches theme. The new one spreads out in a circle from `origin` where supported. */
export function setTheme(next: Theme, origin?: Element): void {
  if (next === readTheme()) return;
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = next;
    syncBrowserColor(next);
    saveTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  if (!origin || !("startViewTransition" in document) || prefersReducedMotion()) {
    apply();
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty("--vx", `${x}px`);
  root.style.setProperty("--vy", `${y}px`);
  root.style.setProperty("--vr", `${radius}px`);
  document.startViewTransition(apply);
}
