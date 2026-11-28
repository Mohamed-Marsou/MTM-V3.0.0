"use client";

import {
  CONTACT_LIMITS,
  CONTACT_NEEDS,
  CONTACT_TIMINGS,
  describeNeeds,
  describeTiming,
  isContactNeed,
  type ContactNeed,
  type ContactTiming,
} from "@mtm/shared/contact-fields";
import type { checkContact, ContactField } from "@mtm/shared/contact";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { contactConfig, pages } from "@/config/site";
import { contactChannels } from "@/lib/contact/channels";
import { allowSend, sessionStore, tooFast } from "@/lib/contact/guard";
import { sendMessage, type AppChoice, type LetterLinks, type Transport } from "@/lib/contact/transport";
import type { IconName } from "@/content/icons";
import { prefersReducedMotion } from "@/lib/motion";

const NEED_ICONS: Record<ContactNeed, IconName> = {
  website: "website",
  booking: "booking",
  dashboard: "dashboard",
  "mobile-app": "mobile",
  "secure-app": "secure",
  seo: "seo",
};

/** What really happened, for each way a note can leave. */
const OUTCOMES: Record<Transport, string> = {
  api: "Your note was delivered. I'll reply by email.",
  email: "Your email app should open with the note ready. Press send there to finish.",
  whatsapp: "WhatsApp should open with the note ready. Press send there to finish.",
  preview: "Contact details aren't set up yet, so nothing was sent.",
};

const FLIGHT_MS = 1100;
const FIELD_ORDER: ContactField[] = ["name", "email", "note"];
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

type Phase = { name: "writing" } | { name: "flying" } | { name: "sent"; transport: Transport; links: LetterLinks };

const emptyFields = { name: "", email: "", note: "", company: "" };

/** Only the channels that can receive a message. */
const channels = contactChannels(contactConfig).filter((channel) => channel.id === "email" || channel.id === "whatsapp");

/** Without an API, and with both apps set up, the visitor picks one. */
const offersChoice = !contactConfig.apiUrl && Boolean(contactConfig.whatsapp) && Boolean(contactConfig.email);

/** "?needs=seo,booking" arrives from the services page. */
function needsFromAddress(search: string): ContactNeed[] | null {
  const asked = (new URLSearchParams(search).get("needs") ?? "").split(",").filter(isContactNeed);
  return asked.length ? [...new Set(asked)] : null;
}

function subscribeAddress(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

export default function ContactStudio({ className, variant = "home" }: { className: "reveal" | "enter"; variant?: "home" | "page" }) {
  const [fields, setFields] = useState(emptyFields);
  const [chosen, setChosen] = useState<ContactNeed[] | null>(null);
  const [timing, setTiming] = useState<ContactTiming>("soon");
  const [phase, setPhase] = useState<Phase>({ name: "writing" });
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [notice, setNotice] = useState<{ text: string; links?: LetterLinks } | null>(null);
  const search = useSyncExternalStore(
    subscribeAddress,
    () => window.location.search,
    () => "",
  );
  const needs = chosen ?? (variant === "page" ? needsFromAddress(search) : null) ?? ["website"];
  const busy = useRef(false);
  const openedAt = useRef(0);
  const check = useRef<typeof checkContact | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const { mark: sealMark, play: playSeal } = useEclipse();

  const ready = Boolean(fields.name.trim()) && looksLikeEmail(fields.email);
  const inkLevel = [needs.length > 0, Boolean(fields.name.trim()), looksLikeEmail(fields.email)].filter(Boolean).length;
  const inkText = ready
    ? "Sealed and ready to send."
    : fields.name.trim()
      ? "Now your email, so I can reply."
      : looksLikeEmail(fields.email)
        ? "Add your name to seal it."
        : "Add your name and email to seal it.";

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  // The seal's mark plays its eclipse the moment the letter is ready.
  const wasReady = useRef(false);
  useEffect(() => {
    if (variant === "page" && ready && !wasReady.current) playSeal(() => undefined);
    wasReady.current = ready;
  }, [ready, variant, playSeal]);

  /** The checking code is fetched as soon as someone starts writing. */
  const loadCheck = async () => {
    check.current ??= (await import("@mtm/shared/contact")).checkContact;
    return check.current;
  };

  const update = (key: keyof typeof emptyFields) => (event: { target: { value: string } }) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    if (key !== "company") setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  };

  const toggleNeed = (id: ContactNeed) =>
    setChosen(needs.includes(id) ? needs.filter((item) => item !== id) : [...needs, id]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy.current || phase.name !== "writing") return;
    // The button that was used. Pressing Enter in a field counts as the first one.
    const choice = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") as AppChoice | null | undefined;
    busy.current = true;
    try {
      // Usually already loaded, so apps open straight from the click.
      const validate = check.current ?? (await loadCheck());
      const { data, errors: found, bot } = validate({ ...fields, needs, timing });
      // A filled honeypot means a bot. It gets no answer at all.
      if (bot) return;
      if (!data) {
        setErrors(found);
        const first = FIELD_ORDER.find((field) => found[field]);
        if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
      }
      setErrors({});
      if (tooFast(openedAt.current, Date.now())) {
        setNotice({ text: "That was quick. Give it a few seconds, then send again." });
        return;
      }
      if (!allowSend(sessionStore(), Date.now())) {
        setNotice({ text: "You have sent a few notes just now. Please wait a few minutes before sending another." });
        return;
      }
      setNotice(null);
      const { transport, links, done } = sendMessage(contactConfig, data, choice ?? undefined);
      const flight = prefersReducedMotion() ? 0 : FLIGHT_MS;
      setPhase({ name: "flying" });
      if (window.matchMedia("(max-width: 960px)").matches) letterRef.current?.scrollIntoView({ block: "center" });
      try {
        await Promise.all([done, new Promise((resolve) => window.setTimeout(resolve, flight))]);
        setPhase({ name: "sent", transport, links });
      } catch {
        setPhase({ name: "writing" });
        setNotice({ text: "That didn't send. Your words are still here, so please try again.", links });
      }
    } finally {
      busy.current = false;
    }
  };

  const writeAnother = () => {
    setFields(emptyFields);
    setChosen(null);
    setPhase({ name: "writing" });
    openedAt.current = Date.now();
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus());
  };

  const field = (name: ContactField) => ({
    name,
    value: fields[name],
    onChange: update(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });
  const problem = (name: ContactField) =>
    errors[name] ? (
      <p className="fieldError" id={`contact-${name}-error`}>
        {errors[name]}
      </p>
    ) : null;

  const SentHeading = variant === "page" ? "h2" : "h3";
  const firstNeed = CONTACT_NEEDS.find((need) => needs.includes(need.id));

  return (
    <div className={`studio ${className}`}>
      <div className="aurora" aria-hidden="true" />
      <form ref={formRef} className="builder" onSubmit={submit} onFocus={loadCheck} noValidate>
        <fieldset>
          <legend>What do you need?</legend>
          <div className="needs">
            {CONTACT_NEEDS.map((need) => (
              <button key={need.id} type="button" className="need" aria-pressed={needs.includes(need.id)} onClick={() => toggleNeed(need.id)}>
                <Icon name={NEED_ICONS[need.id]} size={28} strokeWidth={1.6} />
                {need.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>When?</legend>
          <div className="seg">
            {CONTACT_TIMINGS.map((item) => (
              <button key={item.id} type="button" aria-pressed={timing === item.id} onClick={() => setTiming(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="duo">
          <div className="fieldWrap">
            <label className="field">
              Your name
              <input type="text" autoComplete="name" placeholder="How should I call you?" maxLength={CONTACT_LIMITS.name} required {...field("name")} />
            </label>
            {problem("name")}
          </div>
          <div className="fieldWrap">
            <label className="field">
              Email
              <input type="email" autoComplete="email" inputMode="email" placeholder="name@example.com" maxLength={CONTACT_LIMITS.email} required {...field("email")} />
            </label>
            {problem("email")}
          </div>
        </div>

        <div className="fieldWrap">
          <label className="field">
            Anything else? (optional)
            <textarea className="short" placeholder="One or two lines about your idea" maxLength={CONTACT_LIMITS.note} {...field("note")} />
          </label>
          {problem("note")}
        </div>

        <label className="trap" aria-hidden="true">
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" value={fields.company} onChange={update("company")} />
        </label>

        {variant === "page" && (
          <div className="ink" style={{ "--ink-level": `${[8, 34, 67, 100][inkLevel]}%` } as CSSProperties}>
            <span className="inkBar" aria-hidden="true">
              <i />
            </span>
            <p aria-live="polite">{inkText}</p>
          </div>
        )}

        {notice && (
          <div className="formError" role="alert">
            <p>{notice.text}</p>
            {notice.links && (notice.links.email || notice.links.whatsapp) && (
              <p className="formLinks">
                {notice.links.email && <a href={notice.links.email}>Send by email instead</a>}
                {notice.links.whatsapp && (
                  <a href={notice.links.whatsapp} target="_blank" rel="noopener noreferrer">
                    Send on WhatsApp instead
                  </a>
                )}
              </p>
            )}
          </div>
        )}

        {offersChoice ? (
          <div className="sendRow">
            <button type="submit" className="btn" value="whatsapp" data-magnetic disabled={phase.name === "flying"}>
              Send on WhatsApp
              <Icon name="chat" size={18} strokeWidth={2} />
            </button>
            <button type="submit" className="btn ghost" value="email" data-magnetic disabled={phase.name === "flying"}>
              Send by email
              <Icon name="mail" size={18} strokeWidth={2} />
            </button>
          </div>
        ) : (
          <button type="submit" className="btn" data-magnetic disabled={phase.name === "flying"}>
            Send my note
            <Icon name="send" size={18} strokeWidth={2} />
          </button>
        )}

        <p className="consent">
          Your details are only used to reply to you. <Link href={pages.privacy.href}>Privacy</Link>
        </p>
      </form>

      <div className="letterCol">
        <div className="paper" ref={letterRef}>
          {phase.name !== "sent" ? (
            <div className={`letter${phase.name === "flying" ? " flying" : ""}${variant === "page" && ready ? " sealed" : ""}`}>
              <div className="letterHead">
                <span>
                  To: MTM
                  <br />
                  From: {variant === "page" && fields.name.trim() ? fields.name.trim() : "your idea"}
                </span>
                <span className="stampBox" aria-hidden="true">
                  <Icon name={variant === "page" && firstNeed ? NEED_ICONS[firstNeed.id] : "send"} size={28} strokeWidth={1.5} />
                </span>
              </div>
              <p className="body2">
                Hi MTM, I&apos;m <span className="blank">{fields.name.trim() || "your name"}</span>. I&apos;d like help with{" "}
                <span className="blank">{describeNeeds(needs)}</span>. Timing: <span className="blank">{describeTiming(timing)}</span>. {fields.note}
              </p>
              <span className="sign">Talk soon.</span>
              {variant === "page" && (
                <span className="seal" aria-hidden="true">
                  <Logo ref={sealMark} />
                </span>
              )}
            </div>
          ) : (
            <div className="sentCard" role="status">
              <svg viewBox="0 0 220 120" aria-hidden="true">
                <path pathLength={1} d="M8 108C60 112 96 90 100 66S74 48 82 70s58 14 94-34M206 16l-46 16 20 8 6 22z" />
              </svg>
              <SentHeading className="disp">
                {phase.transport === "preview" ? "Not sent " : "Off it "}
                <em>{phase.transport === "preview" ? "yet." : "goes."}</em>
              </SentHeading>
              <p className="lead">{OUTCOMES[phase.transport]}</p>
              {phase.transport !== "api" && (phase.links.email || phase.links.whatsapp) && (
                <p className="formLinks">
                  {phase.links.email && <a href={phase.links.email}>{phase.transport === "email" ? "Open the email again" : "Send by email"}</a>}
                  {phase.links.whatsapp && (
                    <a href={phase.links.whatsapp} target="_blank" rel="noopener noreferrer">
                      {phase.transport === "whatsapp" ? "Open WhatsApp again" : "Send on WhatsApp"}
                    </a>
                  )}
                </p>
              )}
              <button type="button" className="btn ghost" onClick={writeAnother}>
                Write another
              </button>
            </div>
          )}
        </div>

        {variant === "home" && channels.length > 0 && (
          <div className="channels">
            {channels.map((channel) => (
              <a
                key={channel.id}
                className="channel"
                href={channel.href}
                target={channel.href.startsWith("https:") ? "_blank" : undefined}
                rel="noopener noreferrer"
              >
                <small>{channel.label}</small>
                <b>{channel.value}</b>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
