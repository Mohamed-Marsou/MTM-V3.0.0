"use client";

import { useState, type CSSProperties } from "react";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { skills } from "@/content/about";

/** A portrait without a face: the logo, with eight skills in orbit around it. */
export default function Portrait() {
  const [picked, setPicked] = useState<string | null>(null);
  const skill = skills.find((item) => item.id === picked);
  const { mark, play } = useEclipse();
  const eclipse = () => play(() => undefined);

  return (
    <figure className="portrait fade f2">
      <div className="portraitStage">
        <div className="portraitArt" aria-hidden="true">
          <span className="pRing r1" />
          <span className="pRing r2" />
          <span className="pGlow" />
          <div className="pCore" data-cursor-kind="quiet" onPointerEnter={eclipse} onClick={eclipse}>
            <Logo ref={mark} />
          </div>
        </div>
        <div className="orbitSet" role="group" aria-label="What the portrait is made of">
          {skills.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === picked ? "skill on" : "skill"}
              style={{ left: `${item.x}%`, top: `${item.y}%` } as CSSProperties}
              aria-pressed={item.id === picked}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setPicked(item.id);
              }}
              onFocus={() => setPicked(item.id)}
              onClick={() => setPicked(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <figcaption className="portraitNote panel" aria-live="polite">
        <b className="disp">{skill ? skill.label : "A portrait, in parts"}</b>
        <span>{skill ? skill.text : "No face here. Pick any orbit to see what it stands for."}</span>
      </figcaption>
    </figure>
  );
}
