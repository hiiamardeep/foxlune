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
