import type { MetadataRoute } from "next";
import { LOCALE } from "@/config/i18n";
import { caseStudyHref, pages, postHref, site } from "@/config/site";
import { languageLinks } from "@/lib/seo";
import { getCaseStudies, getPosts } from "@/lib/content/repository";

export const dynamic = "force-static";

/** Every page search engines may show. Sample posts are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [studies, posts] = await Promise.all([getCaseStudies(), getPosts()]);
  const entry = (path: string, priority: number, lastModified?: string) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority,
    // The English sitemap names every language of each page.
    ...(LOCALE === "en" ? { alternates: { languages: languageLinks(path) } } : {}),
    ...(lastModified ? { lastModified } : {}),
  });
  return [
    entry("/", 1),
    ...Object.values(pages).map((page) => entry(page.href, page === pages.privacy ? 0.2 : 0.8)),
    ...studies.map((study) => entry(caseStudyHref(study.slug), 0.7)),
    ...posts.filter((post) => !post.sample && post.body).map((post) => entry(postHref(post.slug), 0.6, post.date)),
  ];
}
