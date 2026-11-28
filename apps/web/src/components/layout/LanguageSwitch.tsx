"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { languages } from "@/config/site";

/** The language choices. Only ready ones can be chosen; the rest say "Soon". */
export function LanguageOptions() {
  return (
    <ul className="langOptions">
      {languages.map((language) => (
        <li key={language.code}>
          <button
            type="button"
            aria-current={language.ready ? "true" : undefined}
            aria-disabled={language.ready ? undefined : true}
          >
            <span lang={language.code} dir={language.dir}>
              {language.label}
            </span>
            {language.ready ? <Icon name="check" size={16} strokeWidth={2.2} /> : <small>Soon</small>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Desktop language menu in the navigation bar. */
export default function LanguageSwitch() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = languages.find((language) => language.ready) ?? languages[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div className="lang" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="langBtn"
        aria-label={`${current.short}, language: ${current.label}`}
        aria-expanded={open}
        aria-controls={open ? "language-list" : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="globe" size={18} />
        <span aria-hidden="true">{current.short}</span>
      </button>
      {open && (
        <div className="langList" id="language-list">
          <LanguageOptions />
        </div>
      )}
    </div>
  );
}
