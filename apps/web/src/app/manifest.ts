import type { MetadataRoute } from "next";
import { BASE, DIR, LOCALE } from "@/config/i18n";
import { pages, site } from "@/config/site";
import { BROWSER_COLORS } from "@/lib/theme";

export const dynamic = "force-static";

/** Lets phones add the site to the home screen with the right name and icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.title,
    short_name: site.name,
    description: site.description,
    // Keeps one installed app even if the start address changes later.
    id: `${BASE}/`,
    start_url: `${BASE}/`,
    scope: `${BASE}/`,
    lang: LOCALE,
    dir: DIR,
    display: "standalone",
    categories: ["business", "design"],
    background_color: BROWSER_COLORS.dark,
    theme_color: BROWSER_COLORS.dark,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Offered when the app icon is held down.
    shortcuts: [pages.work, pages.services, pages.contact].map((page) => ({
      name: page.label,
      url: `${BASE}${page.href}`,
      icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    })),
  };
}
