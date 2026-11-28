/**
 * The chat helper's rules. It has no server and no clever guessing: five saved
 * answers, taken from the questions page, and for anything typed a short reply
 * that hands over to a person.
 */
import type { Faq } from "@mtm/shared";

/** Longest message the box accepts, so a link made from it still opens. */
export const MESSAGE_LIMIT = 500;
/** How long the dots show before a reply. */
export const THINKING_MS = 900;

export interface SavedAnswer {
  /** The words on the button. */
  label: string;
  answer: string;
}

/** Each pick with its answer from the questions page. A missing one stops the build. */
export function savedAnswers(faq: Faq, picks: { label: string; question: string }[]): SavedAnswer[] {
  const questions = faq.groups.flatMap((group) => group.questions);
  return picks.map((pick) => {
    const answer = questions.find((item) => item.question === pick.question)?.answer;
    if (!answer) throw new Error(`The chat asks "${pick.question}", which has no answer in faq.json.`);
    return { label: pick.label, answer };
  });
}

/** What was typed, tidied. Empty means there is nothing to send. */
export const cleanMessage = (text: string) => text.replace(/\s+/g, " ").trim().slice(0, MESSAGE_LIMIT);

/** WhatsApp with the note written; the visitor presses send there. */
export const whatsappNote = (digits: string, note: string) => `https://wa.me/${digits}?text=${encodeURIComponent(note)}`;

/** A new email with the note written. */
export const emailNote = (address: string, subject: string, note: string) =>
  `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(note)}`;
