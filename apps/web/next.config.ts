import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { NextConfig } from "next";

/** This computer's own addresses, so a phone on the same Wi-Fi can open the dev site. */
const ownHosts = [
  "127.0.0.1",
  os.hostname().toLowerCase(),
  `${os.hostname().toLowerCase()}.local`,
  ...Object.values(os.networkInterfaces())
    .flatMap((entries) => entries ?? [])
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address),
];

/** The address you set, or on Vercel the production domain it provides. */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

/** The downloadable CV, once the file is there. */
const cvFile = existsSync(path.join(__dirname, "public", "cv", "cv.pdf")) ? "/cv/cv.pdf" : "";

/** Visit counts and speed data: on for Vercel production builds unless set to "off". */
const analytics = process.env.NEXT_PUBLIC_ANALYTICS?.trim() || (process.env.VERCEL_ENV === "production" ? "on" : "off");

const nextConfig: NextConfig = {
  // Static hosting today: `npm run build` writes plain files to `out/`.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_SITE_URL: siteUrl, NEXT_PUBLIC_CV_FILE: cvFile, NEXT_PUBLIC_ANALYTICS: analytics },
  transpilePackages: ["@mtm/shared"],
  turbopack: { root: path.join(__dirname, "../..") },
  // Does not tell visitors which software built the page.
  poweredByHeader: false,
  // Development only. Next.js blocks any address except localhost by default, and
  // then the page loads but nothing on it works (theme, menu, cursor).
  allowedDevOrigins: ownHosts,
  // Stops `next dev` from writing tool instruction files into the repository.
  agentRules: false,
};

export default nextConfig;
