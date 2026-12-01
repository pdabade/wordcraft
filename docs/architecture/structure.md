# Structure and layers

Screens talk only to stores. Stores ask the domain layer what to do, then read and write through repositories; nothing above the repositories touches SQL.

```
Screens (Expo Router)
  -> Zustand stores (screen and session state only)
       -> Domain logic (pure TS: SRS, daily word, questions, streak; no I/O)
       -> Content loader (getWord, getBySeq)  -> words.json (bundled, read-only)
       -> Repositories (progress, reviews, journal, challenges, settings) -> SQLite
       -> Services (notifications, export/import) -> repositories + OS
```

The domain layer reads lesson content but never the database directly. Services also use the repositories: export reads every table, and notifications read due dates.

## Folder tree

```
wordcraft/
  app/                          Expo Router routes
    _layout.tsx                 Root stack: open DB, run migrations, load content, set notification handler
    (tabs)/
      _layout.tsx               Tab bar: Today, Revision, My Words, Progress
      index.tsx                 Today: daily word card, streak, due count
      revision.tsx              Due queue summary, start session
      words/
        _layout.tsx             Stack inside My Words
        index.tsx               Collection (by level) + Journal toggle, search
        [wordId].tsx            Revisit lesson + that word's sentences
      progress/
        _layout.tsx
        index.tsx               Dashboard
        challenge.tsx           Weekly challenge
    lesson/[wordId].tsx         Lesson: 6 swipeable cards
    review/session.tsx          Review session, full screen
    journal/edit.tsx            Add / edit sentence (modal)
    settings.tsx                Reminders, export, import, reset
  src/
    content/
      words.json                Ordered bank: 30 now, 365 later
      types.ts                  WordEntry, ContentFile
      index.ts                  getWord(id), getBySeq(n), allWords()
    db/
      client.ts                 openDatabaseSync, PRAGMAs (WAL, foreign_keys)
      migrate.ts                Runner using PRAGMA user_version
      migrations/001_init.ts
      repos/                    progress, reviews, daily, journal, challenge, settings
    domain/                     Pure TS, no React Native imports
      dates.ts                  Local date keys, addDays, ISO week
      srs.ts                    Intervals and level transitions
      dailyWord.ts
      streak.ts
      questions.ts              Builds exercises from content
      challenge.ts
      rng.ts                    Seeded shuffle
    services/
      notifications.ts
      backup.ts                 Export JSON / CSV, import JSON
    stores/                     Zustand: today, review session, journal, settings
    theme/                      Light (Paper & Ink) and dark (Dusk Library) tokens, fonts
    components/                 lesson/, exercises/, ui/
  scripts/validate-content.ts   Run before every build
  __tests__/domain/
```

Packages: `expo-router`, `expo-sqlite`, `expo-notifications`, `expo-file-system`, `expo-sharing`, `zustand`, `jest-expo`. Use a development build (`expo-dev-client`) rather than Expo Go.
