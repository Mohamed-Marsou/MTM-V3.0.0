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

/**
 * A real picture, kept as WebP files in public/work. `src` has no size or
 * ending: "deverda/laptop-about" is served as laptop-about-640.webp and so on.
 */
export const pictureSchema = z.object({
  src: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, "use project/name"),
  alt: text,
  /** Size of the largest file. */
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  widths: z.array(z.number().int().positive()).min(1),
});

/* ---------- Projects ---------- */

export const projectSchema = z.object({
  slug,
  title: text,
  /** The live site. Projects without one show no visit link. */
  url: z.url({ protocol: /^https$/ }).optional(),
  /** Shorter name used on the orbit and in tight spaces. */
  shortTitle: text,
  status: text,
  summary: text,
  tags: z.array(text).min(1),
  /** Which coded preview to draw until real screenshots exist. */
  cover: z.enum(["agency", "booking", "cafe", "habit", "shop", "school"]),
  /** Filters on the work page. */
  kinds: z.array(z.enum(["website", "booking", "shop", "app"])).min(1),
  /** A short tag on the work page's planet, such as "Latest" or "Incoming". */
  badge: z.string().min(1).max(14).optional(),
  /** Styles the badge as "coming soon". A flag, because the badge text changes with the language. */
  coming: z.boolean().optional(),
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
const icon = z.enum(["secure", "mobile", "seo", "check", "website", "booking", "dashboard", "chat"]);

export const caseStudySchema = z.object({
  /** The project this case study belongs to. */
  slug,
  /** The page takes on the look of the project itself. */
  skin: z.enum(["altio", "halfway", "theo", "deverda", "habit"]),
  /** The headings above each part, in the project's own voice. */
  words: z.object({ kicker: text, brief: text, log: text, proof: text, screens: text, standing: text, next: text }),
  /** A real picture for the cover; without one the project's drawing is used. */
  cover: pictureSchema.optional(),
  title: accented,
  lead: text,
  tags: z.array(text).min(1),
  facts: z.array(z.object({ label: text, value: text })).min(1),
  coverCaption: text,
  brief: z.object({ title: accented, text, checks: z.array(text) }),
  log: z.object({
    title: accented,
    lead: text,
    /** A step may show a working demo or a picture. */
    entries: z
      .array(
        z
          .object({ title: text, text, demo: z.enum(["seats", "limit", "photo", "desk"]).optional(), image: pictureSchema.optional() })
          .refine((entry) => !(entry.demo && entry.image), "give a demo or an image, not both"),
      )
      .min(1),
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
    /** Empty while a project has nothing to show yet. */
    items: z.array(z.object({ label: text, image: pictureSchema })),
  }),
  standing: z.object({
    title: text,
    note: text,
    items: z.array(z.object({ label: text, done: z.boolean() })).min(1),
  }),
  next: z.object({ project: slug, title: text }),
});

/* ---------- Services: the four packs ---------- */

export const servicesSchema = z.object({
  services: z
    .array(
      z.object({
        id: slug,
        /** The pack's name, such as "Launch". */
        pack: text,
        title: text,
        text,
        deliverables: z.array(text).min(1),
        /** Who it suits. */
        fit: text,
        goals: z.array(z.enum(needIds)).min(1),
        art: z.enum(["site", "store", "app", "managed"]),
        /** Marked "Most used". */
        featured: z.boolean(),
        /** The words on its button. */
        cta: text,
      }),
    )
    .min(1),
  goals: z.array(z.object({ id: z.enum(needIds), label: text, phrase: text, icon })).min(1),
  offer: z.object({
    title: accented,
    text,
    note: text,
    steps: z.array(z.object({ when: text, title: text, text })).min(1),
  }),
  included: z.array(z.object({ title: text, text, icon })).min(1),
  stops: z.array(z.object({ title: text, text, receive: text })).min(2),
  payment: z.object({
    parts: z
      .array(z.object({ share: z.number().int().positive(), when: text, text }))
      .min(2)
      .refine((parts) => parts.reduce((sum, part) => sum + part.share, 0) === 100, "the shares must add up to 100"),
    note: text,
  }),
});

/* ---------- Questions ---------- */

export const faqSchema = z.object({
  groups: z
    .array(
      z.object({
        id: slug,
        title: text,
        /** A question without an answer is not shown. */
        questions: z.array(z.object({ question: text, answer: z.string().nullable() })).min(1),
      }),
    )
    .min(1),
});

/* ---------- Quotes ---------- */

export const quoteSchema = z.object({
  id: slug,
  /** The project the words are about. */
  project: slug,
  text,
  name: text,
  role: text.optional(),
  lang: z.enum(["en", "fr", "ar"]).optional(),
  /** Sample quotes are placeholders, and are labelled as samples on the page. */
  sample: z.boolean(),
});

/* ---------- CV ---------- */

/** An empty list is simply not shown. */
export const cvSchema = z.object({
  summary: text,
  experience: z.array(z.object({ title: text, place: text, period: text, points: z.array(text) })),
  education: z.array(z.object({ title: text, place: text, period: text })),
  languages: z.array(z.object({ name: text, level: text })),
});

export type Quote = z.infer<typeof quoteSchema>;
export type Cv = z.infer<typeof cvSchema>;
export type Picture = z.infer<typeof pictureSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Post = z.infer<typeof postSchema>;
export type ArticlePart = z.infer<typeof articlePartSchema>;
export type ArticleBlock = z.infer<typeof articleBlockSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type ServicesContent = z.infer<typeof servicesSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Service = ServicesContent["services"][number];
