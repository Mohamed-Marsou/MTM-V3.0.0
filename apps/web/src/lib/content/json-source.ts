/** Content from the JSON files in src/content. Used until there is an API. */
import caseStudies from "@/content/case-studies.json";
import faq from "@/content/faq.json";
import posts from "@/content/posts.json";
import projects from "@/content/projects.json";
import services from "@/content/services.json";
import type { ContentSource } from "./source";

export const jsonSource: ContentSource = {
  name: "src/content",
  projects: async () => projects,
  posts: async () => posts,
  caseStudies: async () => caseStudies,
  services: async () => services,
  faq: async () => faq,
};
