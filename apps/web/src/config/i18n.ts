/**
 * The site is built once per language. English is the code as written; the
 * French and Arabic copies are translated by scripts/i18n/build-locales.mts.
 */
export type Locale = "en" | "fr" | "ar";

const asked = process.env.NEXT_PUBLIC_LOCALE;
export const LOCALE: Locale = asked === "fr" || asked === "ar" ? asked : "en";
export const DIR: "ltr" | "rtl" = LOCALE === "ar" ? "rtl" : "ltr";
/** "" for English, "/fr" or "/ar" otherwise. Next.js links get it by themselves. */
export const BASE = LOCALE === "en" ? "" : `/${LOCALE}`;
export const OG_LOCALE = { en: "en", fr: "fr_FR", ar: "ar_MA" }[LOCALE];

export const LOCALES: { code: Locale; prefix: string }[] = [
  { code: "en", prefix: "" },
  { code: "fr", prefix: "/fr" },
  { code: "ar", prefix: "/ar" },
];
