"use client";

import Mtm from "@/components/ui/Mtm";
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
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type FormEvent } from "react";
import SendScene, { SEND_TIMES, type SendStage } from "@/components/sections/contact/SendScene";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { contactConfig, pages, THANK_YOU_PATH } from "@/config/site";
import { contactChannels } from "@/lib/contact/channels";
import { allowSend, sessionStore, tooFast } from "@/lib/contact/guard";
import { rememberSent } from "@/lib/contact/sent";
import { NotActivatedError, sendMessage, type AppChoice, type LetterLinks } from "@/lib/contact/transport";
import type { IconName } from "@/content/icons";
import { pause } from "@/lib/pause";

const NEED_ICONS: Record<ContactNeed, IconName> = {
  website: "website",
  booking: "booking",
  dashboard: "dashboard",
  "mobile-app": "mobile",
  "secure-app": "secure",
  seo: "seo",
};

const FIELD_ORDER: ContactField[] = ["needs", "name", "email", "note"];
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

const emptyFields = { name: "", email: "", note: "", company: "" };

/** Only the channels that can receive a message. */
const channels = contactChannels(contactConfig).filter((channel) => channel.id === "email" || channel.id === "whatsapp");

/** Whether the site can deliver a note itself, without another app. */
const sendsItself = Boolean(contactConfig.apiUrl || contactConfig.formEndpoint);

/** The send buttons. The first is the one the Enter key uses. */
const WAYS: { value?: AppChoice; label: string; icon: IconName }[] = sendsItself
  ? [
      { label: "Send my note", icon: "send" },
      ...(contactConfig.whatsapp ? [{ value: "whatsapp" as const, label: "Send on WhatsApp", icon: "chat" as const }] : []),
    ]
  : contactConfig.whatsapp && contactConfig.email
    ? [
        { value: "whatsapp", label: "Send on WhatsApp", icon: "chat" },
        { value: "email", label: "Send by email", icon: "mail" },
      ]
    : [{ label: "Send my note", icon: "send" }];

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
  /** The sending scene, while a note is leaving. */
  const [scene, setScene] = useState<{ stage: SendStage; name: string } | null>(null);
  const router = useRouter();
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

  const mounted = useRef(true);
  useEffect(() => {
    openedAt.current = Date.now();
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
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

  /** A field is checked as soon as it is left with something in it. */
  const checkField = async (event: FocusEvent<HTMLFormElement>) => {
    const { name, value } = event.target as unknown as HTMLInputElement;
    if ((name !== "name" && name !== "email" && name !== "note") || !value.trim()) return;
    const validate = await loadCheck();
    const found = validate({ ...fields, [name]: value, needs, timing }).errors[name];
    setErrors((current) => ({ ...current, [name]: found }));
  };

  const update = (key: keyof typeof emptyFields) => (event: { target: { value: string } }) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    if (key !== "company") setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  };

  const toggleNeed = (id: ContactNeed) => {
    setChosen(needs.includes(id) ? needs.filter((item) => item !== id) : [...needs, id]);
    setErrors((current) => ({ ...current, needs: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy.current) return;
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
        if (first) formRef.current?.querySelector<HTMLElement>(first === "needs" ? ".need" : `[name="${first}"]`)?.focus();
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
      if (transport === "preview") {
        setNotice({ text: "Contact details aren't set up yet, so nothing was sent." });
        return;
      }
      router.prefetch(THANK_YOU_PATH);
      const show = (stage: SendStage) => setScene({ stage, name: data.name });
      show("seal");
      try {
        await Promise.all([done, pause(SEND_TIMES.seal)]);
      } catch (error) {
        setScene(null);
        setNotice({
          text:
            error instanceof NotActivatedError
              ? "Sending from this page isn't switched on yet. Your words are still here, so please use one of these."
              : "That didn't send. Your words are still here, so please try again.",
          links,
        });
        return;
      }
      show("fly");
      await pause(SEND_TIMES.fly);
      show("farewell");
      await pause(SEND_TIMES.farewell);
      rememberSent(sessionStore(), { name: data.name, email: data.email, transport, links });
      if (!mounted.current) return;
      // The goodbye stays on screen until the thank-you page is ready.
      setFields(emptyFields);
      setChosen(null);
      setTiming("soon");
      router.push(THANK_YOU_PATH);
    } finally {
      busy.current = false;
    }
  };

  const field = (name: "name" | "email" | "note") => ({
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

  const firstNeed = CONTACT_NEEDS.find((need) => needs.includes(need.id));

  return (
    <div className={`studio ${className}`}>
      {scene && <SendScene stage={scene.stage} name={scene.name} />}
      <div className="aurora" aria-hidden="true" />
      <form ref={formRef} className="builder" onSubmit={submit} onFocus={loadCheck} onBlur={checkField} noValidate>
        <fieldset aria-describedby={errors.needs ? "contact-needs-error" : undefined}>
          <legend>What do you need?</legend>
          <div className="needs">
            {CONTACT_NEEDS.map((need) => (
              <button key={need.id} type="button" className="need" aria-pressed={needs.includes(need.id)} onClick={() => toggleNeed(need.id)}>
                <Icon name={NEED_ICONS[need.id]} size={28} strokeWidth={1.6} />
                {need.label}
              </button>
            ))}
          </div>
          {problem("needs")}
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

        <div className="sendRow">
          {WAYS.map((way, index) => (
            <button
              key={way.label}
              type="submit"
              className={index ? "btn ghost" : "btn"}
              value={way.value}
              data-magnetic
              disabled={scene !== null}
              // Pressing must not move focus first: the check that runs when a
              // field is left could push this button away before the click lands.
              onMouseDown={(event) => event.preventDefault()}
            >
              {way.label}
              <Icon name={way.icon} size={18} strokeWidth={2} />
            </button>
          ))}
        </div>

        <p className="consent">
          Your details are only used to reply to you. <Link href={pages.privacy.href}>Privacy</Link>
        </p>
      </form>

      <div className="letterCol">
        <div className="paper">
          <div className={`letter${variant === "page" && ready ? " sealed" : ""}`}>
            <div className="letterHead">
              <span>
                To: <Mtm />
                <br />
                From: {variant === "page" && fields.name.trim() ? fields.name.trim() : "your idea"}
              </span>
              <span className="stampBox" aria-hidden="true">
                <Icon name={variant === "page" && firstNeed ? NEED_ICONS[firstNeed.id] : "send"} size={28} strokeWidth={1.5} />
              </span>
            </div>
            <p className="body2">
              Hi <Mtm />, I&apos;m <span className="blank">{fields.name.trim() || "your name"}</span>. I&apos;d like help with{" "}
              <span className="blank">{describeNeeds(needs)}</span>. Timing: <span className="blank">{describeTiming(timing)}</span>. {fields.note}
            </p>
            <span className="sign">Talk soon.</span>
            {variant === "page" && (
              <span className="seal" aria-hidden="true">
                <Logo ref={sealMark} />
              </span>
            )}
          </div>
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
