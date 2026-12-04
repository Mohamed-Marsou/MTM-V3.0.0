"use client";

import { DIR } from "@/config/i18n";
import Mtm from "@/components/ui/Mtm";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Logo from "@/components/ui/Logo";
import { alongPath, animate, departurePath, takeOff } from "@/lib/flight";
import "@/styles/sections/_send.scss";

export type SendStage = "seal" | "fly" | "farewell";

/** How long each part plays, in milliseconds. */
export const SEND_TIMES: Record<SendStage, number> = { seal: 1700, fly: 1500, farewell: 2400 };

const FAREWELL = ["Talk", "soon."];

/**
 * The whole screen while a note leaves: the letter folds into its envelope and is
 * sealed, flies across the page, and a goodbye is written behind it. It shows
 * only what is really happening: the envelope waits, sealed, until the note has
 * been accepted.
 */
export default function SendScene({ stage, name }: { stage: SendStage; name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const envelope = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const reveal = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const mask = useId();
  const first = name.trim().split(/\s+/)[0];

  // The page behind stays where it is and out of reach.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("isSending");
    box.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.classList.remove("isSending");
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (stage !== "fly" || !envelope.current || !route.current || !reveal.current || !trail.current) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const d = departurePath(width, height);
    for (const path of [route.current, reveal.current, trail.current]) path.setAttribute("d", d);
    const length = route.current.getTotalLength();
    reveal.current.style.strokeDasharray = `${length}`;
    const mover = envelope.current;
    return animate(SEND_TIMES.fly, (t) => {
      const progress = takeOff(t);
      const place = alongPath(route.current!, length, progress);
      // It tips toward where it is going, without ever turning upside down.
      const tilt = Math.max(-38, Math.min(38, place.angle * 0.45));
      mover.style.translate = `${place.x - width / 2}px ${place.y - height / 2}px`;
      mover.style.rotate = `${tilt * Math.min(1, t * 3)}deg`;
      mover.style.scale = `${1 - 0.68 * Math.min(1, t * 1.7)}`;
      reveal.current!.style.strokeDashoffset = `${length * (1 - progress)}`;
    });
  }, [stage]);

  return createPortal(
    <div ref={box} className={`sendScene is-${stage}`} role="status" tabIndex={-1}>
      <span className="visually-hidden">
        {stage === "seal" ? "Sending your note." : stage === "fly" ? "Your note is on its way." : `Talk soon${first ? `, ${first}` : ""}.`}
      </span>

      <svg className="sendTrail" aria-hidden="true">
        <path ref={route} fill="none" />
        <mask id={mask} maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
          <path ref={reveal} className="trailReveal" />
        </mask>
        <path ref={trail} className="trailDots" mask={`url(#${mask})`} />
      </svg>

      <div className="envelope" ref={envelope} aria-hidden="true">
        <div className="envIn">
          <span className="envBack" />
          <span className="envPaper">
            <b>To: <Mtm /></b>
            <i />
            <i />
            <i />
            <em>{first || "Hello"}</em>
          </span>
          <span className="envFront" />
          <span className="envFlap" />
          <span className="envSeal">
            <Logo />
          </span>
        </div>
      </div>

      <p className="sendWord" aria-hidden="true">
        Sealing your letter
        <span>.</span>
        <span>.</span>
        <span>.</span>
      </p>

      {stage === "farewell" && (
        <div className="farewell" aria-hidden="true">
          <p className="farewellTitle disp">
            {FAREWELL.map((word, w) => (
              <span key={word} className="farewellWord">
                {/* Arabic letters join, so the word stays whole. */}
                {(DIR === "rtl" ? [word] : [...word]).map((letter, i) => (
                  <span key={i} style={{ "--i": w * 4 + i } as CSSProperties}>
                    {letter}
                  </span>
                ))}
              </span>
            ))}
          </p>
          <svg className="swoosh" viewBox="0 0 1000 90" preserveAspectRatio="none">
            <path pathLength={1} d="M-10 62C140 20 300 18 420 46s190 36 300 6 190-46 300-22" />
          </svg>
          <p className="farewellText">{first ? `Thank you, ${first}.` : "Thank you."}</p>
        </div>
      )}
    </div>,
    // Inside the site wrapper, where the typefaces and colours are set.
    document.querySelector(".site") ?? document.body,
  );
}
