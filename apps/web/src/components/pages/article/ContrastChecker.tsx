"use client";

import type { ArticleBlock } from "@mtm/shared";
import { useState, type CSSProperties } from "react";
import { contrastRatio, LEVELS, ratioText } from "@/lib/contrast";

type Block = Extract<ArticleBlock, { type: "contrast" }>;

/** Pick two colours and see whether they pass. */
export default function ContrastChecker({ sample, presets, caption }: Omit<Block, "type">) {
  const [colors, setColors] = useState({ text: presets[0].text, background: presets[0].background });
  const ratio = contrastRatio(colors.text, colors.background);

  const swatch = (key: "text" | "background", label: string) => (
    <label>
      {label}
      <span className="arSwatch" style={{ "--swatch": colors[key] } as CSSProperties}>
        <input type="color" value={colors[key]} onChange={(event) => setColors((current) => ({ ...current, [key]: event.target.value }))} />
      </span>
    </label>
  );

  return (
    <figure className="arFigure arChecker">
      <div className="arSample" style={{ "--pickFg": colors.text, "--pickBg": colors.background } as CSSProperties}>
        <b className="disp">{sample.heading}</b>
        <span>{sample.body}</span>
      </div>
      <div className="arControls">
        {swatch("text", "Text")}
        {swatch("background", "Background")}
        <div className="seg" role="group" aria-label="Examples">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={preset.text === colors.text && preset.background === colors.background}
              onClick={() => setColors({ text: preset.text, background: preset.background })}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <div className="arResult" aria-live="polite">
        <p>
          <b className="disp">{ratioText(ratio)}</b>
          <span>to 1</span>
        </p>
        <ul>
          {LEVELS.map((level) => {
            const passes = ratio >= level.need;
            return (
              <li key={level.label} className={passes ? undefined : "no"}>
                <i aria-hidden="true" />
                {level.label}
                <span>{passes ? "Passes" : "Fails"}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
