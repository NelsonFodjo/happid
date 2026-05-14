-- ============================================================
-- Happid — Birthday Calendar Community Platform
-- Database Schema v1.0
-- Run this in your Supabase SQL editor
-- ============================================================

-- Users table (mirrors Auth0 identity)
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth0_id        TEXT UNIQUE NOT NULL,
  name            TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  profile_photo   TEXT,
  birthday        DATE,
  wishlist        TEXT,
  google_account_id TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Communities table
CREATE TABLE IF NOT EXISTS communities (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  description     TEXT,
  admin_user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invite_link     TEXT UNIQUE NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Community members table
-- user_id is NULL for unauthenticated (guest) form submissions
-- guest_* fields hold data submitted via the public join form
CREATE TABLE IF NOT EXISTS community_members (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id    UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  -- Guest fields (used when joining without an account)
  guest_name      TEXT,
  guest_birthday  DATE,
  guest_photo     TEXT,
  guest_wishlist  TEXT,
  guest_email     TEXT,
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected')),
  joined_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Prevent duplicate authenticated members in the same community
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_user_community
  ON community_members (community_id, user_id)
  WHERE user_id IS NOT NULL;

-- Google Calendar sync settings (per user per community)
CREATE TABLE IF NOT EXISTS calendar_sync_settings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  community_id    UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  sync_enabled    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, community_id)
);

-- Push notification subscriptions
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription    JSONB NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_community_members_community ON community_members (community_id);
CREATE INDEX IF NOT EXISTS idx_community_members_user      ON community_members (user_id);
CREATE INDEX IF NOT EXISTS idx_community_members_status    ON community_members (status);
CREATE INDEX IF NOT EXISTS idx_communities_admin           ON communities (admin_user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_sync_user          ON calendar_sync_settings (user_id);

-- ============================================================
-- Row Level Security (RLS)
-- Our server uses the service_role key which bypasses RLS.
-- Enable RLS as a safety net against direct client access.
-- ============================================================
ALTER TABLE users                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE communities           ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_members     ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_sync_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions    ENABLE ROW LEVEL SECURITY;

-- Service role bypasses all policies — no policies needed for server-side usage.
-- If you ever expose Supabase directly to the client, add policies here.
