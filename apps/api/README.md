# API (not built yet)

The site is static today. This folder is reserved for the back end, so adding it
does not move any front-end code. There is deliberately no `package.json` here
yet.

## Contact messages

| Method and path | Body | Success | Failure |
| --- | --- | --- | --- |
| `POST /contact` | JSON `ContactMessage` | Any `2xx` | Any other status |

```json
{
  "name": "Sam",
  "email": "sam@example.com",
  "needs": ["website", "seo"],
  "timing": "soon",
  "note": "A new site for our shop.",
  "company": ""
}
```

| Field | Rules |
| --- | --- |
| `name` | 2 to 80 characters with at least one letter, one line |
| `email` | A valid address, up to 160 characters |
| `needs` | At least one of `website`, `booking`, `dashboard`, `mobile-app`, `secure-app`, `seo` |
| `timing` | `soon`, `months` or `exploring` |
| `note` | Up to 2000 characters |
| `company` | Honeypot: must be empty |

The form waits 15 seconds, then tells the visitor it did not send and offers
WhatsApp and email instead. Until the API exists the same form posts to the
form-to-email service in `contact.json`; setting `NEXT_PUBLIC_API_URL` replaces
it with no other change.

To connect it, set `NEXT_PUBLIC_API_URL` (for example `http://localhost:4000`) and
rebuild. The build adds that origin to each page's `connect-src`. The header
policy in `vercel.json` already allows https connections.

## Content

Pages read content while the site is built. To serve it from the API set:

```
DATA_SOURCE=api
CONTENT_API_URL=https://api.your-domain
```

| Method and path | Returns | Shape in `@mtm/shared` |
| --- | --- | --- |
| `GET /content/projects` | An array | `projectSchema` |
| `GET /content/posts` | An array | `postSchema` |
| `GET /content/case-studies` | An array | `caseStudySchema` |
| `GET /content/services` | An object | `servicesSchema` |
| `GET /content/faq` | An object | `faqSchema` |
| `GET /content/quotes` | An array | `quoteSchema` |
| `GET /content/cv` | An object | `cvSchema` |

The JSON files in `apps/web/src/content` are working examples of each answer.
Slugs must be unique. A wrong shape or a failed request stops the build, so the
live site is never replaced by a broken one. Because pages are built ahead of
time, publishing new content needs a rebuild (a Vercel deploy hook does this).

## Rules for the API

- Validate again with `contactMessageSchema`. Browser validation is not security.
- Reject requests whose `company` field is not empty.
- Rate limit by IP and cap the body size.
- Answer preflight requests and allow cross-origin use only from the live site.
- Keep secrets in environment variables, never in the repository.
