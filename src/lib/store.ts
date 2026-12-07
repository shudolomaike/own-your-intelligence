import type { Dataset, Example, Score, Task } from "./types"

// On-device storage (IndexedDB). No server, no network calls.
const DB_NAME = "own-your-intelligence"
const DB_VERSION = 1
const STORES = { tasks: "tasks", examples: "examples", scores: "scores" } as const
type StoreName = (typeof STORES)[keyof typeof STORES]

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORES.tasks)) {
          db.createObjectStore(STORES.tasks, { keyPath: "id" })
        }
        if (!db.objectStoreNames.contains(STORES.examples)) {
          const s = db.createObjectStore(STORES.examples, { keyPath: "id" })
          s.createIndex("taskId", "taskId", { unique: false })
        }
        if (!db.objectStoreNames.contains(STORES.scores)) {
          const s = db.createObjectStore(STORES.scores, { keyPath: "id" })
          s.createIndex("exampleId", "exampleId", { unique: false })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => {
        dbPromise = null
        reject(req.error)
      }
    })
  }
  return dbPromise
}

function run<T>(
  stores: StoreName[],
  mode: IDBTransactionMode,
  work: (tx: IDBTransaction) => IDBRequest<T> | void
): Promise<T | undefined> {
  return openDb().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        const tx = db.transaction(stores, mode)
        let result: T | undefined
        const req = work(tx)
        if (req) {
          req.onsuccess = () => {
            result = req.result
          }
        }
        tx.oncomplete = () => resolve(result)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"))
      })
  )
}

function getAll<T>(store: StoreName): Promise<T[]> {
  return openDb().then(
    (db) =>
      new Promise<T[]>((resolve, reject) => {
        const req = db.transaction(store, "readonly").objectStore(store).getAll()
        req.onsuccess = () => resolve(req.result as T[])
        req.onerror = () => reject(req.error)
      })
  )
}

export async function loadDataset(): Promise<Dataset> {
  const [tasks, examples, scores] = await Promise.all([
    getAll<Task>(STORES.tasks),
    getAll<Example>(STORES.examples),
    getAll<Score>(STORES.scores),
  ])
  return { tasks, examples, scores }
}

export async function saveTask(task: Task): Promise<void> {
  await run([STORES.tasks], "readwrite", (tx) => tx.objectStore(STORES.tasks).put(task))
}

/** Saves a batch of examples in one transaction. */
export async function saveExamples(examples: Example[]): Promise<void> {
  if (examples.length === 0) return
  await run([STORES.examples], "readwrite", (tx) => {
    const store = tx.objectStore(STORES.examples)
    for (const ex of examples) store.put(ex)
  })
}

export async function saveScore(score: Score): Promise<void> {
  await run([STORES.scores], "readwrite", (tx) => tx.objectStore(STORES.scores).put(score))
}

export async function deleteExample(id: string): Promise<void> {
  await run([STORES.examples, STORES.scores], "readwrite", (tx) => {
    tx.objectStore(STORES.examples).delete(id)
    const scoreStore = tx.objectStore(STORES.scores)
    const idx = scoreStore.index("exampleId")
    const req = idx.getAllKeys(id)
    req.onsuccess = () => {
      for (const key of req.result) scoreStore.delete(key)
    }
  })
}

/** Deletes a task and everything that belongs to it, in one transaction. */
export async function deleteTask(taskId: string, exampleIds: string[]): Promise<void> {
  await run([STORES.tasks, STORES.examples, STORES.scores], "readwrite", (tx) => {
    tx.objectStore(STORES.tasks).delete(taskId)
    const exStore = tx.objectStore(STORES.examples)
    const scoreStore = tx.objectStore(STORES.scores)
    for (const exId of exampleIds) {
      exStore.delete(exId)
      const req = scoreStore.index("exampleId").getAllKeys(exId)
      req.onsuccess = () => {
        for (const key of req.result) scoreStore.delete(key)
      }
    }
  })
}

/** Removes every record on this device. Used by "Delete all data". */
export async function clearAll(): Promise<void> {
  await run([STORES.tasks, STORES.examples, STORES.scores], "readwrite", (tx) => {
    tx.objectStore(STORES.tasks).clear()
    tx.objectStore(STORES.examples).clear()
    tx.objectStore(STORES.scores).clear()
  })
}
