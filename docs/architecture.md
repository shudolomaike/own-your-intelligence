# Architecture

## Overview

Own Your Intelligence is a single-page web app with no backend. All data lives in the browser.

```
Browser
├── React UI (App.tsx)               screens: task list, task detail, scoring
├── Pure logic (src/lib)
│   ├── csv.ts      parse CSV, import examples
│   ├── jsonl.ts    build records, write JSON Lines
│   └── types.ts    Task, Example, Score
├── Store (src/lib/store.ts)         IndexedDB: tasks, examples, scores
└── Service worker (public/sw.js)    offline cache of the app shell and assets
```

## Stack

| Layer | Choice | Why |
|---|---|---|
| Build | Vite 8 | Fast builds, small output |
| UI | React 19, TypeScript | Standard, typed |
| Components | shadcn/ui on Radix, Tailwind 4 | Fambai UI standard; components are owned by the project |
| Storage | IndexedDB (raw API, no library) | Large enough for many examples; no server |
| Offline | Hand-written service worker | Small and fully visible; no plugin dependency |
| Tests | Vitest | Runs on the same Vite config |

## Data model

- **Task**: `id`, `name`, `description`, `criteria[]` (1 to 5 unique rubric checks), `createdAt`.
- **Example**: `id`, `taskId`, `input`, `output`, `createdAt`.
- **Score**: `id` (`exampleId::criterion`), `exampleId`, `criterion`, `value` (0, 1 or 2), `note`.

Scores are keyed by criterion **name**. Renaming a rubric check leaves old scores under the old name. This is a known limit; see the FAQ.

## Storage

Three object stores: `tasks`, `examples` (index on `taskId`), `scores` (index on `exampleId`). Deleting a task or an example removes its scores in the same transaction.

## Offline behaviour

- **Install step**: precaches `/`, `/index.html`, the manifest, the icon, every asset that `index.html` references, and the fonts referenced from the CSS.
- **Page navigations**: network first, falling back to the cached shell. A new deploy reaches users when they are online.
- **Other same-origin GETs**: cache first. Build assets have content hashes, so this is safe.
- **Other origins**: not intercepted.
- **Cache version**: `oyi-v2`. Bump it when the precache list changes.

## Security and privacy

- No third-party scripts, analytics or network calls in the code.
- No secrets or keys in the repository.
- Export is the only way data leaves the browser, and it happens only when the user clicks Export.

## Known limits

- Not tested with the network off in a real browser (see CHANGELOG).
- Storage is limited by the browser's quota for the origin.
- Clearing site data deletes everything. There is no sync.
- Single device only.
