import { Buffer } from "node:buffer"
import fs from "node:fs"
import path from "node:path"
import { createRedactor } from "../../privacy/src/index.js"
import type { AiUsage, RedactionReceipt } from "../../shared/src/index.js"

export const LOCAL_MAX_BYTES = 10 * 1024 * 1024

export type LocalUsageInput = {
  /** Absolute path to a local JSONL transcript export. */
  path: string
  /** Absolute directories the caller explicitly allows this run to read. */
  allowedRoots: string[]
  /** Must be true. There is no default consent. */
  consentGranted: boolean
  /** Must be true. Confirms the caller understands the scope. */
  acknowledgedScope: boolean
  /** Optional trace id to attach to every normalized entry. */
  traceId?: string
  /** Hard cap on parsed records. Default: 500. */
  maxRecords?: number
}

export type LocalUsageResult<T extends AiUsage["source"]> = {
  source: T
  entries: AiUsage[]
  redactionReceipt: RedactionReceipt
  recordsRead: number
  recordsWithUsage: number
  skippedRecords: number
  warnings: string[]
}

function isWithin(root: string, target: string): boolean {
  const relative = path.relative(root, target)
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative))
}

// Split on LF bytes so a UTF-8 character can span consecutive reads.
function* transcriptLines(file: string): Generator<string> {
  const fd = fs.openSync(file, "r")
  try {
    const chunk = Buffer.allocUnsafe(64 * 1024)
    const fragments: Buffer[] = []
    let total = 0
    while (true) {
      const count = fs.readSync(fd, chunk, 0, chunk.length, null)
      if (count === 0) break
      total += count
      if (total > LOCAL_MAX_BYTES) {
        throw new Error("The requested transcript exceeds the 10 MB local read limit")
      }
      const bytes = chunk.subarray(0, count)
      let start = 0
      for (let end = bytes.indexOf(10); end !== -1; end = bytes.indexOf(10, start)) {
        const tail = bytes.subarray(start, end)
        yield fragments.length ? Buffer.concat([...fragments, tail]).toString() : tail.toString()
        fragments.length = 0
        start = end + 1
      }
      if (start < count) fragments.push(Buffer.from(bytes.subarray(start)))
    }
    if (fragments.length) yield Buffer.concat(fragments).toString()
  } finally {
    fs.closeSync(fd)
  }
}

/** Shared consent, file containment and bounded JSONL decoding for local adapters. */
export function readLocalUsage<T extends AiUsage["source"]>(
  input: LocalUsageInput,
  source: T,
  provider: string,
  optInEnv: string,
  normalize: (value: unknown) => AiUsage | null,
): LocalUsageResult<T> {
  if (process.env[optInEnv] !== "enabled") {
    throw new Error(
      `${provider} local reading is disabled. Set ${optInEnv}=enabled for this local process.`,
    )
  }
  if (input.consentGranted !== true || input.acknowledgedScope !== true) {
    throw new Error(
      `Explicit consentGranted and acknowledgedScope are required for ${provider} local usage`,
    )
  }
  if (!Array.isArray(input.allowedRoots) || input.allowedRoots.length === 0) {
    throw new Error("At least one absolute allowedRoots entry is required")
  }
  if (!path.isAbsolute(input.path)) {
    throw new Error("The requested path must be an absolute path")
  }
  if (!input.path.endsWith(".jsonl")) {
    throw new Error("Only local .jsonl transcript exports can be read")
  }

  try {
    return loadTranscript(input, source, normalize)
  } catch (error) {
    // Node filesystem errors include the local path in their message.
    if (error instanceof Error && "code" in error) throw new Error("Unable to read local transcript")
    throw error
  }
}

function loadTranscript<T extends AiUsage["source"]>(
  input: LocalUsageInput,
  source: T,
  normalize: (value: unknown) => AiUsage | null,
): LocalUsageResult<T> {
  // Check the requested and resolved paths under the same root to catch symlink escapes.
  const target = path.resolve(input.path)
  if (!fs.existsSync(target)) {
    throw new Error("The requested transcript path does not exist")
  }

  const roots: string[] = []
  for (const root of input.allowedRoots) {
    if (!path.isAbsolute(root)) {
      throw new Error("allowedRoots entries must be absolute paths")
    }
    const resolvedRoot = path.resolve(root)
    if (!fs.existsSync(resolvedRoot) || !fs.statSync(resolvedRoot).isDirectory()) {
      throw new Error("allowedRoots entries must be existing directories")
    }
    roots.push(fs.realpathSync(resolvedRoot))
  }

  const realTarget = fs.realpathSync(target)
  if (!realTarget.endsWith(".jsonl")) {
    throw new Error("Only local .jsonl transcript exports can be read")
  }
  if (
    !roots.some((root) => isWithin(root, target) && isWithin(root, realTarget))
  ) {
    throw new Error("The requested path is outside the explicit allowedRoots")
  }

  const stats = fs.statSync(realTarget)
  if (!stats.isFile()) throw new Error("The requested path is not a file")
  if (stats.size > LOCAL_MAX_BYTES) {
    throw new Error("The requested transcript exceeds the 10 MB local read limit")
  }

  const maxRecords =
    typeof input.maxRecords === "number" && Number.isInteger(input.maxRecords) && input.maxRecords > 0
      ? Math.min(input.maxRecords, 5000)
      : 500

  const redactor = createRedactor("strict")
  const entries: AiUsage[] = []
  let recordsRead = 0
  let recordsWithUsage = 0
  let skippedRecords = 0
  let truncated = false

  for (const line of transcriptLines(realTarget)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    if (recordsRead >= maxRecords) {
      truncated = true
      skippedRecords += 1
      continue
    }
    recordsRead += 1

    let parsed: unknown
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      skippedRecords += 1
      continue
    }

    // Redaction happens before normalization. Only allowlisted numeric usage
    // fields and model/request identifiers reach the ledger.
    const redacted = redactor.redact(parsed)
    const usage = normalize(redacted)
    if (!usage) {
      skippedRecords += 1
      continue
    }
    recordsWithUsage += 1
    entries.push(usage)
  }

  const redactionReceipt = redactor.receipt()
  // Imported field names can themselves include sensitive text.
  redactionReceipt.skippedFields = redactionReceipt.skippedFields.map(() => "[REDACTED]")
  const warnings = [
    "Transcript text was redacted before token fields were read",
    "No transcript text, file path, or raw payload is returned by this adapter",
  ]
  if (truncated) {
    warnings.push("Record limit reached. Usage covers only the parsed prefix.")
  }
  const sanitized = entries.map((entry) => ({ ...entry, redaction: redactionReceipt }))

  return {
    source,
    entries: sanitized,
    redactionReceipt,
    recordsRead,
    recordsWithUsage,
    skippedRecords,
    warnings,
  }
}
