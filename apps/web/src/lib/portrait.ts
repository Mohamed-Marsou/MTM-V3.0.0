/** The timing of the About page's skill card. */

/** A new subject every five seconds. */
export const CARD_EVERY_MS = 5000;
/** One change: the flash, the paint across, and the paint leaving. */
export const CARD_TURN_MS = 1500;
/** The card is fully painted by now, so the words can change unseen. */
export const CARD_PAINTED_MS = 880;

export const nextIndex = (current: number | null, count: number) => (current === null ? 0 : (current + 1) % count);
