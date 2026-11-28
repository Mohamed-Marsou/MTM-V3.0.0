"use client";

import { useEffect, useState } from "react";
import { countdown, HOLD_SECONDS, seatNames, TAKEN_SEATS } from "@/lib/demos";

const VEHICLE = "vehicle";

const placeName = (choice: string) => (choice === VEHICLE ? "Your spot" : `Seat ${choice}`);

/** Pick a seat and hold it while the 48 hour clock runs. */
export default function SeatDemo() {
  const [choice, setChoice] = useState<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [released, setReleased] = useState<string | null>(null);
  const [left, setLeft] = useState(HOLD_SECONDS);

  useEffect(() => {
    if (!held) return;
    const timer = window.setInterval(() => setLeft((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [held]);

  const select = (next: string) => {
    if (held) return;
    setReleased(null);
    setChoice((current) => (current === next ? null : next));
  };

  const toggleHold = () => {
    if (held) {
      setReleased(held);
      setHeld(null);
      return;
    }
    setLeft(HOLD_SECONDS);
    setHeld(choice);
  };

  const message = held
    ? `${placeName(held)} is held. Pay by bank transfer before the time runs out.`
    : released
      ? `${placeName(released)} is free again.`
      : !choice
        ? "Pick a free seat."
        : choice === VEHICLE
          ? "Own-vehicle spot selected."
          : `Seat ${choice} selected.`;

  return (
    <div className="csDemo csSeatDemo">
      <div className="csBusTop">
        <span className="csDriver">Front</span>
        <div className="csSeats" role="group" aria-label="Seats on the bus">
          {seatNames().map((name) => {
            const taken = TAKEN_SEATS.includes(name);
            return (
              <button
                key={name}
                type="button"
                className={`csSeat${taken ? " taken" : ""}${held === name ? " held" : ""}`}
                aria-label={`Seat ${name}, ${taken ? "taken" : held === name ? "held" : "free"}`}
                aria-pressed={taken ? undefined : choice === name}
                disabled={taken || Boolean(held)}
                onClick={() => select(name)}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>
      <button type="button" className="csVehicle" aria-pressed={choice === VEHICLE} disabled={Boolean(held)} onClick={() => select(VEHICLE)}>
        Join in my own vehicle
      </button>
      <div className="csHoldBar">
        <p aria-live="polite">{message}</p>
        {held && <b className="csCount">{countdown(left)}</b>}
        <button type="button" className="btn compact" disabled={!choice && !held} onClick={toggleHold}>
          {held ? "Release it" : "Hold for 48 hours"}
        </button>
      </div>
    </div>
  );
}
