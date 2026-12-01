# Wordcraft – Personal Vocabulary Coach

A personal, single-user app that teaches one challenging English word a day and makes it stick through spaced repetition, contextual exercises and a sentence journal. It runs on iOS and Android, fully offline.

This file holds everything needed for most tasks. The full design lives in `docs/`, split by topic. **Do not read all of `docs/`.** Read only the files the current task needs, and only when this file isn't enough. Never re-read a doc you already read in this session.

| Read this | Only when the task involves |
| --- | --- |
| `docs/architecture/structure.md` | Creating folders or files, project setup |
| `docs/architecture/content-model.md` | `words.json`, content types, the validator |
| `docs/architecture/data-model.md` | SQLite tables, migrations, repositories |
| `docs/architecture/srs.md` | Revision, levels, intervals, the review queue |
| `docs/architecture/daily-word.md` | Today screen, lesson flow, streaks, dates |
| `docs/architecture/exercises.md` | Questions, weekly challenge |
| `docs/architecture/notifications.md` | Reminders |
| `docs/architecture/state-export.md` | Zustand stores, export, import |
| `docs/architecture/build-plan.md` | Milestone scope and exit criteria |
| `docs/architecture/testing.md` | Tests, release checklist |
| `docs/PRD.md` | Only when I ask, or when a requirement is missing from all of the above |

If this file and a doc disagree, stop and ask.

Each milestone's approved plan is saved to `docs/plans/M<n>.md` (I'll ask you to write it once I approve). In a later session, read that file to pick up where we left off instead of re-deriving the plan.

---

## Working rules (non-negotiable)

### 1. Plan first, code later
- Before writing or changing any code, write a plan and **wait for my explicit approval**.
- A plan lists: the goal, files to create or change, the order of work, any new dependencies (name and why), how it will be tested, and open questions.
- Work one milestone at a time (M0, M1, …). Do not start the next milestone, or anything outside the approved plan, without approval.
- If the plan has to change during implementation, stop, explain why, and get approval again.

### 2. Ask, do not assume
- If a requirement is unclear, missing or contradictory, ask. Do not fill gaps with guesses.
- Do not invent product behaviour, UI copy, word content, intervals or rules not written in the docs. Ask.
- Do not rely on memory for library versions or APIs. Check the installed package, its docs or `npx expo install --check`, and tell me what you found.
- Group questions together and number them so I can answer quickly.

### 3. Git: read-only
- Allowed: `git diff` and `git log` only (with any flags).
- **Not allowed:** `git add`, `commit`, `push`, `pull`, `fetch`, `checkout`, `switch`, `branch`, `merge`, `rebase`, `reset`, `restore`, `stash`, `tag`, `clean`, `init`, `clone`, `rm`, `mv`, or anything else that changes the repository or its history. I make all commits myself.
- When a milestone is done, tell me it is ready for review and suggest a commit message. Do not commit.

### 4. Other limits
- Do not add a dependency that is not in the approved plan.
- Do not delete files, or run destructive commands (`rm -rf`, database wipes), without asking.
- Do not edit a migration that has already been applied. Add a new one.
- Do not touch `src/content/words.json` content beyond what I ask for. Lesson quality matters more than anything else in this app.

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React Native + Expo (development build via `expo-dev-client`, not Expo Go) |
| Language | TypeScript, `strict: true` |
| Navigation | Expo Router (file-based, 4 tabs) |
| Database | `expo-sqlite` |
| State | Zustand |
| Notifications | `expo-notifications`, local only |
| Files / export | `expo-file-system`, `expo-sharing` |
| Content | Bundled JSON (`src/content/words.json`) |
| Tests | Jest with `jest-expo` |

Out of scope: backend, auth, cloud sync, AI, online dictionary, audio, analytics, monetisation.

---

## Architecture rules

```
Screens (app/) → Zustand stores → domain (pure) + repositories + content loader
                                   services (notifications, backup) → repositories
```

- **`app/`**: routes only. Thin screens; no SQL and no business rules.
- **`src/domain/`**: pure TypeScript. No React, React Native or Expo imports. Every function that depends on the date takes `today: LocalDate` as an argument. Everything here is unit-tested.
- **`src/db/repos/`**: the only place that runs SQL.
- **`src/content/`**: read-only lesson content, loaded into memory. Never copied into SQLite.
- **`src/stores/`**: Zustand holds screen and session state only. SQLite is the single source of truth. Do not use Zustand `persist` for learning data.
- **`src/services/notifications.ts`**: `rescheduleAll()` is the only function that schedules notifications.

### Data
- User data refers to words only by stable `wordId` (a slug). Ids are never renamed or reused.
- Dates are local `YYYY-MM-DD` strings from `src/domain/dates.ts`. **Never use `toISOString()` for a date key**: in IST it returns yesterday's date before 5:30 am.
- Timestamps are epoch milliseconds.
- Migrations run in order using `PRAGMA user_version`, each in a transaction. A failed migration shows a blocking error screen.

---

## Agreed product rules (summary; details in `docs/ARCHITECTURE.md`)

- A new day starts at local midnight. One new word per day; a missed day skips no word (next word = lowest unseen `seq`).
- Streak = consecutive days with the daily lesson completed, computed from history, counting from yesterday if today is not done yet.
- Interval ladder: 1, 3, 7, 14, 30 days, then 60 and 120 for mastered words. Easy = step +1, Hard = same step, Forgot = step −2 and due tomorrow. A wrong objective answer is always Forgot.
- Levels: Introduced (lesson done) → Familiar (meaning recalled) → Remembered (context or blank correct at the 7-day step or later) → Mastered (correct at the 30-day step and one self-checked journal sentence). Forgot drops one level; a forgotten mastered word returns to Remembered at step 2.
- Review session capped at 12 words, most overdue first.
- Fill-in-the-blank is multiple choice in revision. Sentences are self-checked against the word's common mistakes.
- Weekly challenge: last 7 days' words plus up to 3 weakest; 5–10 questions; does not move the ladder; missed words become due tomorrow; retakes allowed.
- Word order: fixed `seq`, rotating difficulty. After the last word, show "bank complete".
- Export JSON and CSV; import JSON (replaces all data after confirmation).

---

## Visual design (agreed)

Style: calm, editorial, minimalist. Serif for words and reading text, sans for interface. Thin hairlines instead of shadows, one accent colour, no gradients, no emoji. Mockups: https://claude.ai/artifact/DBcRJ71DSNt2fj3RL8vU8u (ask me for exports if you need them).

Theme follows the system setting: **Paper & Ink** in light mode, **Dusk Library** in dark mode. Define these as tokens in `src/theme/` and never hard-code a colour in a component.

| Token | Light (Paper & Ink) | Dark (Dusk Library) | Use |
| --- | --- | --- | --- |
| `ground` | `#F6F3EC` | `#16181C` | Screen background |
| `surface` | `#FBF9F4` | `#1F2227` | Cards |
| `ink` | `#1E1C19` | `#ECE7DF` | Main text, primary button fill |
| `muted` | `#625D55` | `#A39F98` | Secondary text, inactive tabs |
| `hairline` | `#E2DCD0` | `#30343A` | Borders, dividers |
| `accent` | `#8C3A2B` | `#D7A35A` | Section labels, links, active highlights |
| `accentTint` | `#F1E4DF` | `#3A3122` | Soft accent backgrounds |
| `onInk` | `#F6F3EC` | `#16181C` | Text on primary buttons |
| `correct` | `#3E6B55` | `#8CC4A4` | Border of the correct answer |
| `correctTint` | `#E6EEE8` | `#1F2E27` | Background of the correct answer |
| `correctText` | `#2F5A45` | `#8CC4A4` | "Correct" label and tick (always show both, never colour alone) |

Typography: **Newsreader** (word, definitions, story, examples, big numbers) and **Inter** (everything else), via `@expo-google-fonts`. Scale: word 56–60, screen title 34, definition 20–23, story 18–19, body 15, section label 12 uppercase with 0.1em tracking. Respect the system font size.

Screen decisions:
- **Lesson = 6 swipeable cards**: The word → The story → Origin and memory hook → In use → Watch out (similar, opposite, common mistakes) → Your turn (challenge + "Write it now"). Close button, "n of 6", page dots, Back and Next; the last card's button is "I've learned this".
- **Revision** runs full screen without the tab bar: progress bar, exercise, explanation, then Forgot / Hard / Easy showing when the word returns.
- **My Words**: Words / Journal segmented control, search, level filters, 4-segment level meter per word.
- Touch targets at least 44 pt; text contrast at least 4.5:1.

---

## Code conventions

- Functional components and hooks. Named exports, except where Expo Router requires a default export.
- No `any`. Use explicit return types on exported functions.
- Keep files small and focused; one domain concern per file.
- UI text is plain and short. Support Dynamic Type / large system font sizes.
- Comments explain why, not what.

## Commands

Keep up to date:

```
npm run ios          # build + run the dev client on iOS (expo run:ios)
npm run android      # build + run the dev client on Android (expo run:android)
npm run start        # start the dev server
npm test             # Jest + content validator
npm run typecheck    # tsc --noEmit
npm run lint
npm run validate:content
```

## Definition of done (every milestone)

- `npm run typecheck`, `npm run lint` and `npm test` all pass.
- New domain logic has unit tests, including date edge cases.
- You report: what was built, files changed, how to test it on a device, anything left open, and a suggested commit message.
