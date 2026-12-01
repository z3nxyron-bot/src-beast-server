import { sql } from '../../lib/db.js';
import { hashKey, limiter, json } from '../../lib/security.js';

export default async function handler(req, res) {
  if (!process.env.DATABASE_URL || !process.env.KEY_HASH_SECRET) return json(res, 503, { success: false, valid: false, code: 'SERVER_NOT_CONFIGURED', message: 'Verification service is not configured' });
  if (req.method !== 'POST') return json(res, 405, { success: false, valid: false, message: 'Method not allowed' });
  const rate = limiter();
  if (rate) { const result = await rate.limit(`verify:${req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown'}`); if (!result.success) return json(res, 429, { success: false, valid: false, message: 'Too many requests' }); }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const rawKey = body.key || body.license_key || body.api_key;
  const gameName = String(body.game_name || body.game || body.gameName || '').trim();
  const packageName = String(body.package_name || body.package || body.packageName || '').trim();
  const appVersion = String(body.app_version || body.version || body.appVersion || '').trim();
  const deviceId = String(body.device_id || body.deviceId || body.android_id || body.device || body.uuid || '').trim() || `legacy:${hashKey(`${req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown'}:${packageName}`)}`;
  console.info(JSON.stringify({ event: 'key_verify_request', game_name: gameName, package_name: packageName, app_version: appVersion, ip: req.headers['x-forwarded-for'] || 'unknown' }));
  if (!rawKey || !gameName || !packageName || !appVersion) return json(res, 400, { success: false, valid: false, code: 'MISSING_FIELDS', message: 'key, game_name, package_name and app_version are required' });
  let rows;
  try { rows = await sql`SELECT id, game_name, package_name, min_app_version, expires_at, status, max_devices, used_devices, device_ids FROM api_keys WHERE key_hash = ${hashKey(rawKey)} LIMIT 1`; }
  catch (error) { console.error(JSON.stringify({ event: 'verification_database_error', name: error?.name || 'DatabaseError' })); return json(res, 503, { success: false, valid: false, code: 'DATABASE_UNAVAILABLE', message: 'Verification service temporarily unavailable' }); }
  const key = rows[0];
  const invalid = (code, message) => json(res, 200, { success: false, valid: false, code, message });
  if (!key) return invalid('KEY_NOT_FOUND', 'Invalid key');
  if (key.status !== 'active') return invalid('KEY_REVOKED', 'Key is not active');
  if (new Date(key.expires_at) <= new Date()) { await sql`UPDATE api_keys SET status = 'expired', updated_at = now() WHERE id = ${key.id}`; return invalid('KEY_EXPIRED', 'Key has expired'); }
  if (key.game_name.toLowerCase() !== gameName.toLowerCase() || key.package_name !== packageName) return invalid('APP_MISMATCH', 'Key is not valid for this app');
  if (key.min_app_version && appVersion.localeCompare(key.min_app_version, undefined, { numeric: true }) < 0) return invalid('VERSION_NOT_SUPPORTED', 'App version is not supported');
  const devices = Array.isArray(key.device_ids) ? key.device_ids : [];
  if (!devices.includes(deviceId) && devices.length >= key.max_devices) return invalid('DEVICE_LIMIT', 'Device limit reached');
  if (!devices.includes(deviceId)) await sql`UPDATE api_keys SET device_ids = array_append(device_ids, ${deviceId}), used_devices = cardinality(array_append(device_ids, ${deviceId})), last_used_at = now(), updated_at = now() WHERE id = ${key.id}`;
  else await sql`UPDATE api_keys SET last_used_at = now(), updated_at = now() WHERE id = ${key.id}`;
  return json(res, 200, { success: true, valid: true, code: 'OK', message: 'Key verified', data: { game_name: key.game_name, expires_at: key.expires_at, max_devices: key.max_devices, used_devices: devices.includes(deviceId) ? devices.length : devices.length + 1 } });
}
