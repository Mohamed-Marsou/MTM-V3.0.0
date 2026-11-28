/**
 * What must be true before real visitors arrive. Used by scripts/check-launch.mts,
 * which stops a production build on Vercel while anything required is missing.
 */
export type Env = Record<string, string | undefined>;

export interface LaunchReport {
  /** Wrong settings. These always stop the build. */
  errors: string[];
  /** Missing settings a live site needs. */
  missing: string[];
  /** Worth fixing, but the site works. */
  notes: string[];
}

/** The setting that replaces each entry of config/contact.json. */
export const CONTACT_SETTINGS = {
  email: "NEXT_PUBLIC_CONTACT_EMAIL",
  whatsapp: "NEXT_PUBLIC_WHATSAPP",
  instagram: "NEXT_PUBLIC_INSTAGRAM_URL",
  linkedin: "NEXT_PUBLIC_LINKEDIN_URL",
  dribbble: "NEXT_PUBLIC_DRIBBBLE_URL",
  behance: "NEXT_PUBLIC_BEHANCE_URL",
  github: "NEXT_PUBLIC_GITHUB_URL",
  formEndpoint: "NEXT_PUBLIC_FORM_ENDPOINT",
} as const;

export type ContactDetails = Record<keyof typeof CONTACT_SETTINGS, string>;

const value = (env: Env, name: string) => (env[name] ?? "").trim();

/** The settings as the site will see them: a set value wins over contact.json. */
export function withContactDetails(env: Env, details: ContactDetails): Env {
  const merged: Env = { ...env };
  for (const [key, name] of Object.entries(CONTACT_SETTINGS)) {
    merged[name] = value(env, name) || details[key as keyof ContactDetails];
  }
  return merged;
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PLACEHOLDER = /example\.|yourdomain|your-?site|0000000|xxxx|lorem/i;

function httpsAddress(text: string): boolean {
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.hostname === "localhost" || url.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

/** The site's own address: the setting, or the production domain Vercel provides. */
export function siteAddress(env: Env): string {
  const set = value(env, "NEXT_PUBLIC_SITE_URL");
  if (set) return set.replace(/\/+$/, "");
  const vercel = value(env, "VERCEL_PROJECT_PRODUCTION_URL");
  return vercel ? `https://${vercel}` : "";
}

export function checkLaunch(
  env: Env,
  content: { samplePosts: number; unansweredQuestions: number; sampleQuotes?: number; hasCv?: boolean },
): LaunchReport {
  const errors: string[] = [];
  const missing: string[] = [];
  const notes: string[] = [];

  const site = siteAddress(env);
  if (!site) missing.push("NEXT_PUBLIC_SITE_URL: search engines stay blocked and share links point to localhost.");

  const email = value(env, "NEXT_PUBLIC_CONTACT_EMAIL");
  const whatsapp = value(env, "NEXT_PUBLIC_WHATSAPP");
  const api = value(env, "NEXT_PUBLIC_API_URL");
  if (!email && !whatsapp && !api) {
    missing.push("A way to reach you: add an email or WhatsApp number to src/config/contact.json (or set NEXT_PUBLIC_API_URL).");
  }
  const form = value(env, CONTACT_SETTINGS.formEndpoint);
  if (form && form.toLowerCase() !== "off" && !httpsAddress(form)) errors.push(`${CONTACT_SETTINGS.formEndpoint} must be a full https address, or "off".`);
  if (email && !EMAIL.test(email)) errors.push("NEXT_PUBLIC_CONTACT_EMAIL is not an email address.");
  if (whatsapp && !/^\+?[\d\s().-]{8,20}$/.test(whatsapp)) errors.push("NEXT_PUBLIC_WHATSAPP must be a phone number with its country code.");
  if (whatsapp && /^\+?0/.test(whatsapp.replace(/[\s().-]/g, ""))) {
    errors.push("NEXT_PUBLIC_WHATSAPP must start with the country code, for example 212..., not 0.");
  }
  const profiles: string[] = [
    CONTACT_SETTINGS.instagram,
    CONTACT_SETTINGS.linkedin,
    CONTACT_SETTINGS.dribbble,
    CONTACT_SETTINGS.behance,
  ];
  for (const name of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_API_URL", CONTACT_SETTINGS.github, ...profiles, "CONTENT_API_URL"]) {
    const address = value(env, name);
    if (address && !httpsAddress(address)) errors.push(`${name} must be a full https address.`);
  }
  for (const name of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_CONTACT_EMAIL", "NEXT_PUBLIC_WHATSAPP"]) {
    if (PLACEHOLDER.test(value(env, name))) errors.push(`${name} still holds an example value.`);
  }

  if (content.samplePosts > 0) notes.push(`${content.samplePosts} blog posts are samples: they are labelled and hidden from search engines.`);
  if (content.unansweredQuestions > 0) {
    notes.push(`${content.unansweredQuestions} questions on the FAQ page have no answer yet, so they are not shown.`);
  }
  if (content.sampleQuotes) {
    notes.push(`${content.sampleQuotes} quotes on the home page are placeholders: replace them in src/content/quotes.json.`);
  }
  if (content.hasCv === false) notes.push("No CV file yet: add public/cv/cv.pdf so the download works.");
  const waiting = Object.entries(CONTACT_SETTINGS)
    .filter(([, name]) => profiles.includes(name) && !value(env, name))
    .map(([key]) => (key === "linkedin" ? "LinkedIn" : key[0].toUpperCase() + key.slice(1)));
  if (waiting.length) notes.push(`No profile address yet for ${waiting.join(", ")}: their footer icons say "soon".`);
  return { errors, missing, notes };
}

/** Whether this build may go ahead. Vercel production builds need everything required. */
export function mayBuild(env: Env, report: LaunchReport, strict: boolean): boolean {
  if (report.errors.length) return false;
  const production = strict || value(env, "VERCEL_ENV") === "production";
  if (!production || value(env, "ALLOW_PLACEHOLDER_BUILD") === "1") return true;
  return report.missing.length === 0;
}
