import { describe, expect, it } from "vitest";
import { CONTACT_NEEDS } from "@mtm/shared";
import quickAnswers from "@/content/answer-moon.json";
import { apiSource } from "@/lib/content/api-source";
import { jsonSource } from "@/lib/content/json-source";
import { createRepository, getCaseStudies, getCv, getFaq, getPosts, getProjects, getQuotes, getServices, pickSource } from "@/lib/content/repository";

describe("content", () => {
  it("parses every project, post, case study and service", async () => {
    const [projects, posts, studies, services] = await Promise.all([getProjects(), getPosts(), getCaseStudies(), getServices()]);
    expect(projects.length).toBeGreaterThan(0);
    expect(posts.length).toBeGreaterThan(0);
    expect(studies.length).toBeGreaterThan(0);
    expect(services.services.length).toBeGreaterThan(0);
  });

  it("lists posts newest first", async () => {
    const dates = (await getPosts()).map((post) => post.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("ties every quote to a real project, and gives the CV a profile", async () => {
    const [projects, quotes, cv] = await Promise.all([getProjects(), getQuotes(), getCv()]);
    const slugs = projects.map((project) => project.slug);
    expect(quotes.length).toBeGreaterThan(0);
    for (const quote of quotes) expect(slugs, quote.id).toContain(quote.project);
    expect(new Set(quotes.map((quote) => quote.id)).size).toBe(quotes.length);
    expect(cv.summary.length).toBeGreaterThan(40);
  });

  it("links every case study to a real project, and its next project too", async () => {
    const [projects, studies] = await Promise.all([getProjects(), getCaseStudies()]);
    const slugs = projects.map((project) => project.slug);
    for (const study of studies) {
      expect(slugs).toContain(study.slug);
      expect(slugs).toContain(study.next.project);
      expect(study.next.project).not.toBe(study.slug);
    }
  });

  it("gives every article section its own anchor", async () => {
    for (const post of await getPosts()) {
      const ids = post.body?.flatMap((part) => (part.type === "section" ? [part.id] : [])) ?? [];
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("offers only goals the contact form knows, and helps with each of them", async () => {
    const { goals, services } = await getServices();
    const needs: string[] = CONTACT_NEEDS.map((need) => need.id);
    for (const goal of goals) {
      expect(needs).toContain(goal.id);
      expect(services.some((service) => service.goals.includes(goal.id)), goal.id).toBe(true);
    }
  });
});

describe("the Altio offer", () => {
  it("has the four packs, each starting with a free design", async () => {
    const { services, offer, stops } = await getServices();
    expect(services.map((pack) => pack.pack)).toEqual(["Launch", "Commerce", "Custom", "Managed"]);
    expect(services.filter((pack) => pack.featured).map((pack) => pack.id)).toEqual(["custom"]);
    expect(offer.title.accent).toBe("in 48 hours.");
    expect(stops).toHaveLength(4);
  });

  it("is paid in three steps: 30, 30, then the rest", async () => {
    const { payment } = await getServices();
    expect(payment.parts.map((part) => part.share)).toEqual([30, 30, 40]);
    const wrong = { ...(await getServices()), payment: { ...payment, parts: payment.parts.slice(0, 2) } };
    const source = { ...jsonSource, services: async () => wrong };
    await expect(createRepository(source).getServices()).rejects.toThrow("add up to 100");
  });

  it("says in the questions that a design can take up to 72 hours, and how to pay", async () => {
    const answers = (await getFaq()).groups.flatMap((group) => group.questions);
    const find = (words: string) => answers.find((item) => item.question.includes(words))!.answer!;
    expect(find("How fast")).toContain("72 hours");
    expect(find("payment plan")).toMatch(/30%.*30%.*40%/);
    expect(find("domain")).toContain("25 USD");
    // No question is left without an answer, and no price is quoted.
    expect(answers.every((item) => item.answer)).toBe(true);
    expect(JSON.stringify(answers)).not.toMatch(/\bMAD\b|dirham/i);
  });
});

describe("the moon that answers", () => {
  it("only shows numbers the site already states", async () => {
    const [faq, services] = await Promise.all([getFaq(), getServices()]);
    const stated = JSON.stringify([faq, services]).replaceAll(" hours", "h");
    for (const item of quickAnswers) expect(stated, item.ask).toContain(item.number);
    expect(new Set(quickAnswers.map((item) => item.ask)).size).toBe(quickAnswers.length);
  });
});

describe("content sources", () => {
  it("reads local files unless the API is chosen", () => {
    expect(pickSource({})).toBe(jsonSource);
    expect(pickSource({ DATA_SOURCE: "json" })).toBe(jsonSource);
    expect(pickSource({ DATA_SOURCE: "api", CONTENT_API_URL: "https://api.test/" }).name).toBe("https://api.test");
  });

  it("refuses an unknown source or a missing address", () => {
    expect(() => pickSource({ DATA_SOURCE: "mongo" })).toThrow('"json" or "api"');
    expect(() => pickSource({ DATA_SOURCE: "api" })).toThrow("CONTENT_API_URL");
  });

  it("reads the same content from an API", async () => {
    const answers: Record<string, unknown> = {
      "/content/projects": await jsonSource.projects(),
      "/content/posts": await jsonSource.posts(),
      "/content/case-studies": await jsonSource.caseStudies(),
      "/content/services": await jsonSource.services(),
      "/content/faq": await jsonSource.faq(),
      "/content/quotes": await jsonSource.quotes(),
      "/content/cv": await jsonSource.cv(),
    };
    const request = (async (url: string) => new Response(JSON.stringify(answers[new URL(url).pathname]))) as typeof fetch;
    const repository = createRepository(apiSource("https://api.test", request));
    expect(await repository.getProjects()).toEqual(await getProjects());
    expect(await repository.getPosts()).toEqual(await getPosts());
    expect(await repository.getCaseStudies()).toEqual(await getCaseStudies());
    expect(await repository.getServices()).toEqual(await getServices());
    expect(await repository.getFaq()).toEqual(await getFaq());
    expect(await repository.getQuotes()).toEqual(await getQuotes());
    expect(await repository.getCv()).toEqual(await getCv());
    expect(await repository.getPost("designing-for-dark-mode")).toMatchObject({ topic: "interface" });
    expect(await repository.getPost("nothing")).toBeNull();
  });

  it("fails loudly on a bad answer", async () => {
    const down = (async () => new Response("no", { status: 503 })) as typeof fetch;
    await expect(createRepository(apiSource("https://api.test", down)).getProjects()).rejects.toThrow("503");
    const wrong = (async () => new Response(JSON.stringify([{ slug: "Bad Slug" }]))) as typeof fetch;
    await expect(createRepository(apiSource("https://api.test", wrong)).getProjects()).rejects.toThrow("Invalid projects");
  });

  it("refuses two items with the same address", async () => {
    const projects = await getProjects();
    const twice = (async () => new Response(JSON.stringify([projects[0], projects[0]]))) as typeof fetch;
    await expect(createRepository(apiSource("https://api.test", twice)).getProjects()).rejects.toThrow("same slug");
  });
});
