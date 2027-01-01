-- Individual judge isolation. Additive: preserves every existing score and team record.
ALTER TABLE mechnova_judging_scores
  ADD COLUMN IF NOT EXISTS judge_id TEXT NOT NULL DEFAULT 'legacy-admin';

-- Replace the former one-score-per-team/round constraint with one score per judge.
ALTER TABLE mechnova_judging_scores
  DROP CONSTRAINT IF EXISTS mechnova_judging_scores_team_id_round_no_key;

CREATE UNIQUE INDEX IF NOT EXISTS mechnova_judging_scores_team_round_judge_uidx
  ON mechnova_judging_scores (team_id, round_no, judge_id);

CREATE INDEX IF NOT EXISTS mechnova_judging_scores_judge_idx
  ON mechnova_judging_scores (judge_id, round_no);
