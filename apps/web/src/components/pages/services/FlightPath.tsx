"use client";

import type { ServicesContent } from "@mtm/shared";
import { useState, type CSSProperties, type KeyboardEvent } from "react";

/** Where each stop sits on the drawn path, in percent. */
const PLACES = [
  { x: "6%", y: "70%" },
  { x: "36%", y: "30%" },
  { x: "64%", y: "62%" },
  { x: "94%", y: "24%" },
];

/** The four stops of a project as tabs, with a comet that flies between them. */
export default function FlightPath({ stops }: { stops: ServicesContent["stops"] }) {
  const [current, setCurrent] = useState(0);
  const stop = stops[current];
  const place = (index: number) => PLACES[index] ?? { x: `${6 + (88 * index) / Math.max(1, stops.length - 1)}%`, y: "50%" };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + stops.length) % stops.length;
    setCurrent(next);
    document.getElementById(`stop-${next}`)?.focus();
  };

  return (
    <div className="svFlight panel reveal">
      <div className="svMap">
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M60 210C180 210 240 90 360 90S520 186 640 186S820 72 940 72" />
        </svg>
        <span className="svComet" aria-hidden="true" style={{ "--cx": place(current).x, "--cy": place(current).y } as CSSProperties} />
        <div role="tablist" aria-label="Project stops">
          {stops.map((item, index) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              id={`stop-${index}`}
              aria-controls="stop-panel"
              aria-selected={index === current}
              tabIndex={index === current ? 0 : -1}
              className="svStop"
              style={{ "--x": place(index).x, "--y": place(index).y } as CSSProperties}
              onClick={() => setCurrent(index)}
              onKeyDown={onKeyDown}
            >
              <span aria-hidden="true" />
              {item.title}
            </button>
          ))}
        </div>
      </div>
      <div className="svDetail" id="stop-panel" role="tabpanel" aria-labelledby={`stop-${current}`}>
        <div key={`text-${current}`}>
          <h3 className="disp">{stop.title}</h3>
          <p>{stop.text}</p>
        </div>
        <div key={`gift-${current}`} className="svTicket">
          <small>You receive</small>
          <b className="disp">{stop.receive}</b>
        </div>
      </div>
    </div>
  );
}
