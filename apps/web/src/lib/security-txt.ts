/**
 * /.well-known/security.txt (RFC 9116): where someone who finds a weakness
 * should write. Written after each build by scripts/secure-export.mts.
 */
const VALID_DAYS = 365;

export function securityTxt({ email, site, now }: { email: string; site: string; now: Date }): string | null {
  const contacts = [email && `mailto:${email}`, site && `${site}/contact/`].filter(Boolean);
  if (contacts.length === 0) return null;
  // The file must say when it goes out of date. Every build renews it.
  const expires = new Date(now.getTime() + VALID_DAYS * 86_400_000).toISOString().replace(/\.\d{3}Z$/, "Z");
  return [
    ...contacts.map((contact) => `Contact: ${contact}`),
    `Expires: ${expires}`,
    "Preferred-Languages: en",
    ...(site ? [`Canonical: ${site}/.well-known/security.txt`] : []),
    "",
  ].join("\n");
}
