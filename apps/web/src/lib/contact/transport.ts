/**
 * How a contact message leaves the browser. A static site cannot receive mail, so
 * it posts to the API when there is one, otherwise it opens WhatsApp or the
 * visitor's own email app, and says so honestly when nothing is set up.
 * Connecting the back end only needs NEXT_PUBLIC_API_URL; the form does not change.
 */
import { composeLetter, type ContactMessage } from "@mtm/shared/contact-fields";

export interface TransportConfig {
  apiUrl: string;
  email: string;
  whatsapp: string;
}

export type Transport = "api" | "email" | "whatsapp" | "preview";
/** The apps a visitor can choose between when there is no API. */
export type AppChoice = "whatsapp" | "email";

/** Links that open the letter in another app, offered after sending or on failure. */
export interface LetterLinks {
  email?: string;
  whatsapp?: string;
}

/** WhatsApp and some email apps cut or refuse very long links. */
export const LINK_TEXT_LIMIT = 1400;
const API_TIMEOUT_MS = 15_000;

/** The API wins. Without it, the visitor's choice, then WhatsApp, then email. */
export function pickTransport(config: TransportConfig, choice?: AppChoice): Transport {
  if (config.apiUrl) return "api";
  if (choice && config[choice]) return choice;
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

export async function postToApi(apiUrl: string, message: ContactMessage, request: typeof fetch = fetch): Promise<void> {
  const response = await request(`${apiUrl}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(message),
    // Older iPhones do not have AbortSignal.timeout.
    signal: "timeout" in AbortSignal ? AbortSignal.timeout(API_TIMEOUT_MS) : undefined,
  });
  if (!response.ok) throw new Error(`Contact request failed with status ${response.status}`);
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
  // "_self" hands the address to the email app and leaves this page where it is.
  if (transport === "email" && links.email) window.open(links.email, "_self");
  if (transport === "whatsapp" && links.whatsapp) window.open(links.whatsapp, "_blank", "noopener,noreferrer");
  return { transport, links, done: Promise.resolve() };
}
