"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMotionOff } from "@/components/theme/usePrefs";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { skills } from "@/content/about";
import { motionOff } from "@/lib/motion";
import { CARD_EVERY_MS, CARD_PAINTED_MS, CARD_TURN_MS, nextIndex } from "@/lib/portrait";

/**
 * A portrait without a face: the logo, with eight skills in orbit around it. The
 * card underneath moves to the next skill every few seconds: a flash like light
 * on glass, then the skill's colour paints it from the left and leaves, with the
 * new words underneath. A pointer or the keyboard resting here holds it still.
 */
export default function Portrait() {
  /** Which skill the card shows; null is the greeting. */
  const [shown, setShown] = useState<number | null>(null);
  /** Which skill is on its way, while the card is being painted. */
  const [coming, setComing] = useState<number | null>(null);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [chosen, setChosen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const { mark, play } = useEclipse();
  const eclipse = () => play(() => undefined);
  const still = useMotionOff();

  const target = coming ?? shown;
  const skill = shown === null ? null : skills[shown];

  const clear = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const turnTo = (index: number) => {
    if (index === target) return;
    clear();
    if (motionOff()) {
      setComing(null);
      setShown(index);
      return;
    }
    // Begin again from the start, even if the card was mid-turn.
    setComing(null);
    timers.current = [
      window.setTimeout(() => setComing(index), 20),
      window.setTimeout(() => setShown(index), 20 + CARD_PAINTED_MS),
      window.setTimeout(() => setComing(null), 20 + CARD_TURN_MS),
    ];
  };

  const pick = (index: number) => {
    setChosen(true);
    turnTo(index);
  };

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.2 });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  // Moves on by itself while on screen and nobody is holding it.
  useEffect(() => {
    if (!seen || held || coming !== null || still) return;
    const timer = window.setTimeout(() => {
      setChosen(false);
      turnTo(nextIndex(shown, skills.length));
    }, CARD_EVERY_MS - CARD_TURN_MS);
    return () => window.clearTimeout(timer);
  });

  return (
    <figure
      ref={root}
      className="portrait fade f2"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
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
          {skills.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={index === target ? "skill on" : "skill"}
              style={{ left: `${item.x}%`, top: `${item.y}%`, "--tone": item.color } as CSSProperties}
              aria-pressed={index === target}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") pick(index);
              }}
              onFocus={() => pick(index)}
              onClick={() => pick(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <figcaption
        className={coming === null ? "portraitNote panel" : "portraitNote panel turning"}
        style={{ "--tone": skills[target ?? 0].color, "--turn": `${CARD_TURN_MS}ms` } as CSSProperties}
        // Only a visitor's own choice is read out; the automatic turns are not.
        aria-live={chosen ? "polite" : "off"}
      >
        <b className="disp">{skill ? skill.label : "A portrait, in parts"}</b>
        <span>{skill ? skill.text : "No face here. Pick any orbit to see what it stands for."}</span>
        <i className="noteGlass" aria-hidden="true" />
        <i className="notePaint" aria-hidden="true" />
      </figcaption>
    </figure>
  );
}
