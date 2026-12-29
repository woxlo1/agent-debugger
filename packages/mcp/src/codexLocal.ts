import { buildUsage, readRecord } from "../../ingest/src/adapters/common.js"
import type { AiUsage } from "../../shared/src/index.js"
import { readLocalUsage, type LocalUsageInput, type LocalUsageResult } from "./localUsage.js"

export const CODEX_LOCAL_OPT_IN_ENV = "AGENT_DEBUGGER_CODEX_LOCAL"

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
}

function normalizeSnapshot(record: unknown, traceId?: string): AiUsage | null {
  const event = readRecord(record)
  const payload = readRecord(event?.payload)
  if (event?.type !== "event_msg" || payload?.type !== "token_count") return null
  const usage = readRecord(readRecord(payload.info)?.total_token_usage)
  if (!usage) return null

  const {
    input_tokens: input,
    output_tokens: output,
    cached_input_tokens: cached = 0,
    reasoning_output_tokens: reasoning = 0,
    total_tokens: reportedTotal,
  } = usage
  if (!isCount(input) || !isCount(output) || !isCount(cached) || !isCount(reasoning)) return null
  const total = input + output
  if (!isCount(total) || cached > input || reasoning > output) return null
  if (reportedTotal !== undefined && reportedTotal !== total) return null

  return buildUsage({
    prefix: "codex",
    source: "codex_local",
    confidence: "reported",
    context: { traceId, consent: "granted" },
    buckets: {
      inputTokens: input - cached,
      cacheReadTokens: cached,
      outputTokens: output - reasoning,
      reasoningTokens: reasoning,
      totalTokens: total,
    },
  })
}

export function readCodexLocalUsage(input: LocalUsageInput): LocalUsageResult<"codex_local"> {
  const result = readLocalUsage(input, "codex_local", "Codex", CODEX_LOCAL_OPT_IN_ENV, (record) =>
    normalizeSnapshot(record, input.traceId),
  )
  // Codex token_count events repeat the running session totals, including on
  // rate-limit updates. Adding snapshots would charge the same turn repeatedly.
  result.entries = result.entries.slice(-1)
  result.warnings.push("Only the last valid cumulative usage snapshot from one rollout is returned")
  return result
}
