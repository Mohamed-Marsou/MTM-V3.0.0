"use client";

import type { Picture } from "@mtm/shared";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { useMotionOff } from "@/components/theme/usePrefs";
import Icon from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";

interface Item {
  label: string;
  image: Picture;
}

const GROW = { duration: 420, easing: "cubic-bezier(.22, 1, .36, 1)" };

/** How a box must move and shrink to sit where another one is. */
const from = (small: DOMRect, big: DOMRect) =>
  `translate(${small.left + small.width / 2 - big.left - big.width / 2}px, ${small.top + small.height / 2 - big.top - big.height / 2}px) scale(${small.width / big.width}, ${small.height / big.height})`;

/**
 * The project's screens as a wall of pictures. A picture grows into a full
 * screen viewer with arrows, arrow keys and a swipe that follows the finger.
 */
export default function Gallery({ items }: { items: Item[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [closing, setClosing] = useState(false);
  const still = useMotionOff();
  const dialog = useRef<HTMLDialogElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const start = useRef<{ x: number; y: number; axis: "" | "x" | "y" } | null>(null);
  const open = index !== null;

  const show = (next: number) => setIndex(Math.max(0, Math.min(items.length - 1, next)));

  // Open the dialog, hold the page still and grow the picture out of its tile.
  const opened = useRef(false);
  useEffect(() => {
    if (index === null || opened.current) return;
    opened.current = true;
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    const tile = tiles.current[index];
    const frame = frames.current[index];
    if (!still && tile && frame) {
      frame.animate([{ transform: from(tile.getBoundingClientRect(), frame.getBoundingClientRect()) }, { transform: "none" }], GROW);
    }
  }, [index, still]);

  // Leaving the page with the viewer open must give the scroll back.
  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    [],
  );

  const finish = () => {
    const last = index;
    dialog.current?.close();
    document.documentElement.style.overflow = "";
    opened.current = false;
    setIndex(null);
    setClosing(false);
    setDrag({ x: 0, y: 0 });
    if (last !== null) tiles.current[last]?.focus({ preventScroll: true });
  };

  // Shrink back into the tile of the picture now on screen.
  const close = () => {
    if (index === null || closing) return;
    const tile = tiles.current[index];
    const frame = frames.current[index];
    if (still || !tile || !frame) return finish();
    setClosing(true);
    tile.scrollIntoView({ block: "nearest", behavior: "instant" });
    const animation = frame.animate(
      [{ transform: "none" }, { transform: from(tile.getBoundingClientRect(), frame.getBoundingClientRect()), opacity: 0.35 }],
      { ...GROW, duration: 320, fill: "forwards" },
    );
    animation.onfinish = () => {
      finish();
      animation.cancel();
    };
  };

  const down = (event: ReactPointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return;
    start.current = { x: event.clientX, y: event.clientY, axis: "" };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const move = (event: ReactPointerEvent) => {
    const origin = start.current;
    if (!origin || index === null) return;
    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    if (!origin.axis && Math.hypot(x, y) > 8) origin.axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
    // Past either end the strip resists.
    const atEnd = (index === 0 && x > 0) || (index === items.length - 1 && x < 0);
    if (origin.axis === "x") setDrag({ x: atEnd ? x / 3 : x, y: 0 });
    if (origin.axis === "y") setDrag({ x: 0, y: Math.max(0, y) });
  };

  const up = (event: ReactPointerEvent) => {
    const origin = start.current;
    if (!origin || index === null) return;
    start.current = null;
    setDragging(false);
    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    const tapped = !origin.axis;
    if (origin.axis === "x" && Math.abs(x) > 50) show(index + (x < 0 ? 1 : -1));
    // A pull downwards, or a tap on the dark around the picture, closes.
    if ((origin.axis === "y" && y > 110) || (tapped && !frames.current[index]?.contains(document.elementFromPoint(event.clientX, event.clientY)))) close();
    setDrag({ x: 0, y: 0 });
  };

  const cancel = () => {
    start.current = null;
    setDragging(false);
    setDrag({ x: 0, y: 0 });
  };

  return (
    <>
      <ul className="gal wrap">
        {items.map((item, at) => (
          <li key={item.label} className="reveal">
            <button
              type="button"
              ref={(node) => {
                tiles.current[at] = node;
              }}
              onClick={() => setIndex(at)}
              aria-haspopup="dialog"
              data-cursor-kind="view"
            >
              <Photo picture={item.image} sizes="(max-width: 600px) 100vw, 660px" />
              <span className="galName">{item.label}</span>
              <span className="galGrow" aria-hidden="true">
                ⤢
              </span>
              <span className="visually-hidden">, view full screen</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className={closing ? "galView closing" : "galView"}
        aria-label="Picture viewer"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onKeyDown={(event) => {
          if (index === null) return;
          if (event.key === "ArrowRight") show(index + 1);
          if (event.key === "ArrowLeft") show(index - 1);
        }}
      >
        {open && (
          <>
            <div className="galBar">
              <p aria-live="polite">
                <b>{items[index].label}</b>
                <span>
                  {index + 1} / {items.length}
                </span>
              </p>
              <button type="button" className="galBtn" onClick={close} aria-label="Close the viewer" autoFocus>
                ✕
              </button>
            </div>

            <div className="galStage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
              <div
                className={dragging ? "galTrack held" : "galTrack"}
                style={{ transform: `translate3d(calc(${-index * 100}% + ${drag.x}px), ${drag.y}px, 0)` }}
              >
                {items.map((item, at) => (
                  <div key={item.label} className="galSlide" aria-hidden={at !== index}>
                    <div
                      className="galFrame"
                      ref={(node) => {
                        frames.current[at] = node;
                      }}
                      style={{ "--r": item.image.width / item.image.height } as CSSProperties}
                    >
                      {/* Only the picture on screen and its neighbours are fetched. */}
                      {Math.abs(at - index) <= 1 && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={`/work/${item.image.src}-${item.image.widths[item.image.widths.length - 1]}.webp`}
                          srcSet={item.image.widths.map((width) => `/work/${item.image.src}-${width}.webp ${width}w`).join(", ")}
                          sizes="100vw"
                          width={item.image.width}
                          height={item.image.height}
                          alt={item.image.alt}
                          draggable={false}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="galNav">
              <button type="button" className="galBtn galPrev" onClick={() => show(index - 1)} disabled={index === 0} aria-label="Previous picture">
                <Icon name="arrowLeft" size={22} />
              </button>
              <div className="galDots">
                {items.map((item, at) => (
                  <button key={item.label} type="button" aria-label={`Show ${item.label}`} aria-current={at === index} onClick={() => show(at)} />
                ))}
              </div>
              <button type="button" className="galBtn galNext" onClick={() => show(index + 1)} disabled={index === items.length - 1} aria-label="Next picture">
                <Icon name="arrowRight" size={22} />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
