import { describe, expect, it } from "vitest";
import { checkContact, composeLetter, contactMessageSchema, describeNeeds, isContactNeed } from "../src";

const valid = { name: "Sam", email: "sam@example.com", needs: ["website"], timing: "soon", note: "", company: "" };

describe("contactMessageSchema", () => {
  it("accepts a normal message and trims it", () => {
    const parsed = contactMessageSchema.parse({ ...valid, name: "  Sam  ", email: " sam@example.com " });
    expect(parsed.name).toBe("Sam");
    expect(parsed.email).toBe("sam@example.com");
  });

  it.each([
    ["a blank name", { name: "   " }],
    ["a one letter name", { name: "S" }],
    ["a name with no letters", { name: "1234" }],
    ["no needs at all", { needs: [] }],
    ["a name over two lines", { name: "Sam\nBcc: everyone" }],
    ["control codes in the name", { name: "Sam\u0007" }],
    ["control codes in the note", { note: "hi\u0000there" }],
    ["a bad email", { email: "sam@" }],
    ["an email with a header injection", { email: "sam@example.com\r\nbcc:x@y.z" }],
    ["an unknown need", { needs: ["crypto"] }],
    ["an unknown timing", { timing: "yesterday" }],
    ["a very long note", { note: "a".repeat(2001) }],
    ["a very long name", { name: "a".repeat(81) }],
    ["a filled honeypot", { company: "Bot Ltd" }],
    ["a missing field", { note: undefined }],
  ])("rejects %s", (_label, change) => {
    expect(contactMessageSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });

  it("keeps line breaks, accents and emoji in the note", () => {
    const note = "Salut, voilà notre idée 🎉\nمرحبا";
    expect(contactMessageSchema.parse({ ...valid, note }).note).toBe(note);
  });
});

describe("checkContact", () => {
  it("returns clean data and no errors for a good message", () => {
    expect(checkContact(valid)).toEqual({ data: valid, errors: {}, bot: false });
  });

  it("gives the first problem of each visible field", () => {
    const result = checkContact({ ...valid, name: "", email: "nope", note: "x".repeat(2001) });
    expect(result.data).toBeNull();
    expect(result.errors).toEqual({
      name: "Please add your name.",
      email: "Please check your email address.",
      note: "Please keep the note under 2000 characters.",
    });
    expect(result.bot).toBe(false);
  });

  it("asks for a need and a real name", () => {
    expect(checkContact({ ...valid, needs: [], name: "7" }).errors).toEqual({
      needs: "Pick at least one thing you need.",
      name: "Please write your name, two letters or more.",
    });
    expect(checkContact({ ...valid, name: "李雷" }).data).not.toBeNull();
  });

  it("marks a filled honeypot as a bot, without a visible error", () => {
    const result = checkContact({ ...valid, company: "spam" });
    expect(result.bot).toBe(true);
    expect(result.errors).toEqual({});
  });
});

describe("the letter", () => {
  it("joins needs the way a person would write them", () => {
    expect(describeNeeds([])).toBe("something new");
    expect(describeNeeds(["website"])).toBe("a website");
    expect(describeNeeds(["seo", "website", "dashboard"])).toBe("a website, a dashboard and SEO and speed");
  });

  it("includes the reply address and leaves out an empty note", () => {
    const letter = composeLetter(contactMessageSchema.parse(valid));
    expect(letter).toContain("Reply to: sam@example.com");
    expect(letter).not.toContain("\n\n\n");
  });

  it("recognises only real needs", () => {
    expect(isContactNeed("seo")).toBe(true);
    expect(isContactNeed("<script>")).toBe(false);
  });
});
