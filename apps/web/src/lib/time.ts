/** Clock arithmetic for the pages that show Morocco's time. */

const clockIn = (zone: string | undefined) =>
  new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: zone,
  });

export interface ClockTime {
  hour: number;
  minute: number;
  /** Minutes since 1970 on that wall clock, for comparing two places. */
  wall: number;
}

/** The time on a wall clock in `zone`, or on the visitor's own when empty. */
export function timeIn(zone: string | undefined, now: Date = new Date()): ClockTime {
  const parts = Object.fromEntries(
    clockIn(zone)
      .formatToParts(now)
      .map((part) => [part.type, Number(part.value)]),
  );
  const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) / 60000;
  return { hour: parts.hour, minute: parts.minute, wall };
}

export const clockText = ({ hour, minute }: Pick<ClockTime, "hour" | "minute">) =>
  `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

export const isNight = (hour: number) => hour < 6 || hour >= 18;

/** Where the sun sits on a 24 hour dial of radius 84 around (100, 100): noon at the top. */
export function dialPoint(hour: number, minute: number): { x: number; y: number } {
  const angle = ((hour + minute / 60 - 12) / 24) * Math.PI * 2;
  const round = (value: number) => Math.round(value * 10) / 10;
  return { x: round(100 + 84 * Math.sin(angle)), y: round(100 - 84 * Math.cos(angle)) };
}

export function dayStatus(hour: number): string {
  if (hour >= 23 || hour < 7) return "It is night in Morocco. I'm probably asleep.";
  if (hour < 12) return "It is morning in Morocco.";
  if (hour < 18) return "It is afternoon in Morocco.";
  return "It is evening in Morocco.";
}

function duration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [hours && `${hours} ${hours === 1 ? "hour" : "hours"}`, rest && `${rest} minutes`].filter(Boolean);
  return parts.join(" ");
}

/** "I'm 1 hour ahead of you right now." */
export function clockGap(mine: number, yours: number): string {
  const gap = mine - yours;
  if (gap === 0) return "We share the same clock right now.";
  return `I'm ${duration(Math.abs(gap))} ${gap > 0 ? "ahead of" : "behind"} you right now.`;
}
