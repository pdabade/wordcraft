# User data model (SQLite)

Six tables hold everything the user does; none copies lesson text. `word_id` points into the JSON, so there is no foreign key on it. Dates are local `YYYY-MM-DD` strings; timestamps are epoch ms.

```sql
-- 001_init
CREATE TABLE word_progress (
  word_id            TEXT PRIMARY KEY,
  level              INTEGER NOT NULL,      -- 1 Introduced, 2 Familiar, 3 Remembered, 4 Mastered
  step               INTEGER NOT NULL,      -- index into the interval ladder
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
  exercise      TEXT NOT NULL,              -- recall | context | cloze | sentence
  correct       INTEGER,                    -- null for self-rated recall
  rating        TEXT NOT NULL,              -- easy | hard | forgot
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
  self_checked INTEGER NOT NULL DEFAULT 0,  -- passed the common-mistakes checklist
  source       TEXT NOT NULL,               -- lesson | review | manual
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);
CREATE INDEX idx_journal_word ON journal_entry(word_id);
CREATE INDEX idx_journal_created ON journal_entry(created_at);

CREATE TABLE challenge_attempt (
  id            INTEGER PRIMARY KEY,
  week_key      TEXT NOT NULL,              -- ISO week, e.g. 2026-W49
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

CREATE TABLE setting (key TEXT PRIMARY KEY, value TEXT NOT NULL);  -- JSON values
```

- Journal search: `LIKE '%term%'` over `text`, joined to word names from content in memory. No FTS.
- Dashboard needs no extra tables: totals and levels from `word_progress`, pending from `due_on <= today`, history from `review_log` and `daily_lesson`, scores from `challenge_attempt`.

## Migrations
- `migrate.ts` reads `PRAGMA user_version`, runs each newer migration in order inside a transaction, then sets the new version.
- A shipped migration is never edited; changes go in a new numbered file.
- A failed migration shows a blocking error screen.
- Content has its own `version`, stored in `setting`. If a word id disappears from content, its progress rows are kept but hidden.
