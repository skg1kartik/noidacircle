# NoidaCircle — Local, together.

NoidaCircle is a neighborhood-first community website for Noida residents. The interface is a warm, light-first design system (ivory background, friendly blue brand colour, saffron accents) with an illustrated Noida sector-grid hero, Ask Noida, Civic Tracker, Explore Sectors, Events, Marketplace and Noida Unfiltered views, and a mobile bottom-bar experience.

## Current development milestone

This version adds the first real backend milestone:

- Supabase browser client using `@supabase/ssr`
- Email/password sign-up and sign-in UI
- Automatic profile creation when a user registers
- Persistent community feed loaded from Supabase
- Authenticated post creation saved to the database
- Anonymous public display mode for posts (requires the Phase 2 migration)
- Functional comment threads backed by the comments table
- Post reporting backed by the moderation reports table
- Persistent authenticated upvotes/downvotes backed by the votes table
- Ask Noida and Civic Tracker feed filters
- Row-level security policies for profiles, posts, comments, votes, subscriptions, saved posts, and reports
- Demo mode remains available when Supabase environment variables are not configured

The following still need implementation before a public launch: saved-post synchronization, image uploads, a role-protected moderation dashboard, email verification/password reset UX, abuse prevention/rate limits, automated tests, and a security review.

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project

## 1. Install and run

Open PowerShell in the folder containing `package.json`:

```powershell
npm install
npm run dev
```

Open <http://localhost:3000>.

## 2. Create and configure Supabase

1. Create a project at <https://supabase.com/dashboard>.
2. Open **Project Settings → API**.
3. Copy the Project URL and the publishable/anon key.
4. In the project folder, create `.env.local` by copying `.env.example`:

```powershell
Copy-Item .env.example .env.local
notepad .env.local
```

5. Replace the placeholders:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

6. Save `.env.local` and restart the Next.js dev server (`Ctrl+C`, then `npm run dev`).
7. In Supabase, open **SQL Editor → New query**, paste the complete contents of `supabase/schema.sql`, and click **Run**.
8. Run `supabase/phase2.sql` in a second SQL Editor query, then `supabase/phase3.sql` (adds the Greater Noida West sector used by the redesigned navigation). This adds anonymous-post metadata and the initial civic-issue tracking table.
9. In **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000`. Add your eventual production URL to Redirect URLs when deploying.
10. In **Authentication → Providers**, keep Email enabled. For development, you can turn email confirmation off; for a public launch, keep confirmation enabled and configure SMTP.

Never put a Supabase `service_role` key in `.env.local` or browser code. Only the publishable/anon key belongs in `NEXT_PUBLIC_` variables.

## 3. Test the first backend milestone

1. Refresh the site. The feed should load from the `posts` table (empty until real posts are created). Without Supabase configuration, the visible example posts are clearly marked as preview content, not live reports.
2. Click **Sign in** in the top-right corner.
3. Create an account with a username, email, and password (minimum 8 characters).
4. If email confirmation is enabled, confirm the email before signing in.
5. Sign in, click **Start a post**, choose a seeded sector, and publish.
6. Refresh the browser. The post should still be there and should show your profile username.

If you see a missing-column or relation error, verify that both `supabase/schema.sql` and `supabase/phase2.sql` ran successfully. If you see a missing environment configuration, check `.env.local` and restart the dev server.

## Security notes

- RLS is enabled on all application tables in the schema.
- Public visitors can read community posts and public profiles.
- Only authenticated users can create posts; users can only create rows using their own auth user ID.
- Never expose service-role credentials.
- The Phase 2 migration is additive and must be run after the initial schema. Anonymous posting hides the author name in the public feed; it does not make the author untraceable to authorized platform operators. This is a development milestone, not a fully audited production service. Review policies, moderation, rate limiting, storage access, and privacy requirements before opening registration publicly.

## Frontend structure

- `src/app/page.tsx` – state, Supabase calls and view routing
- `src/components/` – `Nav`, `PostCard`, `Composer`, `Dialogs`, `Views` (Ask/Civic/Sectors/Events/Marketplace), `RightRail`, `ui` (logo, map art, modal, toasts, skeletons)
- `src/lib/data.ts` – categories, sectors and clearly labelled preview content; `src/lib/posts.ts` – Supabase read helpers
- `src/app/globals.css` – design tokens and all styles

## Commands

```bash
npm run dev       # local development
npm run build     # production build check
npm run lint      # lint
npm run start     # serve the production build
```


https://noidacircle.vercel.app/

link to the site 
