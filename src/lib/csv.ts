import type { Example } from "./types"

/**
 * Parse CSV text into rows. Handles quoted fields, commas and line breaks
 * inside quotes, and doubled quotes ("") as an escaped quote.
 * Accepts \n, \r\n or \r line endings. Blank trailing lines are dropped.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false
  let i = 0

  // Strip a UTF-8 BOM if present (common in exports from spreadsheet apps).
  if (text.charCodeAt(0) === 0xfeff) {
    i = 1
  }

  while (i < text.length) {
    const ch = text[i]

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
        i += 1
        continue
      }
      field += ch
      i += 1
      continue
    }

    if (ch === '"') {
      inQuotes = true
      i += 1
      continue
    }
    if (ch === ",") {
      row.push(field)
      field = ""
      i += 1
      continue
    }
    if (ch === "\r" || ch === "\n") {
      row.push(field)
      rows.push(row)
      row = []
      field = ""
      // Treat \r\n as one line break.
      if (ch === "\r" && text[i + 1] === "\n") {
        i += 2
      } else {
        i += 1
      }
      continue
    }
    field += ch
    i += 1
  }

  if (inQuotes) {
    throw new Error("CSV has an unclosed quote. Check the file for a missing \".")
  }

  // Flush the last field/row if the file does not end with a newline.
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter((r) => !(r.length === 1 && r[0].trim() === ""))
}

export interface ImportResult {
  examples: Example[]
  skipped: number
}

/**
 * Turn CSV text into examples for one task.
 * The first row must be a header containing "input" and "output" columns
 * (case-insensitive, extra columns are ignored). Rows where both fields are
 * empty are skipped and counted.
 */
export function importExamples(
  text: string,
  taskId: string,
  makeId: () => string,
  now: string
): ImportResult {
  const rows = parseCsv(text)
  if (rows.length === 0) {
    throw new Error("The file is empty.")
  }

  const header = rows[0].map((h) => h.trim().toLowerCase())
  const inputCol = header.indexOf("input")
  const outputCol = header.indexOf("output")
  if (inputCol === -1 || outputCol === -1) {
    throw new Error(
      'The first row must be a header with "input" and "output" columns.'
    )
  }

  const examples: Example[] = []
  let skipped = 0

  for (const row of rows.slice(1)) {
    const input = (row[inputCol] ?? "").trim()
    const output = (row[outputCol] ?? "").trim()
    if (input === "" && output === "") {
      skipped += 1
      continue
    }
    examples.push({ id: makeId(), taskId, input, output, createdAt: now })
  }

  return { examples, skipped }
}
