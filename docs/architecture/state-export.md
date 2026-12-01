# State, export and import

## Zustand
Stores load from repositories, hold what a screen needs, and after any write call the repository then reload. Four stores:
- `today`: word, lesson status, streak, due count
- `reviewSession`: queue, current index, answers; discarded on exit
- `journal`: list, search term
- `settings`

No `persist` middleware for learning data.

## Export and import (`services/backup.ts`)

| Format | Contents | Use |
| --- | --- | --- |
| JSON | Every table + `schemaVersion`, `contentVersion`, `exportedAt` | Full backup; the only format import accepts |
| CSV | `journal.csv` (date, word, sentence), `words.csv` (word, level, introduced, next due, reviews, lapses) | Spreadsheet reading |

Write to the cache directory with `expo-file-system`, then open the share sheet with `expo-sharing`. Import validates the file, refuses a newer `schemaVersion`, migrates an older one, and replaces all tables in one transaction after a confirmation.
