import type { Dataset, Example, Score, Task } from "./types"

/**
 * One JSON object per example. Rubric scores are keyed by criterion name so
 * the file is readable without this app. Criteria that were never scored are
 * left out of `scores` rather than set to a guess.
 */
export interface ExportRecord {
  task_id: string
  task: string
  task_description: string
  rubric: string[]
  example_id: string
  input: string
  output: string
  scores: Record<string, number>
  notes: Record<string, string>
}

export function buildRecords(dataset: Dataset): ExportRecord[] {
  const taskById = new Map<string, Task>(dataset.tasks.map((t) => [t.id, t]))
  const scoresByExample = new Map<string, Score[]>()
  for (const s of dataset.scores) {
    const list = scoresByExample.get(s.exampleId) ?? []
    list.push(s)
    scoresByExample.set(s.exampleId, list)
  }

  const records: ExportRecord[] = []
  for (const ex of dataset.examples) {
    const task = taskById.get(ex.taskId)
    if (!task) {
      // Orphaned example (task deleted). Skip rather than export without context.
      continue
    }
    const scores: Record<string, number> = {}
    const notes: Record<string, string> = {}
    for (const s of scoresByExample.get(ex.id) ?? []) {
      scores[s.criterion] = s.value
      if (s.note.trim() !== "") {
        notes[s.criterion] = s.note
      }
    }
    records.push(toRecord(task, ex, scores, notes))
  }
  return records
}

function toRecord(
  task: Task,
  ex: Example,
  scores: Record<string, number>,
  notes: Record<string, string>
): ExportRecord {
  return {
    task_id: task.id,
    task: task.name,
    task_description: task.description,
    rubric: [...task.criteria],
    example_id: ex.id,
    input: ex.input,
    output: ex.output,
    scores,
    notes,
  }
}

/** JSON Lines: one record per line, newline-terminated. Empty dataset gives "". */
export function toJsonl(dataset: Dataset): string {
  const records = buildRecords(dataset)
  if (records.length === 0) {
    return ""
  }
  return records.map((r) => JSON.stringify(r)).join("\n") + "\n"
}
