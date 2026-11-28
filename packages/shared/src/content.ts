/**
 * The shape of every piece of content the site shows. The static site reads it
 * from JSON at build time; an API must return exactly the same shapes.
 */
import { z } from "zod";
import { CONTACT_NEEDS, type ContactNeed } from "./contact-fields";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase words joined by hyphens");
const text = z.string().min(1);
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/, "use a six-digit lowercase hex colour");
const needIds = CONTACT_NEEDS.map((need) => need.id) as [ContactNeed, ...ContactNeed[]];
/** A heading with its last words drawn in the brand gradient. */
const accented = z.object({ text, accent: text });

/* ---------- Projects ---------- */

export const projectSchema = z.object({
  slug,
  title: text,
  /** Shorter name used on the orbit and in tight spaces. */
  shortTitle: text,
  status: text,
  summary: text,
  tags: z.array(text).min(1),
  /** Which coded preview to draw until real screenshots exist. */
  cover: z.enum(["agency", "booking", "cafe", "habit"]),
  /** Filters on the work page. */
  kinds: z.array(z.enum(["website", "booking", "app"])).min(1),
  /** One row of the work page's list. */
  ledger: z.object({ what: text, builtWith: text, status: text }),
});

/* ---------- Blog ---------- */

const paragraphBlock = z.object({ type: z.literal("paragraph"), text });
const layersBlock = z.object({
  type: z.literal("layers"),
  items: z.array(z.object({ name: text, color: hexColor })).min(2).max(6),
  caption: text,
});
const contrastBlock = z.object({
  type: z.literal("contrast"),
  sample: z.object({ heading: text, body: text }),
  presets: z.array(z.object({ label: text, text: hexColor, background: hexColor })).min(1),
  caption: text,
});
const swatchesBlock = z.object({
  type: z.literal("swatches"),
  rows: z.array(z.object({ label: text, colors: z.array(hexColor).min(1).max(6) })).min(1),
});
const codeBlock = z.object({ type: z.literal("code"), filename: text, code: text });
const checklistBlock = z.object({
  type: z.literal("checklist"),
  title: text,
  items: z.array(text).min(1),
  done: text,
});

export const articleBlockSchema = z.discriminatedUnion("type", [
  paragraphBlock,
  layersBlock,
  contrastBlock,
  swatchesBlock,
  codeBlock,
  checklistBlock,
]);

export const articlePartSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("section"), id: slug, title: text, blocks: z.array(articleBlockSchema).min(1) }),
  z.object({ type: z.literal("quote"), text, accent: text }),
]);

export const postSchema = z.object({
  slug,
  title: text,
  category: text,
  topic: z.enum(["interface", "process", "people"]),
  /** ISO date, for example 2026-06-12. */
  date: z.iso.date(),
  minutes: z.number().int().positive(),
  excerpt: text,
  /** Sample posts are labelled on the page and kept out of search engines. */
  sample: z.boolean(),
  /** The full text. A post without it says that it is still being written. */
  body: z.array(articlePartSchema).optional(),
});

/* ---------- Case studies ---------- */

const tone = z.enum(["tEmber", "tPeri", "tMint", "tRose", "tGold"]);
const icon = z.enum(["secure", "mobile", "seo", "check", "website", "booking", "dashboard"]);

export const caseStudySchema = z.object({
  /** The project this case study belongs to. */
  slug,
  title: accented,
  lead: text,
  tags: z.array(text).min(1),
  facts: z.array(z.object({ label: text, value: text })).min(1),
  coverCaption: text,
  brief: z.object({ title: accented, text, checks: z.array(text) }),
  log: z.object({
    title: accented,
    lead: text,
    entries: z.array(z.object({ title: text, text, demo: z.enum(["seats", "limit", "photo", "desk"]) })).min(1),
  }),
  proof: z.object({
    title: accented,
    lead: text,
    numbers: z.array(z.object({ value: text, text })),
    points: z.array(z.object({ title: text, text, icon, tone })),
  }),
  screens: z.object({
    title: accented,
    caption: text,
    items: z.array(z.object({ label: text, art: z.enum(["home", "journeys", "seats", "shop", "dashboard"]) })),
  }),
  standing: z.object({
    title: text,
    note: text,
    items: z.array(z.object({ label: text, done: z.boolean() })).min(1),
  }),
  next: z.object({ project: slug, title: text }),
});

/* ---------- Services ---------- */

export const servicesSchema = z.object({
  services: z
    .array(
      z.object({
        id: slug,
        title: text,
        /** The label on the thread drawing. */
        short: text,
        text,
        deliverables: z.array(text).min(1),
        goals: z.array(z.enum(needIds)).min(1),
        art: z.enum(["design", "code", "dashboard", "phones", "launch"]),
        /** Also listed on the home page. */
        onHome: z.boolean(),
      }),
    )
    .min(1),
  goals: z.array(z.object({ id: z.enum(needIds), label: text, phrase: text, icon })).min(1),
  stops: z.array(z.object({ title: text, text, receive: text })).min(2),
  /** A question without an answer is not shown. */
  questions: z.array(z.object({ question: text, answer: z.string().nullable() })),
});

export type Project = z.infer<typeof projectSchema>;
export type Post = z.infer<typeof postSchema>;
export type ArticlePart = z.infer<typeof articlePartSchema>;
export type ArticleBlock = z.infer<typeof articleBlockSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type ServicesContent = z.infer<typeof servicesSchema>;
export type Service = ServicesContent["services"][number];
