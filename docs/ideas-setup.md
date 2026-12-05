# App ideas & personal portfolio

The new [separate admin app](admin-setup.md) manages ideas and editable site content with email and GitHub sign-in. Follow that guide for the new setup and cutover. The owner sign-in instructions below describe the legacy review page retained until cutover; public submissions now depend on database, bot protection, rate-limit secret, and canonical `SITE_URL`, independently of admin sign-in credentials.

## Pages

- `/ideas`: visitor form and up to 30 newest approved ideas, with category filters.
- `/admin/ideas`: private owner review queue. Publish, reject/unpublish, or permanently delete submissions. Each status tab displays up to 100 newest ideas.
- `/portfolio`: the personal portfolio with the main web stack, introductory technologies, six website experiments, and existing apps. Edit `lib/portfolio.js` for skills and website projects, or `pages/portfolio.js` for the profile copy.
- The home page, navigation, and footer link to both public pages.

Visitors do not need accounts. Every submission is pending until the owner approves it. No fake community ideas are seeded. Submission does not promise development.

## Configuration

Copy `.env.example` to `.env.local` (Next.js also accepts `.env`). All real environment files are Git-ignored. Keep credentials out of chat and source code.

1. **MongoDB:** set `MONGODB_URI` and optionally `MONGODB_DB` (default `kefcore`). For Atlas, create a database user with read/write access only to this database and configure network access so the deployed server can connect. Credentials remain server-side; never prefix them with `NEXT_PUBLIC_`.
2. **Turnstile:** create a Managed widget in [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/). Allow your production hostname and localhost if testing locally. Set its site key as `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its secret as `TURNSTILE_SECRET_KEY`. The widget sends the `submit-idea` action; the server checks success, action, and the canonical hostname. There is no production bypass.
3. **Secrets:** generate two different random values, each at least 32 characters, for `IDEAS_IP_HASH_SECRET` and `NEXTAUTH_SECRET`. For example, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` twice. Rotating the IP secret resets the effective quota; rotating the auth secret invalidates sessions.
4. **Canonical URL:** set `NEXTAUTH_URL=http://127.0.0.1:3000` locally (or the exact local origin in your address bar) and `https://www.kefcore.com` in production. Submit from that hostname. Preview deployments need their own matching configuration.
5. **Owner GitHub sign-in:** create a [GitHub OAuth app](https://github.com/settings/developers). Set callback URL to your exact local origin plus `/api/auth/callback/github` locally or `https://www.kefcore.com/api/auth/callback/github` in production. GitHub permits one callback URL per OAuth app, so use separate apps for local and production. Put the client ID/secret in `GITHUB_ID` and `GITHUB_SECRET`. Set `IDEAS_ADMIN_GITHUB_ID` to your numeric GitHub ID (the `id` field at `https://api.github.com/users/YOUR_USERNAME`). Usernames and emails do not grant access.
6. Add the same production values to Vercel environment settings and redeploy. Next.js embeds the public widget key at build time; changing it requires a rebuild.

The form stays closed until the database, bot check, secrets, and owner sign-in are all configured. This prevents accepting unreviewable or unprotected submissions. Missing MongoDB credentials do not prevent the site from building.

## Spam protection and review

- Server-side Turnstile verification; failed verification does not save an idea.
- Maximum three valid submission attempts per IP per UTC calendar day and six form attempts per minute. Limits are atomic MongoDB counters, shared across deployments/instances rather than process memory. Duplicates count toward the daily quota.
- Raw IP addresses are never persisted by this feature. A secret-keyed HMAC identifies the rate-limit bucket. IPv6 addresses are grouped by /64. Shared Wi-Fi connections share a quota, and determined attackers can change networks; rate limits alone are not absolute protection.
- Vercel's trusted `x-vercel-forwarded-for` header is used only on Vercel. Local/self-hosted deployments use the socket address and ignore untrusted forwarded headers. If you later self-host behind a proxy, configure trusted proxy handling explicitly rather than trusting arbitrary headers.
- Rate-limit records expire automatically roughly 24–48 hours after creation via a TTL index.
- Honeypot, same-origin writes, small request body limits, strict input validation, no links/HTML, and normalized duplicate detection.
- Pending/rejected ideas never appear in the public API. No raw moderation data or security hashes appear in the public board.
- Explicit rules prohibit adult content, hate, harassment, offensive content, spam, ads, links, and private information. Human review enforces content rules before publication; there is no unreliable claim of automatic content classification.
- NextAuth GitHub sign-in is restricted to the configured owner's stable ID. Every moderation request rechecks the session and current owner configuration. Mutations also enforce same-origin requests.
- No IP hash is kept with the idea itself. Published titles, text, categories, nicknames, and dates are public. Deletion requests can be handled through the contact email and the private review page. Website privacy disclosures are in `/privacy#website`.

## Storage

## Troubleshooting a production 503

If `GET /api/ideas` returns “The idea board is taking a short break,” database connection, index creation, or reading failed. Domain matching and Turnstile run later during submission and do not cause that GET failure.

- In Atlas → Security → Network Access, allow Vercel's outgoing connections. Allowing your current/home IP only covers local development. With Vercel Static IPs, add the project's outbound addresses. A temporary `0.0.0.0/0` entry can confirm an access-list problem, but allows connection attempts from anywhere: use a strong, unique database password and restrict database-user permissions to this application's database. Prefer a restricted access list for production.
- Verify the production `MONGODB_URI` matches the working connection and that the database user can read/write and create indexes in `MONGODB_DB`.
- Set production `NEXTAUTH_URL=https://www.kefcore.com`, with no page path. Local development uses its actual local origin. The old `kefka.vercel.app` address redirects to this domain and must not remain the canonical production setting.
- Both `IDEAS_IP_HASH_SECRET` and `NEXTAUTH_SECRET` must contain at least 32 characters. Generate independent random values; do not use short placeholder strings.
- Environment changes require a new Vercel deployment. `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is embedded at build time.
- After deploying the diagnostic patch, open Vercel runtime logs and refresh `/ideas`. `[ideas]` records name the operation and a safe failure category such as `mongo-server-unreachable`, `mongo-authentication-failed`, or `mongo-permission-denied`. Configuration warnings name invalid variables. Raw driver messages, database URLs, passwords, and submitted content are never logged by these diagnostics.

References: [Atlas access lists](https://www.mongodb.com/docs/atlas/security/ip-access-list/) and [Vercel Static IPs](https://vercel.com/docs/connectivity/static-ips).

## Turnstile and custom domains

The public board returns `turnstileSiteKey` from the runtime configuration. The browser loads Cloudflare's script once, supports retry after loading errors, clears expired tokens, and re-renders the widget after each submission attempt. No test key or production verification bypass is enabled automatically. On narrow forms the compact widget is used; wider forms use Cloudflare's flexible layout.

After changing the public site domain, update the production `NEXTAUTH_URL`, allow `www.kefcore.com` in the existing Cloudflare Turnstile widget's Hostname Management, update the GitHub OAuth callback URL, and redeploy. Both the submitted request origin and Cloudflare's verified hostname must match the canonical production URL. A browser error `110200` means Cloudflare does not allow the current hostname. Never fix this by accepting arbitrary request origins or skipping Siteverify checks.

To check the canonical-origin setting without creating a submission, send an empty JSON object to `/api/ideas` with the production `Origin` header. The correct origin reaches form validation (HTTP 400); an old or unrelated origin is rejected (HTTP 403). The production canonical URL was corrected to `https://www.kefcore.com` on November 30, 2026 and rebuilt successfully.

On first connection, the application creates `ideas` (unique content digest and status/date indexes) and `idea_limits` (TTL expiry index). Ensure the database user can create indexes.

Ideas are retained until deleted. Rejection hides an idea but retains it in the private queue. Permanent deletion removes the record and its duplicate digest.

## Verification

Run `npm run test:ideas` for server security and database concurrency checks. Tests use an isolated temporary MongoDB via `mongodb-memory-server` (first run downloads MongoDB), not your configured database. They mock Turnstile responses rather than bypassing the real server check. Run `npm run build` for the production build.

After adding real credentials: submit an idea, check it is absent from the public board, sign into `/admin/ideas`, publish it, check the board, unpublish/delete it, and confirm that another GitHub account cannot sign in. Live Atlas, Cloudflare, and GitHub connections require your keys and are not covered by the isolated tests.

The project was updated from Next.js 14 to the patched 15.5 line because the dependency audit found critical framework vulnerabilities. React 18 and the Pages Router are retained. Restart any running development server after installing updated dependencies. Existing CSS/tooling audit advisories remain; this is not a zero-vulnerability dependency audit.
