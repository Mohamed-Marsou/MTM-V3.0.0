# Testing

## Run everything

```bash
npx playwright install webkit
npm run check
```

The first command is needed once per computer. `check` runs, in order: type
checking, lint, unit tests, a build, the SEO check and the browser tests.

## The quick check

```bash
npm run check:quick
```

The same steps, with the browser tests on three screens only: desktop Chrome, an
Android phone (Pixel 7) and an iPhone 14 Pro Max. Use it before everyday pushes.
It skips the small laptop, the 320 wide phone, desktop Safari, the iPhone SE, the
iPhone held sideways and the iPad, so run `npm run check` after layout changes.
GitHub runs the full set on every push.

## Unit tests (`apps/web/tests`)

| Area | What is checked |
| --- | --- |
| Contact | Validation, honeypot, send limits, mail and WhatsApp links, your details |
| Content | Every JSON file matches its shape; the API source and its errors |
| Pages | Helpers behind the blog, work, services and article pages |
| 3D mark and logo | Geometry, spring motion, the eclipse timing |
| Security | The page policy, the headers, escaping |
| Going live | The release check, search engine rules, the sky, saved choices, loader |
| Repository | No old names, no forbidden words, WebP only, credits, no secrets |

## Browser tests (`e2e`)

They build the site and serve it with the live headers. A test fails on any
console or script error.

| Screen | Engine |
| --- | --- |
| Desktop 1440 | Google Chrome |
| Small laptop 1024 | Google Chrome |
| Android (Pixel 7) | Google Chrome |
| Small Android, 320 wide | Google Chrome |
| Desktop Safari | WebKit |
| iPhone 14 Pro Max, upright and sideways | WebKit |
| iPhone SE | WebKit |
| iPad | WebKit |

Covered: every page loads, no sideways scrolling or clipped text, tap target and
input sizes, accessibility rules in both themes, navigation, page features, the
contact form (with the email service faked), the theme, the loader, the cursor, the 3D mark and the security
policy. Also: pausing motion, the pointer switch, focus never hidden, the
browser's text size doubled (Chrome), the smallest text, high and more contrast,
printing, the CV, the accessibility page and the chat helper.

GitHub runs the same command on every push (`.github/workflows/check.yml`).

Run one screen or one file:

```bash
npx playwright test --project=iphone-14-pro-max
npx playwright test e2e/contact.spec.ts
```

## What the tests cannot tell you

The phones above are simulated: same engine, screen size and touch behaviour, but
not the real device. Before launch, open the live site on a real iPhone and a
real Android phone and try the menu, the 3D mark, the contact buttons and the
footer icons.
