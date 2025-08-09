# FERC/Cases → Rename by [YYYYMMDD], [Bluebook Citation]

Production-ready Next.js (App Router) app to upload PDF/DOCX (FERC orders and U.S. cases), extract decision date and Bluebook citation, and bulk-rename files as:

`[YYYYMMDD], [Bluebook Citation].<ext>`

- Stack: Next.js 14 (App Router), TypeScript, Tailwind + shadcn/ui, React Query
- Parsing: pdf-parse/mammoth first; LLM (GPT-5 Mini) only for normalization
- Privacy: No content logging; server-side processing only; Railway volume `/data`

## Quickstart (Local)

1) Copy env

```
cp .env.example .env.local
```

Fill values for:
- OPENAI_API_KEY
- AUTH_SECRET, EMAIL_SERVER, EMAIL_FROM
- NEXTAUTH_URL (http://localhost:3000)

2) Install and run

```
npm install
npm run dev
```

3) Dev URLs
- http://localhost:3000
- Health: http://localhost:3000/api/health

## Scripts
- `npm run dev|build|start|lint|test|e2e|typecheck|seed:fixtures`

## Storage
- SQLite: `/data/app.db` (better-sqlite3)
- Batches: `/data/batches/<uuid>`

## Deployment (Railway)
1. Create a new Railway project, add a service from this repo.
2. Attach a volume and mount to `/data`.
3. Set env vars: OPENAI_API_KEY, AUTH_SECRET, EMAIL_SERVER, EMAIL_FROM, NEXTAUTH_URL, DATA_DIR=/data.
4. Build with Dockerfile. App will listen on 3000.

## Tests
- Unit: Jest for parsers and utilities
- E2E: Playwright — upload → parse (LLM mocked) → review → rename → download ZIP

## Notes
- LLM model: `gpt-5-mini` via OpenAI SDK v4. If unavailable, change OPENAI_MODEL.
- Never renames without a valid date. Low confidence requires review.
