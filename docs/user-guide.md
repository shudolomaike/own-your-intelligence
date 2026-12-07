# User guide

This guide is for people using the app on a phone or computer, not for developers.

## 1. Open the app

Open the app link in your browser. On Android Chrome, choose **Add to Home screen** to use it like an app. Open it once while you have a connection, so it can work offline later.

## 2. Create a task

A task is one job your team does again and again, such as fee quotes or replies to parents.

1. Tap **New task**.
2. Enter a name.
3. Optionally, describe what a good answer looks like.
4. In **Rubric**, write 1 to 5 checks, one per line. Examples:
   - Uses the parent's name
   - States the fee correctly
   - Ends with the office phone number
5. Tap **Save task**.

Each check must be different from the others.

## 3. Add examples

Open the task. Under **Add an example**:

1. Paste a real request into **Input**.
2. Paste the reply your team approved into **Approved output**.
3. Tap **Add example**.

Aim for at least 10 good examples per task before you rely on them.

## 4. Import examples from a spreadsheet

1. Save your spreadsheet as a CSV file. Keep a header row.
2. The header must include `input` and `output`. Other columns are ignored.
3. In the task, tap **Import CSV** and choose the file.

Rows where both fields are empty are skipped. The app tells you how many were imported and skipped.

Example file:

```csv
input,output
"What is the fee for Form 2?","Dear Mrs Moyo, Form 2 fees are $120 per term."
"Is there a sibling discount?","Yes, siblings get 10% off."
```

Put commas or line breaks inside a field in double quotes. Write a double quote inside a field as two double quotes.

## 5. Score an example against the rubric

1. Tap **Score against rubric** on an example.
2. For each check, tap 0 (missing), 1 (partly) or 2 (fully meets it).
3. Add an optional note. The note is saved when you leave the box.

The badge shows the total, for example **Score 4/4**.

## 6. Export your data

Open a task and tap **Export JSONL**. The file downloads to your device. Each line is one example. The format is described in [api-reference.md](api-reference.md).

Keep copies of your exports. Clearing browser data deletes everything in the app.

## 7. Delete

- **Delete this task** (bottom of a task) removes the task and all its examples and scores.
- **Delete** on an example removes that example and its scores.
- **Delete all data on this device** (bottom of the task list) removes everything. Export first if you need the data.

## 8. Dark mode

Tap the sun or moon icon at the top right. The app also follows your phone's setting by default.

## Troubleshooting

- **"Could not read data on this device"**: close other tabs of the app and reload. If it persists, export what you can, then clear site data.
- **The file does not import**: check the header row has `input` and `output`. Save as CSV, not Excel workbook.
- **The app does not work offline**: open it once while online first.
