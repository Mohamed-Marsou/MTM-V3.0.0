"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BASE } from "@/config/i18n";
import { samePath, withoutBase } from "@/lib/paths";

/**
 * A page opened from a link starts at the top, even if the last one was scrolled
 * only a little (Next.js would keep that offset). Back and forward keep your
 * place, and links to a point on a page still go there.
 */
export default function StartAtTop() {
  const pathname = usePathname();
  const shown = useRef(pathname);
  const fromHistory = useRef(false);

  useEffect(() => {
    // Jumps within a page also fire this, so only a change of page counts.
    const onPop = () => {
      // The browser address has the language in front (/fr/...); usePathname() does not.
      if (!samePath(withoutBase(window.location.pathname, BASE), shown.current)) fromHistory.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (samePath(shown.current, pathname)) return;
    shown.current = pathname;
    if (!fromHistory.current && !window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    fromHistory.current = false;
  }, [pathname]);

  return null;
}
