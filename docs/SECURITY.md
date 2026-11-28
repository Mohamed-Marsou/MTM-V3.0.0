# Security

## What the static site does

| Protection | Where |
| --- | --- |
| Each page allows only its own inline scripts, by hash, and scripts from this site | `lib/csp.ts`, `scripts/secure-export.mts` |
| No framing, no plugins, forms only to this site | `vercel.json` |
| HTTPS only, for two years | `Strict-Transport-Security` in `vercel.json` |
| No type guessing, short referrers, device features switched off | `vercel.json` |
| No third-party scripts or fonts, and no cookies | The whole site |
| Visit and speed measurement from the host, on this site's own address, without cookies | `app/layout.tsx`, the privacy page |
| Where to report a weakness | `/.well-known/security.txt`, written by `lib/security-txt.ts` |
| The page may send data only to this site and the form service | `scripts/secure-export.mts` |
| Contact fields validated with length limits and no control characters | `packages/shared/src/contact.ts` |
| Hidden honeypot field, a minimum writing time and a send limit | `ContactStudio.tsx`, `lib/contact/guard.ts` |
| Visitor text is encoded before it goes into a mail or WhatsApp link | `lib/contact/transport.ts` |
| Links that open a new tab cannot reach back to this page | `rel="noopener noreferrer"` |
| Structured data is escaped before it is written into the page | `components/ui/JsonLd.tsx` |
| Content from an API is checked against its shape during the build | `lib/content/repository.ts` |
| No secrets in the repository or the shipped files | `.gitignore`, empty `.env.example` |

The header policy in `vercel.json` is the wider outer limit; the policy inside each
page is the strict one, and a browser applies both.

## Limits of a static site

- Notes pass through FormSubmit, an outside service, which keeps a copy for about
  30 days. The privacy page says so. A back end removes this step.
- Anyone who reads the page can post to the form service address. Use the random
  code from its activation email so your address is not in it.
- The checks in the browser keep honest visitors' mistakes and simple bots away.
  They are not protection for a server. A back end must repeat them.
- Your email address and phone number are public by design. Expect some spam. A
  back end with its own form delivery would let you hide them.
- Hosting records are kept by Vercel under its own policy.

## What a back end must add

- Validate every request again with `contactMessageSchema`.
- Reject a filled `company` field.
- Limit requests per address and cap the body size.
- Allow cross-origin requests only from the live site.
- Keep keys in environment variables and never log message text.
- Escape visitor text in any email or dashboard that shows it.

## Routine

- Run `npm run audit:prod` before each release and update packages that report a
  problem.
- After adding any outside service (analytics, video, maps), extend the policies
  in `vercel.json` and `lib/csp.ts`, and update the privacy page.

## Reporting a problem

Write to the address in `apps/web/src/config/contact.json`. The live site repeats
it in `/.well-known/security.txt`, the standard place (RFC 9116) researchers look.
