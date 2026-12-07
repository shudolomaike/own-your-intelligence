// Core data model for Own Your Intelligence.
// Everything is stored on the user's device (IndexedDB). Nothing leaves it except an explicit export.

export interface Task {
  id: string
  name: string
  description: string
  /** Rubric criteria the team scores each example against. */
  criteria: string[]
  createdAt: string
}

export interface Example {
  id: string
  taskId: string
  /** What came in: a question, a request, a client message. */
  input: string
  /** The approved output the team wants the model to produce. */
  output: string
  createdAt: string
}

export type ScoreValue = 0 | 1 | 2

export interface Score {
  /** Stable key: `${exampleId}::${criterion}`. */
  id: string
  exampleId: string
  criterion: string
  value: ScoreValue
  note: string
}

export interface Dataset {
  tasks: Task[]
  examples: Example[]
  scores: Score[]
}
