"use client";

import { useMinute } from "@/components/ui/useMinute";
import { site } from "@/config/site";
import { clockText, dayStatus, dialPoint, isNight, timeIn } from "@/lib/time";

function useMoroccoTime() {
  const minute = useMinute();
  return minute === null ? null : timeIn(site.timeZone, new Date(minute * 60000));
}

export function DayStatus() {
  const time = useMoroccoTime();
  return <p className="dayStatus">{time ? dayStatus(time.hour) : "Reading the clock in Morocco."}</p>;
}

/** A 24 hour dial with the sun, or the moon, where Morocco's clock is. */
export function DayDial() {
  const time = useMoroccoTime();
  const point = time ? dialPoint(time.hour, time.minute) : { x: 100, y: 16 };
  return (
    <div className="dial" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <circle className="dialNight" cx="100" cy="100" r="84" />
        <path className="dialDay" d="M16 100A84 84 0 0 1 184 100" />
        <g className="dialTicks">
          <path d="M100 6v10M100 184v10M6 100h10M184 100h10" />
        </g>
        <text x="100" y="40">12</text>
        <text x="166" y="104">18</text>
        <text x="100" y="170">00</text>
        <text x="34" y="104">06</text>
        <circle className={time && isNight(time.hour) ? "dialSun night" : "dialSun"} cx={point.x} cy={point.y} r="9" />
      </svg>
      <div className="dialTime">
        <span className="disp">{time ? clockText(time) : "--:--"}</span>
        <small>local time</small>
      </div>
    </div>
  );
}
