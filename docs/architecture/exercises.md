# Exercises and weekly challenge

`questions.ts` builds every question from the word's own authored material and is shared by revision and the challenge.

| Exercise | Built from | Checked by |
| --- | --- | --- |
| Recall the meaning | `definition` + 3 `meaningDistractors` | App |
| Contextual usage | 1 of `contextCorrect` + 2 of `contextIncorrect`; each `why` shown after answering | App |
| Fill in the blank | 1 `cloze`; options = answer + 3 already-introduced words of the same part of speech, in matching form | App |
| Write a sentence | `usageChallenge` as prompt; `commonMistakes` as a tick-list | User, then saved to journal |

- Fill-in-the-blank is multiple choice, never typed.
- Shuffles use a seeded generator keyed on word id + date, so reopening a session shows the same order.
- Before 4 words are introduced, blank options fall back to the word's own synonyms and antonyms.
- Correct answers show green with a tick icon and the word "correct".

## Weekly challenge
- Pool: words introduced in the last 7 days, plus up to 3 with the most recent Forgot ratings.
- Length: one question per pool word, clamped to 5-10. About 40% meaning, 30% context, 30% blanks.
- Does not move the review ladder. Missed words are listed under "Revise these" and their `due_on` is pulled to tomorrow.
- Each retake is a new `challenge_attempt` for the same `week_key`. Progress shows best and latest per week.
- Hidden until at least 5 words are introduced.
- Empty pool (no word from the last 7 days and no Forgot): Progress shows "No new words this week. Learn a word to unlock the challenge." instead of Start; the challenge screen, if opened anyway, shows "Nothing to quiz this week." with Close.
