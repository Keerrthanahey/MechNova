-- MechNova judging and publication workflow.
-- Additive and repeatable: existing registrations and enquiries are untouched.
CREATE TABLE IF NOT EXISTS mechnova_judging_scores (
  id BIGSERIAL PRIMARY KEY,
  team_id TEXT NOT NULL,
  round_no INTEGER NOT NULL CHECK (round_no BETWEEN 0 AND 2),
  criteria JSONB NOT NULL,
  total NUMERIC(6,2) NOT NULL,
  feedback TEXT,
  judge_name TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (team_id, round_no)
);

CREATE TABLE IF NOT EXISTS mechnova_judging_teams (
  team_id TEXT PRIMARY KEY,
  is_finalist BOOLEAN NOT NULL DEFAULT FALSE,
  finalist_note TEXT,
  shortlist_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (shortlist_status IN ('Pending', 'Shortlisted', 'Rejected', 'Needs Review')),
  shortlist_note TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE mechnova_judging_teams
  ADD COLUMN IF NOT EXISTS shortlist_status TEXT NOT NULL DEFAULT 'Pending';
ALTER TABLE mechnova_judging_teams
  ADD COLUMN IF NOT EXISTS shortlist_note TEXT;
ALTER TABLE mechnova_judging_teams
  ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS mechnova_judging_scores_team_round_idx
  ON mechnova_judging_scores (team_id, round_no);
CREATE INDEX IF NOT EXISTS mechnova_judging_teams_public_idx
  ON mechnova_judging_teams (is_public) WHERE is_public = TRUE;
