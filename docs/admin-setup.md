# KefCore Admin

The owner app is in `apps/admin`, independently deployed at `admin.kefcore.com`. It shares schemas, MongoDB content access, fonts, and public page templates with the website. No public registration is available.

## Local setup

1. Run `npm install` from the repository root.
2. Configure the website using the root `.env.example`. Set `SITE_URL` to the exact public origin used in the browser. `NEXTAUTH_URL` remains a compatibility fallback for existing public configuration.
3. Copy `apps/admin/.env.example` to `apps/admin/.env.local`. Use the same MongoDB database as the website. Generate a separate random `NEXTAUTH_SECRET` of at least 32 characters. Set `NEXTAUTH_URL=http://127.0.0.1:3001` and `PUBLIC_SITE_URL=http://127.0.0.1:3000`.
4. Set `ADMIN_EMAIL=hello@kefcore.com`. In Resend, verify a sender domain, set `EMAIL_FROM` to an address on that domain, and supply a sending API key as `RESEND_API_KEY`. Sign-in links are sent through Resend's HTTP API; no SMTP credentials are required. Links expire after 15 minutes and are single use. Requests are limited to five per IP per 15 minutes and ten total per hour.
5. Configure a GitHub OAuth app with callback `http://127.0.0.1:3001/api/auth/callback/github`. Supply `GITHUB_ID`, `GITHUB_SECRET`, and the owner's numeric `IDEAS_ADMIN_GITHUB_ID`. The existing website's owner ID can be reused, but use a separate OAuth app for the separate origin. Both allowed identities resolve to one owner; matching an unrelated account's email never grants GitHub access.
6. Create a **public Vercel Blob store** and set its `BLOB_READ_WRITE_TOKEN` in the admin app only. Uploads accept JPEG, PNG, and WebP up to 10 MB. Uploaded files are publicly addressable even before publication. Do not upload confidential material. Existing images remain served by the public website; `PUBLIC_SITE_URL` powers the admin's artwork rewrite.
7. Run `npm run seed:content` from the repository root with the intended database configured in its environment. This explicitly imports the five current apps and current homepage/portfolio content. It uses insert-only upserts and is safe to repeat: edited records are never overwritten. Back up the database before any production migration. Public content pages require this initialization and return 503 if it has not run; do the migration before deploying the new public reader.
8. Run `npm run dev` and `npm run dev:admin` in separate terminals. Open `http://127.0.0.1:3001/login`.

Sign-in only works on the hostname in `NEXTAUTH_URL`. The admin login redirects between `localhost` and `127.0.0.1` automatically when the port matches. Admin and website cookies are host-only in production. For local servers sharing a hostname, use different auth secrets to isolate sessions.

## Editing and publishing

- Ideas: search the paginated inbox, inspect full submissions, publish, reject/unpublish, return to pending, or confirm permanent deletion.
- Apps: edit iPhone or Windows app details, ordering, theme colors, icon, hero artwork, screenshots, features, product sections, support copy, FAQs, and legal links. **Preview** and **Publish** save the draft first; **Save for later** only saves it. App URLs are unique and cannot change after first publication. Reserved website paths cannot be used.
- Homepage: edit text, links, trust statements, principles, and ordered featured-app selections. Only published iPhone apps with store links appear in the featured section.
- Portfolio: edit profile/contact text, skills, crafts, and ordered project cards with optional images. Published apps appear automatically in selected work.
- Preview uses the actual website templates inside an authenticated, uncached admin route. Existing public assets are proxied from `PUBLIC_SITE_URL`. Images uploaded through the admin are loaded directly from Blob.
- Draft and published snapshots are stored separately. Saving checks the revision and rejects stale updates. Publish validates required artwork, FAQs, and release links. Unpublish keeps drafts and artwork. Homepage and portfolio cannot be unpublished.
- Open an unpublished app in Apps and choose **Delete this app** to permanently remove it after confirmation. Published apps must be unpublished first. Deletion checks the saved revision, removes the app from the admin list, and keeps uploaded images so shared artwork remains available.
- Published changes are read on each server request. Existing product/support URLs are preserved and new app URLs require no code deployment. No fallback to outdated source data occurs during database outages.
- The editor warns before leaving unsaved changes. All uploads are retained in this version, including replaced and unreferenced files, to avoid breaking published content. Blob cleanup and publication history are not implemented.

## Production rollout

1. Run the content migration against the production database before deploying the public website changes.
2. Create a second Vercel project connected to this repository, with **Root Directory `apps/admin`**, Next.js framework, **Include source files outside of the Root Directory** enabled, and the root npm workspace lockfile used for installation. Use `npm run build` within that project. Deploy the website with its existing root settings.
3. Configure the admin environment: `NEXTAUTH_URL=https://admin.kefcore.com`, `PUBLIC_SITE_URL=https://www.kefcore.com`, owner identities, MongoDB, independent auth secret, verified Resend sender, and public Blob store token. Configure the GitHub production callback as `https://admin.kefcore.com/api/auth/callback/github` and attach the admin subdomain.
4. Verify both live sign-in methods, one email link's expiry/reuse behavior, image upload, draft preview, an app publication, and idea moderation. Confirm unrelated accounts and requests without sessions cannot access the admin APIs or uploads.
5. Only after verification, set `ADMIN_APP_URL=https://admin.kefcore.com` on the **public website** and redeploy it. `/admin/ideas` then redirects to the separate inbox, and legacy auth/moderation APIs return 410. Leave this unset until the replacement is usable. Existing submissions are shared, so no ideas migration is needed.

Deployment credentials, sender-domain verification, and DNS cannot be created by copying environment examples. Do not commit `.env.local` files or paste credentials into chat.

## Validation

Run `npm run test:ideas`, `npm run test:apps`, and `npm run test:content`. Build the public app with `PORTFOLIO_BUILD_DIR=.next-production-check npm run build` (in PowerShell, set `$env:PORTFOLIO_BUILD_DIR='.next-production-check'` before `npm run build`), then run `npm run build:admin` and `npm run test:admin:integration`. The integration script starts both production servers against an isolated MongoDB instance, exercises the real email callback using prepared test tokens without sending mail, and verifies auth guards, previews, moderation, and public publishing. Add `-- --serve` to keep its isolated servers available for browser checks. All fixture sessions are synthetic and stored only in ignored test output.

The content tests use real unique indexes and concurrent updates. External GitHub OAuth, Resend delivery, and Blob storage require the corresponding configured services for live acceptance testing.
