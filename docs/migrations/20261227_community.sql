-- DEV-reviewed. Apply only to the authorized environment after review.
CREATE TABLE IF NOT EXISTS community_posts (
  id uuid PRIMARY KEY, nickname varchar(40), owner_hash text NOT NULL,
  width integer NOT NULL CHECK (width BETWEEN 1 AND 1800), height integer NOT NULL CHECK (height BETWEEN 1 AND 1800),
  status text NOT NULL CHECK (status IN ('uploading','pending','published','rejected','removed')) DEFAULT 'uploading',
  consent_version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz, moderated_at timestamptz
);
CREATE INDEX IF NOT EXISTS community_feed_idx ON community_posts (status, published_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS community_queue_idx ON community_posts (status, created_at DESC, id DESC);
CREATE TABLE IF NOT EXISTS community_likes (
  post_id uuid NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE, actor_hash text NOT NULL,
  PRIMARY KEY (post_id, actor_hash)
);
CREATE TABLE IF NOT EXISTS community_reports (
  post_id uuid NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE, actor_hash text NOT NULL,
  reason text NOT NULL CHECK (reason IN ('privacy','inappropriate','spam','other')),
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (post_id, actor_hash)
);
CREATE TABLE IF NOT EXISTS community_rate_limits (
  key text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS community_rate_expiry_idx ON community_rate_limits(expires_at);
