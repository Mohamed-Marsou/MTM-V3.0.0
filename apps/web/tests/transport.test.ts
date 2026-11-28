import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContactMessage } from "@mtm/shared";
import { contactConfig, site } from "@/config/site";
import { contactChannels, formatPhone, socialLinks } from "@/lib/contact/channels";
import { allowSend, MAX_SENDS, MIN_FILL_MS, SEND_WINDOW_MS, tooFast } from "@/lib/contact/guard";
import { letterText, LINK_TEXT_LIMIT, mailtoLink, pickTransport, postToApi, sendMessage, whatsappLink } from "@/lib/contact/transport";

const none = { apiUrl: "", email: "", whatsapp: "" };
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
  it("prefers the API, then WhatsApp, then email, then preview", () => {
    expect(pickTransport({ apiUrl: "https://api.test", email: "a@b.co", whatsapp: "1" }, "email")).toBe("api");
    expect(pickTransport({ ...none, email: "a@b.co", whatsapp: "1" })).toBe("whatsapp");
    expect(pickTransport({ ...none, email: "a@b.co" })).toBe("email");
    expect(pickTransport(none)).toBe("preview");
  });

  it("follows the visitor's choice when that app is set up", () => {
    const both = { ...none, email: "a@b.co", whatsapp: "1" };
    expect(pickTransport(both, "email")).toBe("email");
    expect(pickTransport(both, "whatsapp")).toBe("whatsapp");
    expect(pickTransport({ ...none, email: "a@b.co" }, "whatsapp")).toBe("email");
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
    const sent = sendMessage({ apiUrl: "", email: "owner@example.com", whatsapp: "212600000000" }, message, "email");
    expect(sent.transport).toBe("email");
    expect(open).toHaveBeenCalledWith(expect.stringMatching(/^mailto:owner@example\.com\?/), "_self");
    expect(sent.links.whatsapp).toContain("wa.me/212600000000");
  });

  it("opens WhatsApp in a new tab without giving it a way back", () => {
    const open = vi.fn();
    vi.stubGlobal("window", { open });
    sendMessage({ apiUrl: "", email: "owner@example.com", whatsapp: "212600000000" }, message);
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
    expect(contactConfig.whatsapp).toBe("212772692178");
    expect(contactConfig.email).toBe("marsoumtm@gmail.com");
    expect(site.location).toBe("Tangier, Morocco");
    expect(formatPhone(contactConfig.whatsapp)).toBe("+212 772 692 178");
    expect(formatPhone("34600111222")).toBe("+34600111222");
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
