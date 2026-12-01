// Shipped migrations are never edited; add a new numbered file instead.
export const sql = `
CREATE TABLE word_progress (
  word_id            TEXT PRIMARY KEY,
  level              INTEGER NOT NULL,
  step               INTEGER NOT NULL,
  due_on             TEXT NOT NULL,
  introduced_on      TEXT NOT NULL,
  mastered_on        TEXT,
  review_count       INTEGER NOT NULL DEFAULT 0,
  lapse_count        INTEGER NOT NULL DEFAULT 0,
  last_reviewed_at   INTEGER
);
CREATE INDEX idx_progress_due ON word_progress(due_on);

CREATE TABLE review_log (
  id            INTEGER PRIMARY KEY,
  word_id       TEXT NOT NULL,
  reviewed_at   INTEGER NOT NULL,
  local_date    TEXT NOT NULL,
  exercise      TEXT NOT NULL,
  correct       INTEGER,
  rating        TEXT NOT NULL,
  level_before  INTEGER NOT NULL,
  level_after   INTEGER NOT NULL,
  interval_days INTEGER NOT NULL
);
CREATE INDEX idx_review_word ON review_log(word_id, reviewed_at);
CREATE INDEX idx_review_date ON review_log(local_date);

CREATE TABLE daily_lesson (
  local_date    TEXT PRIMARY KEY,
  word_id       TEXT NOT NULL UNIQUE,
  completed_at  INTEGER
);

CREATE TABLE journal_entry (
  id           INTEGER PRIMARY KEY,
  word_id      TEXT NOT NULL,
  text         TEXT NOT NULL,
  self_checked INTEGER NOT NULL DEFAULT 0,
  source       TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX idx_journal_word ON journal_entry(word_id);
CREATE INDEX idx_journal_created ON journal_entry(created_at);

CREATE TABLE challenge_attempt (
  id            INTEGER PRIMARY KEY,
  week_key      TEXT NOT NULL,
  started_at    INTEGER NOT NULL,
  completed_at  INTEGER,
  score         INTEGER,
  total         INTEGER NOT NULL
);
CREATE TABLE challenge_answer (
  attempt_id  INTEGER NOT NULL REFERENCES challenge_attempt(id) ON DELETE CASCADE,
  word_id     TEXT NOT NULL,
  exercise    TEXT NOT NULL,
  correct     INTEGER NOT NULL
);

CREATE TABLE setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`;
