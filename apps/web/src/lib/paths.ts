const trim = (path: string) => path.replace(/\/+$/, "") || "/";

/** "/about" and "/about/" are the same page. */
export function samePath(current: string, href: string): boolean {
  return trim(current) === trim(href);
}
