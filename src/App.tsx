import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Download, Moon, Sun, Trash2, Upload, ArrowLeft, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useTheme } from "@/components/theme-provider"
import { importExamples } from "@/lib/csv"
import { toJsonl } from "@/lib/jsonl"
import * as store from "@/lib/store"
import type { Dataset, Example, Score, ScoreValue, Task } from "@/lib/types"

const EMPTY: Dataset = { tasks: [], examples: [], scores: [] }

function newId(): string {
  return crypto.randomUUID()
}

function nowIso(): string {
  return new Date().toISOString()
}

function errorText(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong."
}

export function App() {
  return (
    <TooltipProvider>
      <AppShell />
      <Toaster />
    </TooltipProvider>
  )
}

function AppShell() {
  const { theme, setTheme } = useTheme()
  const [data, setData] = useState<Dataset>(EMPTY)
  const [loaded, setLoaded] = useState(false)
  const [taskId, setTaskId] = useState<string | null>(null)

  const refresh = async () => {
    try {
      setData(await store.loadDataset())
    } catch (err) {
      toast.error(`Could not read data on this device: ${errorText(err)}`)
    }
  }

  useEffect(() => {
    let cancelled = false
    store
      .loadDataset()
      .then((d) => {
        if (!cancelled) setData(d)
      })
      .catch((err) => toast.error(`Could not read data on this device: ${errorText(err)}`))
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const isDark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  const activeTask = taskId ? data.tasks.find((t) => t.id === taskId) ?? null : null

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => setTaskId(null)}
            className="text-left"
            aria-label="Go to all tasks"
          >
            <p className="text-sm font-semibold">Own Your Intelligence</p>
            <p className="text-xs text-muted-foreground">Your examples, on your device</p>
          </button>
          <Button
            variant="outline"
            size="icon"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
          >
            {isDark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {!loaded ? (
          <p className="text-sm text-muted-foreground">Loading your data…</p>
        ) : activeTask ? (
          <TaskView
            key={activeTask.id}
            task={activeTask}
            data={data}
            onBack={() => setTaskId(null)}
            onChanged={refresh}
            onDeleted={async () => {
              setTaskId(null)
              await refresh()
            }}
          />
        ) : (
          <TaskList
            data={data}
            onOpen={(id) => setTaskId(id)}
            onChanged={refresh}
          />
        )}

        <DataNotice onChanged={refresh} data={data} />
      </main>
    </div>
  )
}

function DataNotice({ data, onChanged }: { data: Dataset; onChanged: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Where your data lives</CardTitle>
        <CardDescription>
          Everything you enter is stored only in this browser on this device. Nothing is sent to a
          server. Export a JSONL file to keep a copy or use it elsewhere. Clearing your browser data
          will delete it, so export first.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2">
        {confirming ? (
          <>
            <p className="text-sm">
              Delete all {data.tasks.length} tasks and {data.examples.length} examples from this device?
              This cannot be undone.
            </p>
            <Button
              variant="destructive"
              size="sm"
              onClick={async () => {
                try {
                  await store.clearAll()
                  await onChanged()
                  toast.success("All data on this device was deleted.")
                } catch (err) {
                  toast.error(errorText(err))
                }
                setConfirming(false)
              }}
            >
              Yes, delete everything
            </Button>
            <Button variant="outline" size="sm" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>
            <Trash2 />
            Delete all data on this device
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

function TaskList({
  data,
  onOpen,
  onChanged,
}: {
  data: Dataset
  onOpen: (id: string) => void
  onChanged: () => Promise<void>
}) {
  const [creating, setCreating] = useState(false)
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const ex of data.examples) m.set(ex.taskId, (m.get(ex.taskId) ?? 0) + 1)
    return m
  }, [data.examples])

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Tasks</h1>
        {!creating && (
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus />
            New task
          </Button>
        )}
      </div>

      {creating && (
        <TaskForm
          onCancel={() => setCreating(false)}
          onSaved={async (id) => {
            setCreating(false)
            await onChanged()
            onOpen(id)
          }}
        />
      )}

      {data.tasks.length === 0 && !creating ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            No tasks yet. Create one for a repeated job, such as quotes, invoice replies or parent
            messages. Then add examples of how your team does it well.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {data.tasks.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onOpen(t.id)}
                className="w-full rounded-xl border bg-card p-4 text-left hover:bg-accent"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{t.name}</span>
                  <Badge variant="secondary">
                    {(counts.get(t.id) ?? 0) === 1 ? "1 example" : `${counts.get(t.id) ?? 0} examples`}
                  </Badge>
                </div>
                {t.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.description}</p>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function TaskForm({
  onCancel,
  onSaved,
}: {
  onCancel: () => void
  onSaved: (id: string) => Promise<void>
}) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [criteriaText, setCriteriaText] = useState("")
  const [busy, setBusy] = useState(false)

  const save = async () => {
    const criteria = criteriaText
      .split("\n")
      .map((c) => c.trim())
      .filter((c) => c !== "")
    if (name.trim() === "") {
      toast.error("Give the task a name.")
      return
    }
    if (criteria.length < 1 || criteria.length > 5) {
      toast.error("Add between 1 and 5 rubric criteria, one per line.")
      return
    }
    if (new Set(criteria).size !== criteria.length) {
      toast.error("Each rubric criterion must be different.")
      return
    }
    const task: Task = {
      id: newId(),
      name: name.trim(),
      description: description.trim(),
      criteria,
      createdAt: nowIso(),
    }
    setBusy(true)
    try {
      await store.saveTask(task)
      toast.success("Task saved.")
      await onSaved(task.id)
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">New task</CardTitle>
        <CardDescription>What does your team do again and again?</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="task-name">Name</Label>
          <Input
            id="task-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Fee quotes for parents"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="task-desc">What a good output looks like (optional)</Label>
          <Textarea
            id="task-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="task-criteria">Rubric: 1 to 5 checks, one per line</Label>
          <Textarea
            id="task-criteria"
            value={criteriaText}
            onChange={(e) => setCriteriaText(e.target.value)}
            rows={4}
            placeholder={"Uses the parent's name\nStates the fee correctly"}
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={save} disabled={busy}>
            Save task
          </Button>
          <Button variant="outline" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function TaskView({
  task,
  data,
  onBack,
  onChanged,
  onDeleted,
}: {
  task: Task
  data: Dataset
  onBack: () => void
  onChanged: () => Promise<void>
  onDeleted: () => Promise<void>
}) {
  const examples = useMemo(
    () =>
      data.examples
        .filter((e) => e.taskId === task.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [data.examples, task.id]
  )

  const exportJsonl = () => {
    const taskData: Dataset = {
      tasks: [task],
      examples,
      scores: data.scores.filter((s) => examples.some((e) => e.id === s.exampleId)),
    }
    const text = toJsonl(taskData)
    if (text === "") {
      toast.error("Add at least one example before exporting.")
      return
    }
    const blob = new Blob([text], { type: "application/x-ndjson" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${task.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.jsonl`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${examples.length} examples.`)
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft />
          All tasks
        </Button>
        <Button variant="outline" size="sm" onClick={exportJsonl}>
          <Download />
          Export JSONL
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{task.name}</CardTitle>
          {task.description && <CardDescription>{task.description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Rubric</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {task.criteria.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <AddExamples
        task={task}
        onChanged={onChanged}
      />

      <h2 className="text-base font-semibold">Examples ({examples.length})</h2>
      {examples.length === 0 ? (
        <p className="text-sm text-muted-foreground">No examples yet. Add one above or import a CSV.</p>
      ) : (
        <ul className="space-y-3">
          {examples.map((ex) => (
            <ExampleCard
              key={ex.id}
              example={ex}
              criteria={task.criteria}
              scores={data.scores.filter((s) => s.exampleId === ex.id)}
              onChanged={onChanged}
            />
          ))}
        </ul>
      )}

      <DeleteTask
        task={task}
        exampleIds={examples.map((e) => e.id)}
        onDeleted={onDeleted}
      />
    </>
  )
}

function AddExamples({ task, onChanged }: { task: Task; onChanged: () => Promise<void> }) {
  const [input, setInput] = useState("")
  const [output, setOutput] = useState("")
  const [busy, setBusy] = useState(false)

  const add = async () => {
    if (input.trim() === "" || output.trim() === "") {
      toast.error("Fill in both the input and the approved output.")
      return
    }
    setBusy(true)
    try {
      await store.saveExamples([
        { id: newId(), taskId: task.id, input: input.trim(), output: output.trim(), createdAt: nowIso() },
      ])
      setInput("")
      setOutput("")
      await onChanged()
      toast.success("Example added.")
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const importCsv = async (file: File) => {
    setBusy(true)
    try {
      const text = await file.text()
      const { examples, skipped } = importExamples(text, task.id, newId, nowIso())
      if (examples.length === 0) {
        toast.error("No rows with an input or output to import.")
        return
      }
      await store.saveExamples(examples)
      await onChanged()
      toast.success(
        `Imported ${examples.length} examples${skipped ? `, skipped ${skipped} empty rows` : ""}.`
      )
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add an example</CardTitle>
        <CardDescription>Paste a real request and the reply your team approved.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="ex-input">Input</Label>
          <Textarea id="ex-input" rows={3} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ex-output">Approved output</Label>
          <Textarea id="ex-output" rows={4} value={output} onChange={(e) => setOutput(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={add} disabled={busy}>
            Add example
          </Button>
          <label
            className={buttonVariants({ variant: "outline" }) + " cursor-pointer"}
          >
            <Upload />
            Import CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0]
                e.target.value = ""
                if (f) void importCsv(f)
              }}
            />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">
          CSV needs a header row with &quot;input&quot; and &quot;output&quot; columns.
        </p>
      </CardContent>
    </Card>
  )
}

function ExampleCard({
  example,
  criteria,
  scores,
  onChanged,
}: {
  example: Example
  criteria: string[]
  scores: Score[]
  onChanged: () => Promise<void>
}) {
  const [scoring, setScoring] = useState(false)
  const scoreFor = (c: string) => scores.find((s) => s.criterion === c)
  const scored = criteria.filter((c) => scoreFor(c)).length
  const total = criteria.reduce((sum, c) => sum + (scoreFor(c)?.value ?? 0), 0)
  const max = criteria.length * 2

  const setValue = async (criterion: string, value: ScoreValue) => {
    const existing = scoreFor(criterion)
    try {
      await store.saveScore({
        id: `${example.id}::${criterion}`,
        exampleId: example.id,
        criterion,
        value,
        note: existing?.note ?? "",
      })
      await onChanged()
    } catch (err) {
      toast.error(errorText(err))
    }
  }

  const setNote = async (criterion: string, note: string) => {
    const existing = scoreFor(criterion)
    if (!existing) return
    try {
      await store.saveScore({ ...existing, note })
      await onChanged()
    } catch (err) {
      toast.error(errorText(err))
    }
  }

  const remove = async () => {
    try {
      await store.deleteExample(example.id)
      await onChanged()
      toast.success("Example deleted.")
    } catch (err) {
      toast.error(errorText(err))
    }
  }

  return (
    <li className="rounded-xl border bg-card p-4 text-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Input</p>
      <p className="mt-1 whitespace-pre-wrap">{example.input}</p>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">Approved output</p>
      <p className="mt-1 whitespace-pre-wrap">{example.output}</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Badge variant={scored === criteria.length ? "default" : "outline"}>
          {scored === 0 ? "Not scored" : `Score ${total}/${max}`}
        </Badge>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setScoring((v) => !v)}>
            {scoring ? "Hide scoring" : "Score against rubric"}
          </Button>
          <Button variant="ghost" size="sm" onClick={remove} aria-label="Delete example">
            <Trash2 />
          </Button>
        </div>
      </div>

      {scoring && (
        <div className="mt-3 space-y-3 border-t pt-3">
          <p className="text-xs text-muted-foreground">0 = missing, 1 = partly, 2 = fully meets the check.</p>
          {criteria.map((c) => {
            const s = scoreFor(c)
            return (
              <div key={c} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm">{c}</span>
                  <div className="flex gap-1" role="group" aria-label={c}>
                    {([0, 1, 2] as ScoreValue[]).map((v) => (
                      <Button
                        key={v}
                        size="sm"
                        variant={s?.value === v ? "default" : "outline"}
                        aria-pressed={s?.value === v}
                        onClick={() => void setValue(c, v)}
                        className="min-w-10"
                      >
                        {v}
                      </Button>
                    ))}
                  </div>
                </div>
                {s && (
                  <Input
                    aria-label={`Note for ${c}`}
                    placeholder="Optional note"
                    defaultValue={s.note}
                    onBlur={(e) => {
                      if (e.target.value !== s.note) void setNote(c, e.target.value)
                    }}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </li>
  )
}

function DeleteTask({
  task,
  exampleIds,
  onDeleted,
}: {
  task: Task
  exampleIds: string[]
  onDeleted: () => Promise<void>
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="pt-2">
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>Delete &quot;{task.name}&quot; and its {exampleIds.length} examples?</span>
          <Button
            variant="destructive"
            size="sm"
            onClick={async () => {
              try {
                await store.deleteTask(task.id, exampleIds)
                toast.success("Task deleted.")
                await onDeleted()
              } catch (err) {
                toast.error(errorText(err))
              }
            }}
          >
            Delete task
          </Button>
          <Button variant="outline" size="sm" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
          <Trash2 />
          Delete this task
        </Button>
      )}
    </div>
  )
}
