# Deploying on Vercel

The site is a static export. `vercel.json` already holds the install command, the
build command, the output folder and the security headers.

## First time

1. Push the project to a Git repository. For a new, empty one:

   ```bash
   git init
   git add .
   git commit -m "MTM portfolio"
   git branch -M main
   git remote add origin <your repository address>
   git push -u origin main
   ```

   A repository that already has a first commit (a README or a licence) must be
   fetched first, so that commit is kept.

2. In Vercel choose **Add New > Project** and import the repository.
3. Keep the **root directory** as the project folder (not `apps/web`). Leave the
   build settings alone: `vercel.json` supplies them.
4. Set **Node.js Version** to 22.x under Settings > General.
5. Deploy.

Without Git, run `npx vercel` in the project folder, then `npx vercel --prod`.

## Settings

Contact details come from `apps/web/src/config/contact.json`, so a first deploy
needs no environment variables. Add these under Settings > Environment Variables
only when you need them, then redeploy:

| Name | When |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | You use your own domain. Without it the Vercel production domain is used |
| `NEXT_PUBLIC_REPLY_TIME` | You want "You'll hear back within ..." |
| `NEXT_PUBLIC_SITE_LOADER` | `off` removes the loading screen |
| `NEXT_PUBLIC_ANALYTICS` | `off` removes visit and speed measurement |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Search console codes, instead of `config/verification.json` |
| `NEXT_PUBLIC_FORM_ENDPOINT` | Another form service address, or `off` |
| `NEXT_PUBLIC_API_URL` | The back end exists |
| `DATA_SOURCE`, `CONTENT_API_URL` | Content comes from the back end |

The full list is in `apps/web/.env.example`.

## What the build does

1. `check-launch` reads the settings and `contact.json`. A production build stops
   if the site has no address or no way to reach you.
2. Next.js writes the pages to `apps/web/out`.
3. `fix-export` corrects the page data file names on Windows builds.
4. `secure-export` adds a script policy to every page and writes
   `.well-known/security.txt`.

Preview deployments are always hidden from search engines.

## Switch on the contact form

1. Open the live site's contact page and send yourself a note.
2. Open the email from FormSubmit (check spam) and click the activation link.
3. Send a second note and confirm it arrives.

Do this again if you move the site to a new domain and the form asks for it.

## Your own domain

Add it under Settings > Domains, set `NEXT_PUBLIC_SITE_URL` to
`https://your-domain` and redeploy. Share cards, the sitemap and the canonical
addresses use that value.

## After the first deploy

- Open the site on your own phones and try the contact buttons.
- Check the headers at https://securityheaders.com.
- Set up analytics, uptime, Google Search Console, Bing and check a share card:
  see [MONITORING.md](MONITORING.md).

## Going back

In Vercel open **Deployments**, pick an earlier one and choose
**Promote to Production**.
