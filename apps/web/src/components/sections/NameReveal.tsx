"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { site } from "@/config/site";
import { HERO_PACE } from "@/lib/eclipse";
import type { Mark3D } from "@/lib/mark3d/scene";
import { prefersReducedMotion } from "@/lib/motion";
import { afterLoader } from "@/lib/ready";

/** How long a mouse rests on the mark before it opens. */
const INTENT_MS = 160;
/** How close to the sun counts as reaching for it. */
const REACH_PX = 18;

function near(element: Element, point: { clientX: number; clientY: number }, margin: number) {
  const box = element.getBoundingClientRect();
  const dx = point.clientX - (box.left + box.width / 2);
  const dy = point.clientY - (box.top + box.height / 2);
  return Math.hypot(dx, dy) < box.width / 2 + margin;
}

/**
 * The mark in the middle of the big eclipse. Once the page is ready it turns into
 * a floating 3D object: drag the ring to turn it, drag the sun to move it. Hover,
 * focus or tap the mark and it plays its eclipse, then the full name unfolds if
 * you are still there. Without 3D support the flat logo does the same.
 */
export default function NameReveal() {
  const { mark, play: playFlat } = useEclipse(HERO_PACE);
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const wanted = useRef(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const scene = useRef<Mark3D | null>(null);
  const intent = useRef(0);
  const lastPointer = useRef("");
  const words = site.fullName.split(" ");

  const forget = useCallback(() => {
    window.clearTimeout(intent.current);
    intent.current = 0;
  }, []);

  const close = useCallback(() => {
    forget();
    wanted.current = false;
    setOpen(false);
  }, [forget]);

  const show = () => {
    forget();
    wanted.current = true;
    const then = () => {
      if (wanted.current) setOpen(true);
    };
    if (scene.current) scene.current.playEclipse(then);
    else playFlat(then);
  };

  /**
   * A mouse resting on the mark opens it. On its way to the sun it does not, so
   * the sun can be caught and dragged.
   */
  const rest = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse" || event.buttons !== 0 || wanted.current || scene.current?.busy()) return;
    if (scene.current && handleRef.current && near(handleRef.current, event, REACH_PX)) {
      forget();
      return;
    }
    intent.current ||= window.setTimeout(() => {
      intent.current = 0;
      if (!scene.current?.busy()) show();
    }, INTENT_MS);
  };

  // The 3D code arrives after the page has loaded, in its own small file.
  useEffect(() => {
    let cancelled = false;
    let created: Mark3D | null = null;
    const cancel = afterLoader(async () => {
      const { createMark3D } = await import("@/lib/mark3d/scene");
      const canvas = canvasRef.current;
      const handle = handleRef.current;
      const surface = surfaceRef.current;
      if (cancelled || !canvas || !handle || !surface) return;
      created = createMark3D({
        canvas,
        handle,
        surface,
        still: prefersReducedMotion(),
        onGesture: (active) => {
          if (active) close();
        },
        onLost: () => setSolid(false),
        onRestore: () => setSolid(true),
      });
      if (created) {
        scene.current = created;
        setSolid(true);
      }
    });
    return () => {
      cancelled = true;
      cancel();
      created?.destroy();
      scene.current = null;
    };
  }, [close]);

  useEffect(() => forget, [forget]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: PointerEvent) => {
      if (!areaRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [close]);

  return (
    <div ref={areaRef} className={`markArea${solid ? " solid" : ""}${open ? " open" : ""}`}>
      <div
        ref={surfaceRef}
        className={open ? "nameReveal open" : "nameReveal"}
        data-cursor-kind="quiet"
        // A sun the visitor is holding or has just placed stays where it is.
        onPointerEnter={rest}
        onPointerMove={rest}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") close();
        }}
      >
        <button
          type="button"
          className="monogram"
          data-cursor-kind="quiet"
          aria-label={`${site.name}, show full name`}
          aria-describedby="full-name"
          aria-expanded={open}
          onPointerDown={(event) => {
            lastPointer.current = event.pointerType;
          }}
          onClick={() => {
            const mouse = lastPointer.current === "mouse";
            lastPointer.current = "";
            // The end of a drag is not a tap.
            if (scene.current?.consumeGesture()) return;
            // A mouse opens it by hovering. A tap or a key press toggles it.
            if (mouse) {
              if (!open) show();
            } else if (wanted.current) close();
            else show();
          }}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) show();
          }}
          onBlur={close}
        >
          <Logo ref={mark} className="heroLogo" />
        </button>
        <div id="full-name" role="tooltip" className="namePop">
          <span className="namePopRim" aria-hidden="true" />
          <span className="namePopBody">
            <span className="visually-hidden">{site.fullName}</span>
            <span className="nameKicker" aria-hidden="true">
              {site.name} stands for
            </span>
            <span className="nameWords" aria-hidden="true">
              {words.map((word) => (
                <span key={word} className="nameWord">
                  <span>
                    <b>{word.charAt(0)}</b>
                    {word.slice(1)}
                  </span>
                </span>
              ))}
            </span>
          </span>
        </div>
      </div>
      <div className="markBox">
        <canvas ref={canvasRef} className="markCanvas" aria-hidden="true" />
        <button
          ref={handleRef}
          type="button"
          className="sunHandle"
          data-cursor-kind="drag"
          aria-label="Move the sun with a drag or the arrow keys. Home sends it back."
          tabIndex={solid && !open ? 0 : -1}
        />
      </div>
    </div>
  );
}
