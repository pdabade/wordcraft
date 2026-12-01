# Daily word, lesson, streaks and time

## Rules
- A new day starts at local midnight. Use `src/domain/dates.ts`; never `toISOString()` for a date key (in IST it gives yesterday's date before 5:30 am).
- One new word per day. A missed day skips no word. No catch-up.

## Selecting today's word
1. Compute `today` with the local-date helper.
2. If `daily_lesson` has a row for `today`, show that word.
3. Otherwise pick the lowest `seq` with no `word_progress` row and no earlier `daily_lesson` row, and insert it. The primary key makes this safe if the screen mounts twice.
4. Completing the lesson sets `completed_at` and creates the `word_progress` row (Introduced, step 0, due tomorrow) in one transaction.
5. If the bank is used up, Today shows "bank complete" with the due-review count.

## Lesson screen: 6 swipeable cards
1. The word: word, IPA + respelling, part of speech, definition, plain-words explanation
2. The story
3. Origin and memory hook
4. In use: 2-3 examples
5. Watch out: similar, opposite, common mistakes
6. Your turn: usage challenge + "Write it now" (opens the journal editor)

Header: close button, section name, "n of 6". Footer: page dots, Back, Next. The last card's button is "I've learned this", which completes the lesson.

## Streak
Walk `daily_lesson` back from today. If today is not completed yet, start from yesterday. Longest streak is computed the same way over all history. Never stored as a counter.

## Testing time
Every domain function takes `today` as an argument. A dev-only setting adds a day offset to the clock.
