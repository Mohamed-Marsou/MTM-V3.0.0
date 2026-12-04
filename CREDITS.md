# Credits

Every picture, typeface and icon on the site, with its source and licence.

## Pictures

Apart from the Deverda project pictures below, there are no photographs: every
picture is original, drawn for this site.

| Files | What they are | Made with |
| --- | --- | --- |
| `apps/web/public/og/*.jpg` | The share cards, one per page | `npm run brand` (the logo and text drawn in a browser, saved as JPEG for link previews) |
| `apps/web/public/icons/*.png`, `apps/web/src/app/apple-icon.png`, `favicon.ico`, `icon.svg` | The logo as home screen and browser icons | `npm run brand` |
| `apps/web/public/splash/*.png` | The logo on the dark sky, shown while the installed app opens on iPhone and iPad | `npm run splash -w @mtm/web` |
| Project previews, covers, screens, moons, planets, skies | Drawn in HTML, CSS and SVG in the page itself | Source code |
| The logo in the home page eclipse | Drawn live in the browser (WebGL) | `apps/web/src/lib/mark3d` |

### Deverda project pictures

| Files | What they are | Source |
| --- | --- | --- |
| `apps/web/public/work/deverda/*.webp` | Store screens shown on devices, the brand banner and symbol | Supplied by the site owner from the client project |

The store design, wordmark and product photography belong to the Deverda brand and
are shown as examples of work done for it. Several pictures are device mockups
built on stock photographs: confirm the licence of each mockup before publishing,
or replace it. Originals are converted with `npm run images -w @mtm/web`.

The icons are PNG and ICO, and the launch pictures PNG, because phones and
browsers require those formats. The share cards in `public/og` are JPEG because
some apps that preview links do not show WebP. Every other picture is WebP.

**If photographs are added later:** use only your own, or free-licence photos
whose licence you have read (for example Unsplash, Pexels or Pixabay), at 2400
pixels or more, converted to WebP in several widths, and add a row here with the
photographer, the page address and the licence.

### Project screenshots

| Files | What they are | Source |
| --- | --- | --- |
| `apps/web/public/work/altio/*.webp`, `halfway/*.webp`, `theo-hartley/*.webp` | Screenshots of the owner's own live sites, taken December 2026 | The sites at altioagency.com and its halfway and theohartley addresses. Photographs seen inside them are covered by each project's own credits |

The case study pages also use Plus Jakarta Sans, Inter, Instrument Serif,
Instrument Sans and DM Mono (all SIL Open Font License), served by the site itself.

## Typefaces

The letters MTM are set in Rubik Glitch (SIL Open Font License), served by the site itself.

| Typeface | Used for | Licence |
| --- | --- | --- |
| Outfit | Headlines | SIL Open Font License 1.1, from Google Fonts |
| Figtree | Text | SIL Open Font License 1.1, from Google Fonts |

Both are downloaded while the site is built and served from the site itself.

## Icons

The icons of the craft table (`components/pages/about/CraftIcon.tsx`) are drawn
for this site and show what each tool is for; they are not the tools' logos.

The line icons in `apps/web/src/content/icons.ts` are drawn for this site as
simple SVG paths; several follow the shapes of the Feather icon set (MIT
licence, Cole Bemis).

The marks for Instagram, LinkedIn, WhatsApp, Dribbble and Behance in the footer
are simple drawings that point to those profiles. The names and logos are
trademarks of their owners.

## Libraries

Next.js and React (MIT), zod (MIT), Sass (MIT), `@vercel/analytics` (MIT) and
`@vercel/speed-insights` (Apache-2.0) run the site. Development
tools: TypeScript (Apache-2.0), ESLint (MIT), Vitest (MIT), Playwright
(Apache-2.0), axe-core (MPL-2.0) and sharp (Apache-2.0).
