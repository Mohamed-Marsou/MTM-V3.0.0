/**
 * How a contact message leaves the browser. A static site cannot send mail by
 * itself, so a note is posted to the API when there is one, otherwise to the
 * form-to-email service, which delivers it to the owner's inbox. A visitor may
 * choose WhatsApp or their own email app instead; those open with the letter
 * written and the visitor presses send there. Connecting the back end only needs
 * NEXT_PUBLIC_API_URL; the form does not change.
 */
import { composeLetter, describeNeeds, describeTiming, type ContactMessage } from "@mtm/shared/contact-fields";

export interface TransportConfig {
  apiUrl: string;
  /** Address of the form-to-email service. Empty switches it off. */
  formEndpoint: string;
  email: string;
  whatsapp: string;
}

export type Transport = "api" | "inbox" | "email" | "whatsapp" | "preview";
/** The apps a visitor can send through instead of the site. */
export type AppChoice = "whatsapp" | "email";

/** Links that open the letter in another app, offered after sending or on failure. */
export interface LetterLinks {
  email?: string;
  whatsapp?: string;
}

/** WhatsApp and some email apps cut or refuse very long links. */
export const LINK_TEXT_LIMIT = 1400;
const SEND_TIMEOUT_MS = 15_000;

/** The service has not been switched on by its owner yet. */
export class NotActivatedError extends Error {}

/** An app the visitor chose wins. Otherwise the site sends it, if it can. */
export function pickTransport(config: TransportConfig, choice?: AppChoice): Transport {
  if (choice && config[choice]) return choice;
  if (config.apiUrl) return "api";
  if (config.formEndpoint) return "inbox";
  if (config.whatsapp) return "whatsapp";
  if (config.email) return "email";
  return "preview";
}

export function letterText(message: ContactMessage, limit = LINK_TEXT_LIMIT): string {
  const letter = composeLetter(message);
  if (letter.length <= limit) return letter;
  // Room left for the note, after its blank line and the three dots.
  const spare = limit - composeLetter({ ...message, note: "" }).length - 5;
  return composeLetter({ ...message, note: `${message.note.slice(0, Math.max(0, spare))}...` });
}

export function mailtoLink(email: string, message: ContactMessage): string {
  const subject = encodeURIComponent(`Project note from ${message.name}`);
  const body = encodeURIComponent(letterText(message));
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

export function whatsappLink(phone: string, message: ContactMessage): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(letterText(message))}`;
}

export function letterLinks(config: TransportConfig, message: ContactMessage): LetterLinks {
  return {
    email: config.email ? mailtoLink(config.email, message) : undefined,
    whatsapp: config.whatsapp ? whatsappLink(config.whatsapp, message) : undefined,
  };
}

async function post(address: string, body: unknown, request: typeof fetch): Promise<Response> {
  return request(address, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    // Older iPhones do not have AbortSignal.timeout.
    signal: "timeout" in AbortSignal ? AbortSignal.timeout(SEND_TIMEOUT_MS) : undefined,
  });
}

export async function postToApi(apiUrl: string, message: ContactMessage, request: typeof fetch = fetch): Promise<void> {
  const response = await post(`${apiUrl}/contact`, message, request);
  if (!response.ok) throw new Error(`Contact request failed with status ${response.status}`);
}

/** The email the owner receives, one row per answer. Replying goes to `email`. */
export function inboxFields(message: ContactMessage): Record<string, string> {
  return {
    _subject: `New project note from ${message.name}`,
    _template: "table",
    // The form has its own spam checks, and a puzzle page cannot be shown here.
    _captcha: "false",
    name: message.name,
    email: message.email,
    "What they need": describeNeeds(message.needs),
    When: describeTiming(message.timing),
    Note: message.note || "(no note)",
  };
}

export async function postToInbox(endpoint: string, message: ContactMessage, request: typeof fetch = fetch): Promise<void> {
  const response = await post(endpoint, inboxFields(message), request);
  // The service answers 200 even when it refuses, so its own verdict counts.
  const answer = (await response.json().catch(() => null)) as { success?: unknown; message?: unknown } | null;
  if (response.ok && String(answer?.success) === "true") return;
  if (/activat/i.test(String(answer?.message))) throw new NotActivatedError("The form service is waiting to be activated.");
  throw new Error(`Contact request failed with status ${response.status}`);
}

/** Call from the submit handler itself, so opening another app counts as a user action. */
export function sendMessage(
  config: TransportConfig,
  message: ContactMessage,
  choice?: AppChoice,
): { transport: Transport; links: LetterLinks; done: Promise<void> } {
  const transport = pickTransport(config, choice);
  const links = letterLinks(config, message);
  if (transport === "api") return { transport, links, done: postToApi(config.apiUrl, message) };
  if (transport === "inbox") return { transport, links, done: postToInbox(config.formEndpoint, message) };
  // "_self" hands the address to the email app and leaves this page where it is.
  if (transport === "email" && links.email) window.open(links.email, "_self");
  if (transport === "whatsapp" && links.whatsapp) window.open(links.whatsapp, "_blank", "noopener,noreferrer");
  return { transport, links, done: Promise.resolve() };
}
