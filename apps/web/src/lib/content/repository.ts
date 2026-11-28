/**
 * The only place pages read content from. It uses the JSON files today; set
 * DATA_SOURCE=api and CONTENT_API_URL to read from the back end instead. Pages
 * and components stay the same either way.
 */
import {
  caseStudySchema,
  cvSchema,
  faqSchema,
  postSchema,
  projectSchema,
  quoteSchema,
  servicesSchema,
  type CaseStudy,
  type Cv,
  type Faq,
  type Post,
  type Project,
  type Quote,
  type ServicesContent,
} from "@mtm/shared";
import type { z } from "zod";
import { apiSource } from "./api-source";
import { jsonSource } from "./json-source";
import type { ContentSource } from "./source";

export function pickSource(env: { DATA_SOURCE?: string; CONTENT_API_URL?: string }): ContentSource {
  const choice = (env.DATA_SOURCE ?? "").trim() || "json";
  if (choice === "json") return jsonSource;
  if (choice !== "api") throw new Error(`DATA_SOURCE must be "json" or "api", not "${choice}".`);
  const url = (env.CONTENT_API_URL ?? "").trim();
  if (!url) throw new Error("DATA_SOURCE=api needs CONTENT_API_URL.");
  return apiSource(url);
}

function check<T>(schema: z.ZodType<T>, data: unknown, what: string, source: ContentSource): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const problems = result.error.issues.slice(0, 8).map((issue) => `  ${issue.path.join(".") || "(root)"}: ${issue.message}`);
  throw new Error(`Invalid ${what} from ${source.name}:\n${problems.join("\n")}`);
}

function unique<T extends { slug: string }>(items: T[], what: string): T[] {
  const slugs = new Set(items.map((item) => item.slug));
  if (slugs.size !== items.length) throw new Error(`Two ${what} share the same slug.`);
  return items;
}

export function createRepository(source: ContentSource) {
  const projects = async (): Promise<Project[]> =>
    unique(check(projectSchema.array(), await source.projects(), "projects", source), "projects");

  /** Newest first. */
  const posts = async (): Promise<Post[]> =>
    unique(check(postSchema.array(), await source.posts(), "posts", source), "posts").sort((a, b) => b.date.localeCompare(a.date));

  const caseStudies = async (): Promise<CaseStudy[]> =>
    unique(check(caseStudySchema.array(), await source.caseStudies(), "case studies", source), "case studies");

  const services = async (): Promise<ServicesContent> => check(servicesSchema, await source.services(), "services", source);

  const faq = async (): Promise<Faq> => check(faqSchema, await source.faq(), "questions", source);

  const quotes = async (): Promise<Quote[]> => check(quoteSchema.array(), await source.quotes(), "quotes", source);

  const cv = async (): Promise<Cv> => check(cvSchema, await source.cv(), "CV", source);

  return {
    getFaq: faq,
    getQuotes: quotes,
    getCv: cv,
    getProjects: projects,
    getPosts: posts,
    getPost: async (slug: string) => (await posts()).find((post) => post.slug === slug) ?? null,
    getCaseStudies: caseStudies,
    getCaseStudy: async (slug: string) => (await caseStudies()).find((study) => study.slug === slug) ?? null,
    getServices: services,
  };
}

export const { getProjects, getPosts, getPost, getCaseStudies, getCaseStudy, getServices, getFaq, getQuotes, getCv } = createRepository(
  pickSource({ DATA_SOURCE: process.env.DATA_SOURCE, CONTENT_API_URL: process.env.CONTENT_API_URL }),
);
