"use client";

import { useState } from "react";
import { BOOKING_LIMIT, limitText } from "@/lib/demos";

/** Three bookings fill up, then booking pauses. */
export default function LimitDemo() {
  const [bookings, setBookings] = useState(0);
  const paused = bookings >= BOOKING_LIMIT;

  return (
    <div className={paused ? "csDemo csLimitDemo paused" : "csDemo csLimitDemo"}>
      <div className="csSlots" aria-hidden="true">
        {Array.from({ length: BOOKING_LIMIT }, (_, index) => (
          <span key={index} className={index < bookings ? "full" : undefined}>
            <small>Trip {index + 1}</small>
          </span>
        ))}
      </div>
      <p aria-live="polite">{limitText(bookings)}</p>
      <div className="csRowBtns">
        <button type="button" className="btn compact" disabled={paused} onClick={() => setBookings((value) => value + 1)}>
          Book a trip
        </button>
        <button type="button" className="btn ghost compact" onClick={() => setBookings(0)}>
          Start over
        </button>
      </div>
    </div>
  );
}
