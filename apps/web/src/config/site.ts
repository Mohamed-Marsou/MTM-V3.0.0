/**
 * Facts about the site, kept once. Contact details live in contact.json; a
 * NEXT_PUBLIC_ setting of the same kind replaces one. All of them are written
 * into the shipped files at build time, so none may be a secret.
 */
import details from "./contact.json";
import codes from "./verification.json";

const env = (value: string | undefined) => (value ?? "").trim();
const or = (value: string | undefined, fallback: string) => env(value) || fallback;

export const site = {
  name: "MTM",
  /** Used on the privacy page and in the data search engines read. */
  fullName: "Mohamed Taoufik Marsou",
  jobTitle: "Designer and developer",
  title: "MTM · Designer and developer",
  description:
    "MTM designs and builds websites, dashboards, secure web apps and mobile app interfaces that are made to be found and to work on every screen.",
  url: env(process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, "") || "http://localhost:3000",
  city: details.city,
  country: details.country,
  countryCode: details.countryCode,
  location: `${details.city}, ${details.country}`,
  timeZone: "Africa/Casablanca",
  studio: "Altio",
};

/** "off" switches a setting off even though contact.json fills it. */
const unlessOff = (value: string) => (value.toLowerCase() === "off" ? "" : value);

/** Contact channels. Empty means "not set up yet". */
export const contactConfig = {
  email: or(process.env.NEXT_PUBLIC_CONTACT_EMAIL, details.email),
  whatsapp: or(process.env.NEXT_PUBLIC_WHATSAPP, details.whatsapp).replace(/\D/g, ""),
  instagram: or(process.env.NEXT_PUBLIC_INSTAGRAM_URL, details.instagram),
  linkedin: or(process.env.NEXT_PUBLIC_LINKEDIN_URL, details.linkedin),
  dribbble: or(process.env.NEXT_PUBLIC_DRIBBBLE_URL, details.dribbble),
  behance: or(process.env.NEXT_PUBLIC_BEHANCE_URL, details.behance),
  github: or(process.env.NEXT_PUBLIC_GITHUB_URL, details.github),
  apiUrl: env(process.env.NEXT_PUBLIC_API_URL).replace(/\/+$/, ""),
  /** The form-to-email service that delivers notes while there is no API. */
  formEndpoint: unlessOff(or(process.env.NEXT_PUBLIC_FORM_ENDPOINT, details.formEndpoint)),
  /** For example "two working days". Empty keeps the promise general. */
  replyTime: env(process.env.NEXT_PUBLIC_REPLY_TIME),
};

export const features = {
  /** The chat helper in the corner. NEXT_PUBLIC_CHAT=off removes it. */
  chat: env(process.env.NEXT_PUBLIC_CHAT).toLowerCase() !== "off",
  /** The logo screen on a first visit. NEXT_PUBLIC_SITE_LOADER=off removes it. */
  loader: env(process.env.NEXT_PUBLIC_SITE_LOADER).toLowerCase() !== "off",
  /**
   * Cookie-free visit counts and real speed measurements from the host (Vercel).
   * next.config.ts turns this on for Vercel production builds.
   */
  analytics: env(process.env.NEXT_PUBLIC_ANALYTICS).toLowerCase() === "on",
};

/** Codes that prove to search engines the site is yours. Public by design. */
export const verification = {
  google: or(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION, codes.google),
  bing: or(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION, codes.bing),
};

/** The CV is sent by hand: every CV button opens WhatsApp with this note written. */
const CV_NOTE = "Bonjour, j'ai visité votre site web et j'aimerais consulter votre CV. Pourriez-vous me le partager, s'il vous plaît ? Merci !";

export const cvRequest = {
  note: CV_NOTE,
  // Without a number, the contact page takes the request instead.
  href: contactConfig.whatsapp ? `https://wa.me/${contactConfig.whatsapp}?text=${encodeURIComponent(CV_NOTE)}` : "/contact/",
};

/** One page per topic. */
export const pages = {
  about: { label: "About", href: "/about/" },
  work: { label: "Work", href: "/work/" },
  services: { label: "Services", href: "/services/" },
  blog: { label: "Blog", href: "/blog/" },
  faq: { label: "FAQ", href: "/faq/" },
  contact: { label: "Contact", href: "/contact/" },
  cv: { label: "CV", href: "/cv/" },
  privacy: { label: "Privacy", href: "/privacy/" },
  accessibility: { label: "Accessibility", href: "/accessibility/" },
} as const;

/** The free design offer has no link of its own: it is part of the services page. */
export const navLinks = [pages.about, pages.work, pages.services, pages.blog, pages.faq];

/** Shown after a note is sent. Hidden from search engines. */
export const THANK_YOU_PATH = "/thank-you/";

export const caseStudyHref = (slug: string) => `${pages.work.href}${slug}/`;
export const postHref = (slug: string) => `${pages.blog.href}${slug}/`;
export const FEED_PATH = "/blog/feed.xml";

/**
 * English is live. Spanish and Arabic are listed but switched off until their
 * text has been checked. Set `ready` to true when a translation ships.
 */
export const languages = [
  { code: "en", label: "English", short: "EN", dir: "ltr", ready: true },
  { code: "es", label: "Español", short: "ES", dir: "ltr", ready: false },
  { code: "ar", label: "العربية", short: "AR", dir: "rtl", ready: false },
] as const;
