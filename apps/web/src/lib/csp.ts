/**
 * A strict script policy for the static pages. The build lists the exact inline
 * scripts of each page by their hash, so no other script can ever run. Used by
 * scripts/secure-export.mts.
 */

/** Inline scripts that the browser would run. Data blocks such as JSON-LD are not run. */
export function inlineScripts(html: string): string[] {
  const found: string[] = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const [, attributes, body] = match;
    if (/\ssrc\s*=/i.test(attributes)) continue;
    const type = /\stype\s*=\s*["']?([^"'\s>]+)/i.exec(attributes)?.[1]?.toLowerCase();
    if (type && type !== "text/javascript" && type !== "module") continue;
    found.push(body);
  }
  return found;
}

export function policy(hashes: string[], ...origins: string[]): string {
  const scripts = ["'self'", ...[...new Set(hashes)].map((hash) => `'sha256-${hash}'`)].join(" ");
  const connect = ["'self'", ...new Set(origins.filter(Boolean))].join(" ");
  return [
    "default-src 'self'",
    `script-src ${scripts}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connect}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "media-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

/** Places the policy first in <head>, just after the character set. */
export function withPolicy(html: string, value: string): string {
  if (/http-equiv=["']Content-Security-Policy["']/i.test(html)) return html;
  const tag = `<meta http-equiv="Content-Security-Policy" content="${value}"/>`;
  const charset = /<meta\s+charSet=["']utf-8["']\s*\/?>/i.exec(html);
  if (charset) {
    const at = charset.index + charset[0].length;
    return html.slice(0, at) + tag + html.slice(at);
  }
  return html.replace(/<head[^>]*>/i, (head) => head + tag);
}
