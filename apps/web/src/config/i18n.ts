/**
 * The site is built once per language. English is the code as written; the
 * French, Arabic and Spanish copies are translated by scripts/i18n/build-locales.mts.
 */
export type Locale = "en" | "fr" | "ar" | "es";

const asked = process.env.NEXT_PUBLIC_LOCALE;
export const LOCALE: Locale = asked === "fr" || asked === "ar" || asked === "es" ? asked : "en";
export const DIR: "ltr" | "rtl" = LOCALE === "ar" ? "rtl" : "ltr";
/** "" for English, "/fr", "/ar" or "/es" otherwise. Next.js links get it by themselves. */
export const BASE = LOCALE === "en" ? "" : `/${LOCALE}`;
export const OG_LOCALE = { en: "en", fr: "fr_FR", ar: "ar_MA", es: "es_ES" }[LOCALE];

export const LOCALES: { code: Locale; prefix: string }[] = [
  { code: "en", prefix: "" },
  { code: "fr", prefix: "/fr" },
  { code: "ar", prefix: "/ar" },
  { code: "es", prefix: "/es" },
];
