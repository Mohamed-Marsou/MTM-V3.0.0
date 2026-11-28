import { motionOff } from "./motion";

/** Resolves once the page can be seen: another app may have covered it. */
const seen = () =>
  new Promise<void>((resolve) => {
    if (!document.hidden) return resolve();
    const check = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", check);
      resolve();
    };
    document.addEventListener("visibilitychange", check);
  });

/**
 * Time for an animation to be watched. It starts counting when the page is in
 * view, and takes no time while motion is off.
 */
export async function pause(ms: number): Promise<void> {
  await seen();
  await new Promise<void>((resolve) => window.setTimeout(resolve, motionOff() ? 0 : ms));
}
