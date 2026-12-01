# Spaced repetition and mastery

Ladder: 1, 3, 7, 14, 30 days, then 60 and 120 for mastered words. Each review moves a word along the ladder; the level is a separate label earned by passing specific exercises at specific steps.

## Exercise by level

| Level | Exercise shown |
| --- | --- |
| Introduced | Recall the meaning (4-option definition) |
| Familiar | Contextual usage or fill in the blank, alternating |
| Remembered | Fill in the blank; from the 30-day step, write an original sentence |
| Mastered | Recall the meaning cold, then one usage question |

## Ratings

A wrong objective answer is always Forgot. A right answer lets the user choose Easy or Hard.

| Rating | Step | Next due | Level |
| --- | --- | --- | --- |
| Easy | +1 (max: last step) | today + LADDER[step] | may rise (rules below) |
| Hard | unchanged | today + LADDER[step] | unchanged |
| Forgot | -2 (min 0) | tomorrow | drops one level, min Introduced; `lapse_count` +1 |

## Level rules
1. Introduced: lesson completed. Step 0, due tomorrow.
2. Familiar: meaning recalled correctly once.
3. Remembered: a correct context or blank answer at step 2 (the 7-day review) or later.
4. Mastered: a correct answer at step 4 (the 30-day review) AND at least one self-checked journal sentence. Then moves to the 60/120-day maintenance steps.
5. A Mastered word answered Forgot at a maintenance check returns to Remembered at step 2.

```ts
export const LADDER = [1, 3, 7, 14, 30, 60, 120] as const;
const MASTERY_STEP = 4;  // the 30-day review

export function applyReview(p: Progress, r: ReviewInput, today: LocalDate): Progress {
  // r = { exercise, correct, rating, hasCheckedSentence }
  // returns the new step, level, due_on, lapse_count
}
```

## Queue
`due_on <= today`, ordered by most overdue then lowest level, capped at 12. A word reviewed is not shown again in the same session, even after Forgot.
