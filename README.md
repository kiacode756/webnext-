# Webnext

A bold, bilingual personal portfolio and web-development studio website built with Next.js, TypeScript, and custom CSS.

## Stack

- Next.js 16
- React 19
- TypeScript
- Custom responsive CSS
- English homepage at `/`
- Persian homepage at `/fa`

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run typecheck
npm run build
npm run start
```

## Order form

The project inquiry form currently hands off to the visitor's email application. Set `NEXT_PUBLIC_CONTACT_EMAIL` to an inbox you control to enable this handoff. A persistent order inbox and admin dashboard are planned for a later phase.

## Deploy on Railway

1. Create a new Railway project.
2. Choose **Deploy from GitHub Repo** and select `kiacode756/webnext-`.
3. Railway detects the Next.js application and uses the commands in `railway.json`.
4. Deploy the service and generate a Railway-provided domain.
5. Add `NEXT_PUBLIC_CONTACT_EMAIL` in the service variables when you are ready to receive project inquiries by email.
6. Connect the GitHub repository's `main` branch to enable automatic deployments on new commits.

The application exposes `/api/health` for Railway's deployment health check.

## Project status

The site is the first iteration of Webnext. Portfolio case studies are intentionally marked as coming soon until real projects and approved screenshots are added.
