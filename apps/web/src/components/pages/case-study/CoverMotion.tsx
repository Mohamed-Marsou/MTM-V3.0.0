"use client";

import { useEffect, useState } from "react";
import { useMotionOff } from "@/components/theme/usePrefs";
import { countdown, HOLD_SECONDS } from "@/lib/demos";

/** The little bus drives the route. With motion off it waits at a stop. */
export function RouteBus() {
  const still = useMotionOff();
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

/** The ticket on the cover keeps counting down, unless motion is off. */
export function TicketClock() {
  const [left, setLeft] = useState(HOLD_SECONDS - 48);
  const still = useMotionOff();
  useEffect(() => {
    if (still) return;
    const timer = window.setInterval(() => setLeft((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [still]);
  return <b>{countdown(left)}</b>;
}
