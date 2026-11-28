"use client";

import { useEffect } from "react";
import { WORKER_PATH } from "@/lib/pwa";

/**
 * Switches on the offline copy (see scripts/worker.template.js). Only the built
 * site has one. It waits for the page to finish loading, so saving files never
 * slows the first view.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => {
      // Refused in some private windows. The site works the same without it.
      navigator.serviceWorker.register(WORKER_PATH).catch(() => {});
    };
    if (document.readyState === "complete") {
      register();
      return;
    }
    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
