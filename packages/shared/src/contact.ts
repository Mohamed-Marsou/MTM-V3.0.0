/**
 * The one source of truth for a valid contact message. The browser checks with it
 * today; the API must check with it again when it exists. It uses the compact
 * build of zod to keep the page light.
 */
import * as z from "zod/mini";
import { CONTACT_LIMITS, CONTACT_NEEDS, CONTACT_TIMINGS, type ContactMessage, type ContactNeed, type ContactTiming } from "./contact-fields";

const needIds = CONTACT_NEEDS.map((need) => need.id) as [ContactNeed, ...ContactNeed[]];
const timingIds = CONTACT_TIMINGS.map((timing) => timing.id) as [ContactTiming, ...ContactTiming[]];

/** Letters, numbers, punctuation and line breaks, but no hidden control codes. */
const noControlCodes = (value: string) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value);
const oneLine = (value: string) => !/[\r\n]/.test(value);

export const contactMessageSchema: z.ZodMiniType<ContactMessage> = z.object({
  name: z.string().check(
    z.trim(),
    z.minLength(1, { error: "Please add your name." }),
    z.maxLength(CONTACT_LIMITS.name, { error: "That name is too long." }),
    z.refine((value) => value === "" || ([...value].length >= 2 && /\p{L}/u.test(value)), { error: "Please write your name, two letters or more." }),
    z.refine((value) => oneLine(value) && noControlCodes(value), { error: "Please use plain text for your name." }),
  ),
  email: z.string().check(
    z.trim(),
    z.maxLength(CONTACT_LIMITS.email, { error: "That email address is too long." }),
    z.email({ error: "Please check your email address." }),
  ),
  needs: z.array(z.enum(needIds)).check(z.minLength(1, { error: "Pick at least one thing you need." }), z.maxLength(needIds.length)),
  timing: z.enum(timingIds),
  note: z.string().check(
    z.trim(),
    z.maxLength(CONTACT_LIMITS.note, { error: `Please keep the note under ${CONTACT_LIMITS.note} characters.` }),
    z.refine(noControlCodes, { error: "Please remove unusual characters from the note." }),
  ),
  company: z.string().check(z.maxLength(0)),
});

export type ContactField = "needs" | "name" | "email" | "note";

export interface ContactCheck {
  data: ContactMessage | null;
  /** The first problem for each field a person can see. */
  errors: Partial<Record<ContactField, string>>;
  /** True when the hidden honeypot field was filled in, which only bots do. */
  bot: boolean;
}

/** Validates a message and sorts the problems by field. */
export function checkContact(input: unknown): ContactCheck {
  const result = contactMessageSchema.safeParse(input);
  if (result.success) return { data: result.data, errors: {}, bot: false };
  const errors: ContactCheck["errors"] = {};
  let bot = false;
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field === "company") bot = true;
    else if (field === "needs" || field === "name" || field === "email" || field === "note") errors[field] ??= issue.message;
  }
  return { data: null, errors, bot };
}
