"use client";

import Mtm from "@/components/ui/Mtm";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { contactConfig, site } from "@/config/site";
import { cleanMessage, emailNote, MESSAGE_LIMIT, THINKING_MS, whatsappNote, type SavedAnswer } from "@/lib/chat";
import { motionOff } from "@/lib/motion";

type Message =
  | { id: number; from: "visitor"; text: string }
  /** A saved answer to one of the five questions. */
  | { id: number; from: "helper"; kind: "saved"; text: string; asked: string }
  /** The hand-over to a person, for anything typed. */
  | { id: number; from: "helper"; kind: "person"; asked: string };

interface ChatHelperProps {
  greeting: string;
  intro: string;
  person: string;
  answers: SavedAnswer[];
}

const order = (index: number) => ({ "--i": index }) as CSSProperties;

/** The ways to reach a person, carrying what the visitor wrote. */
function PersonLinks({ asked }: { asked: string }) {
  const { instagram, email, whatsapp } = contactConfig;
  const note = `Hello ${site.name}, ${asked}`;
  return (
    <ul className="chatWays">
      <li style={order(0)}>
        {instagram ? (
          <a className="chatWay instagram" href={instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        ) : (
          // The profile address comes later, as in the footer.
          <span className="chatWay soon">Instagram · soon</span>
        )}
      </li>
      {email && (
        <li style={order(1)}>
          <a className="chatWay gmail" href={emailNote(email, `A question for ${site.name}`, note)}>
            <Icon name="mail" size={18} />
            {email.endsWith("@gmail.com") ? "Gmail" : "Email"}
          </a>
        </li>
      )}
      {whatsapp && (
        <li style={order(2)}>
          <a className="chatWay whatsapp" href={whatsappNote(whatsapp, note)} target="_blank" rel="noopener noreferrer">
            <Icon name="chat" size={18} />
            WhatsApp
          </a>
        </li>
      )}
    </ul>
  );
}

/**
 * The round button in the corner and the small chat it opens. Nothing typed here
 * is sent anywhere: it travels only if the visitor opens one of the links.
 */
export default function ChatHelper({ greeting, intro, person, answers }: ChatHelperProps) {
  const [open, setOpen] = useState(false);
  /** The panel is built on first use, then only hidden, so the talk is kept. */
  const [used, setUsed] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [waiting, setWaiting] = useState(0);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const timers = useRef(new Set<number>());
  const nextId = useRef(0);

  useEffect(() => {
    const running = timers.current;
    return () => running.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!open) return;
    // A mouse user can type at once; on touch the keyboard would cover the questions.
    const fine = window.matchMedia("(pointer: fine)").matches;
    (fine ? input.current : panel.current)?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      launcher.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Brings the newest part into view: the start of a reply, or the waiting dots.
  useEffect(() => {
    const box = log.current;
    if (!box || !open || messages.length === 0) return;
    const replies = box.querySelectorAll<HTMLElement>(".chatMsg");
    const last = replies[replies.length - 1];
    box.scrollTo({ top: waiting ? box.scrollHeight : last.offsetTop - 12, behavior: motionOff() ? "auto" : "smooth" });
  }, [messages, waiting, open]);

  const say = (message: Omit<Extract<Message, { from: "visitor" }>, "id">) =>
    setMessages((list) => [...list, { ...message, id: ++nextId.current }]);

  /** Shows the dots for a moment, then the reply. Each message gets its own. */
  const reply = (make: (id: number) => Message) => {
    setWaiting((count) => count + 1);
    const timer = window.setTimeout(
      () => {
        timers.current.delete(timer);
        const message = make(++nextId.current);
        setMessages((list) => [...list, message]);
        setWaiting((count) => count - 1);
      },
      motionOff() ? 0 : THINKING_MS,
    );
    timers.current.add(timer);
  };

  const pick = ({ label, answer }: SavedAnswer) => {
    say({ from: "visitor", text: label });
    reply((id) => ({ id, from: "helper", kind: "saved", text: answer, asked: label }));
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = cleanMessage(draft);
    if (!text) return;
    setDraft("");
    say({ from: "visitor", text });
    reply((id) => ({ id, from: "helper", kind: "person", asked: text }));
  };

  const toggle = () => {
    setUsed(true);
    setOpen((value) => !value);
  };

  return (
    <aside className={open ? "chat open" : "chat"} aria-label="Chat helper">
      {used && (
        <div ref={panel} className="chatPanel" id="chat-panel" role="dialog" aria-labelledby="chat-title" tabIndex={-1} hidden={!open}>
          <header className="chatHead">
            <span className="chatFace" aria-hidden="true">
              <Logo />
            </span>
            <div>
              <p className="disp" id="chat-title">
                <Mtm /> helper
              </p>
              <small>Automatic replies</small>
            </div>
            <button
              type="button"
              className="round chatClose"
              aria-label="Close chat"
              onClick={() => {
                setOpen(false);
                launcher.current?.focus();
              }}
            >
              <span aria-hidden="true">×</span>
            </button>
          </header>

          <div ref={log} className="chatLog" role="log" aria-live="polite" aria-label="Conversation" tabIndex={0}>
            <div className="chatHello">
              <p className="disp">
                {greeting.split(" ").map((word, index) => (
                  <span key={index} style={order(index)}>
                    {word}{" "}
                  </span>
                ))}
              </p>
              <p>{intro}</p>
            </div>

            {messages.map((message) => (
              <div key={message.id} className={`chatMsg ${message.from}`}>
                <span className="visually-hidden">{message.from === "visitor" ? "You said:" : "Reply:"}</span>
                {message.from === "visitor" ? (
                  <p>{message.text}</p>
                ) : message.kind === "saved" ? (
                  <>
                    <p>{message.text}</p>
                    {contactConfig.whatsapp && (
                      <a
                        className="chatSend"
                        href={whatsappNote(contactConfig.whatsapp, `Hello ${site.name}, I have a question: ${message.asked}`)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Icon name="send" size={18} />
                        Reply on WhatsApp
                      </a>
                    )}
                  </>
                ) : (
                  <>
                    <p>{person}</p>
                    <PersonLinks asked={message.asked} />
                  </>
                )}
              </div>
            ))}

            {waiting > 0 && (
              <div className="chatThinking">
                <span className="visually-hidden">Thinking</span>
                <i />
                <i />
                <i />
              </div>
            )}

            <ul className="chatPicks" aria-label="Suggested questions">
              {answers.map((item, index) => (
                <li key={item.label} style={order(index)}>
                  <button type="button" onClick={() => pick(item)}>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <form className="chatForm" onSubmit={send}>
            <input
              ref={input}
              type="text"
              value={draft}
              maxLength={MESSAGE_LIMIT}
              placeholder="Write your message"
              aria-label="Your message"
              autoComplete="off"
              enterKeyHint="send"
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" aria-label="Send message">
              <Icon name="send" size={20} />
            </button>
          </form>
        </div>
      )}

      <button
        ref={launcher}
        type="button"
        className="chatLauncher"
        aria-label={open ? "Close the chat helper" : "Open the chat helper"}
        aria-expanded={open}
        aria-controls={used ? "chat-panel" : undefined}
        onClick={toggle}
      >
        <span className="chatOrbit" aria-hidden="true" />
        <span className="chatBubble" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </aside>
  );
}
