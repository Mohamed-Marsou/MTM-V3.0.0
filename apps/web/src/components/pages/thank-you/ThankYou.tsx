"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import Stars from "@/components/ui/Stars";
import { contactConfig, pages } from "@/config/site";
import { sessionStore } from "@/lib/contact/guard";
import { parseSent, SENT_KEY, type SentNote } from "@/lib/contact/sent";

const never = () => () => undefined;
const stored = () => sessionStore()?.getItem(SENT_KEY) ?? null;

/** What really happened to the note, and what the visitor still has to do. */
function outcome(note: SentNote | null): { kicker: string; text: string; again?: { href: string; label: string } } {
  const within = contactConfig.replyTime ? ` within ${contactConfig.replyTime}` : " as soon as I can";
  switch (note?.transport) {
    case "api":
    case "inbox":
      return { kicker: "Note sent", text: `Your note is on its way to my inbox. I'll reply to ${note.email || "your email"}${within}.` };
    case "whatsapp":
      return {
        kicker: "One more tap",
        text: "WhatsApp opened with your note written. Press send there and it reaches me.",
        again: note.links.whatsapp ? { href: note.links.whatsapp, label: "Open WhatsApp again" } : undefined,
      };
    case "email":
      return {
        kicker: "One more step",
        text: "Your email app opened with your note written. Press send there and it reaches me.",
        again: note.links.email ? { href: note.links.email, label: "Open the email again" } : undefined,
      };
    default:
      return { kicker: "Thank you", text: `Thanks for stopping by. If you wrote to me, I'll reply${within}.` };
  }
}

export default function ThankYou() {
  const raw = useSyncExternalStore(never, stored, () => null);
  const note = useMemo(() => parseSent(raw), [raw]);
  const first = note?.name.split(/\s+/)[0];
  const { kicker, text, again } = outcome(note);

  return (
    <section className="wrap tySky">
      <Stars count={60} />

      <div className="tyMail" aria-hidden="true">
        <span className="tyRing" />
        <span className="tyRing" />
        <span className="tyCard">
          <span className="tyStamp">
            <Logo />
          </span>
          <span className="tyTick">
            <svg viewBox="0 0 24 24">
              <path pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
        </span>
      </div>

      <p className="kicker fade f1">{kicker}</p>
      <h1 className="disp pageTitle fade">
        {first ? "Talk soon, " : "Talk "}
        <em>{first ? `${first}.` : "soon."}</em>
      </h1>
      <p className="lead fade f2">{text}</p>

      {again && (
        <a className="more fade f2" href={again.href} target={again.href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">
          {again.label} <span aria-hidden="true">→</span>
        </a>
      )}

      <div className="tyActions fade f3">
        <Link className="btn" href="/" data-magnetic>
          Back home
        </Link>
        <Link className="btn ghost" href={pages.work.href} data-magnetic>
          See the work
          <Icon name="arrowOut" size={18} strokeWidth={2} />
        </Link>
      </div>
      <p className="tyWrite fade f3">
        Forgot something? <Link href={pages.contact.href}>Write another note</Link>
      </p>
    </section>
  );
}
