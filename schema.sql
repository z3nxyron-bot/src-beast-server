CREATE TABLE IF NOT EXISTS api_keys (
  id BIGSERIAL PRIMARY KEY,
  key_hash CHAR(64) UNIQUE NOT NULL,
  key_preview VARCHAR(24) NOT NULL,
  game_name VARCHAR(80) NOT NULL,
  package_name VARCHAR(255) NOT NULL,
  min_app_version VARCHAR(40),
  expires_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked','expired')),
  max_devices INTEGER NOT NULL DEFAULT 1 CHECK (max_devices BETWEEN 1 AND 5),
  used_devices INTEGER NOT NULL DEFAULT 0,
  device_ids TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_used_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS api_keys_hash_idx ON api_keys (key_hash);
CREATE INDEX IF NOT EXISTS api_keys_status_expiry_idx ON api_keys (status, expires_at);
