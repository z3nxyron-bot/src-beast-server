# Deploy

1. Create or select an Upstash Redis database. This project stores key records in Redis and uses the same Redis instance for rate limiting.
3. In the Vercel project, add every variable in `.env.example` for Preview and Production. Generate `KEY_HASH_SECRET` and `ADMIN_API_TOKEN` with a password manager or `openssl rand -hex 32`.
4. Install and deploy: `npm install`, then `npx vercel --prod`.
5. Keep `ADMIN_API_TOKEN` server-side. Never ship it in the Android APK or browser dashboard.
6. Point the Android app to `https://your-domain.vercel.app/api/v1/verify` and send a stable, app-scoped `device_id`.

The API hashes keys with HMAC-SHA-256, never stores raw keys, rate-limits verification through Upstash, and logs can be inspected in Vercel Runtime Logs. Do not log request keys or device identifiers.
