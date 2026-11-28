"use client";

import { useState, type CSSProperties } from "react";
import CraftIcon from "@/components/pages/about/CraftIcon";
import { crafts, families, type FamilyId } from "@/content/about";

/**
 * Everything MTM works with, laid out like a table of elements. Point at a tile,
 * or tap it, and it is shown large; a family button lights up its own tiles.
 */
export default function CraftTable() {
  const [picked, setPicked] = useState(0);
  const [family, setFamily] = useState<FamilyId | null>(null);
  const craft = crafts[picked];
  const colorOf = (id: FamilyId) => families.find((item) => item.id === id)!.color;
  const nameOf = (id: FamilyId) => families.find((item) => item.id === id)!.label;

  const chooseFamily = (id: FamilyId) => {
    const next = family === id ? null : id;
    setFamily(next);
    if (next) setPicked(crafts.findIndex((item) => item.family === next));
  };

  return (
    <div className="crafts reveal">
      <div className="craftFamilies" role="group" aria-label="Families">
        {families.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={family === item.id}
            style={{ "--tone": item.color } as CSSProperties}
            onClick={() => chooseFamily(item.id)}
          >
            <i aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      <div className="craftBig" style={{ "--tone": colorOf(craft.family) } as CSSProperties} aria-live="polite">
        {/* Keyed, so each new element arrives with its own entrance. */}
        <div key={craft.name} className="craftElement">
          <span className="craftNo" aria-hidden="true">
            {String(picked + 1).padStart(2, "0")}
          </span>
          <span className="craftSymbol" aria-hidden="true">
            <CraftIcon name={craft.icon} />
          </span>
          <b className="disp">{craft.name}</b>
          <p>{craft.line}</p>
          <small>{nameOf(craft.family)}</small>
        </div>
      </div>

      <ul className={family ? "craftGrid sorting" : "craftGrid"}>
        {crafts.map((item, index) => (
          <li key={item.name}>
            <button
              type="button"
              className={`craftTile${index === picked ? " on" : ""}${item.family === family ? " lit" : ""}`}
              style={{ "--tone": colorOf(item.family), "--i": index } as CSSProperties}
              aria-pressed={index === picked}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setPicked(index);
              }}
              onFocus={() => setPicked(index)}
              onClick={() => setPicked(index)}
            >
              <span className="craftMark" aria-hidden="true">
                <CraftIcon name={item.icon} />
              </span>
              <small>{item.short ?? item.name}</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
