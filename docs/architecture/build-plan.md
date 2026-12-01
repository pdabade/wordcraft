# Build plan

Start daily use once M5 is done. Content must stay at least 30 words ahead of today.

| # | Milestone | Scope | Done when |
| --- | --- | --- | --- |
| M0 | Foundation | Expo app, router with 4 tabs, theme tokens + fonts, SQLite client, migration runner, content loader, validator script, Jest | Tabs render on both platforms in light and dark; DB opens at version 1; validator passes |
| M1 | First 30 words | Write and validate 30 entries with full exercise material, rotating difficulty | Every lesson read on device for tone, length and accuracy |
| M2 | Today + lesson | Daily selection, 6-card lesson, completion, revisit from My Words | Day offset +1 gives a new word; a missed day skips nothing |
| M3 | Revision engine | `srs.ts` with tests, question builder, review session UI, 4 exercises, 3 ratings | All transitions unit-tested; a simulated 90-day run reaches Mastered |
| M4 | Journal | Add, edit, delete, chronological list, search, link to mastery | A sentence written from a lesson appears under its word and in search |
| M5 | Notifications | Settings screen, permission flow, `rescheduleAll()` | Both reminders fire on a physical iPhone and Android phone |
| M6 | Challenge + dashboard (P1) | Weekly challenge, retakes, all dashboard figures | Scores and "revise these" match the answers given |
| M7 | Export, import, release (P1) | JSON and CSV export, JSON import, EAS builds | Export, wipe, import restores identical data |
| M8 | 365 words (P1, ongoing) | Batches of about 30 a month | Validator passes; always 30+ unseen words |

Installing: EAS builds. Android: install the APK. iOS: free Apple ID installs expire after 7 days; a paid Apple Developer Program membership allows TestFlight or ad hoc installs.
