/**
 * Light protection against automated sending from a static page: nobody writes a
 * message in under three seconds, or sends many in a few minutes. The API must
 * still enforce its own limits.
 */
export const MIN_FILL_MS = 3000;
export const MAX_SENDS = 3;
export const SEND_WINDOW_MS = 10 * 60 * 1000;
const STORE_KEY = "mtm-sends";

export const tooFast = (openedAt: number, now: number) => now - openedAt < MIN_FILL_MS;

type Store = Pick<Storage, "getItem" | "setItem">;

function recentSends(store: Store, now: number): number[] {
  try {
    const saved: unknown = JSON.parse(store.getItem(STORE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((time): time is number => typeof time === "number" && now - time < SEND_WINDOW_MS) : [];
  } catch {
    return [];
  }
}

/** Records a send and says whether it is allowed. Blocked storage allows it. */
export function allowSend(store: Store | null, now: number): boolean {
  if (!store) return true;
  const sends = recentSends(store, now);
  if (sends.length >= MAX_SENDS) return false;
  try {
    store.setItem(STORE_KEY, JSON.stringify([...sends, now]));
  } catch {
    // Storage can be full or blocked; the send still goes ahead.
  }
  return true;
}

export function sessionStore(): Store | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}
