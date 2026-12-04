"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useMotionOff } from "@/components/theme/usePrefs";
import Icon from "@/components/ui/Icon";
import { capabilities, type CapabilityId } from "@/content/capabilities";
import { AppsScene, AutomationScene, DashboardScene, MobileScene, SeoScene } from "./scenes";

const SCENES: Record<CapabilityId, () => React.JSX.Element> = {
  seo: SeoScene,
  apps: AppsScene,
  dashboard: DashboardScene,
  mobile: MobileScene,
  automation: AutomationScene,
};

/**
 * Pick a capability, watch it work. It moves on by itself while on screen, and
 * stops for good once the visitor takes over.
 */
export default function CapabilityConsole({ className }: { className: "reveal" | "enter" }) {
  const [current, setCurrent] = useState<CapabilityId>("seo");
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const Scene = SCENES[current];
  const still = useMotionOff();

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const choose = (id: CapabilityId) => {
    setCurrent(id);
    setAuto(false);
  };

  const advance = () => {
    const index = capabilities.findIndex((item) => item.id === current);
    setCurrent(capabilities[(index + 1) % capabilities.length].id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = capabilities.findIndex((item) => item.id === current);
    const next = capabilities[(index + step + capabilities.length) % capabilities.length].id;
    choose(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <div ref={rootRef} className={`console ${className}`} data-visible={visible}>
      <div className="caps" role="tablist" aria-label="What I build" aria-orientation="vertical" onKeyDown={onKeyDown}>
        {capabilities.map((item) => {
          const selected = item.id === current;
          return (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              type="button"
              role="tab"
              className={`cap ${item.tone}`}
              aria-selected={selected}
              aria-controls="capability-stage"
              tabIndex={selected ? 0 : -1}
              onClick={() => choose(item.id)}
            >
              <span className="capIcon">
                <Icon name={item.icon} size={24} strokeWidth={1.7} />
              </span>
              <b>{item.name}</b>
              <small>{item.line}</small>
              {selected && auto && !still && <span className="capBar" onAnimationEnd={advance} aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div
        className="stage"
        id="capability-stage"
        role="tabpanel"
        aria-labelledby={`tab-${current}`}
        onPointerDown={() => setAuto(false)}
        onFocus={() => setAuto(false)}
      >
        <Scene key={current} />
      </div>
    </div>
  );
}
