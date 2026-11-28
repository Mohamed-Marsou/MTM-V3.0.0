/** The rules behind the case study's working demos, kept apart so they can be tested. */

/** "47:59:12" for a countdown in seconds. */
export function countdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return [safe / 3600, (safe % 3600) / 60, safe % 60].map((part) => String(Math.floor(part)).padStart(2, "0")).join(":");
}

export const HOLD_SECONDS = 48 * 3600;
export const SEAT_LETTERS = "ABCD";
export const SEAT_ROWS = 3;
export const TAKEN_SEATS: readonly string[] = ["1B", "2C", "3A"];

export const seatNames = () =>
  Array.from({ length: SEAT_ROWS }, (_, row) => [...SEAT_LETTERS].map((letter) => `${row + 1}${letter}`)).flat();

/** The demo allows three bookings, then pauses. */
export const BOOKING_LIMIT = 3;

export function limitText(bookings: number): string {
  if (bookings <= 0) return "No active bookings yet.";
  if (bookings < BOOKING_LIMIT) {
    const left = BOOKING_LIMIT - bookings;
    return `${bookings} active ${bookings === 1 ? "booking" : "bookings"}. ${left} left.`;
  }
  return "Three in a row: booking now pauses for three months.";
}

export type DeskState = "held" | "paid" | "expired";

export interface DeskRow {
  id: string;
  traveller: string;
  place: string;
  state: DeskState;
}

export const DESK_ROWS: DeskRow[] = [
  { id: "a", traveller: "Traveller A", place: "Seat 2B", state: "held" },
  { id: "b", traveller: "Traveller B", place: "Seat 1A", state: "paid" },
  { id: "c", traveller: "Traveller C", place: "Own vehicle", state: "held" },
  { id: "d", traveller: "Traveller D", place: "Seat 3D", state: "expired" },
];

export const markPaid = (rows: DeskRow[], id: string): DeskRow[] =>
  rows.map((row) => (row.id === id && row.state === "held" ? { ...row, state: "paid" } : row));

export const countState = (rows: DeskRow[], state: DeskState) => rows.filter((row) => row.state === state).length;
