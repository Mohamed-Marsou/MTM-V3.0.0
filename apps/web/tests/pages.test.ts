import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { languages, navLinks, pages, site } from "@/config/site";
import { filterPosts, gridSpans, isPublished, monthsOf, neighbours, splitTitle, toCard, pageOf } from "@/lib/blog";
import type { Post } from "@mtm/shared";
import { getPosts } from "@/lib/content/repository";
import { escapeXml, rssFeed } from "@/lib/feed";
import { formatDate, joinWords, moonPhase, shortDate } from "@/lib/format";
import { highlightCss } from "@/lib/highlight";
import { samePath, withoutBase } from "@/lib/paths";
import { skyPoints } from "@/lib/sky";
import { makeStars } from "@/lib/stars";
import { planetPlace } from "@/lib/work";

const appDir = join(__dirname, "..", "src", "app");

describe("blog pages", () => {
  const posts = Array.from({ length: 12 }, (_, index) => index);

  it("shows five posts at a time", () => {
    expect(pageOf(posts, 1)).toEqual({ items: [0, 1, 2, 3, 4], current: 1, pages: 3 });
    expect(pageOf(posts, 3).items).toEqual([10, 11]);
  });

  it("brings a page number back inside the range", () => {
    expect(pageOf(posts, 0).current).toBe(1);
    expect(pageOf(posts, 99).current).toBe(3);
    expect(pageOf(posts, Number.NaN).current).toBe(1);
    expect(pageOf([], 4)).toEqual({ items: [], current: 1, pages: 1 });
  });
});

describe("pages", () => {
  it("has a page file behind every link", () => {
    for (const page of Object.values(pages)) {
      expect(existsSync(join(appDir, page.href.replaceAll("/", ""), "page.tsx")), page.href).toBe(true);
    }
  });

  it("keeps the blog in the navigation under its own name", () => {
    expect(navLinks.map((link) => link.label)).toEqual(["About", "Work", "What I build", "Blog"]);
    expect(pages.blog.href).toBe("/blog/");
  });

  it("matches paths with or without a trailing slash", () => {
    expect(samePath("/about", "/about/")).toBe(true);
    expect(samePath("/", "/")).toBe(true);
    expect(withoutBase("/fr/contact/", "/fr")).toBe("/contact/");
    expect(withoutBase("/fr", "/fr")).toBe("/");
    expect(withoutBase("/fr/contact/?needs=seo#top", "/fr")).toBe("/contact/?needs=seo#top");
    expect(withoutBase("/french/", "/fr")).toBe("/french/");
    expect(withoutBase("/contact/", "")).toBe("/contact/");
    expect(samePath("/about/", "/work/")).toBe(false);
  });
});

describe("languages", () => {
  it("offers English, French and Arabic, with Spanish still to come", () => {
    expect(languages.map((language) => language.code)).toEqual(["en", "fr", "ar", "es"]);
    expect(languages.filter((language) => language.ready).map((language) => language.code)).toEqual(["en", "fr", "ar", "es"]);
    expect(languages.find((language) => language.code === "ar")?.dir).toBe("rtl");
  });

  it("spells the full name behind the initials", () => {
    expect(site.fullName.split(" ").map((word) => word.charAt(0)).join("")).toBe(site.name);
  });
});

describe("the blog", () => {
  const all = { topic: "all", month: "all", query: "" } as const;
  // Tests use their own posts, so they hold whether the blog has none, one or many.
  const post = (slug: string, title: string, topic: Post["topic"], date: string, body?: Post["body"]): Post => ({
    slug,
    title,
    category: "Workflow",
    topic,
    date,
    minutes: 6,
    excerpt: `About ${title}`,
    sample: false,
    body,
  });
  const quote = [{ type: "quote", text: "a", accent: "b" }] as Post["body"];
  const posts = [
    post("designing-for-dark-mode", "Designing for Dark Mode", "interface", "2026-04-12", quote),
    post("kind-feedback", "Getting Kind Feedback", "people", "2026-04-02", quote),
    post("calm-process", "A Calm Process", "process", "2026-02-20", quote),
  ];

  it("filters by topic, month and words", () => {
    const cards = posts.map(toCard);
    expect(filterPosts(cards, all)).toHaveLength(cards.length);
    expect(filterPosts(cards, { ...all, topic: "people" }).every((item) => item.topic === "people")).toBe(true);
    expect(filterPosts(cards, { ...all, month: "2026-04" }).map((item) => item.date.slice(0, 7))).toEqual(["2026-04", "2026-04"]);
    expect(filterPosts(cards, { ...all, query: "  DARK mode " }).map((item) => item.slug)).toEqual(["designing-for-dark-mode"]);
    expect(filterPosts(cards, { ...all, query: "zzzz" })).toEqual([]);
    expect(filterPosts([], all)).toEqual([]);
  });

  it("leaves the full text out of the list", () => {
    expect(posts.map(toCard).every((item) => !("body" in item))).toBe(true);
  });

  it("counts months, oldest first", () => {
    const months = monthsOf(posts.map(toCard));
    expect(months.map((month) => month.label)).toEqual(["Feb", "Apr"]);
    expect(months.map((month) => month.count)).toEqual([1, 2]);
    expect(monthsOf([])).toEqual([]);
  });

  it("reads the posts of the site, however many there are", async () => {
    const real = (await getPosts()).map(toCard);
    expect(real.every((item) => !("body" in item))).toBe(true);
    expect(filterPosts(real, all)).toHaveLength(real.length);
  });

  it("always fills the last row of the grid", () => {
    for (let count = 0; count <= 30; count++) {
      const spans = gridSpans(count);
      expect(spans).toHaveLength(count);
      let row = 0;
      for (const span of spans) {
        row += span;
        expect(row).toBeLessThanOrEqual(12);
        if (row === 12) row = 0;
      }
      expect(row, `${count} posts`).toBe(0);
    }
  });

  it("finds the posts on either side", () => {
    const list = [{ slug: "new" }, { slug: "middle" }, { slug: "old" }];
    expect(neighbours(list, "middle")).toEqual({ earlier: { slug: "old" }, later: { slug: "new" } });
    expect(neighbours(list, "new").later).toBeNull();
    expect(neighbours(list, "missing")).toEqual({ earlier: null, later: null });
  });

  it("splits long titles for the gradient words", () => {
    expect(splitTitle("Designing for Dark Mode Without Losing Contrast")).toEqual({
      start: "Designing for Dark Mode",
      end: "Without Losing Contrast",
    });
    expect(splitTitle("Calm by Design")).toEqual({ start: "Calm by", end: "Design" });
  });

  it("publishes only finished posts that are not samples", () => {
    const [finished] = posts;
    expect(isPublished({ ...finished, sample: false, body: quote })).toBe(true);
    expect(isPublished({ ...finished, sample: false, body: undefined })).toBe(false);
    expect(isPublished({ ...finished, sample: true, body: quote })).toBe(false);
  });

  it("keeps every star inside the sky, newest on the right", () => {
    for (const count of [1, 2, 10, 24]) {
      const points = skyPoints(count);
      expect(points).toHaveLength(count);
      expect(points.every((point) => point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100)).toBe(true);
    }
    const [first, second] = skyPoints(10);
    expect(first.x).toBeGreaterThan(second.x);
  });
});

describe("the feed", () => {
  it("escapes everything a post could contain", () => {
    expect(escapeXml(`<a href="x">&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&apos;&lt;/a&gt;");
    const xml = rssFeed({
      title: "MTM",
      description: "<b>",
      url: "https://mtm.test/blog/",
      self: "https://mtm.test/blog/feed.xml",
      items: [{ title: "A & B", description: "x < y", url: "https://mtm.test/blog/a/", date: "2026-06-12", category: "UI" }],
    });
    expect(xml).toContain("<title>A &amp; B</title>");
    expect(xml).toContain("Fri, 12 Jun 2026 00:00:00 GMT");
    expect(xml).not.toContain("<b>");
  });
});

describe("helpers", () => {
  it("formats dates the same in any time zone", () => {
    expect(formatDate("2026-01-05")).toBe("Jan 05, 2026");
    expect(shortDate("2026-01-05")).toBe("Jan 05");
  });

  it("keeps moon phases inside the drawn range", () => {
    expect([1, 7, 30].map(moonPhase)).toEqual(["m5", "m7", "m9"]);
  });

  it("joins words like a sentence", () => {
    expect(joinWords([])).toBe("");
    expect(joinWords(["a"])).toBe("a");
    expect(joinWords(["a", "b", "c"])).toBe("a, b and c");
  });

  it("scatters the same stars every time, inside the page", () => {
    const stars = makeStars(70);
    expect(stars).toEqual(makeStars(70));
    expect(stars.every((star) => star.x >= 0 && star.x <= 100 && star.y >= 0 && star.y <= 100)).toBe(true);
  });

  it("keeps every planet inside the system", () => {
    for (let index = 0; index < 12; index++) {
      const { x, y } = planetPlace(index);
      expect(x).toBeGreaterThanOrEqual(8);
      expect(x).toBeLessThanOrEqual(92);
      expect(y).toBeGreaterThanOrEqual(8);
      expect(y).toBeLessThanOrEqual(92);
    }
  });

  it("colours selectors and properties of a code sample without changing it", () => {
    const code = ':root {\n  --text: #17162e;\n}\n\n:root[data-theme="dark"] {\n  color: var(--text);\n}';
    const lines = highlightCss(code);
    expect(lines.map((line) => line.map((part) => part.text).join("")).join("\n")).toBe(code);
    expect(lines[0].find((part) => part.kind === "selector")?.text).toBe(":root");
    expect(lines[1].find((part) => part.kind === "property")?.text).toBe("--text");
    expect(lines[4].find((part) => part.kind === "selector")?.text).toBe(':root[data-theme="dark"]');
  });
});
