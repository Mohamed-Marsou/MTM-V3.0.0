"use client";

import { useEffect, useRef } from "react";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { prefersReducedMotion } from "@/lib/motion";

/** The mark in place of the zero: it eclipses on arrival and leans toward the pointer. */
export default function LostMark() {
  const zero = useRef<HTMLDivElement>(null);
  const { mark, play } = useEclipse();
  const eclipse = () => play(() => undefined);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const first = window.setTimeout(() => play(() => undefined), 900);
    const lean = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      zero.current?.style.setProperty("--lx", ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      zero.current?.style.setProperty("--ly", ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    };
    window.addEventListener("pointermove", lean, { passive: true });
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("pointermove", lean);
    };
  }, [play]);

  return (
    <div ref={zero} className="nfZero" data-cursor-kind="quiet" onPointerEnter={eclipse} onClick={eclipse}>
      <i className="nfCorona" />
      <i className="nfOrbit">
        <b />
      </i>
      <Logo ref={mark} />
    </div>
  );
}
