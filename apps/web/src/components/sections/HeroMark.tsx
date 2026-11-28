"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "@/components/ui/Logo";
import { site } from "@/config/site";
import { motionOff } from "@/lib/motion";
import { subscribePrefs } from "@/lib/prefs";
import { afterLoader } from "@/lib/ready";
import type { Mark3D } from "@/lib/mark3d/scene";

/**
 * The mark in the middle of the big eclipse. Once the page is ready it turns into
 * a floating 3D object: drag the ring to turn it, drag the sun to move it.
 * Without 3D support the flat logo stays.
 */
export default function HeroMark() {
  const [solid, setSolid] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);

  // The 3D code arrives after the page has loaded, in its own small file.
  useEffect(() => {
    let cancelled = false;
    let created: Mark3D | null = null;
    let unfollow: (() => void) | undefined;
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
        still: motionOff(),
        onLost: () => setSolid(false),
        onRestore: () => setSolid(true),
      });
      if (created) {
        setSolid(true);
        unfollow = subscribePrefs(() => created?.setStill(motionOff()));
      }
    });
    return () => {
      cancelled = true;
      cancel();
      unfollow?.();
      created?.destroy();
    };
  }, []);

  return (
    <div className={solid ? "markArea solid" : "markArea"}>
      <div ref={surfaceRef} className="markSurface" data-cursor-kind="quiet">
        <div className="monogram" role="img" aria-label={`${site.name} logo`}>
          <Logo className="heroLogo" />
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
          tabIndex={solid ? 0 : -1}
        />
      </div>
    </div>
  );
}
