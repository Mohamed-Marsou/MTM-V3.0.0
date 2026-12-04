import type { Metadata, Viewport } from "next";
import { Figtree, Outfit, Readex_Pro, Rubik_Glitch } from "next/font/google";
import type { ReactNode } from "react";
import ChatHelper from "@/components/chat/ChatHelper";
import ContactTransition from "@/components/effects/ContactTransition";
import PointerEffects from "@/components/effects/PointerEffects";
import ServiceWorker from "@/components/effects/ServiceWorker";
import StartAtTop from "@/components/effects/StartAtTop";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SiteLoader from "@/components/loader/SiteLoader";
import JsonLd from "@/components/ui/JsonLd";
import { DIR, LOCALE, OG_LOCALE } from "@/config/i18n";
import { features, site, verification } from "@/config/site";
import chat from "@/content/chat.json";
import { savedAnswers } from "@/lib/chat";
import { getFaq } from "@/lib/content/repository";
import { loaderScript } from "@/lib/loader";
import { prefsScript } from "@/lib/prefs";
import { startupImages } from "@/lib/pwa";
import { isIndexable, siteGraph, socialImage } from "@/lib/seo";
import { BROWSER_COLORS, themeScript } from "@/lib/theme";
import "@/styles/globals.scss";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const glitch = Rubik_Glitch({ subsets: ["latin"], weight: "400", variable: "--font-glitch", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

// Fetched only by pages that use it: the Arabic ones.
const arabic = Readex_Pro({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });

const indexable = isIndexable({ VERCEL_ENV: process.env.VERCEL_ENV, NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  // The name under the icon on an iPhone home screen, opened without browser bars.
  appleWebApp: { capable: true, title: site.name, startupImage: startupImages().map(({ url, media }) => ({ url, media })) },
  // Older iPhones and iPads read this name for the setting above.
  other: { "apple-mobile-web-app-capable": "yes" },
  authors: [{ name: site.fullName }],
  creator: site.fullName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    locale: OG_LOCALE,
    title: site.title,
    description: site.description,
    images: [socialImage()],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: [socialImage()] },
  // Stops iPhone from turning numbers such as the clock into phone links.
  formatDetection: { telephone: false },
  // Proof of ownership for Google Search Console and Bing Webmaster Tools.
  verification: {
    ...(verification.google && { google: verification.google }),
    ...(verification.bing && { other: { "msvalidate.01": verification.bing } }),
  },
  // Preview builds stay out of search engines.
  ...(indexable ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: BROWSER_COLORS.dark,
  colorScheme: "dark light",
  // Lets the page reach the edges of iPhones with a notch.
  viewportFit: "cover",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const answers = features.chat ? savedAnswers(await getFaq(), chat.picks) : [];

  return (
    // The head scripts change data-theme and data-loading before React starts.
    <html
      lang={LOCALE}
      dir={DIR}
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${figtree.variable} ${glitch.variable}${LOCALE === "ar" ? ` ${arabic.variable}` : ""}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: prefsScript }} />
        {features.loader && <script dangerouslySetInnerHTML={{ __html: loaderScript() }} />}
      </head>
      {/* Browser extensions such as Grammarly add attributes to <body> before React starts. */}
      <body suppressHydrationWarning>
        <JsonLd data={siteGraph()} />
        {features.loader && <SiteLoader />}
        <div className="site" id="top">
          <a className="skipLink" href="#main">
            Skip to content
          </a>
          <PointerEffects />
          <ContactTransition />
          <StartAtTop />
          <ServiceWorker />
          <Navbar />
          {children}
          <Footer />
          {features.chat && <ChatHelper greeting={chat.greeting} intro={chat.intro} person={chat.person} answers={answers} />}
        </div>
      </body>
    </html>
  );
}
