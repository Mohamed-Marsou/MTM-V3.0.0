# MTM portfolio · v3.0.0

The portfolio of Mohamed Taoufik Marsou (MTM), designer and developer in
Tangier, Morocco. A static Next.js site with dark and light themes, written in
TypeScript, ready for Vercel and laid out so a back end can be added later
without rewriting the front end.

## Contents

1. [Quick start](#quick-start)
2. [Commands](#commands)
3. [Change your details](#change-your-details)
4. [Pages](#pages)
5. [How the contact form behaves](#how-the-contact-form-behaves)
6. [Project layout](#project-layout)
7. [Editing content](#editing-content)
8. [Guides](#guides)
9. [If something goes wrong](#if-something-goes-wrong)
10. [License](#license)

## Quick start

You need [Node.js](https://nodejs.org) 22.6 or newer.

```bash
git clone https://github.com/Mohamed-Marsou/MTM-V3.0.0.git
cd MTM-V3.0.0
npm ci
npm run dev
```

Open http://localhost:3000.

To see the site exactly as it will be served:

```bash
npm run build
npm run preview
```

Then open http://localhost:4300. The preview sends the same security headers as
the live host, apart from the two that only make sense over https.

**On a phone:** with `npm run dev` running, open the "Network" address it prints
(for example `http://192.168.1.9:3000`) on a phone on the same Wi-Fi. This
computer's own addresses are allowed in `apps/web/next.config.ts`; restart the
dev server if the address changes. If the phone cannot connect, Windows Firewall
may be blocking Node.js.

## Commands

Run these from the project folder.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm run build` | Checks the settings, then writes the site to `apps/web/out` |
| `npm run release` | The same, but stops if anything needed for a live site is missing |
| `npm run preview` | Serves `apps/web/out` on port 4300 |
| `npm run typecheck` | TypeScript, strict |
| `npm run lint` | ESLint |
| `npm run test` | Unit tests |
| `npm run test:e2e` | Builds, then drives the site in real browsers |
| `npm run speed` | Times every page on slower networks, after a build (about 20 minutes) |
| `npm run seo` | Reads the built pages and checks titles, links, share cards and structured data |
| `npm run audit:prod` | Looks for known problems in the packages the site ships with |
| `npm run brand` | Redraws the share cards and app icons after the logo changes |
| `npm run check` | Typecheck, lint, unit tests, build, SEO check and browser tests on all nine screens |
| `npm run check:quick` | The same, with the browser tests on three screens: desktop Chrome, an Android phone and an iPhone |

Stop `npm run preview` before building again: Windows will not replace a folder
that is being served.

## Change your details

Everything people can use to reach you is in one file,
[apps/web/src/config/contact.json](apps/web/src/config/contact.json):

```json
{
  "email": "marsoumtm@gmail.com",
  "whatsapp": "212772692178",
  "formEndpoint": "https://formsubmit.co/ajax/marsoumtm@gmail.com",
  "city": "Tangier",
  "country": "Morocco",
  "countryCode": "MA",
  "instagram": "",
  "linkedin": "",
  "dribbble": "",
  "behance": "",
  "github": ""
}
```

- `whatsapp` is the number with its country code, digits only.
- Paste each profile as a full `https://` address. Until then its icon in the
  footer says "soon" and links nowhere.
- `github` is optional and shows as a contact channel when set.
- Rebuild (or push, on Vercel) after changing the file.

A setting such as `NEXT_PUBLIC_CONTACT_EMAIL` replaces the value from this file;
see [apps/web/.env.example](apps/web/.env.example). Nothing in either place may
be secret, because all of it is written into the public pages.

Your name, job title and site description are in
[apps/web/src/config/site.ts](apps/web/src/config/site.ts).

## Pages

| Address | Page |
| --- | --- |
| `/` | Home: every section, each leading to its page |
| `/about/` | Who you are, what you build and how a day looks |
| `/work/` | Projects, with filters and a list view |
| `/work/theo-hartley-bus-tours/`, `/work/deverda/` | Case studies |
| `/services/` | The four packs, the free design offer, the four stops and the payment plan |
| `/faq/` | Questions and answers by subject |
| `/blog/` | Posts by month, with topics, search and a night-sky view |
| `/blog/<post>/` | One post |
| `/blog/feed.xml` | RSS feed |
| `/contact/` | The letter studio, direct channels and both local times |
| `/cv/` | A short CV to read, with a button that asks for the full one |
| `/privacy/` | What the site does with information |
| `/accessibility/` | What visitors can adjust, the known limits and how to report a problem |
| `/thank-you/` | After a note is sent (hidden from search engines) |
| any other | The 404 page |

`sitemap.xml`, `robots.txt`, `manifest.webmanifest` and
`.well-known/security.txt` are generated.

## Your CV

The site offers no CV file. Every CV button (the footer's link and icon, and the
button on `/cv/`) opens WhatsApp with a request written in French, set in
`apps/web/src/config/site.ts` (`cvRequest`). The words on `/cv/` come from
`apps/web/src/content/cv.json` (profile, experience, education, languages; an
empty list is not shown), the projects and the About page's craft table.

## The chat helper

The round button in the corner opens a small chat. It has no server: five saved
answers (chosen in `apps/web/src/content/chat.json`, taken word for word from
`faq.json`), and for anything typed a short reply with links to Instagram, email
and WhatsApp. Nothing typed is sent unless the visitor opens a link.
`NEXT_PUBLIC_CHAT=off` removes it.

## Installing it as an app

Phones and computers can install the site. After the first visit a service worker
keeps the pages, so they open without a connection; online visits always read the
newest version. The worker is written at each build (`scripts/make-worker.mts`).
For a new iPhone or iPad screen size add a line to `IOS_SCREENS` in
`lib/pwa.ts` and run `npm run splash -w @mtm/web`.

## What visitors can adjust

| Choice | Where | Kept in the browser as |
| --- | --- | --- |
| Day, night or the device's setting | Navigation bar, footer | `mtm-sky` |
| Pause motion | Footer | `mtm-motion` |
| The sun pointer or the device's own | Footer | `mtm-pointer` |

A first visit follows the device. The device's reduced motion, high contrast and
"more contrast" settings are honoured, text follows the browser's text size, and
pages print without decoration. The opening animation plays once per browser.

New styles: write text sizes in `rem` (13px, `.8125rem`, is the smallest for real
content) and width breakpoints in `em`. Anything that moves by itself must stop
for `lib/motion.ts` (`motionOff()`); CSS animations already do.

## How the contact form behaves

"Send my note" posts the note to [FormSubmit](https://formsubmit.co), a free
service that emails it to the address in `formEndpoint`. The envelope is sealed
while the service answers, flies off only once the note is accepted, and the
visitor lands on `/thank-you/`. "Send on WhatsApp" opens WhatsApp with the note
written; the visitor presses send there.

**Switch it on once.** After the site is live, send one note through your own
form. FormSubmit emails you an activation link: click it, then send again. Until
then visitors are offered WhatsApp and email instead.

**Hide your address in the endpoint (optional).** The activation email also gives
you a random code. Replace the email address at the end of `formEndpoint` with it.

| What is set | Where "Send my note" goes |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `<API_URL>/contact` |
| `formEndpoint` | The form service, then your inbox |
| `formEndpoint` empty or `off` | WhatsApp or the visitor's email app |
| Nothing at all | A plain notice that nothing was sent |

Automatic WhatsApp messages are not possible from a static site: they need a
server and a WhatsApp Business account. The back end can add that later.

Every field is checked as it is left and again on sending. The form ignores
automated sends and limits repeats.

## Project layout

```
apps/web          The site (Next.js 16, React 19, TypeScript, SCSS)
apps/api          Reserved for the back end: the contract it must meet
packages/shared   Content shapes and contact validation, shared with the API
e2e               Browser tests
docs              Deployment, security and testing
```

Inside `apps/web/src`:

| Folder | What lives there |
| --- | --- |
| `app` | Layout, one folder per page, 404, error pages, sitemap, robots, icons |
| `components/sections` | Home page sections |
| `components/pages` | Pieces used by one page |
| `components/layout`, `theme`, `effects`, `ui` | Navbar, footer, social icons, themes, cursor, small pieces |
| `config` | Contact details, name, pages, navigation, languages |
| `content` | Projects, posts, services, case studies |
| `lib` | Content access, contact sending, SEO, theme, 3D logo, helpers |
| `styles` | Tokens, one SCSS file per section, one per page |

Class names are global. Shared rules are loaded by `styles/globals.scss`, whose
order matters; each page imports its own file from `styles/pages`, so visitors
only download what a page uses. Hover styles sit inside `@media (hover: hover)`
so touch screens never get stuck hovering.

## Editing content

| File | Holds |
| --- | --- |
| `content/projects.json` | The four projects |
| `content/case-studies.json` | Case study pages |
| `content/posts.json` | Blog posts |
| `content/services.json` | The four packs, goals, the free design offer, stops and payment plan |
| `content/faq.json` | Questions and answers |
| `content/quotes.json` | The quotes on the home page |
| `content/cv.json` | The words of the CV page |
| `content/about.ts` | The About page's skills, phases and craft table |

The shapes are defined in `packages/shared/src/content.ts` and checked on every
build, so a mistake stops the build with the name of the field.

- A post with `"sample": true` is labelled as a sample and hidden from search
  engines. Set it to `false` once the text is yours.
- A question whose answer is `null` is not shown.
- A quote with `"sample": true` is labelled "Sample quote". The three that ship
  are placeholders: replace them with real words you have permission to publish,
  or empty the list to hide the section.
- Every statement should only claim what you deliver.

### The logo

The mark is drawn in `components/ui/Logo.tsx`, with its geometry and animation in
`lib/eclipse.ts`. The home page draws it in 3D (`lib/mark3d`): visitors can drag
the sun and turn the ring, and the flat drawing stays where 3D is unavailable.
The loading screen uses the mark alone and plays once per browser;
`NEXT_PUBLIC_SITE_LOADER=off` removes it.
After changing the mark, update `app/icon.svg` and run `npm run brand`.

### The letter animations

- Sending a note: `components/sections/contact/SendScene.tsx`. Its timings are in
  `SEND_TIMES`.
- Going to the contact page: a plain click on any link to `/contact/` sends a
  letter across the screen, which unzips the page
  (`components/effects/ContactTransition.tsx`, geometry in `lib/unzip.ts`).
  Remove `<ContactTransition />` from `app/layout.tsx` to switch it off.

Both are skipped when motion is off.

### Pictures

Pictures that ship are WebP, apart from the few icons that phones and browsers
require as PNG or ICO, and the share cards in `public/og`, which are JPEG because
some apps that preview links do not show WebP. Project pictures live in `apps/web/public/work/<project>`
in several widths; `npm run images -w @mtm/web -- <folder> <project>` makes them
from your originals (the file names are listed in the script). Add the source and licence of anything new to
[CREDITS.md](CREDITS.md). The project covers are drawn and animated in code.

## Guides

| Guide | For |
| --- | --- |
| [docs/DEPLOY.md](docs/DEPLOY.md) | Putting the site on Vercel |
| [docs/SECURITY.md](docs/SECURITY.md) | What protects the site, and what a back end must add |
| [docs/TESTING.md](docs/TESTING.md) | What is tested, on which screens |
| [docs/MONITORING.md](docs/MONITORING.md) | Automatic checks, uptime, visit and speed data, search consoles |
| [apps/api/README.md](apps/api/README.md) | Connecting a back end |

## If something goes wrong

| Problem | Fix |
| --- | --- |
| `EBUSY` or `resource busy` while building | Stop `npm run preview`, then build again |
| Vercel pages lack the security headers | In the project settings leave **Root Directory** empty, not `apps/web`, so `vercel.json` is read |
| Build stops with "Wrong settings" | The message names the setting or the entry in `contact.json` |
| Browser tests cannot start Safari | Run `npx playwright install webkit` once |
| Browser tests cannot start Chrome | Install Google Chrome |
| A script fails with an unknown option | Check `node --version` is 22.6 or newer |
| The 3D logo shows flat | The browser has WebGL switched off; this is the intended fallback |

## Languages

English is live. Spanish and Arabic are listed in the language menu and marked
"Soon" (`languages` in `config/site.ts`). Adding them needs translated text, a
way to pick the language and right-to-left styles for Arabic.

## License

[MIT](LICENSE) © 2026 Mohamed Marsou. Typefaces and libraries keep their own
licenses, listed in [CREDITS.md](CREDITS.md).
