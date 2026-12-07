import { describe, expect, it } from "vitest"

import { buildRecords, toJsonl } from "./jsonl"
import { importExamples, parseCsv } from "./csv"
import type { Dataset } from "./types"

const task = {
  id: "t1",
  name: "Fee quotes",
  description: "Quote school fees to parents",
  criteria: ["Uses parent name", "States fee correctly"],
  createdAt: "2026-12-07T00:00:00.000Z",
}

const dataset: Dataset = {
  tasks: [task],
  examples: [
    {
      id: "e1",
      taskId: "t1",
      input: "What is the fee for Form 2?",
      output: "Dear Mrs Moyo, Form 2 fees are $120 per term.",
      createdAt: "2026-12-07T00:00:00.000Z",
    },
    {
      id: "e2",
      taskId: "t1",
      input: "Is there a discount?",
      output: "Yes, siblings get 10% off.",
      createdAt: "2026-12-07T00:00:00.000Z",
    },
  ],
  scores: [
    { id: "e1::Uses parent name", exampleId: "e1", criterion: "Uses parent name", value: 2, note: "" },
    { id: "e1::States fee correctly", exampleId: "e1", criterion: "States fee correctly", value: 1, note: "check currency" },
  ],
}

describe("toJsonl", () => {
  it("writes one valid JSON object per line, newline-terminated", () => {
    const out = toJsonl(dataset)
    const lines = out.split("\n")
    expect(lines[lines.length - 1]).toBe("")
    const records = lines.slice(0, -1).map((l) => JSON.parse(l))
    expect(records).toHaveLength(2)
    expect(records[0].task).toBe("Fee quotes")
    expect(records[0].rubric).toEqual(["Uses parent name", "States fee correctly"])
  })

  it("keys scores by criterion name and leaves unscored criteria out", () => {
    const [first, second] = buildRecords(dataset)
    expect(first.scores).toEqual({ "Uses parent name": 2, "States fee correctly": 1 })
    expect(first.notes).toEqual({ "States fee correctly": "check currency" })
    expect(second.scores).toEqual({})
    expect(second.notes).toEqual({})
  })

  it("skips examples whose task was deleted", () => {
    const orphaned: Dataset = {
      ...dataset,
      tasks: [],
    }
    expect(buildRecords(orphaned)).toHaveLength(0)
    expect(toJsonl(orphaned)).toBe("")
  })

  it("keeps text with quotes, commas and newlines intact", () => {
    const tricky: Dataset = {
      tasks: [task],
      examples: [
        {
          id: "x",
          taskId: "t1",
          input: 'He said "hi", then left',
          output: "line one\nline two",
          createdAt: "2026-12-07T00:00:00.000Z",
        },
      ],
      scores: [],
    }
    const [record] = toJsonl(tricky).trim().split("\n").map((l) => JSON.parse(l))
    expect(record.input).toBe('He said "hi", then left')
    expect(record.output).toBe("line one\nline two")
  })
})

describe("parseCsv", () => {
  it("parses quoted fields with commas, quotes and line breaks", () => {
    const rows = parseCsv('input,output\r\n"a, b","say ""yes"""\n"multi\nline",ok\n')
    expect(rows).toEqual([
      ["input", "output"],
      ["a, b", 'say "yes"'],
      ["multi\nline", "ok"],
    ])
  })

  it("strips a UTF-8 BOM and drops blank lines", () => {
    const rows = parseCsv("﻿input,output\n\nq,a\n\n")
    expect(rows).toEqual([
      ["input", "output"],
      ["q", "a"],
    ])
  })

  it("throws on an unclosed quote", () => {
    expect(() => parseCsv('input,output\n"oops,x')).toThrow(/unclosed quote/)
  })
})

describe("importExamples", () => {
  let n = 0
  const makeId = () => `id-${++n}`
  const now = "2026-12-07T00:00:00.000Z"

  it("reads input and output columns regardless of order and case", () => {
    const { examples, skipped } = importExamples(
      "Output,Notes,INPUT\nReply A,x,Question A\nReply B,y,Question B\n",
      "t1",
      makeId,
      now
    )
    expect(skipped).toBe(0)
    expect(examples.map((e) => [e.input, e.output])).toEqual([
      ["Question A", "Reply A"],
      ["Question B", "Reply B"],
    ])
    expect(examples[0].taskId).toBe("t1")
  })

  it("counts and skips rows where both fields are empty", () => {
    const { examples, skipped } = importExamples("input,output\n,\nq,a\n", "t1", makeId, now)
    expect(examples).toHaveLength(1)
    expect(skipped).toBe(1)
  })

  it("rejects a file without input and output headers", () => {
    expect(() => importExamples("question,answer\nq,a\n", "t1", makeId, now)).toThrow(
      /"input" and "output"/
    )
  })

  it("rejects an empty file", () => {
    expect(() => importExamples("", "t1", makeId, now)).toThrow(/empty/)
  })
})
