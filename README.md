# Webnext

A bilingual personal portfolio and web-development site built with Next.js, TypeScript, PostgreSQL, and Prisma.

## Routes

- `/` — English website
- `/fa` — Persian website
- `/admin/login` — Admin sign-in
- `/admin` — Admin dashboard
- `/admin/projects` — Portfolio management
- `/admin/orders` — Project inquiry inbox
- `/admin/settings` — Deployment configuration status

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in `.env`. A PostgreSQL database is required for admin data, project publishing, and order storage. Configure the three Cloudinary variables below to enable portfolio image uploads from the admin panel.

## Database

The first production start automatically runs Prisma migrations and inserts the initial Taranom Poost portfolio record if it does not already exist. Existing admin edits are not overwritten by the seed step.

Useful commands:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Railway setup

1. In the same Railway project, add a PostgreSQL service.
2. Open the Webnext service's **Variables**.
3. Add `DATABASE_URL` using the PostgreSQL service's connection variable/reference.
4. Add `ADMIN_EMAIL` with the email you will use to sign in.
5. Add `ADMIN_PASSWORD` with a unique, long password.
6. Add `SESSION_SECRET` with a random value of at least 32 characters. Keep it private.
7. (Optional, for portfolio image uploads) Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` from your Cloudinary dashboard. Keep the API secret private.
8. Deploy the latest `main` branch.

When `DATABASE_URL` is present, the startup script applies migrations and seeds the first portfolio item. If the database is not configured, the public site still starts, but orders cannot be submitted and admin database features remain unavailable.

## Security notes

- Never commit `.env`, database credentials, admin passwords, or session secrets.
- The admin session is an HTTP-only, Secure-in-production, SameSite=Strict cookie signed with `SESSION_SECRET`, expiring after eight hours.
- Admin API routes verify the session on the server.
- Login and public order submission have a small in-memory per-process rate limit. Use a Redis-backed limiter before scaling to multiple instances.
- Use Railway Variables for all production secrets.
- The admin panel is a single-owner panel configured through environment variables in this first version.

## Project inquiries

The public form submits to `POST /api/orders` and stores requests in PostgreSQL. The admin inbox can update the request status.

## Portfolio image uploads

The admin project editor can upload JPG, PNG, and WebP images up to 5 MB. Uploads are sent through an authenticated server route to Cloudinary and the returned HTTPS image URL is stored with the project in PostgreSQL. This avoids relying on the ephemeral application filesystem on Railway.

Required Railway variables:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The API secret is used only on the server to sign upload requests. It is never exposed to the browser. Image uploads remain disabled until all three variables are configured.


## Iranian market and economic adjustments

- USD/Toman: the public NerkhAra API is checked on demand at a 10-minute cache interval. It returns Tehran free-market Toman values and exposes source staleness.
- CPI: the system checks Mehr News reports citing the Statistical Centre of Iran, with the verified Sanjeh CPI series as a fallback. CPI is refreshed every 12 hours and never allowed to roll back to an older reference month.
- Macro inputs are used only on the server. The public estimate response does not include dollar, CPI, inflation, baseline, or adjustment-factor values.
- Each market quote stores its USD/CPI baseline when the published quote changes. Subsequent macro movement is applied only relative to that quote baseline, avoiding a second adjustment when the source price itself has already changed.
- Initial weights are an estimation heuristic for imported/software costs versus domestic labour costs; they should be calibrated against actual accepted Webnext quotes over time.
- If USD/CPI data or a quote baseline is stale or missing, no fabricated macro factor is applied and the estimate is flagged for manual review.
