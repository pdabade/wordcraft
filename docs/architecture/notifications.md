# Notifications (local only)

Schedule a rolling 7 days of one-off local notifications and rebuild them on every app foreground and after every lesson or review session.

- **Daily word** at the chosen time (default 08:00): "Today's word is ready." Skipped for today if the lesson is done.
- **Revision** in the evening (default 19:00), only on days with reviews due. Body: "4 words due for revision." Today's is cancelled once the queue is cleared.
- `rescheduleAll()` in `services/notifications.ts` cancels everything it owns and recreates it from the database. It is the only function that schedules anything.
- Ask for permission when reminders are first switched on in Settings, not on first launch. If denied, show the toggle off with a link to system settings.
- Android: one notification channel at startup; handle the Android 13+ permission prompt. No exact-alarm permission.
- 7 days x 2 reminders = 14 pending, under iOS's 64 limit.
- If the app is unused for over a week, reminders stop. (Open question: add a repeating fallback? Ask before deciding.)
