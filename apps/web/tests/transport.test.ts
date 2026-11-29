import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContactMessage } from "@mtm/shared";
import { contactConfig, cvRequest, site } from "@/config/site";
import { contactChannels, formatPhone, socialLinks } from "@/lib/contact/channels";
import { allowSend, MAX_SENDS, MIN_FILL_MS, SEND_WINDOW_MS, tooFast } from "@/lib/contact/guard";
import { parseSent, rememberSent, SENT_KEY } from "@/lib/contact/sent";
import {
  inboxFields,
  letterText,
  LINK_TEXT_LIMIT,
  mailtoLink,
  NotActivatedError,
  pickTransport,
  postToApi,
  postToInbox,
  sendMessage,
  whatsappLink,
} from "@/lib/contact/transport";

const none = { apiUrl: "", formEndpoint: "", email: "", whatsapp: "" };
const message: ContactMessage = {
  name: "Sam & Co",
  email: "sam@example.com",
  needs: ["website"],
  timing: "soon",
  note: "Hello?subject=nope&bcc=x@y.z",
  company: "",
};

afterEach(() => vi.unstubAllGlobals());

describe("pickTransport", () => {
  const all = { apiUrl: "https://api.test", formEndpoint: "https://forms.test/a", email: "a@b.co", whatsapp: "1" };

  it("sends from the site when it can: the API, then the form service", () => {
    expect(pickTransport(all)).toBe("api");
    expect(pickTransport({ ...all, apiUrl: "" })).toBe("inbox");
  });

  it("falls back to WhatsApp, then email, then preview", () => {
    expect(pickTransport({ ...none, email: "a@b.co", whatsapp: "1" })).toBe("whatsapp");
    expect(pickTransport({ ...none, email: "a@b.co" })).toBe("email");
    expect(pickTransport(none)).toBe("preview");
  });

  it("follows the visitor's choice of app when it is set up", () => {
    expect(pickTransport(all, "email")).toBe("email");
    expect(pickTransport(all, "whatsapp")).toBe("whatsapp");
    expect(pickTransport({ ...none, email: "a@b.co" }, "whatsapp")).toBe("email");
  });
});

describe("the form service", () => {
  const answer = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

  it("writes an email the owner can reply to, with every detail", () => {
    const fields = inboxFields({ ...message, needs: ["website", "seo"], note: "" });
    expect(fields).toMatchObject({
      _subject: "New project note from Sam & Co",
      email: "sam@example.com",
      "What they need": "a website and SEO and speed",
      When: "as soon as we can",
      Note: "(no note)",
    });
  });

  it("accepts only the service's own yes", async () => {
    const request = answer({ success: "true" });
    await expect(postToInbox("https://forms.test/a", message, request)).resolves.toBeUndefined();
    expect(request).toHaveBeenCalledWith("https://forms.test/a", expect.objectContaining({ method: "POST" }));
    await expect(postToInbox("x", message, answer({ success: "false", message: "no" }))).rejects.toThrow("200");
    await expect(postToInbox("x", message, answer({ success: "true" }, 500))).rejects.toThrow("500");
    await expect(postToInbox("x", message, vi.fn(async () => new Response("<html>")))).rejects.toThrow();
  });

  it("says when it still needs to be activated", async () => {
    const request = answer({ success: "false", message: "This form needs Activation." });
    await expect(postToInbox("x", message, request)).rejects.toBeInstanceOf(NotActivatedError);
  });
});

describe("the note kept for the thank-you page", () => {
  const note = { name: "Sam", email: "sam@example.com", transport: "inbox" as const, links: {} };

  it("comes back as it went in", () => {
    const values = new Map<string, string>();
    rememberSent({ getItem: (key) => values.get(key) ?? null, setItem: (key, value) => void values.set(key, value) }, note);
    expect(parseSent(values.get(SENT_KEY)!)).toMatchObject({ name: "Sam", transport: "inbox" });
  });

  it("ignores anything broken or tampered with", () => {
    expect(parseSent(null)).toBeNull();
    expect(parseSent("{oops")).toBeNull();
    expect(parseSent(JSON.stringify({ ...note, transport: "pigeon" }))).toBeNull();
    const bad = parseSent(JSON.stringify({ ...note, name: 5, links: { whatsapp: "javascript:alert(1)", email: "https://evil.test" } }));
    expect(bad).toMatchObject({ name: "", links: { whatsapp: undefined, email: undefined } });
  });
});

describe("links to other apps", () => {
  it("encodes visitor text so it cannot add its own parameters", () => {
    const link = new URL(mailtoLink("owner@example.com", message));
    expect(link.pathname).toBe("owner@example.com");
    expect([...link.searchParams.keys()]).toEqual(["subject", "body"]);
    expect(link.searchParams.get("body")).toContain("Hello?subject=nope&bcc=x@y.z");
  });

  it("builds a WhatsApp link with the letter", () => {
    const link = new URL(whatsappLink("212600000000", message));
    expect(link.origin).toBe("https://wa.me");
    expect(link.searchParams.get("text")).toContain("I'm Sam & Co");
  });

  it("shortens a very long note but keeps the reply address", () => {
    const text = letterText({ ...message, note: "word ".repeat(400) });
    expect(text.length).toBeLessThanOrEqual(LINK_TEXT_LIMIT);
    expect(text).toContain("...");
    expect(text).toContain("Reply to: sam@example.com");
  });
});

describe("sendMessage", () => {
  it("opens the email app when chosen, and offers both links", () => {
    const open = vi.fn();
    vi.stubGlobal("window", { open });
    const sent = sendMessage({ ...none, email: "owner@example.com", whatsapp: "212600000000" }, message, "email");
    expect(sent.transport).toBe("email");
    expect(open).toHaveBeenCalledWith(expect.stringMatching(/^mailto:owner@example\.com\?/), "_self");
    expect(sent.links.whatsapp).toContain("wa.me/212600000000");
  });

  it("opens WhatsApp in a new tab without giving it a way back", () => {
    const open = vi.fn();
    vi.stubGlobal("window", { open });
    sendMessage({ ...none, email: "owner@example.com", whatsapp: "212600000000" }, message);
    expect(open).toHaveBeenCalledWith(expect.stringContaining("wa.me"), "_blank", "noopener,noreferrer");
  });

  it("opens nothing when nothing is set up", async () => {
    const open = vi.fn();
    vi.stubGlobal("window", { open });
    const sent = sendMessage(none, message);
    await sent.done;
    expect(sent.transport).toBe("preview");
    expect(sent.links).toEqual({ email: undefined, whatsapp: undefined });
    expect(open).not.toHaveBeenCalled();
  });
});

describe("postToApi", () => {
  it("posts JSON to /contact", async () => {
    const request = vi.fn(async () => new Response(null, { status: 201 }));
    await postToApi("https://api.test", message, request);
    expect(request).toHaveBeenCalledWith("https://api.test/contact", expect.objectContaining({ method: "POST", body: JSON.stringify(message) }));
  });

  it("fails loudly when the API refuses", async () => {
    const request = vi.fn(async () => new Response(null, { status: 500 }));
    await expect(postToApi("https://api.test", message, request)).rejects.toThrow("500");
  });
});

describe("spam guard", () => {
  const memory = () => {
    const values = new Map<string, string>();
    return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value) };
  };

  it("ignores messages written impossibly fast", () => {
    expect(tooFast(1000, 1000 + MIN_FILL_MS - 1)).toBe(true);
    expect(tooFast(1000, 1000 + MIN_FILL_MS)).toBe(false);
  });

  it("limits sends within ten minutes, then allows again", () => {
    const store = memory();
    for (let send = 0; send < MAX_SENDS; send++) expect(allowSend(store, 1000 + send)).toBe(true);
    expect(allowSend(store, 2000)).toBe(false);
    expect(allowSend(store, 1000 + SEND_WINDOW_MS + 10)).toBe(true);
  });

  it("allows sending when storage is blocked or broken", () => {
    expect(allowSend(null, 0)).toBe(true);
    const broken = {
      getItem: () => "{not json",
      setItem: () => {
        throw new Error("full");
      },
    };
    expect(allowSend(broken, 0)).toBe(true);
  });
});

describe("channels", () => {
  it("shows only what is set up", () => {
    expect(contactChannels({ email: "", whatsapp: "", github: "", linkedin: "" })).toEqual([]);
    const channels = contactChannels({ email: "a@b.co", whatsapp: "212600000000", github: "https://github.com/someone/", linkedin: "" });
    expect(channels.map((channel) => [channel.id, channel.value])).toEqual([
      ["email", "a@b.co"],
      ["whatsapp", "+212 600 000 000"],
      ["github", "github.com/someone"],
    ]);
  });
});

describe("the owner's details", () => {
  it("reach the right number, inbox and town", () => {
    expect(contactConfig.formEndpoint).toBe("https://formsubmit.co/ajax/marsoumtm@gmail.com");
    expect(contactConfig.whatsapp).toBe("212772692178");
    expect(contactConfig.email).toBe("marsoumtm@gmail.com");
    expect(site.location).toBe("Tangier, Morocco");
    expect(formatPhone(contactConfig.whatsapp)).toBe("+212 772 692 178");
    expect(formatPhone("34600111222")).toBe("+34600111222");
  });

  it("ask for the CV on WhatsApp, in French", () => {
    const address = new URL(cvRequest.href);
    expect(address.origin + address.pathname).toBe("https://wa.me/212772692178");
    expect(address.searchParams.get("text")).toBe(cvRequest.note);
    expect(cvRequest.note).toMatch(/^Bonjour.*votre CV/);
  });

  it("list five profiles, linking only the ones that are set", () => {
    const links = socialLinks({ instagram: "", linkedin: "https://linkedin.com/in/someone", whatsapp: "212772692178", dribbble: "", behance: "" });
    expect(links.map((link) => [link.id, link.href])).toEqual([
      ["instagram", null],
      ["linkedin", "https://linkedin.com/in/someone"],
      ["whatsapp", "https://wa.me/212772692178"],
      ["dribbble", null],
      ["behance", null],
    ]);
  });
});
