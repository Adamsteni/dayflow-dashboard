# Connect Dayflow to Supabase

This setup adds one new Dayflow table to a Supabase project. It does not change existing tables.

1. In the Supabase Dashboard, open **SQL Editor**, paste `dayflow_user_data.sql`, and run it.
2. In **Project Settings → API**, copy the project URL and the **publishable** key. Older projects may call it the `anon` key.
3. For local development, copy `../.env.example` to `.env.local` in the project root and fill in the Supabase values. Keep `VITE_AUTH_REDIRECT_URL` set to the live Dayflow URL so confirmation and password-reset links return to the published app.
4. In **Authentication → URL Configuration**, set the site URL to `https://adamsteni.github.io/dayflow-dashboard/` and add that same URL to the allowed redirect URLs.
5. In GitHub repository **Settings → Secrets and variables → Actions → Variables**, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_AUTH_REDIRECT_URL` (set it to `https://adamsteni.github.io/dayflow-dashboard/`). The Pages workflow reads these variables during its production build.

The publishable key is intended for frontend apps and is protected by the table's row-level security policies. Never put a Supabase secret or service-role key in a `VITE_` variable or browser code.

## Account actions

The app can resend signup confirmation emails from the sign-in page. Permanent account deletion uses the authenticated `delete-account` Edge Function so the service-role key stays on Supabase's server.

To enable account deletion, deploy `functions/delete-account/index.ts` to this Supabase project with the Supabase CLI (`supabase functions deploy delete-account`). Keep the function's default JWT verification enabled. Supabase provides the function's URL and API variables, including `SUPABASE_SERVICE_ROLE_KEY`, at runtime; do not add that key to the website, GitHub Pages variables, or `.env.local`.
