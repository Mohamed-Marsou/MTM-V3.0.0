"use client";

import { useState } from "react";

const VIEWS = {
  visitor: { button: "A visitor sees", note: "Watermarked preview, safe to show anyone.", label: "Sample picture with a watermark" },
  buyer: { button: "A buyer downloads", note: "The clean original, sent through a signed download link.", label: "Sample picture without a watermark" },
} as const;

type View = keyof typeof VIEWS;

/** The same drawn picture, with and without its watermark. */
export default function PhotoDemo() {
  const [view, setView] = useState<View>("visitor");

  return (
    <div className="csDemo csPhotoDemo">
      <div className="seg" role="group" aria-label="Who is looking">
        {(Object.keys(VIEWS) as View[]).map((key) => (
          <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
            {VIEWS[key].button}
          </button>
        ))}
      </div>
      <div className="csShot" data-view={view} role="img" aria-label={VIEWS[view].label}>
        <span className="csSun" />
        <span className="csDune d1x" />
        <span className="csDune d2x" />
        <span className="csDune d3x" />
        <span className="csMark" aria-hidden="true">
          {"THEO HARTLEY · PREVIEW · ".repeat(5)}
        </span>
        <span className="csPlace">Illustration</span>
      </div>
      <p aria-live="polite">{VIEWS[view].note}</p>
    </div>
  );
}
