# Foxlune deployment

The Render Node web service tracks the main branch. Use Node 24 and the committed npm lockfile.

- Build with `npm ci --include=dev && npm run build && npm run db:deploy`.
- Start with `npm run start`. Next.js listens on the platform's PORT.
- Point the health check at `/health`. It checks server configuration without waking the database.

## Environment

Set these in Render's environment settings. Keep real values out of Git.

- `DATABASE_URL` is the pooled Neon Postgres connection string with TLS enabled. Prisma uses the direct Neon hostname for migrations. Set `DIRECT_URL` separately if the migration connection differs.
- `ADMIN_PASSWORD` is the initial password for `/login`. Keep it configured even after changing the password in the dashboard. Choose a strong, unique password with at least 8 characters. The sign-in endpoint limits repeated failures to five per minute per client on each instance.
- `SESSION_SECRET` protects session cookies. Use Render's Generate button to create an independent random value of at least 32 characters. Changing either credential invalidates existing sessions once the new deployment goes live.

## Enquiry workspace

Visit [/dashboard](https://foxlune.onrender.com/dashboard) after signing in. New leads have an initial follow-up 24 hours after capture. The dashboard refreshes every minute while visible. The bell lists new and due leads. Use the lead panel to log notes, enter a deal value in whole rupees, or schedule a follow-up in India Standard Time. Marking a deal Won or Lost clears its sales reminder. Each won deal appears under Clients with a project stage and optional target date. Reports use deal values, independent of the budget visitors enter. CSV includes all leads and omits private notes.

## Account recovery

Generate a one-time code under Settings and store it in a password manager before you need it. A new code replaces the old one. Use Forgot password on the sign-in screen to redeem it, then generate a new one. Password and code changes invalidate other sessions.

After the first password change or recovery, Neon stores the password hash and it takes precedence over ADMIN_PASSWORD. If both password and code are lost, the service owner can reset the bootstrap credentials. First rotate ADMIN_PASSWORD and SESSION_SECRET in Render, deploy and verify the new instance is live. Then use the Neon SQL editor on that service’s database to clear only the primary administrative password hash and recovery hash and assign a fresh version. This restores sign-in with the newly deployed ADMIN_PASSWORD. Sign in and generate a new code.

```sql
UPDATE "AdminCredential"
SET "passwordHash" = NULL, "recoveryHash" = NULL, "version" = gen_random_uuid()::text
WHERE id = 'primary';
```

## Optional agency email alerts

The default is dashboard alerts only. To enable alerts for future website enquiries, configure all three variables in Render and redeploy.

- RESEND_API_KEY holds the private Resend sending key.
- EMAIL_FROM is a sender on a verified domain.
- ENQUIRY_NOTIFY_TO is one agency inbox that should receive the alerts.

The alert contains a link to the dashboard. Customer details stay in the workspace. Manual entry and old leads do not trigger emails. When configured, a notification record is written in the same transaction as the enquiry. The service attempts delivery after submission, using a [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys). Failed attempts retry on the next dashboard refresh or website enquiry after delays of 1, 5 and 30 minutes, within 23 hours of submission. Sleeping instances wait for traffic. Settings reports provider acceptance and pending or failed sends.

## Local development

Copy `.env.example` to `.env` if the file does not exist. Supply a development database, a local admin password, and a separate session secret. Run `npm ci`, `npm run db:deploy`, and `npm run dev`. Use `npm run build` and `npm start` to check the production server locally.

Run the CRM integration check against an isolated local preview with outgoing email disabled. It creates test data, so point the preview at a disposable database. Set `CRM_TEST_PORT` to the preview port and `CRM_TEST_PASSWORD` to its test password, then run `node --test scripts/check-crm.mjs`.

## Marketing and search

The public address defaults to Render's `RENDER_EXTERNAL_URL`, with [foxlune.onrender.com](https://foxlune.onrender.com) as the fallback. The same origin controls canonical links, social previews, structured data, the [sitemap](https://foxlune.onrender.com/sitemap.xml), [robots.txt](https://foxlune.onrender.com/robots.txt) and dashboard links in alerts. Rebuild the service after changing these settings so generated pages and dynamic routes agree.

- To switch to an owned domain, add it to the web service under Settings → Custom Domains. Follow the [Render DNS and verification instructions](https://render.com/docs/custom-domains), preserving unrelated mail and verification records. Confirm the site works over HTTPS, then set `SITE_URL` to the preferred HTTPS origin without a path and deploy.
- To verify a URL-prefix property in [Google Search Console](https://support.google.com/webmasters/answer/9008080?hl=en), set `GOOGLE_SITE_VERIFICATION` to the content value from the HTML tag. Deploy, complete verification and submit `/sitemap.xml` for that origin. Keep the verification value configured.
- To enable optional Google Analytics, set `GA_MEASUREMENT_ID` to the web stream's `G-…` ID. Turn off enhanced measurement for history-based page views and form interactions to avoid duplicate tracking. See [Google's manual page view guide](https://developers.google.com/analytics/devguides/collection/ga4/views). After a visitor opts in, the site sends a manual `page_view` on public page changes, `quote_click` for contact links and `generate_lead` only after a successful website enquiry. These events use the public path without query parameters and omit form fields and enquiry references. Verify events with a consenting test browser in Realtime.

### Website activity

Open Reports in the dashboard for 7 or 30 days of activity, including today in India. Daily counts in Neon store a public path, date, views and quote clicks. They start at deployment and include repeat visits. Website enquiries come from the existing CRM and can predate tracking. The counts do not identify visitors or associate a particular view with an enquiry.

The footer's Analytics choices control can disable counting. Google tags stay off until a measurement ID is configured and a visitor allows Google Analytics. The site skips tracking when Do Not Track or Global Privacy Control is active. Blockers, bot filtering, the per-instance limit of 600 writes per minute and network errors can affect totals.

### Publishing and checks

Use Website → Blog in the dashboard to publish guides. Published service, portfolio and blog routes feed the sitemap and traffic allowlist automatically. Add new standalone public routes to `app/lib/seo.ts` and include their metadata and structured data components. Social previews are generated on demand at 1200 × 630 and cached.

Run `node scripts/check-seo.mjs https://foxlune.onrender.com` for read-only checks after deployment. For a local production build use `node scripts/check-seo.mjs http://127.0.0.1:36127` with the correct port and optionally pass the expected canonical HTTPS origin as a second argument. The local test checks all preview files. The isolated CRM test also exercises traffic writes and the private report.

## Client portal, quotations and invoices

The Phase 5 migration adds two Neon tables, `BillingDocument` and `ClientAccess`. The standard deploy command applies it. The feature uses the existing admin account, website origin and database settings. No additional keys are required.

1. Open **Billing** in the dashboard and select an enquiry, or open **Billing and client portal** from a lead. Confirm the client's name, email and project before publishing.
2. Create a quote or invoice, enter the line items in rupees, add any terms and save a draft. Check the PDF, edit the draft if necessary and select **Publish to portal**. Publishing locks the content. A voided draft stays private. A voided published document remains visible with its status.
3. Select **Create 30-day link**. Copy the link before leaving the page and share it privately with the intended client. Anyone with the link can access this enquiry's project and published documents and respond to its open quotes until expiry. Replacing or revoking a link stops further requests with the previous link and its cookies. Downloads already saved by the recipient remain on their device. The app does not send invitations or documents by email.
4. A client can open their link, or paste it at [Client portal](https://foxlune.onrender.com/portal). The portal shows the project stage and target date for won deals. Quotes can be accepted or declined once, through the end of the validity date in India. Decisions appear in Billing and the lead timeline. The salesperson controls the CRM stage separately.
5. On an accepted quote, **Create invoice from quote** makes one draft invoice with the same line items. Review its due date and enter invoice-specific payment terms. **Mark as paid** records full receipt manually. **Undo payment** reopens the invoice. Billing totals reflect these records independently of the CRM's deal values. No funds are collected. Documents use INR, with rates stored in integer paise. The app does not calculate GST or process partial payments.

The invitation code travels in the URL fragment and is cleared from the address bar on opening. The portal uses an HTTP-only cookie scoped to its API. Neon holds a digest of the access code. Portal requests and PDF downloads check the grant and its expiry. Keep links out of logs, tickets and analytics. See the [OWASP session management guide](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) for background.

The [Flutter service](https://foxlune.onrender.com/services/mobile-app-development) uses custom pricing. Edit the service and Courtly concept under Website → Services and Website → Portfolio.

### Portal access requests

Clients can select **Request a private link** on the [portal](https://foxlune.onrender.com/portal). Pending requests appear in **Dashboard → Portal requests** and in notifications. The standard deployment adds a `PortalRequest` table. Only one pending request is stored per email address.

1. Select **Review** and verify the person through a contact channel already on file. A submitted email address alone does not establish identity.
2. Choose the matching enquiry. **Approve and create link** replaces any previous link and sessions for that enquiry. Copy the 30-day link before leaving the panel and share it privately with the verified client. No email is sent automatically.
3. **Decline** removes the pending request without affecting current access. To replace or revoke an approved link later, use **Billing**. Approvals are recorded in the enquiry timeline.

Run `node --test scripts/check-crm.mjs scripts/check-billing.mjs` using the disposable local setup described above. Optionally set `PDF_TEST_DIR` to an existing temporary directory for synthetic quotation, invoice and multi-page samples. Production checks use the read-only SEO script.

## Website and workspace

The standard deploy applies `20270101054500_studio` to Neon. It adds a nullable delivery cost and creates SiteEdition, SiteImage and Meeting. No additional credentials or Render disk are needed. Keep the database available to the web service. The public site reads the published content from Neon and caches it between requests.

- Sign in at [the dashboard](https://foxlune.onrender.com/dashboard) and choose **Website**. The initial services, pricing, portfolio concepts, articles and FAQs come from the bundled catalogue. The first save creates a complete edition in Neon. Subsequent releases preserve the saved edition. If another tab makes a change, reopen Website and reapply your changes to the latest edition.
- Under **Website → Social links**, choose **Edit** next to WhatsApp, Instagram, Facebook, LinkedIn, YouTube or X. Use a public WhatsApp number with country code or a `wa.me` link. For other platforms, paste the profile URL or follow the field instructions. Preview the destination, then save to publish it in the footer and on the contact page. Clear the field and save to remove it. No redeploy is needed.
- New services, offerings, packages, FAQ updates and SEO edits go live on save. Existing URL slugs stay fixed. Leave Publish article unchecked for a draft. Portfolio entries and testimonials have separate visibility controls. Use the concept label for sample work. Restoring automatic SEO removes a page’s custom title and description.
- Upload still JPEG, PNG or WebP covers up to 5 MB and 24 megapixels. The server stores an optimized JPEG in Neon. Use images suitable for public release. Previously published images can remain in browser or social platform caches. Replaced and abandoned uploads remain in the database.
- Pipeline moves update the lead history. Marking a deal Won creates its project. Closing a deal clears its pending follow-up. Use Projects to set the name, deadline, delivery stage and delivery cost. Every card also has a stage selector.
- Calendar uses India Standard Time. Meetings are internal and send no invites. The calendar also shows open follow-ups, unfinished projects with deadlines and issued invoice due dates.
- Reports use payments recorded against invoices by month in India. Reversing payment removes that invoice from receipts. Outstanding includes issued invoices and excludes drafts, paid and void invoices. Profit is received cash minus entered delivery costs, before overhead. Set the cost once per lead in whole rupees. A blank cost leaves the service’s profit and margin unreported.
- Use the toolbar or Ctrl/Command + K to search. The theme toggle remembers the choice on this browser.

Run `node --test scripts/check-crm.mjs scripts/check-billing.mjs` and then `node --test scripts/check-workspace.mjs` with `CRM_TEST_PORT` and `CRM_TEST_PASSWORD` set for a local production preview. Use a disposable database with email delivery disabled. These tests write sample records and temporarily change the local website.

## Availability and diagnostics

Use `npm run start` for the Render start command. It sets the Next.js HTTP keep-alive timeout to 70 seconds. The free web service can still spin down and take time to wake up. The app can log only requests that reach the running process.

- PostgreSQL connection checkout gets up to three attempts for temporary failures, with a three-second timeout per attempt and short randomized delays. The app never retries SQL or transactions after checkout.
- Concurrent public requests share a CMS read. After two seconds the app can serve the last published edition while that read completes. Failed reads have a five-second cooldown. A cold instance with no cached edition can show the bundled core site, including original pricing. It omits articles and portfolio projects until it can verify visibility. A successful save updates the public snapshot immediately. Public image caches are bounded and require a current visibility check. Private records, sign-in and writes always require the database.
- In Render → Logs, look for structured events with `"app":"foxlune"`. Search for `db.connect.retry`, `db.connect.failed`, `cms.read.slow`, `cms.read.failed`, `api.error` or `request.error`. Match a failed request by time and the response’s `Rndr-Id` when available. The application logger omits raw exceptions, credentials, query strings and request bodies. Compare with service events if the gateway fails before Next.js receives a request.
- Run `TEST_PG_PORT=55467 node --test scripts/check-reliability.mjs` after a production build, replacing the port with a migrated **disposable** loopback PostgreSQL database (user and database `postgres`). The test starts a local server with a separate cache, interrupts only its own database connections, temporarily edits content and writes test data. Run it separately from the other integration checks.
