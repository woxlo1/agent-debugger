import type { AgentEvent } from "./types"

export function replayTarget(events: AgentEvent[], index: number, key: string): number | undefined {
  const current = events[index]
  if (!current) return undefined
  switch (key) {
    case "Home": return 0
    case "End": return events.length - 1
    case "ArrowUp": return Math.max(0, index - 1)
    case "ArrowDown": return Math.min(events.length - 1, index + 1)
    case "ArrowLeft":
    case "ArrowRight": {
      const related = events.findIndex((event) =>
        event.traceId === current.traceId && event.id !== current.id &&
        (key === "ArrowLeft" ? event.id === current.parentId : event.parentId === current.id),
      )
      return related < 0 ? index : related
    }
    default: return undefined
  }
}
