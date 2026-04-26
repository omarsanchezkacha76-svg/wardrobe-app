-- Inspiration sessions — one row per TikTok/Instagram screenshot session
CREATE TABLE IF NOT EXISTS inspiration_sessions (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_image_url  text,                        -- Supabase Storage path, nullable
  identified_pieces jsonb NOT NULL DEFAULT '[]', -- InspirationPiece[]
  answers           jsonb NOT NULL DEFAULT '[]', -- Array<"yes"|"no"|"unsure">
  saved_item_ids    uuid[] NOT NULL DEFAULT '{}',
  status            text NOT NULL DEFAULT 'in_progress'
                      CONSTRAINT inspiration_sessions_status_check
                      CHECK (status IN ('in_progress', 'complete', 'abandoned')),
  completed_at      timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inspiration_sessions_user_id
  ON inspiration_sessions(user_id);

CREATE INDEX IF NOT EXISTS idx_inspiration_sessions_status
  ON inspiration_sessions(user_id, status);

ALTER TABLE inspiration_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own inspiration sessions"
  ON inspiration_sessions
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Deferred items — pieces the user answered "no estoy segura" to
CREATE TABLE IF NOT EXISTS deferred_inspiracion_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id   uuid NOT NULL REFERENCES inspiration_sessions(id) ON DELETE CASCADE,
  piece_data   jsonb NOT NULL,  -- InspirationPiece object
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deferred_inspiracion_user_id
  ON deferred_inspiracion_items(user_id);

ALTER TABLE deferred_inspiracion_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own deferred items"
  ON deferred_inspiracion_items
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
