"use client";

import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";

/** The logo as a small ornament that plays its eclipse when hovered or tapped. */
export default function EclipseMark({ className }: { className: string }) {
  const { mark, play } = useEclipse();
  const eclipse = () => play(() => undefined);
  return (
    <span className={className} data-cursor-kind="quiet" onPointerEnter={eclipse} onClick={eclipse}>
      <Logo ref={mark} />
    </span>
  );
}
