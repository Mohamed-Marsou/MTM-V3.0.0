"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionOff } from "@/components/theme/usePrefs";

/** How long the dots show before the moon answers. */
export const THINK_MS = 1100;
/** How long an answer stays before the next question. */
export const ANSWER_MS = 3600;

export interface QuickAnswer {
  ask: string;
  number: string;
  label: string;
  answer: string;
  /** The colour of the glow, and the shape of its button's moon. */
  tone: string;
  moon: string;
}

const on = (yes: boolean) => (yes ? { "data-on": true } : {});

/**
 * The moon that answers: a question arrives, dots think, and the moon shows the
 * number. It moves on by itself while on screen, waits while a pointer or the
 * keyboard rests on it, and stops for good once the visitor picks a question.
 * With motion off every answer appears at once and nothing moves on.
 */
export default function AnswerMoon({ items }: { items: QuickAnswer[] }) {
  const [current, setCurrent] = useState(0);
  const [answered, setAnswered] = useState(true);
  const [chosen, setChosen] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const still = useMotionOff();
  const shown = answered || still;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);

  // A question that has been asked is always answered.
  useEffect(() => {
    if (shown) return;
    const timer = window.setTimeout(() => setAnswered(true), THINK_MS);
    return () => window.clearTimeout(timer);
  }, [shown, current]);

  // The next question, only while nobody has taken over.
  useEffect(() => {
    if (!answered || still || !seen || held || chosen) return;
    const timer = window.setTimeout(() => {
      setCurrent((index) => (index + 1) % items.length);
      setAnswered(false);
    }, ANSWER_MS);
    return () => window.clearTimeout(timer);
  }, [answered, still, seen, held, chosen, current, items.length]);

  const pick = (index: number) => {
    setChosen(true);
    if (index === current) return;
    setCurrent(index);
    setAnswered(false);
  };

  return (
    <div
      ref={root}
      className={`fqMoon fade f2 ${items[current].tone}${shown ? "" : " thinking"}`}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {/* Only a visitor's own choice is read out; the automatic turns are not. */}
      <div className="fqTalk" aria-live={chosen ? "polite" : "off"}>
        {/* Every line is stacked in place, so the longest one sets the height. */}
        <div className="fqStack fqAsks">
          {items.map((item, index) => (
            <p key={item.ask} {...on(index === current)}>
              {item.ask}
            </p>
          ))}
        </div>
        <div className="fqStack fqSays">
          {items.map((item, index) => (
            <p key={item.ask} {...on(shown && index === current)}>
              {item.answer}
            </p>
          ))}
          <span className="fqDots" aria-hidden="true" {...on(!shown)}>
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="fqPicks" role="group" aria-label="Quick answers">
          {items.map((item, index) => (
            <button
              key={item.ask}
              type="button"
              className={`lit ${item.tone}`}
              aria-label={item.ask}
              aria-pressed={index === current}
              onClick={() => pick(index)}
            >
              <span className={`phase ${item.moon}`} aria-hidden="true">
                <i />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="fqBallBox">
        <span className="fqCorona" aria-hidden="true" />
        <span className="fqBall" aria-hidden="true" />
        <div className="fqNumbers">
          {items.map((item, index) => (
            <p key={item.ask} {...on(index === current)}>
              <b className="disp">
                <em>{item.number}</em>
              </b>
              <small>{item.label}</small>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
