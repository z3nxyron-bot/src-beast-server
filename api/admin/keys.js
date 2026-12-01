import crypto from 'node:crypto';
import { adminAuthorized, hashKey, json } from '../../lib/security.js';
import { redis, keyId, keyIndex } from '../../lib/key-store.js';

function createKey() { return `SB-${crypto.randomBytes(10).toString('hex').toUpperCase()}`; }
export default async function handler(req, res) {
  if (!adminAuthorized(req)) return json(res, 401, { success: false, message: 'Unauthorized' });
  if (req.method === 'GET') { const hashes = await redis.smembers(keyIndex); const keys = []; for (const hash of hashes) { const item = await redis.get(keyId(hash)); if (item) keys.push({ ...item, key_hash: undefined }); } return json(res, 200, { success: true, keys }); }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (req.method === 'POST') { const key = createKey(); const hash = hashKey(key); const expires = new Date(Date.now() + Number(body.duration_ms || 86400000)); const item = { id: crypto.randomUUID(), key_preview: `${key.slice(0, 9)}…`, game_name: body.game_name || 'BGMI', package_name: body.package_name, min_app_version: body.min_app_version || null, expires_at: expires.toISOString(), status: 'active', max_devices: Math.max(1, Math.min(5, Number(body.max_devices || 1))), used_devices: 0, device_ids: [], created_at: new Date().toISOString() }; await redis.set(keyId(hash), item); await redis.sadd(keyIndex, hash); return json(res, 201, { success: true, key, expires_at: expires.toISOString() }); }
  if (req.method === 'PATCH') { if (!body.id) return json(res, 400, { success: false, message: 'id is required' }); const hashes = await redis.smembers(keyIndex); for (const hash of hashes) { const item = await redis.get(keyId(hash)); if (item?.id === body.id) { if (body.status) item.status = body.status; if (body.expires_at) item.expires_at = body.expires_at; await redis.set(keyId(hash), item); return json(res, 200, { success: true }); } } return json(res, 404, { success: false, message: 'Key not found' }); }
  return json(res, 405, { success: false, message: 'Method not allowed' });
}
