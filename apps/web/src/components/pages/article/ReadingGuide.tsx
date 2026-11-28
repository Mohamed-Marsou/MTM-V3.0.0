"use client";

import { useEffect, useState, type CSSProperties } from "react";

interface Reading {
  /** Share of the text read, 0 to 1. */
  done: number;
  section: string;
  /** Near the top the moon stays out of the way. */
  away: boolean;
}

/**
 * Follows how far the reader is: the contents list marks the current section
 * and a small moon fills, taking the reader back to the top when pressed.
 */
export default function ReadingGuide({ sections }: { sections: { id: string; title: string }[] }) {
  const [reading, setReading] = useState<Reading>({ done: 0, section: sections[0]?.id ?? "", away: true });

  useEffect(() => {
    const text = document.querySelector<HTMLElement>(".arText");
    if (!text) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const top = text.getBoundingClientRect().top + window.scrollY;
      const start = top - window.innerHeight * 0.6;
      const end = top + text.offsetHeight - window.innerHeight * 0.75;
      const done = Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start)));
      let section = sections[0]?.id ?? "";
      for (const item of sections) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top < window.innerHeight * 0.4) section = item.id;
      }
      setReading({ done, section, away: window.scrollY < 120 });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <>
      <aside className="arSide">
        <nav className="arToc" aria-labelledby="toc-title">
          <p id="toc-title">In this post</p>
          <ol>
            {sections.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={reading.section === item.id ? "true" : undefined}>
                  {item.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <a
        className={reading.away ? "arMoon away" : "arMoon"}
        href="#top"
        aria-label={`Back to top, ${Math.round(reading.done * 100)} percent read`}
        tabIndex={reading.away ? -1 : 0}
        data-cursor-kind="quiet"
        style={{ "--p": reading.done.toFixed(3) } as CSSProperties}
      >
        <span aria-hidden="true">
          <i />
        </span>
        <small aria-hidden="true">{Math.round(reading.done * 100)}%</small>
      </a>
    </>
  );
}
