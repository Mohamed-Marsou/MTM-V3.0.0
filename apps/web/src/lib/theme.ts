import { motionOff } from "./motion";

export type Theme = "dark" | "light";
/** "auto" follows the device's light or dark setting. */
export type ThemeChoice = Theme | "auto";

/** The page background of each theme, also used to colour the phone's browser bar. */
export const BROWSER_COLORS: Record<Theme, string> = { dark: "#090a0f", light: "#f9f8fd" };

export const THEME_KEY = "mtm-sky";
/** The first version saved "dark" without being asked, so only its "light" was a real choice. */
export const OLD_THEME_KEY = "mtm-theme";
export const THEME_EVENT = "mtm:theme";
const LIGHT_QUERY = "(prefers-color-scheme: light)";

/**
 * Runs in <head> before the first paint. A saved choice wins (kept on
 * data-sky); otherwise the page follows the device, and keeps following it.
 * Other tabs, and pages restored by the back button, follow too.
 */
export const themeScript = `(function(){var k="${THEME_KEY}",o="${OLD_THEME_KEY}",d=document.documentElement,m=window.matchMedia?matchMedia("${LIGHT_QUERY}"):null;
function sky(v){if(v==="light"||v==="dark")d.setAttribute("data-sky",v);else d.removeAttribute("data-sky")}
function apply(){var t=d.getAttribute("data-sky")||(m&&m.matches?"light":"dark");d.setAttribute("data-theme",t);dispatchEvent(new Event("${THEME_EVENT}"))}
function read(){try{var t=localStorage.getItem(k),old=localStorage.getItem(o);if(old!==null){if(t===null&&old==="light"){t=old;localStorage.setItem(k,t)}localStorage.removeItem(o)}sky(t)}catch(e){}}
read();apply();
if(m&&m.addEventListener)m.addEventListener("change",apply);
addEventListener("storage",function(e){if(e.key===k){sky(e.newValue);apply()}});
addEventListener("pageshow",function(e){if(e.persisted){read();apply()}})})();`;

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function readThemeChoice(): ThemeChoice {
  const sky = document.documentElement.dataset.sky;
  return sky === "light" || sky === "dark" ? sky : "auto";
}

export function subscribeTheme(onChange: () => void): () => void {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

export function syncBrowserColor(theme: Theme): void {
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", BROWSER_COLORS[theme]));
}

export function saveThemeChoice(choice: ThemeChoice): void {
  try {
    if (choice === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Private windows can block storage. The theme still changes for this visit.
  }
}

const deviceTheme = (): Theme => (window.matchMedia(LIGHT_QUERY).matches ? "light" : "dark");

/** Switches theme. The new one spreads out in a circle from `origin` where supported. */
export function setTheme(choice: ThemeChoice, origin?: Element): void {
  const next = choice === "auto" ? deviceTheme() : choice;
  const changes = next !== readTheme();
  const root = document.documentElement;
  // Kept at once: the change on screen may be drawn a moment later.
  saveThemeChoice(choice);
  const apply = () => {
    if (choice === "auto") delete root.dataset.sky;
    else root.dataset.sky = choice;
    root.dataset.theme = next;
    syncBrowserColor(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  if (!changes || !origin || !("startViewTransition" in document) || motionOff()) {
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
