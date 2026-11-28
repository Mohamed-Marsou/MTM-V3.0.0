"use client";

import { useCallback, useEffect, useRef } from "react";
import { playEclipse } from "@/lib/eclipse";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Plays the Eclipse animation on one mark. Asking again while it plays does not
 * restart it; only the newest follow-up runs when it ends. With reduced motion
 * the follow-up runs straight away.
 */
export function useEclipse(pace = 1) {
  const mark = useRef<SVGSVGElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const followUp = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const play = useCallback((then: () => void) => {
    followUp.current = then;
    if (stop.current) return;
    const finish = () => {
      stop.current = null;
      followUp.current?.();
    };
    if (!mark.current || prefersReducedMotion()) finish();
    else stop.current = playEclipse(mark.current, finish, pace);
  }, [pace]);

  return { mark, play };
}
