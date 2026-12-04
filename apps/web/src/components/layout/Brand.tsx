"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { site } from "@/config/site";

/** How long the name stays after the pointer has moved away. */
export const NAME_LINGER_MS = 5000;

/**
 * The logo in the bar. Hover it and the eclipse plays; if the pointer is still
 * there when it ends, the name slides out from behind the mark. It slides back
 * five seconds after the pointer leaves. A tap does the same without hovering.
 */
export default function Brand({ onClick }: { onClick: () => void }) {
  const { mark, play } = useEclipse();
  const [named, setNamed] = useState(false);
  const here = useRef(false);
  const timer = useRef(0);
  const touched = useRef(false);
  const keyboard = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hideLater = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNamed(false), NAME_LINGER_MS);
  };

  const arrive = () => {
    here.current = true;
    window.clearTimeout(timer.current);
    play(() => {
      if (here.current) setNamed(true);
    });
  };

  const leave = () => {
    here.current = false;
    hideLater();
  };

  const tap = () => {
    window.clearTimeout(timer.current);
    play(() => {
      setNamed(true);
      hideLater();
    });
  };

  return (
    <Link
      className={named ? "brand named" : "brand"}
      href="/"
      aria-label={`${site.name} home`}
      data-cursor-kind="quiet"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") arrive();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") leave();
      }}
      onPointerDown={(event) => {
        touched.current = event.pointerType === "touch";
      }}
      onClick={() => {
        if (touched.current) tap();
        touched.current = false;
        onClick();
      }}
      onFocus={(event) => {
        keyboard.current = event.currentTarget.matches(":focus-visible");
        if (keyboard.current) arrive();
      }}
      onBlur={(event) => {
        // A click also focuses the link; only keyboard focus counts as being there.
        if (keyboard.current && !event.currentTarget.matches(":hover")) leave();
        keyboard.current = false;
      }}
    >
      <span className="brandMark">
        <Logo ref={mark} />
      </span>
      <span className="brandReveal" aria-hidden="true">
        <span className="brandName mtm">{site.name}</span>
      </span>
    </Link>
  );
}
