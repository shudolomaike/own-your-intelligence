# Own Your Intelligence

Keep your team's approved examples on your own device, score them against a rubric, and export them any time as JSONL. No account, no server, no data leaves the browser unless you export it.

Built for small Zimbabwean teams: SMEs, school and church offices, NGOs. Works offline after the first visit and is designed for phones on unreliable connections.

> **Live demo:** https://shudolomaike.github.io/own-your-intelligence/ · **Download:** [v0.1.0 release](https://github.com/shudolomaike/own-your-intelligence/releases/tag/v0.1.0)

> **Status: v0.1.0 MVP.** Not yet piloted with real users. Demand and personas are assumptions. See [docs/pitch.md](docs/pitch.md) and [docs/faq.md](docs/faq.md).

## The problem

Teams repeat the same work (fee quotes, invoice replies, parent messages) and the good answers live in WhatsApp threads and old documents. Rented AI tools send that data overseas and need a steady connection. You cannot easily turn your own past work into something you control.

## What it does

1. **Tasks**: name a repeated job and write a rubric of 1 to 5 checks.
2. **Examples**: paste an input and the approved output, or import a CSV.
3. **Scoring**: rate each example 0, 1 or 2 against each rubric check, with optional notes.
4. **Export**: download one JSON Lines file per task. Every line is one example with its scores.

It does not train or host a model. It builds and checks the owned data that a later model would learn from.

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # development server
npm test           # unit tests
npm run build      # production build to dist/
npm run preview    # serve the production build on http://localhost:4173
```

To use the offline app, open the production build once while online. The service worker then caches the app shell, scripts, styles and fonts.

## Your data

- Stored in IndexedDB in the browser on the device. Nothing is sent to a server.
- Clearing browser data deletes it. Export first.
- "Delete all data on this device" removes everything.

## CSV import

The first row must be a header with `input` and `output` columns (any case, other columns are ignored). Rows where both are empty are skipped. See [docs/user-guide.md](docs/user-guide.md).

## Documentation

- [User guide](docs/user-guide.md)
- [Architecture](docs/architecture.md)
- [API reference: the JSONL export format](docs/api-reference.md)
- [FAQ](docs/faq.md)
- [One-page pitch](docs/pitch.md)
- [Product requirements](docs/PRD.md)

## Screenshots

Not yet added. Screenshots will be captured from the running app and placed in `docs/screenshots/` before a public release. No images are included until they are real captures.

## Roadmap

- **v0.1 (this release)**: tasks, examples, CSV import, manual rubric scoring, JSONL export, offline PWA.
- **v0.2**: pilot feedback fixes; import of scored examples; accessibility audit with a screen reader.
- **Later, if pilots confirm the need**: connect an export to a small model the team hosts; optional Android package.

## Contributing

Issues and pull requests are welcome. Use the templates in `.github/`. Keep to the offline-first, no-secrets rules: no third-party network calls and no keys in the code.

## Licence

MIT. See [LICENSE](LICENSE).
