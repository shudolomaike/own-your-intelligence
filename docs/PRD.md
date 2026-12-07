# PRD: Own Your Intelligence (Zimbabwe MVP)

Status: DRAFT v0.1, dated 2026-12-07. Owner: Robson Ruze. Source idea: YC Winter 2027 request "Own Your Intelligence" (https://www.ycombinator.com/rfs). The YC text is the only verified source. Every Zimbabwe-specific claim below is an ASSUMPTION until tested with users.

## 1. Problem
Small Zimbabwean organisations (SMEs, church and school offices, NGOs, clinics) run repeated work in documents, WhatsApp and spreadsheets: quotes, invoices, client replies, admissions, stock notes. Frontier AI tools are rented from overseas, depend on a stable connection and USD card payments, and send their data out of the business. The organisation has no way to turn its own past work into a tool it controls.

## 2. Solution
An offline-first web app (installable PWA) that helps a small team:
1. Capture examples of how they already do a task (an input and the approved output).
2. Organise examples into a dataset they own, stored on their device.
3. Write a rubric and run a local eval that scores outputs against approved examples.
4. Export the dataset as JSONL in a standard format, ready for fine-tuning or for a small model they host later.

MVP does NOT train or host a model. It builds and checks the owned data, which is the part that makes a later model theirs.

## 3. Personas (assumed, to validate in interviews)
- Tendai, office manager at a Harare SME (quotes and invoices, mobile-first, intermittent data, pays via EcoCash).
- Rumbidzai, admissions officer at a private school (repeat parent replies, Bulawayo or Harare).
- Farai, programme lead at a faith-based NGO (reports to donors, needs data kept in-country).

## 4. User stories (MVP)
- US1: As Tendai, I add a task with a name, a description and a template so my team knows what the examples are for.
- US2: As Tendai, I add input/output example pairs by typing or pasting, so the examples are kept with the task.
- US3: As Tendai, I import examples from a CSV file so I can bring in existing records.
- US4: As Rumbidzai, I write a rubric with 3 to 5 criteria (e.g. "uses the parent's name", "states the fee correctly") and score a sample output against it, so quality is checked before use.
- US5: As Farai, I export all tasks and examples as JSONL, so the data is mine and portable.
- US6: As any user, the app works with no connection after first load, and my data stays on my device until I export it.
- US7: As any user, I see a clear note on what is stored where and that nothing is sent to any server (no server in MVP).

## 5. Scope
In MVP:
- Tasks, examples (create, edit, delete), CSV import, rubric with manual scoring, JSONL export.
- Local storage (IndexedDB), offline via service worker, installable PWA.
- Light and dark mode, responsive down to 360 px wide.
- Currency and phone formats for Zimbabwe where they appear in examples (no currency conversion logic in MVP).

Out of MVP (explicitly):
- Any model training, hosting or inference.
- Accounts, sign-in, cloud sync, payments.
- Automatic scoring with an LLM (manual rubric scoring only; avoids API keys and data leaving the device).
- Android APK (the builder stage will decide after the PWA is verified).

## 6. Success metrics (proposed; no baseline yet)
- KPI (one per campaign, per the campaign rules): number of tasks with 10+ examples and a completed rubric scoring, within 30 days of a user's first session. Target set after first 5 pilot users; no target invented here.
- Quality gate for MVP: export file validates as JSONL in tests; offline use verified in a browser with network disabled.

## 7. Architecture
- Frontend: Vite + React + TypeScript + Tailwind + shadcn/ui, based on `fambai-ui-starter`.
- Storage: IndexedDB via a small wrapper (no backend).
- Offline: service worker (vite-plugin-pwa or equivalent), precache of the app shell.
- Data model: Task { id, name, description, rubric[] }, Example { id, taskId, input, output, createdAt }, Score { id, exampleId, criterionId, value 0-2, note }.
- Export: JSONL, one example per line: {"task":..., "input":..., "output":..., "rubric_scores":...}.
- Tests: unit tests for the JSONL export and CSV import; a browser test for offline load.
- No secrets, no analytics, no third-party network calls.

## 8. Risks
- R1 (high): Users may not have a use for a training dataset without a model. Mitigation: pilot with 3 to 5 users first; MVP still gives them organised, exportable records.
- R2 (high): Assumed personas and needs are not validated. Mitigation: 5 user interviews before the second sprint.
- R3 (medium): Power cuts and low-end phones. Mitigation: offline-first, small bundle, test on a throttled connection.
- R4 (medium): Personal data in examples (names, fees, phone numbers). Mitigation: on-device only in MVP; a clear data notice; a delete-all control.
- R5 (medium): Overclaiming "own your AI". Mitigation: copy says what it does: owns and exports the data, does not train a model.
- R6 (low): Licence and brand. The starter is internal; check its licence before any public release.

## 9. Timeline (MVP, max 4 weeks)
- Week 1: data model, storage, task and example screens.
- Week 2: CSV import, rubric scoring, JSONL export, tests.
- Week 3: PWA offline, responsive and dark-mode checks, phone-width review.
- Week 4: pilot with 3 users, fix top issues, release package.

## 10. Open questions for Robson
- Q1: Is the first pilot group a known Harare SME, a school or an NGO?
- Q2: Should the later model step use an offline open-weight model, or a hosted model under a Zimbabwean data agreement?
- Q3: Pricing: free pilot, then what? (No price is set here.)
