const trim = (path: string) => path.replace(/\/+$/, "") || "/";

/**
 * The address inside the site. French, Arabic and Spanish live under /fr, /ar and
 * /es: the browser shows "/fr/contact/", while the router and usePathname() work
 * with "/contact/". "/fr/contact/" with base "/fr" gives "/contact/".
 */
export function withoutBase(path: string, base: string): string {
  if (!base || !(path === base || path.startsWith(`${base}/`) || path.startsWith(`${base}?`) || path.startsWith(`${base}#`))) return path;
  const rest = path.slice(base.length);
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/** "/about" and "/about/" are the same page. */
export function samePath(current: string, href: string): boolean {
  return trim(current) === trim(href);
}
