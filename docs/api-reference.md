# API reference: JSONL export

The app has no network API. Its one machine-readable interface is the JSON Lines file produced by **Export JSONL** on a task.

## File format

- Encoding: UTF-8.
- One JSON object per line, each followed by `\n`.
- The file ends with a newline. An empty task exports no file (the app shows a message instead).
- Each line is one example.

## Record schema

```json
{
  "task_id": "string (UUID)",
  "task": "string",
  "task_description": "string (may be empty)",
  "rubric": ["string", "..."],
  "example_id": "string (UUID)",
  "input": "string",
  "output": "string",
  "scores": { "<rubric check>": 0 | 1 | 2 },
  "notes": { "<rubric check>": "string" }
}
```

| Field | Notes |
|---|---|
| `task_id`, `example_id` | Stable identifiers generated on this device. |
| `rubric` | The checks at export time, in the order they were entered. |
| `scores` | Only checks that were scored appear. An unscored check is absent, not `0`. |
| `notes` | Only checks with a non-empty note appear. |
| `input`, `output` | Exact text as entered, with surrounding spaces removed. |

Scores and notes are keyed by the check's text. If a check was renamed after scoring, its old key stays in the record. The `rubric` list shows the current names.

## Example

```json
{"task_id":"3f2c…","task":"Fee quotes for parents","task_description":"Quote school fees to parents","rubric":["Uses parent name","States fee correctly"],"example_id":"a91e…","input":"What is the fee for Form 2?","output":"Dear Mrs Moyo, Form 2 fees are $120 per term.","scores":{"Uses parent name":2,"States fee correctly":1},"notes":{"States fee correctly":"check currency"}}
```

## Reading the file

Any JSON Lines reader works. In Python:

```python
import json
with open("fee-quotes-for-parents.jsonl", encoding="utf-8") as f:
    records = [json.loads(line) for line in f]
```

## CSV import format

Not an API, but the other data format the app reads:

- First row is a header. It must contain `input` and `output` (case-insensitive).
- Other columns are ignored.
- Fields may be quoted with `"`. A quote inside a quoted field is written as `""`.
- Line breaks are allowed inside quoted fields. `\r\n`, `\n` and `\r` are all accepted.
- A leading UTF-8 byte-order mark is removed.

## Versioning

The record format is part of v0.1.0. Any change that removes or renames a field will be a major version change and listed in CHANGELOG.md.
