/**
 * What the thank-you page needs to know about the note just sent. It is kept for
 * this browser tab only, and read back with care because anything can write to
 * storage.
 */
import type { LetterLinks, Transport } from "./transport";

export const SENT_KEY = "mtm-sent";

export interface SentNote {
  name: string;
  email: string;
  transport: Transport;
  links: LetterLinks;
}

type Store = Pick<Storage, "getItem" | "setItem">;

const TRANSPORTS: Transport[] = ["api", "inbox", "email", "whatsapp"];

export function rememberSent(store: Store | null, note: SentNote): void {
  try {
    store?.setItem(SENT_KEY, JSON.stringify(note));
  } catch {
    // Private browsing: the thank-you page simply stays general.
  }
}

const text = (value: unknown, limit: number) => (typeof value === "string" ? value.slice(0, limit) : "");

export function parseSent(raw: string | null): SentNote | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<SentNote> | null;
    const transport = TRANSPORTS.find((item) => item === data?.transport);
    if (!data || !transport) return null;
    const whatsapp = text(data.links?.whatsapp, 4000);
    const email = text(data.links?.email, 4000);
    return {
      name: text(data.name, 80),
      email: text(data.email, 160),
      transport,
      // Only the two kinds of link the form writes are ever offered.
      links: {
        whatsapp: whatsapp.startsWith("https://wa.me/") ? whatsapp : undefined,
        email: email.startsWith("mailto:") ? email : undefined,
      },
    };
  } catch {
    return null;
  }
}
