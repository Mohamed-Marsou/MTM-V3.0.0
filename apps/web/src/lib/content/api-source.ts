/**
 * Content from the API, read while the site is built. See apps/api/README.md for
 * the endpoints.
 */
import type { ContentSource } from "./source";

const TIMEOUT_MS = 15_000;

export function apiSource(baseUrl: string, request: typeof fetch = fetch): ContentSource {
  const base = baseUrl.replace(/\/+$/, "");
  const read = async (path: string): Promise<unknown> => {
    const url = `${base}${path}`;
    const response = await request(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error(`Content request ${url} failed with status ${response.status}`);
    return response.json();
  };
  return {
    name: base,
    projects: () => read("/content/projects"),
    posts: () => read("/content/posts"),
    caseStudies: () => read("/content/case-studies"),
    services: () => read("/content/services"),
    faq: () => read("/content/faq"),
    quotes: () => read("/content/quotes"),
    cv: () => read("/content/cv"),
  };
}
