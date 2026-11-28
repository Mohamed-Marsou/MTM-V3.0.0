/**
 * Two choices the visitor can make about the page, kept in their browser:
 * motion (paused or playing) and the pointer (the site's sun, or the device's own).
 * Each shows on <html> as an attribute, which the styles and scripts read.
 */
import { REDUCE_QUERY } from "./motion";

export const MOTION_KEY = "mtm-motion";
export const POINTER_KEY = "mtm-pointer";
export const PREFS_EVENT = "mtm:prefs";

/** The saved value and the <html> attribute of each choice. Anything else means "on". */
const CHOICES = {
  motion: { key: MOTION_KEY, attribute: "data-motion", off: "paused" },
  pointer: { key: POINTER_KEY, attribute: "data-pointer", off: "system" },
} as const;

export type Preference = keyof typeof CHOICES;

/** The device settings under which the site's own pointer always steps aside. */
export const PLAIN_POINTER_QUERY = "(forced-colors: active), (prefers-contrast: more)";

/**
 * Runs in <head> before the first paint, so a paused page never starts moving.
 * Other tabs, and pages restored by the back button, follow.
 */
export const prefsScript = `(function(c){var d=document.documentElement;
function apply(i,v){var on=v===i[2];if(on===(d.getAttribute(i[1])===i[2]))return;if(on)d.setAttribute(i[1],i[2]);else d.removeAttribute(i[1]);dispatchEvent(new Event("${PREFS_EVENT}"))}
function read(){c.forEach(function(i){try{apply(i,localStorage.getItem(i[0]))}catch(e){}})}
read();
addEventListener("storage",function(e){c.forEach(function(i){if(e.key===i[0])apply(i,e.newValue)})});
addEventListener("pageshow",function(e){if(e.persisted)read()})})(${JSON.stringify(Object.values(CHOICES).map(({ key, attribute, off }) => [key, attribute, off]))});`;

export function isSwitchedOff(preference: Preference): boolean {
  const { attribute, off } = CHOICES[preference];
  return document.documentElement.getAttribute(attribute) === off;
}

export function switchPreference(preference: Preference, off: boolean): void {
  const choice = CHOICES[preference];
  const root = document.documentElement;
  if (off) root.setAttribute(choice.attribute, choice.off);
  else root.removeAttribute(choice.attribute);
  try {
    if (off) localStorage.setItem(choice.key, choice.off);
    else localStorage.removeItem(choice.key);
  } catch {
    // Private windows can block storage. The choice still holds for this visit.
  }
  window.dispatchEvent(new Event(PREFS_EVENT));
}

/** Calls back when a choice changes, or when the device changes its motion setting. */
export function subscribePrefs(onChange: () => void): () => void {
  const reduce = window.matchMedia(REDUCE_QUERY);
  window.addEventListener(PREFS_EVENT, onChange);
  reduce.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(PREFS_EVENT, onChange);
    reduce.removeEventListener("change", onChange);
  };
}
