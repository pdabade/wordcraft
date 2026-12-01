# Testing and release

- **Unit tests (Jest)** for `dates`, `srs`, `dailyWord`, `streak`, `questions`, `challenge`, all with injected dates. Include the IST early-morning case and month/year boundaries.
- **Simulation test:** run `applyReview` over 120 days with scripted ratings; assert final level, step and lapse count.
- **Content validator** runs in `npm test`.
- **On-device checks** with the dev day offset: a missed day, a week away (backlog cap), a mastered word forgotten.

## Release checklist
- [ ] Airplane mode: every screen works
- [ ] Install over the previous build: migrations run, history intact
- [ ] Export, delete the app, reinstall, import: identical data
- [ ] Reminders fire after a phone restart (Android)
- [ ] Lesson readable at the largest system text size
- [ ] Light and dark themes both checked on every screen
