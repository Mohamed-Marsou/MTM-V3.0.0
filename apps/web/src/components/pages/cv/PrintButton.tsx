"use client";

import Icon from "@/components/ui/Icon";

/** Opens the browser's print window, which can also save a PDF. */
export default function PrintButton() {
  return (
    <button type="button" className="btn ghost" onClick={() => window.print()} data-magnetic>
      <Icon name="print" />
      Print this CV
    </button>
  );
}
