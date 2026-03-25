# Builder Buddy

AI-powered building compliance checker for Australian construction.

Take a photo of any installation (plumbing, electrical, structural, etc.), pick the trade category, add a short description, and get instant analysis against Australian standards (NCC / AS/NZS).

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Styling | TailwindCSS 4 |
| Auth + DB + Storage | Supabase |
| AI Vision | Anthropic Claude (claude-sonnet-4-6) |
| Hosting | Vercel |

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your values.

| Variable | Where to find it | Used by |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase project → Settings → API | Client |
| `VITE_SUPABASE_ANON_KEY` | Supabase project → Settings → API | Client |
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys | Server (`api/analyze.ts`) |

> **Note:** `ANTHROPIC_API_KEY` must be set as a **server-side** environment variable in Vercel (Project → Settings → Environment Variables). It is **never** sent to the browser.

## Database Setup

Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor.

Then create a public Storage bucket named **`inspection-photos`** in the Supabase dashboard (Storage → New bucket).

## Local Development

```bash
npm install
npm run dev
```

The Vite dev server proxies `/api/*` to Vercel serverless functions. For the API to work locally, use the Vercel CLI:

```bash
npx vercel dev
```

## Deploy

```bash
npx vercel --prod
```

Set all three environment variables in Vercel before deploying.
