import type { Metadata } from "next";
import { LOCALE, LOCALES, OG_LOCALE } from "@/config/i18n";
import { contactConfig, FEED_PATH, pages, site } from "@/config/site";
import { serviceAnchor } from "./anchors";

export type SocialImage =
  | "home"
  | "about"
  | "work"
  | "case-study"
  | "services"
  | "faq"
  | "blog"
  | "contact"
  | "cv"
  | "privacy"
  | "accessibility";

/**
 * The share cards in public/og, drawn by `npm run brand`. They are JPEG, the one
 * exception to WebP: some apps that preview links do not show WebP.
 */
export function socialImage(name: SocialImage = "home") {
  return { url: `/og/${name}.jpg`, width: 1200, height: 630, alt: `${site.name}, software engineer.` };
}

/** True only for the real site: preview builds ask search engines to stay away. */
export function isIndexable(env: { VERCEL_ENV?: string; NEXT_PUBLIC_SITE_URL?: string }): boolean {
  return Boolean(env.NEXT_PUBLIC_SITE_URL?.trim()) && env.VERCEL_ENV !== "preview" && env.VERCEL_ENV !== "development";
}

interface PageMeta {
  /** Without the site name, which is added. */
  title: string;
  description: string;
  path: string;
  image?: SocialImage;
  /** Keeps a page out of search engines. */
  hidden?: boolean;
  article?: { published: string };
}

/** Search results cut longer titles off. */
export const TITLE_LIMIT = 60;

/** Title, description, canonical address and share cards for one page. */
export function pageMetadata({ title, description, path, image, hidden, article }: PageMeta): Metadata {
  const named = `${title} · ${site.name}`;
  // A long title keeps its own words rather than losing them to the site name.
  const fits = named.length <= TITLE_LIMIT;
  const fullTitle = fits ? named : title;
  const card = socialImage(image);
  const feed = path.startsWith(pages.blog.href) ? { types: { "application/rss+xml": FEED_PATH } } : {};
  return {
    title: fits ? title : { absolute: title },
    description,
    alternates: { canonical: path, languages: languageLinks(path), ...feed },
    openGraph: {
      ...(article ? { type: "article" as const, publishedTime: article.published, authors: [site.name] } : { type: "website" as const }),
      url: path,
      siteName: site.name,
      locale: OG_LOCALE,
      title: fullTitle,
      description,
      images: [card],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [card] },
    ...(hidden ? { robots: { index: false, follow: true } } : {}),
  };
}

/** The same page in each language, as full addresses, for search engines. */
export function languageLinks(path: string): Record<string, string> {
  const root = site.url.replace(/\/(fr|ar|es)$/, "");
  const links = Object.fromEntries(LOCALES.map(({ code, prefix }) => [code, `${root}${prefix}${path}`]));
  return { ...links, "x-default": `${root}${path}` };
}

/* ---------- Structured data ---------- */

const absolute = (path: string) => `${site.url}${path}`;
const personId = absolute("/#person");

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: site.fullName,
        alternateName: site.name,
        url: absolute("/"),
        jobTitle: site.jobTitle,
        address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: site.countryCode },
        ...(contactConfig.email && { email: `mailto:${contactConfig.email}` }),
        ...(contactConfig.whatsapp && { telephone: `+${contactConfig.whatsapp}` }),
        sameAs: [contactConfig.instagram, contactConfig.linkedin, contactConfig.dribbble, contactConfig.behance, contactConfig.github].filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": absolute("/#website"),
        name: site.name,
        url: absolute("/"),
        description: site.description,
        inLanguage: LOCALE,
        publisher: { "@id": personId },
      },
    ],
  };
}

/** The trail from the home page to this page. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export function profilePage(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absolute(pages.about.href),
    description,
    mainEntity: { "@id": personId },
  };
}

export function contactPage(description: string) {
  return { "@context": "https://schema.org", "@type": "ContactPage", url: absolute(pages.contact.href), description };
}

export function serviceList(services: { id: string; title: string; text: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.title,
        description: service.text,
        url: absolute(`${pages.services.href}#${serviceAnchor(service.id)}`),
        provider: { "@id": personId },
      },
    })),
  };
}

export function faqPage(questions: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function creativeWork(work: { name: string; description: string; path: string; keywords: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.name,
    description: work.description,
    url: absolute(work.path),
    keywords: work.keywords.join(", "),
    creator: { "@id": personId },
  };
}

export function blogPosting(post: { title: string; excerpt: string; date: string; category: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    articleSection: post.category,
    url: absolute(post.path),
    mainEntityOfPage: absolute(post.path),
    image: absolute(socialImage("blog").url),
    inLanguage: LOCALE,
    author: { "@id": personId },
    publisher: { "@id": personId },
  };
}

/** Structured data as text that cannot close its own script tag. */
export function jsonLdText(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
