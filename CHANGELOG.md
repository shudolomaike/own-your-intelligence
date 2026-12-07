# Changelog

All notable changes to this project are recorded here. This project follows [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-07

### Added
- Tasks with a rubric of 1 to 5 checks.
- Examples with input and approved output, added by hand or imported from CSV.
- Rubric scoring (0, 1, 2) with optional notes per check.
- JSON Lines export, one file per task.
- Offline-first PWA: service worker precaches the app shell, scripts, styles and fonts.
- Delete a task, delete an example, or delete all data on the device.
- Light and dark mode.
- Unit tests for the CSV parser, CSV import and JSONL export (11 tests).

### Known gaps
- Not tested with the network switched off in a real browser.
- CSV import tested at unit level only, not through the file picker.
- No Android package.
- Not piloted with real users.
