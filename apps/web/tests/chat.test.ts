/** The chat helper's saved answers and the links it writes. */
import { describe, expect, it } from "vitest";
import chat from "@/content/chat.json";
import { cleanMessage, emailNote, MESSAGE_LIMIT, savedAnswers, whatsappNote } from "@/lib/chat";
import { getFaq } from "@/lib/content/repository";

describe("the chat helper", () => {
  it("offers four questions, each with a saved answer from the questions page", async () => {
    const answers = savedAnswers(await getFaq(), chat.picks);
    expect(answers).toHaveLength(4);
    expect(new Set(answers.map((item) => item.label)).size).toBe(4);
    for (const item of answers) expect(item.answer.length, item.label).toBeGreaterThan(10);
  });

  it("stops the build if a question has lost its answer", async () => {
    const faq = await getFaq();
    expect(() => savedAnswers(faq, [{ label: "x", question: "Not asked?" }])).toThrow("no answer");
  });

  it("tidies a message and ignores an empty one", () => {
    expect(cleanMessage("  \n\t ")).toBe("");
    expect(cleanMessage(" Hello \n  there ")).toBe("Hello there");
    expect(cleanMessage("a".repeat(900))).toHaveLength(MESSAGE_LIMIT);
  });

  it("encodes what was typed, so it cannot change the link", () => {
    const note = 'a & b ?x=1 # <script> "q"';
    const whatsapp = new URL(whatsappNote("212600000001", note));
    expect(whatsapp.host).toBe("wa.me");
    expect(whatsapp.searchParams.get("text")).toBe(note);
    const mail = emailNote("hi@mtm.dev", "A question", note);
    expect(mail.startsWith("mailto:hi@mtm.dev?subject=A%20question&body=")).toBe(true);
    expect(mail).not.toMatch(/[<>"#]| /);
  });
});
