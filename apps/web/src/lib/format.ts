const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-06-12" becomes "Jun 12, 2026", the same on every machine. */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}

/** "2026-06-12" becomes "Jun 12". */
export function shortDate(iso: string): string {
  return formatDate(iso).replace(/,? \d{4}$/, "");
}

/** The moon on a post card has five phases, for 5 to 9 minute reads. */
export function moonPhase(minutes: number): string {
  return `m${Math.max(5, Math.min(9, Math.round(minutes)))}`;
}

/** "a", "a and b", "a, b and c". */
export function joinWords(words: string[]): string {
  if (words.length < 2) return words[0] ?? "";
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

const COUNTS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** "Five" for 5; larger numbers stay as figures. */
export const countWord = (count: number) => COUNTS[count] ?? String(count);
