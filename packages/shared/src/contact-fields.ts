/**
 * The contact form's choices and wording. Kept free of the validation library so
 * the live letter preview costs the visitor almost nothing to load.
 */

/** What a visitor can ask for. `phrase` is how it reads inside the letter. */
export const CONTACT_NEEDS = [
  { id: "website", label: "Website", phrase: "a website" },
  { id: "booking", label: "Booking or shop", phrase: "online booking or a shop" },
  { id: "dashboard", label: "Dashboard", phrase: "a dashboard" },
  { id: "mobile-app", label: "Mobile app", phrase: "a mobile app" },
  { id: "secure-app", label: "Secure web app", phrase: "a secure web app" },
  { id: "seo", label: "SEO and speed", phrase: "SEO and speed" },
] as const;

export const CONTACT_TIMINGS = [
  { id: "soon", label: "Soon", phrase: "as soon as we can" },
  { id: "months", label: "In a few months", phrase: "in the next few months" },
  { id: "exploring", label: "Just exploring", phrase: "I am just exploring" },
] as const;

export type ContactNeed = (typeof CONTACT_NEEDS)[number]["id"];
export type ContactTiming = (typeof CONTACT_TIMINGS)[number]["id"];

/** Longest text each field accepts. The same numbers go on the inputs. */
export const CONTACT_LIMITS = { name: 80, email: 160, note: 2000 } as const;

/** A contact message as it is sent to the API. */
export interface ContactMessage {
  name: string;
  email: string;
  needs: ContactNeed[];
  timing: ContactTiming;
  note: string;
  /** Honeypot: people never see this field, so it must stay empty. */
  company: string;
}

export function isContactNeed(value: string): value is ContactNeed {
  return CONTACT_NEEDS.some((need) => need.id === value);
}

function joinPhrases(phrases: string[]): string {
  if (phrases.length === 0) return "something new";
  if (phrases.length === 1) return phrases[0];
  return `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}`;
}

export function describeNeeds(needs: readonly ContactNeed[]): string {
  return joinPhrases(CONTACT_NEEDS.filter((need) => needs.includes(need.id)).map((need) => need.phrase));
}

export function describeTiming(timing: ContactTiming): string {
  return (CONTACT_TIMINGS.find((item) => item.id === timing) ?? CONTACT_TIMINGS[0]).phrase;
}

/** Plain-text letter used by the email and WhatsApp fallbacks. */
export function composeLetter(message: Pick<ContactMessage, "name" | "email" | "needs" | "timing" | "note">): string {
  return [
    `Hi MTM, I'm ${message.name}.`,
    `I'd like help with ${describeNeeds(message.needs)}.`,
    `Timing: ${describeTiming(message.timing)}.`,
    message.note,
    `Reply to: ${message.email}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
