"use client";

import { useMinute } from "@/components/ui/useMinute";
import { site } from "@/config/site";
import { clockGap, clockText, isNight, timeIn, type ClockTime } from "@/lib/time";

function Sky({ place, zone, time }: { place: string; zone: string; time: ClockTime | null }) {
  return (
    <div className={time && isNight(time.hour) ? "ctSky night" : "ctSky"}>
      <span className="ctBody" aria-hidden="true" />
      <small>{place}</small>
      <b className="disp">{time ? clockText(time) : "--:--"}</b>
      <span>{zone}</span>
    </div>
  );
}

/** The visitor's clock beside Morocco's. */
export default function TwoSkies() {
  const minute = useMinute();
  const now = minute === null ? null : new Date(minute * 60000);
  const you = now ? timeIn(undefined, now) : null;
  const me = now ? timeIn(site.timeZone, now) : null;

  return (
    <div className="ctClocks panel reveal">
      <div className="ctClocksHead">
        <p className="kicker">Time check</p>
        <h2 className="disp h2" id="clocks-title">
          Our two <em>skies.</em>
        </h2>
        <p className="lead">{you && me ? clockGap(me.wall, you.wall) : "Comparing your clock with mine."}</p>
      </div>
      <div className="ctPair">
        <Sky place="Where you are" zone="Your local time" time={you} />
        <span className="ctLine" aria-hidden="true">
          <i />
        </span>
        <Sky place="Where I am" zone={site.location} time={me} />
      </div>
    </div>
  );
}
