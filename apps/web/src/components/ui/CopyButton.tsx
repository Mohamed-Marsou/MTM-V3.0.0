"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { IconName } from "@/content/icons";

interface CopyButtonProps {
  /** The text to copy. Left out, the page's address is copied. */
  text?: string;
  /** A path on this site, copied as a full address. */
  path?: string;
  label: string;
  icon?: IconName;
  className: string;
  magnetic?: boolean;
}

/** Copies text and says whether it worked. */
export default function CopyButton({ text, path, label, icon, className, magnetic }: CopyButtonProps) {
  const [message, setMessage] = useState("");
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    let result = "Copied";
    try {
      const { origin, href } = window.location;
      await navigator.clipboard.writeText(text ?? (path ? `${origin}${path}` : href.split("#")[0]));
    } catch {
      result = "Copying isn't allowed here";
    }
    setMessage(result);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2400);
  };

  return (
    <button type="button" className={className} onClick={copy} data-magnetic={magnetic || undefined}>
      {icon && <Icon name={icon} size={18} />}
      <span aria-live="polite">{message || label}</span>
    </button>
  );
}
