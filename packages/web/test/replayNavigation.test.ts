import assert from "node:assert/strict"
import { replayTarget } from "../src/replayNavigation"
import type { AgentEvent } from "../src/types"

const base = { schemaVersion: 2, traceId: "local", timestamp: 1, type: "tool", name: "test" } as const
const events: AgentEvent[] = [
  { ...base, id: "root" },
  { ...base, id: "foreign", traceId: "other", parentId: "root" },
  { ...base, id: "child", parentId: "root" },
  { ...base, id: "sibling", parentId: "root" },
  { ...base, id: "orphan", parentId: "missing" },
  { ...base, id: "cycle", parentId: "cycle" },
]
assert.equal(replayTarget(events, 0, "ArrowRight"), 2)
assert.equal(replayTarget(events, 2, "ArrowLeft"), 0)
assert.equal(replayTarget(events, 1, "ArrowLeft"), 1)
assert.equal(replayTarget(events, 3, "ArrowUp"), 2)
assert.equal(replayTarget(events, 2, "ArrowDown"), 3)
assert.equal(replayTarget(events, 4, "ArrowLeft"), 4)
assert.equal(replayTarget(events, 5, "ArrowRight"), 5)
assert.equal(replayTarget(events, 3, "Home"), 0)
assert.equal(replayTarget(events, 3, "End"), 5)
assert.equal(replayTarget(events, 5, "ArrowDown"), 5)
assert.equal(replayTarget(events, 0, "Tab"), undefined)
assert.equal(replayTarget([], 0, "ArrowDown"), undefined)
