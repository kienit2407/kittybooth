-- Additive migration for KittyBooth Face Effects ("Hiệu ứng") & 3D AR Accessories ("Phụ kiện")
-- Safe to run multiple times; never alters existing tables.

CREATE TABLE IF NOT EXISTS face_effects (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'funny',
  shader_params JSONB NOT NULL DEFAULT '{}'::jsonb,
  default_intensity INTEGER NOT NULL DEFAULT 75,
  thumbnail_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS face_effects_active_sort_idx
  ON face_effects (is_active, sort_order);

CREATE TABLE IF NOT EXISTS face_accessories (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  zone TEXT NOT NULL DEFAULT 'head_top',
  render_mode TEXT NOT NULL DEFAULT 'glb_3d',
  asset_url TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  thumbnail_url TEXT,
  thumbnail_r2_key TEXT,
  transform_config JSONB NOT NULL DEFAULT '{"scale":1,"offsetX":0,"offsetY":0,"offsetZ":0,"rotX":0,"rotY":0,"rotZ":0}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS face_accessories_active_zone_sort_idx
  ON face_accessories (is_active, zone, sort_order);
