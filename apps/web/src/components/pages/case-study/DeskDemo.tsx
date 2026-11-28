"use client";

import { useState } from "react";
import { countState, DESK_ROWS, markPaid, type DeskState } from "@/lib/demos";

const NAMES: Record<DeskState, string> = { held: "Held", paid: "Paid", expired: "Expired" };

/** The owner marks a transfer as paid and the totals follow. */
export default function DeskDemo() {
  const [rows, setRows] = useState(DESK_ROWS);

  return (
    <div className="csDemo csDeskDemo">
      <div className="csCounts" aria-live="polite">
        {(Object.keys(NAMES) as DeskState[]).map((state) => (
          <span key={state}>
            <b>{countState(rows, state)}</b>
            {NAMES[state].toLowerCase()}
          </span>
        ))}
      </div>
      <ul className="csTable">
        {rows.map((row) => (
          <li key={row.id} data-state={row.state}>
            <span>
              <b>{row.traveller}</b>
              <small>{row.place}</small>
            </span>
            <em>{NAMES[row.state]}</em>
            {row.state === "held" && (
              <button type="button" aria-label={`Mark paid: ${row.traveller}`} onClick={() => setRows((current) => markPaid(current, row.id))}>
                Mark paid
              </button>
            )}
          </li>
        ))}
      </ul>
      <small className="csSample">Sample data</small>
    </div>
  );
}
