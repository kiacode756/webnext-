# Webnext deployment scripts

- `start.mjs` applies pending Prisma migrations and seeds the first portfolio item when `DATABASE_URL` is set, then starts Next.js.
- `seed.mjs` inserts the initial Taranom Poost project only when its slug does not already exist. It does not overwrite later edits from the admin panel.

Do not put database credentials, admin passwords, or session secrets in source control.
