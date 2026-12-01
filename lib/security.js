import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

export function hashKey(value) {
  return crypto.createHmac('sha256', process.env.KEY_HASH_SECRET).update(value.trim()).digest('hex');
}
export function safeEqual(a, b) {
  const left = Buffer.from(a || ''); const right = Buffer.from(b || '');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
export function adminAuthorized(req) { return safeEqual((req.headers.authorization || '').replace(/^Bearer\s+/i, ''), process.env.ADMIN_API_TOKEN); }
export function limiter() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null;
  return new Ratelimit({ redis: Redis.fromEnv(), limiter: Ratelimit.slidingWindow(60, '1 m'), analytics: true, prefix: 'src-beast' });
}
export function json(res, status, body) { res.status(status).setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify(body)); }
