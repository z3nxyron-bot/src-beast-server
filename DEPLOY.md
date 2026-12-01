# Deploy

1. Create a Neon Postgres database and run `schema.sql`.
2. Create an Upstash Redis database for rate limiting.
3. In the Vercel project, add every variable in `.env.example` for Preview and Production. Generate `KEY_HASH_SECRET` and `ADMIN_API_TOKEN` with a password manager or `openssl rand -hex 32`.
4. Install and deploy: `npm install`, then `npx vercel --prod`.
5. Run `schema.sql` against the same database before testing the Android app. Without these variables and the table, `/api/v1/verify` intentionally returns a structured `SERVER_NOT_CONFIGURED` or `DATABASE_UNAVAILABLE` response instead of accepting keys.
6. Keep `ADMIN_API_TOKEN` server-side. Never ship it in the Android APK or browser dashboard.
7. Point the Android app to `https://your-domain.vercel.app/api/v1/verify` and send a stable, app-scoped `device_id`.

The API hashes keys with HMAC-SHA-256, never stores raw keys, rate-limits verification through Upstash, and logs can be inspected in Vercel Runtime Logs. Do not log request keys or device identifiers.
