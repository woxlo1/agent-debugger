import { normalizeClaudeCodeUsage } from "../../ingest/src/adapters/index.js"
import { LOCAL_MAX_BYTES, readLocalUsage, type LocalUsageInput, type LocalUsageResult } from "./localUsage.js"

export const CLAUDE_LOCAL_OPT_IN_ENV = "AGENT_DEBUGGER_CLAUDE_LOCAL"
export const CLAUDE_LOCAL_MAX_BYTES = LOCAL_MAX_BYTES
export type ReadClaudeLocalUsageInput = LocalUsageInput
export type ClaudeLocalUsageResult = LocalUsageResult<"claude_code_local">

export function readClaudeLocalUsage(input: ReadClaudeLocalUsageInput): ClaudeLocalUsageResult {
  return readLocalUsage(input, "claude_code_local", "Claude", CLAUDE_LOCAL_OPT_IN_ENV, (record) =>
    normalizeClaudeCodeUsage(record, { traceId: input.traceId, consent: "granted" }),
  )
}
