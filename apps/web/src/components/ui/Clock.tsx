"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/config/site";

const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.timeZone });

function subscribe(onTick: () => void) {
  const timer = window.setInterval(onTick, 10000);
  return () => window.clearInterval(timer);
}

/** Local time where MTM works. The built page shows dashes until the browser fills it in. */
export default function Clock() {
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => "--:--",
  );
  return <>{time}</>;
}
