# Checks, monitoring and search engines

## Automatic checks on GitHub

| File | What it does |
| --- | --- |
| `.github/workflows/check.yml` | Runs `npm run check` and the package audit on every push and pull request |
| `.github/workflows/uptime.yml` | Asks the live site for two pages twice an hour |
| `.github/dependabot.yml` | Weekly pull requests for newer packages and actions |

Nothing to set up for the first and third: they start when the files reach
GitHub. A private repository uses its monthly free minutes; the uptime check
alone is about 1,440 short runs a month.

In **Settings > Code security** switch on Dependabot alerts and security updates.

## Uptime

1. Add the repository variable `SITE_URL` (Settings > Secrets and variables >
   Actions > Variables), for example `https://your-domain`.
2. Run **Actions > Uptime > Run workflow** once to see it pass.

GitHub can start scheduled runs late and pauses them in a public repository after
60 days without activity. For alerts you can rely on, also add the home page to an
outside monitor (for example UptimeRobot or Better Stack): check every five
minutes and alert by email.

## Visits and real speed

Vercel Web Analytics and Speed Insights, without cookies. In the Vercel project
open **Analytics** and press **Enable**, do the same under **Speed Insights**,
then redeploy. Production builds include both; previews and local builds do not.
`NEXT_PUBLIC_ANALYTICS=off` removes them, and the privacy page changes with it.

The free plan has monthly limits and Vercel's terms for it cover non-commercial
use. Read both before relying on it for a business site.

## Google Search Console and Bing Webmaster Tools

Do this once the site is on its final address.

1. Google: <https://search.google.com/search-console>, add a **URL prefix**
   property, choose the **HTML tag** method and copy only the `content` value.
2. Bing: <https://www.bing.com/webmasters>. "Import from Google Search Console"
   needs no code. Otherwise add the site, choose the meta tag and copy its
   `content` value.
3. Put the values in `apps/web/src/config/verification.json` (or set
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and
   `NEXT_PUBLIC_BING_SITE_VERIFICATION`), then redeploy.
4. Press **Verify**, then submit `https://your-domain/sitemap.xml` in both.

A domain property verified by a DNS record works too and needs no change here.

## Share cards

After the first deploy, paste the address into
<https://www.linkedin.com/post-inspector/> and into a chat. The card should show
with its picture. `npm run brand` redraws the cards.

## security.txt

Each build writes `/.well-known/security.txt` from your email and site address,
valid for a year. A site that is not rebuilt for a year lets it expire.
