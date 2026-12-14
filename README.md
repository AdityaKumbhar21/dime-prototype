# Money Health Score (unofficial concept for Dime by Aditya Kumbhar)

A 2-minute money-health quiz → score + 3 next steps → consented lead → CTAs → share card, plus a funnel dashboard.
Education only.

## Run

```bash
pnpm install
cp .env.example .env        # fill in the values (see below)
pnpm db:migrate             # applies drizzle/ migrations to DATABASE_URL (Neon)
pnpm seed                   # optional: labelled SAMPLE data for /admin
pnpm dev
```

`.env`: `DATABASE_URL` (Neon), `ADMIN_PASSWORD` (>= 8 chars), `AUTH_SECRET` (>= 32 chars, e.g. `openssl rand -base64 32`),
`NEXT_PUBLIC_SITE_URL`, `SHOW_SAMPLE_DATA_BANNER`.

## Scripts

`pnpm lint && pnpm typecheck && pnpm test` must pass before a phase is done.
`pnpm seed` / `pnpm seed:clear` only ever create / delete rows flagged `is_sample`.

## Where things live

- `src/config/*`: questions, weights, bands, actions, copy, CTA + guide links (placeholders, marked TODO). Edit here, not in components.
- `src/lib/scoring/scoreAnswers.ts`: pure scoring + action selection (tested). The server always recomputes the score.
- `src/actions/*`: Server Actions (submitQuiz, submitLead, admin auth, CSV export).
- `src/proxy.ts`: Next 16 replacement for middleware; admin pages and actions also re-check the cookie.

## TODO before sharing publicly

- Real contact email in `src/config/copy.ts` (`privacy.deletionEmail`).
- Real guide / newsletter / course / 1:1 URLs in `src/config/content.ts` and `src/config/ctas.ts`.
