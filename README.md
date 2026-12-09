# SOUL Perfumes Store

React and Vite storefront with Supabase authentication, customer orders, and owner order management.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the Supabase project.
3. Run `npm install`, then `npm run dev`.

Use `npm run build` to create the production build. `vercel.json` contains the deployment security headers.

## Database

The SQL migrations in `supabase/migrations` create the trusted order flow, product price catalog, and row-level security policies. Apply migrations in filename order when setting up a new Supabase project.

The store owner is identified by the Supabase Auth `app_metadata.role` claim set to `admin`. Do not use `user_metadata` for authorization.
