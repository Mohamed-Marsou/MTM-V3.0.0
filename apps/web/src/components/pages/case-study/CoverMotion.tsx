"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { countdown, HOLD_SECONDS } from "@/lib/demos";

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The little bus drives the route. With reduced motion it waits at a stop. */
export function RouteBus() {
  const still = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  return (
    <g className="csBus" transform={still ? "translate(130 30)" : undefined}>
      <rect x="-11" y="-9" width="22" height="14" />
      <rect className="csWin" x="-8" y="-6" width="5" height="5" />
      <rect className="csWin" x="-1" y="-6" width="5" height="5" />
      <circle cx="-6" cy="6" r="3" />
      <circle cx="6" cy="6" r="3" />
      {!still && (
        <animateMotion dur="9s" repeatCount="indefinite">
          <mpath href="#csRoutePath" />
        </animateMotion>
      )}
    </g>
  );
}

/** The ticket on the cover keeps counting down. */
export function TicketClock() {
  const [left, setLeft] = useState(HOLD_SECONDS - 48);
  useEffect(() => {
    const timer = window.setInterval(() => setLeft((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <b>{countdown(left)}</b>;
}
