# Deploy on Cloudflare Workers

`wrangler.jsonc` and `open-next.config.ts` build the app for Cloudflare
Workers with [OpenNext](https://opennext.js.org/cloudflare).

## From the dashboard

1. Apply every file in `supabase/migrations/` to your Supabase project.
2. In Cloudflare, open **Workers & Pages**, create an application, import
   your fork and keep the name `wacrm`. The name must match `name` in
   `wrangler.jsonc`.
3. Pick the branch to deploy. Leave the build command empty and the deploy
   command as `npx wrangler deploy`, which builds the app first.
4. Add these **build variables**, which are compiled into the app:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   optionally `NEXT_PUBLIC_APP_LOCALE` and `NEXT_PUBLIC_SITE_URL`.
5. After the first deploy, add the server values under **Settings →
   Variables and Secrets**, as secrets: `SUPABASE_SERVICE_ROLE_KEY`,
   `ENCRYPTION_KEY`, `META_APP_SECRET`, and `AUTOMATION_CRON_SECRET` if
   you use timed automations.
6. In Supabase, open **Authentication → URL Configuration** and set the
   site URL to your Workers address, so email links open your app.

## Limits

- The Workers free plan allows 10 ms of CPU time a request. The
  prerendered pages are served from static assets to stay near that. If
  the logs show `exceededCpu`, move to the paid plan.
- Outgoing webhooks and OpenAI-compatible AI endpoints open their own
  sockets through `undici` and have not been tested on Workers.
- Nothing calls `/api/automations/cron` or `/api/flows/cron` for you.
  Call them from a scheduler with the `x-cron-secret` header.
