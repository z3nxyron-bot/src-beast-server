# SRC BEAST API

## Verify a key

`POST /api/v1/verify`

```json
{
  "key": "SB-...",
  "game_name": "BGMI",
  "package_name": "com.pubg.imobile",
  "app_version": "3.6.0",
  "device_id": "stable-device-id"
}
```

`license_key`, `api_key`, `game`, `package`, `version`, and `deviceId` are accepted as compatibility aliases.

Valid response:

```json
{"success":true,"valid":true,"code":"OK","message":"Key verified","data":{"game_name":"BGMI","expires_at":"2026-12-02T00:00:00.000Z","max_devices":1,"used_devices":1}}
```

Invalid responses use HTTP 200 with `success:false`/`valid:false` so simple Android clients can parse them consistently. Transport errors use 4xx.

## Admin keys

All admin requests require `Authorization: Bearer $ADMIN_API_TOKEN`.

- `GET /api/admin/keys` — list safe key metadata
- `POST /api/admin/keys` — create a key; body: `game_name`, `package_name`, `min_app_version`, `max_devices`, `duration_ms`. The raw key is returned once only.
- `PATCH /api/admin/keys` — revoke or renew; body: `{ "id": 1, "status": "revoked" }` or `{ "id": 1, "expires_at": "..." }`.
