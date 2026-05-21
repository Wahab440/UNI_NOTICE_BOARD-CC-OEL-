# Campus Notice Board

Open-ended Lab 10A project for BSE-6 Cloud Computing. The app is a Vite + React + Supabase notice board where visitors can read notices, signed-in users can post, users can delete only their own notices, and all tabs update through Supabase Realtime.

## Features

- Public notice feed sorted by newest first
- Category filtering without page reload
- Email/password registration, login, and logout
- Auth-only notice form
- Owner-only delete button backed by Supabase RLS
- Realtime refresh when notices are inserted or deleted
- Vercel-ready environment variable setup

## Supabase Setup

1. Create a Supabase project named `bse6-noticeboard`.
2. Open SQL Editor and run [supabase/schema.sql](./supabase/schema.sql).
3. Go to Authentication > Settings and turn off email confirmations for lab testing.
4. Copy the Project URL and anon public key from Settings > API.

## Local Setup

Create `.env.local`:

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Then run:

```bash
npm install
npm run dev
```

## Vercel Deployment

1. Push this repository to a public GitHub repo.
2. Import the repo in Vercel.
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy.
5. Copy the live Vercel URL into Supabase Authentication > URL Configuration:
   - Site URL
   - Redirect URLs

## Evaluation Checklist

- Notices load publicly on the live URL
- Signup and signin work
- Post form appears only when signed in
- New notices appear immediately
- A second browser tab receives realtime updates
- Users can delete only their own notices
- `notices` table contains at least three test rows
- GitHub repository is public with meaningful commits
