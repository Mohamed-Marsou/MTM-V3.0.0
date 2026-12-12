# Languages

English at `/`, French at `/fr/`, Arabic (right to left) at `/ar/`, Spanish at `/es/`.

## How it works

- English is written in the code and is the key for the other languages.
- `apps/web/i18n/*.txt` holds the translations in groups of three lines: English, French, Arabic.
  `File.tsx::Words` applies to one file only.
- `npm run build` builds English, then translated copies of the source into `out/fr`, `out/ar` and `out/es`.
  Arabic styles are turned around by `scripts/i18n/rtl.mts`, with extras in `rtl-extra.css`.

## After changing English text

Add the new line to a file in `apps/web/i18n`, then list what is still missing:

    node --experimental-strip-types apps/web/scripts/i18n/extract.mts fr

Spanish is in `apps/web/i18n/es/`, in pairs: English, Spanish.

A line with no translation shows in English; the build does not stop.
`npm run dev` shows English only.

## Rules for code

- On `/fr/`, `/ar/` and `/es/` the address starts with the language and the text of the data is translated.
  So code must not compare an address with `"/contact/"` alone (use `BASE` and `withoutBase`), and must not
  compare data text with an English word (use a flag or the file name, like `coming` on a project).

## Arabic voice

Standard Arabic with a rare Moroccan touch, never overused. These are the only ones:

| Place | Line |
|---|---|
| Home, hero | أبني أشياء على حقّها وطريقها. |
| Home, third section | شكلٌ زوين، وأداءٌ أقوى. |
| Home, contact block | مرحبا بيك |
| Chat greeting | مرحبا بيك، سعيد بزيارتك. |
| After sending a note | وصلتني رسالتك، على الراس والعين. |

Add no new one without the owner's approval.

## Not translated

Names, client quotes, share images (`public/og`), pictures of other sites, and the 404 page,
which the host serves in English.
