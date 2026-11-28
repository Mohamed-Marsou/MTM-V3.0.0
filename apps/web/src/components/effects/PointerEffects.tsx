"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { motionOff } from "@/lib/motion";
import { isSwitchedOff, PLAIN_POINTER_QUERY, subscribePrefs } from "@/lib/prefs";

/** A click keeps the ring large at least this long, so a quick one is still seen. */
const PRESS_MIN_MS = 170;

/** Elements opt in with a data attribute, so sections can stay server components. */
const REACTIONS = [
  { selector: "[data-magnetic]", reset: { "--tx": "0px", "--ty": "0px" } },
  { selector: "[data-tilt]", reset: { "--rx": "0", "--ry": "0" } },
  { selector: "[data-parallax]", reset: { "--px": "0", "--py": "0" } },
] as const;

function reactTo(selector: string, element: HTMLElement, event: PointerEvent) {
  const box = element.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  const across = ((x / box.width) * 2 - 1).toFixed(3);
  const down = ((y / box.height) * 2 - 1).toFixed(3);
  const style = element.style;

  if (selector === "[data-magnetic]") {
    style.setProperty("--tx", `${((x - box.width / 2) * 0.12).toFixed(1)}px`);
    style.setProperty("--ty", `${((y - box.height / 2) * 0.22).toFixed(1)}px`);
  } else if (selector === "[data-tilt]") {
    style.setProperty("--mx", `${x}px`);
    style.setProperty("--my", `${y}px`);
    style.setProperty("--rx", across);
    style.setProperty("--ry", down);
  } else {
    style.setProperty("--px", across);
    style.setProperty("--py", down);
  }
}

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof Element && target.closest("input, textarea, select") !== null;

/**
 * For a mouse or pen: the cursor, the page glow, magnetic buttons, card tilt and
 * hero parallax. A click makes the cursor's ring swell and settle back. The
 * device keeps its own cursor when the visitor chooses it, and in high contrast.
 */
export default function PointerEffects() {
  const spotRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // A new page starts with the plain cursor.
  useEffect(() => {
    document.documentElement.setAttribute("data-cursor", "");
  }, [pathname]);

  useEffect(() => {
    const spot = spotRef.current;
    const cursor = cursorRef.current;
    if (!spot || !cursor) return;

    const root = document.documentElement;
    const plain = window.matchMedia(PLAIN_POINTER_QUERY);
    const ownCursor = () => plain.matches || isSwitchedOff("pointer");
    const active = new Map<string, HTMLElement>();
    let pressedAt = 0;
    let releaseTimer = 0;

    const release = (selector: string) => {
      const element = active.get(selector);
      if (!element) return;
      const reaction = REACTIONS.find((item) => item.selector === selector);
      Object.entries(reaction?.reset ?? {}).forEach(([name, value]) => element.style.setProperty(name, value));
      active.delete(selector);
    };

    const unpress = () => {
      window.clearTimeout(releaseTimer);
      cursor.classList.remove("press");
    };

    const hide = () => {
      root.removeAttribute("data-cursor-on");
      unpress();
      REACTIONS.forEach(({ selector }) => release(selector));
    };

    const follow = (event: PointerEvent) => {
      spot.style.setProperty("--cx", `${event.clientX}px`);
      spot.style.setProperty("--cy", `${event.clientY}px`);
      cursor.style.setProperty("--x", `${event.clientX}px`);
      cursor.style.setProperty("--y", `${event.clientY}px`);

      const target = event.target instanceof Element ? event.target : null;
      const hit = target?.closest("input, textarea, a, button, summary, label, [data-cursor-kind]");
      const kind = !hit
        ? ""
        : (hit.getAttribute("data-cursor-kind") ?? (hit.matches("input:not([type=checkbox]), textarea") ? "text" : "link"));
      root.toggleAttribute("data-cursor-on", !ownCursor());
      root.setAttribute("data-cursor", kind);

      if (motionOff()) return;
      for (const { selector } of REACTIONS) {
        const element = target?.closest<HTMLElement>(selector) ?? null;
        if (active.get(selector) !== element) release(selector);
        if (element) {
          active.set(selector, element);
          reactTo(selector, element, event);
        }
      }
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "touch") follow(event);
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        hide();
        return;
      }
      follow(event);
      if (event.button !== 0 || isTypingTarget(event.target) || ownCursor() || motionOff()) return;
      window.clearTimeout(releaseTimer);
      pressedAt = event.timeStamp;
      cursor.classList.add("press");
    };

    // The ring settles back once the button is up, after its minimum swell.
    const up = (event: PointerEvent) => {
      if (!cursor.classList.contains("press")) return;
      const wait = Math.max(0, PRESS_MIN_MS - (event.timeStamp - pressedAt));
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => cursor.classList.remove("press"), wait);
    };

    // A new choice applies at once, without waiting for the pointer to move.
    const changed = () => {
      if (ownCursor()) {
        root.removeAttribute("data-cursor-on");
        unpress();
      }
      if (motionOff()) REACTIONS.forEach(({ selector }) => release(selector));
    };

    const unfollow = subscribePrefs(changed);
    plain.addEventListener("change", changed);
    const passive = { passive: true } as const;
    window.addEventListener("pointermove", move, passive);
    window.addEventListener("pointerdown", down, passive);
    window.addEventListener("pointerup", up, passive);
    window.addEventListener("pointercancel", unpress, passive);
    window.addEventListener("blur", unpress);
    root.addEventListener("mouseleave", hide);
    return () => {
      unfollow();
      plain.removeEventListener("change", changed);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", unpress);
      window.removeEventListener("blur", unpress);
      root.removeEventListener("mouseleave", hide);
      hide();
      root.removeAttribute("data-cursor");
    };
  }, []);

  return (
    <>
      <div ref={spotRef} className="spot" aria-hidden="true" />
      <div className="progress" aria-hidden="true" />
      <div ref={cursorRef} className="cur" aria-hidden="true">
        <div className="curRing">
          <span className="curOrbit" />
          <span className="lbl lView">View</span>
          <span className="lbl lRead">Read</span>
          <span className="lbl lDrag">Drag</span>
        </div>
        <div className="curDot" />
      </div>
    </>
  );
}
