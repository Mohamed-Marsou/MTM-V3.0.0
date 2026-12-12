"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Logo from "@/components/ui/Logo";
import { BASE } from "@/config/i18n";
import { pages } from "@/config/site";
import { withoutBase } from "@/lib/paths";
import { animate } from "@/lib/flight";
import { motionOff } from "@/lib/motion";
import { approachFrame, ARRIVE_MS, contactTarget, crossingPath, UNZIP_MS, waitingSpot, zipFrame, type Point, type ZipFrame } from "@/lib/unzip";
import "@/styles/sections/_unzip.scss";

/** The cover has faded in fully after this long. */
const COVER_MS = 280;
/** The letter sets off anyway if the page has not arrived by now. */
const PATIENCE_MS = 4000;
/** The most one frame can move the flight on, while the new page is being built. */
const LONGEST_STEP = 150;
const SAMPLES = 90;

function Unzip({ arrived, onCovered, onDone }: { arrived: boolean; onCovered(): void; onDone(): void }) {
  const [patient, setPatient] = useState(true);
  const route = useRef<SVGPathElement>(null);
  const top = useRef<SVGPathElement>(null);
  const bottom = useRef<SVGPathElement>(null);
  const topTeeth = useRef<SVGPathElement>(null);
  const bottomTeeth = useRef<SVGPathElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const points = useRef<Point[]>([]);
  const size = useRef({ width: 0, height: 0 });
  const [landed, setLanded] = useState(false);
  const approach = useRef(() => {});
  // Off it goes once it is in view and the page is there.
  const go = (arrived && landed) || !patient;

  const draw = useCallback((frame: ZipFrame) => {
    top.current?.setAttribute("d", frame.top);
    bottom.current?.setAttribute("d", frame.bottom);
    topTeeth.current?.setAttribute("d", frame.topTeeth);
    bottomTeeth.current?.setAttribute("d", frame.bottomTeeth);
    if (letter.current) {
      letter.current.style.translate = `${frame.letter.x.toFixed(1)}px ${frame.letter.y.toFixed(1)}px`;
      letter.current.style.rotate = `${(frame.letter.angle * 0.8).toFixed(1)}deg`;
    }
  }, []);

  // Cover the page, then ask for the next one behind the cover.
  const covered = useRef(onCovered);
  useEffect(() => {
    const path = route.current!;
    size.current = { width: window.innerWidth, height: window.innerHeight };
    path.setAttribute("d", crossingPath(size.current.width, size.current.height));
    const length = path.getTotalLength();
    points.current = Array.from({ length: SAMPLES + 1 }, (_, index) => {
      const point = path.getPointAtLength((length * index) / SAMPLES);
      return { x: point.x, y: point.y };
    });
    // Into view at once: the cover is never empty while the page loads.
    const flyIn = (t: number) => draw(approachFrame(points.current, size.current.width, size.current.height, t));
    flyIn(0);
    approach.current = animate(ARRIVE_MS, flyIn, () => setLanded(true), LONGEST_STEP);
    const cover = window.setTimeout(() => covered.current(), COVER_MS);
    const limit = window.setTimeout(() => setPatient(false), PATIENCE_MS);
    return () => {
      approach.current();
      window.clearTimeout(cover);
      window.clearTimeout(limit);
    };
  }, [draw]);

  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!go) return;
    let stop = () => {};
    approach.current();
    const cross = (t: number) => {
      const { width, height } = size.current;
      draw(zipFrame(points.current, width, height, t, waitingSpot(width)));
    };
    // One frame for the new page to be drawn underneath.
    const wait = window.setTimeout(() => {
      stop = animate(UNZIP_MS, cross, () => done.current(), LONGEST_STEP);
    }, 60);
    // The cover never stays, even if the browser stops drawing frames.
    const never = window.setTimeout(() => done.current(), UNZIP_MS + PATIENCE_MS);
    return () => {
      window.clearTimeout(wait);
      window.clearTimeout(never);
      stop();
    };
  }, [go, draw]);

  return createPortal(
    <div className="unzip" role="status">
      <span className="visually-hidden">Opening the contact page.</span>
      <svg aria-hidden="true">
        <path ref={route} fill="none" />
        <path ref={top} className="unzipHalf" />
        <path ref={bottom} className="unzipHalf" />
        <path ref={topTeeth} className="unzipTeeth" />
        <path ref={bottomTeeth} className="unzipTeeth lower" />
      </svg>
      <div ref={letter} className="unzipLetter" aria-hidden="true">
        <span className="unzipBody">
          <span className="unzipSeal">
            <Logo />
          </span>
        </span>
      </div>
    </div>,
    document.querySelector(".site") ?? document.body,
  );
}

/**
 * Any plain click on a link to the contact page, from another page, travels there
 * by letter. With reduced motion, links behave as usual.
 */
export default function ContactTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    // Caught on the way down, before the link starts its own navigation.
    const onClick = (event: MouseEvent) => {
      // The link in the page is "/fr/contact/" on the French site; the router wants "/contact/".
      const found = contactTarget(event, window.location, `${BASE}${pages.contact.href}`);
      if (!found || motionOff()) return;
      const target = withoutBase(found, BASE);
      event.preventDefault();
      router.prefetch(target);
      setHref((current) => current ?? target);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  const finish = useCallback(() => setHref(null), []);

  if (!href) return null;
  return <Unzip arrived={pathname === pages.contact.href} onCovered={() => router.push(href)} onDone={finish} />;
}
