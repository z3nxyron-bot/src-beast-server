import crypto from 'node:crypto';
import { sql } from '../../lib/db.js';
import { adminAuthorized, hashKey, json } from '../../lib/security.js';

function createKey() { return `SB-${crypto.randomBytes(10).toString('hex').toUpperCase()}`; }
export default async function handler(req, res) {
  if (!adminAuthorized(req)) return json(res, 401, { success: false, message: 'Unauthorized' });
  if (req.method === 'GET') return json(res, 200, { success: true, keys: await sql`SELECT id, key_preview, game_name, package_name, expires_at, status, max_devices, used_devices, created_at, last_used_at FROM api_keys ORDER BY created_at DESC LIMIT 500` });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (req.method === 'POST') { const key = createKey(); const expires = new Date(Date.now() + Number(body.duration_ms || 86400000)); await sql`INSERT INTO api_keys (key_hash, key_preview, game_name, package_name, min_app_version, expires_at, max_devices, device_ids) VALUES (${hashKey(key)}, ${key.slice(0, 9) + '…'}, ${body.game_name || 'BGMI'}, ${body.package_name}, ${body.min_app_version || null}, ${expires.toISOString()}, ${Math.max(1, Math.min(5, Number(body.max_devices || 1)))}, '{}')`; return json(res, 201, { success: true, key, expires_at: expires.toISOString() }); }
  if (req.method === 'PATCH') { if (!body.id) return json(res, 400, { success: false, message: 'id is required' }); await sql`UPDATE api_keys SET status = COALESCE(${body.status || null}, status), expires_at = COALESCE(${body.expires_at || null}, expires_at), updated_at = now() WHERE id = ${body.id}`; return json(res, 200, { success: true }); }
  return json(res, 405, { success: false, message: 'Method not allowed' });
}
