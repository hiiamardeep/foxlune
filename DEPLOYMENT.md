# Foxlune deployment

The Render Node web service tracks the main branch. Use Node 24 and the committed npm lockfile.

- Build with `npm ci --include=dev && npm run build && npm run db:deploy`.
- Start with `npm run start`. Next.js listens on the platform's PORT.
- Point the health check at `/health`. It checks server configuration without waking the database.

## Environment

Set these in Render's environment settings. Keep real values out of Git.

- `DATABASE_URL` is the pooled Neon Postgres connection string with TLS enabled. Prisma uses the direct Neon hostname for migrations. Set `DIRECT_URL` separately if the migration connection differs.
- `ADMIN_PASSWORD` is the password for `/login`. Choose a strong, unique password with at least 8 characters. The sign-in endpoint limits repeated failures to five per minute per client on each instance.
- `SESSION_SECRET` protects session cookies. Use Render's Generate button to create an independent random value of at least 32 characters. Changing either credential invalidates existing sessions once the new deployment goes live.

The contact form stores enquiries in Postgres. Check the dashboard for new enquiries and select a name to see the message. Email notifications are not configured.

## Local development

Copy `.env.example` to `.env` if the file does not exist. Supply a development database, a local admin password, and a separate session secret. Run `npm ci`, `npm run db:deploy`, and `npm run dev`. Use `npm run build` and `npm start` to check the production server locally.
