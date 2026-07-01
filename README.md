# CyberNotes

A personal cybersecurity knowledge base — pentest writeups, CTF walkthroughs, payloads, scripts, and lab notes. Built with Next.js 15, Supabase, and Prisma.

## Features

- Email/password + GitHub OAuth authentication
- Markdown notes with live preview and syntax-highlighted code blocks (copy-to-clipboard)
- 17 fixed security categories + freeform tags
- Full-text search, filter by category/tag/difficulty/status
- Dashboard with stats, recent notes, category quick-jump
- Favorites, archive, and soft-delete trash
- Image attachments via Supabase Storage (screenshots)
- Dark mode default with WCAG AA terminal-green accent
- Export single note or all notes as Markdown

## Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [Supabase](https://supabase.com/) account (free tier)
- [Vercel](https://vercel.com/) account (free tier) for deployment

## Local setup

### 1. Clone and install

```bash
cd notes-website
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**
2. Save your database password
3. Under **Project Settings → API**, copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Under **Project Settings → Database → Connection string**:
   - **Transaction pooler** (port 6543) → `DATABASE_URL`
   - **Direct connection** (port 5432) → `DIRECT_URL`

### 3. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in all values in `.env.local`.

### 4. Enable GitHub OAuth (optional but recommended)

1. Supabase → **Authentication → Providers → GitHub** → Enable
2. Create a [GitHub OAuth App](https://github.com/settings/developers):
   - Homepage URL: `http://localhost:3000`
   - Callback URL: `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. Paste Client ID and Secret into Supabase GitHub provider settings
4. Add redirect URL in Supabase → **Authentication → URL Configuration**:
   - `http://localhost:3000/auth/callback`
   - `https://your-vercel-domain.vercel.app/auth/callback` (after deploy)

### 5. Run database migrations

```bash
npx prisma migrate dev --name init
```

### 6. Apply Supabase SQL (RLS, FTS, triggers, storage)

Open **Supabase → SQL Editor**, paste contents of `supabase/setup.sql`, and run.

> If policies already exist from a previous run, drop them first or run only the sections you need.

### 7. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How to test each feature

| Feature | How to test |
|---------|-------------|
| Auth | Sign up at `/signup`, confirm email, sign in. Try GitHub OAuth. |
| Notes CRUD | Create note at `/notes/new`, edit, view at `/notes/[id]`. |
| Markdown | Use fenced code blocks with language tags (e.g. ` ```bash `). Toggle Write/Preview/Split tabs. |
| Categories | Pick a category on create; browse via sidebar or `/categories/web_security`. |
| Search | Go to `/notes`, type in search box, press Enter. Filter by category/difficulty/status/tag. |
| Dashboard | `/dashboard` shows counts, recent notes, top categories. |
| Favorites | Star a note → check `/favorites`. |
| Archive / Trash | Archive or trash from note detail; restore from `/trash`. |
| Attachments | On note detail, upload a PNG/JPEG screenshot (< 5 MB). |
| Theme | Toggle in header or `/settings`. |
| Export | Click Export on a note, or `/export` for all notes. |

## Deploy to Vercel

1. Push repo to GitHub
2. [vercel.com/new](https://vercel.com/new) → Import repo
3. Add environment variables (same as `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `DATABASE_URL` (pooler URL)
   - `DIRECT_URL` (direct URL — used at build for Prisma)
   - `NEXT_PUBLIC_APP_URL` → your Vercel URL (e.g. `https://cybernotes.vercel.app`)
4. Deploy
5. Add production redirect URL in Supabase auth settings
6. Update GitHub OAuth app callback if needed

## Free-tier limits

| Service | Limit | Impact |
|---------|-------|--------|
| Supabase DB | 500 MB | Plenty for text notes |
| Supabase Storage | 1 GB | ~200 screenshots at 5 MB each |
| Attachment size | 5 MB/file | Enforced in app |
| Vercel | Serverless cold starts | ~1–2s first load after idle — fine for personal use |
| Supabase pooler | Required for serverless | Use port 6543 URL for `DATABASE_URL` |

## Security

- Row-Level Security on all tables (see `supabase/setup.sql`)
- Zod validation on every write path
- Markdown rendered through `rehype-sanitize` (XSS prevention)
- No secrets in client code — only `NEXT_PUBLIC_*` vars exposed
- App-layer `userId` filtering on all Prisma queries

## Project structure

```
src/
├── actions/          # Server Actions (auth, notes, attachments)
├── app/              # Next.js App Router pages
├── components/       # UI + feature components
└── lib/              # Prisma, Supabase, validations, utils
prisma/schema.prisma  # Database schema
supabase/setup.sql    # RLS, FTS, triggers, storage policies
```

## Tech stack

- Next.js 15 (App Router) + TypeScript (strict)
- TailwindCSS + shadcn/ui
- Supabase (Postgres + Auth + Storage)
- Prisma ORM
- react-markdown + rehype-sanitize + rehype-highlight
