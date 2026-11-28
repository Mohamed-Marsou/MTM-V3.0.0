"use client";

import { useState, type CSSProperties } from "react";

/** Tick the items off; the bar fills. */
export default function Checklist({ title, items, done }: { title: string; items: string[]; done: string }) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const count = checked.filter(Boolean).length;

  return (
    <fieldset className="arList">
      <legend className="visually-hidden">{title}</legend>
      {items.map((item, index) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={checked[index]}
            onChange={() => setChecked((current) => current.map((value, at) => (at === index ? !value : value)))}
          />
          {item}
        </label>
      ))}
      <p aria-live="polite">
        <span className="arBar" aria-hidden="true" style={{ "--done": `${(count / items.length) * 100}%` } as CSSProperties}>
          <i />
        </span>
        <b>{count === items.length ? done : `${count} of ${items.length}`}</b>
      </p>
    </fieldset>
  );
}
