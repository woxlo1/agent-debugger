import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

type RpcResponse = {
  id?: number | string | null
  result?: Record<string, any>
  error?: { code: number; message: string }
}

async function runMcp(
  requests: Array<Record<string, unknown>>,
  env: Record<string, string>,
): Promise<RpcResponse[]> {
  const child = spawn(
    process.execPath,
    ["--import", "tsx", "packages/mcp/src/index.ts"],
    {
      cwd: process.cwd(),
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    },
  )
  let output = ""
  let stderr = ""
  child.stdout.setEncoding("utf8")
  child.stdout.on("data", (chunk: string) => {
    output += chunk
  })
  child.stderr.setEncoding("utf8")
  child.stderr.on("data", (chunk: string) => {
    stderr += chunk
  })

  const closed = new Promise<void>((resolve, reject) => {
    child.on("error", reject)
    child.on("close", () => resolve())
  })
  child.stdin.end(`${requests.map((request) => JSON.stringify(request)).join("\n")}\n`)
  await closed

  if (stderr.length > 0) throw new Error(`MCP server wrote to stderr: ${stderr}`)
  return output
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line) as RpcResponse)
}

async function testCodex(temp: string, storePath: string) {
  const file = path.join(temp, "rollout.jsonl")
  function snapshot(input: number, cached: number, output: number, reasoning: number) {
    return JSON.stringify({
      type: "event_msg",
      payload: {
        type: "token_count",
        info: {
          total_token_usage: {
            input_tokens: input,
            cached_input_tokens: cached,
            output_tokens: output,
            reasoning_output_tokens: reasoning,
            total_tokens: input + output,
          },
          last_token_usage: { input_tokens: 1, output_tokens: 1 },
        },
      },
    })
  }

  const privateText = "synthetic-user@example.com"
  const records = [
    JSON.stringify({ type: "session_meta", payload: { cwd: temp, [privateText + "_password"]: "hidden" } }),
    snapshot(4, 1, 2, 0),
    JSON.stringify({ type: "response_item", payload: { output: privateText } }),
    "{bad JSON",
    snapshot(20, 12, 9, 2),
    snapshot(20, 12, 9, 2),
    snapshot(1, 2, 3, 0),
    snapshot(-1, 0, 3, 0),
    snapshot(1.5, 0, 3, 0),
    snapshot(1, 0, 1, 2),
  ]
  writeFileSync(file, records.join("\r\n"))
  const args = {
    path: file,
    allowedRoots: [temp],
    consentGranted: true,
    acknowledgedScope: true,
    traceId: "trace-one",
  }
  function request(id: number, overrides: Record<string, unknown> = {}) {
    return {
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: { name: "read_codex_local_usage", arguments: { ...args, ...overrides } },
    }
  }

  const [disabled] = await runMcp([request(1)], {
    AGENT_DEBUGGER_STORE: storePath,
    AGENT_DEBUGGER_CODEX_LOCAL: "disabled",
    AGENT_DEBUGGER_CLAUDE_LOCAL: "enabled",
  })
  assert.equal(disabled.result!.isError, true)
  assert.match(disabled.result!.content[0].text, /disabled/)

  const [read, limited, denied, unacknowledged, outside, bypass] = await runMcp([
    request(1),
    request(2, { maxRecords: 2 }),
    request(3, { consentGranted: false }),
    request(4, { acknowledgedScope: false }),
    request(5, { allowedRoots: [path.dirname(process.execPath)] }),
    {
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "record_usage", arguments: { source: "codex_local", payload: {} } },
    },
  ], { AGENT_DEBUGGER_STORE: storePath, AGENT_DEBUGGER_CODEX_LOCAL: "enabled" })
  assert.equal(read.result!.isError, false)
  const response = read.result!.content[0].text
  assert.ok(!response.includes(privateText))
  assert.ok(!response.includes("rollout.jsonl"))
  assert.ok(!response.includes(JSON.stringify(temp).slice(1, -1)))
  const usage = JSON.parse(response)
  assert.equal(usage.recordsRead, records.length)
  assert.equal(usage.recordsWithUsage, 3)
  assert.equal(usage.skippedRecords, records.length - 3)
  assert.equal(usage.entries.length, 1)
  const entry = usage.entries[0]
  assert.equal(entry.source, "codex_local")
  assert.equal(entry.traceId, "trace-one")
  assert.equal(entry.consent, "granted")
  assert.equal(entry.confidence, "reported")
  assert.equal(entry.inputTokens, 8)
  assert.equal(entry.cacheReadTokens, 12)
  assert.equal(entry.outputTokens, 7)
  assert.equal(entry.reasoningTokens, 2)
  assert.equal(entry.totalTokens, 29)
  assert.equal(entry.redaction.rawValuesStored, false)
  assert.ok(entry.redaction.findings.some((item: { detector: string }) => item.detector === "email"))
  const prefix = JSON.parse(limited.result!.content[0].text)
  assert.equal(prefix.entries[0].totalTokens, 6)
  assert.ok(prefix.warnings.some((warning: string) => warning.includes("Record limit")))
  for (const rejected of [denied, unacknowledged, outside, bypass]) {
    assert.equal(rejected.result!.isError, true)
  }
}

async function run() {
  const temp = mkdtempSync(path.join(os.tmpdir(), "ad-mcp-test-"))
  const storePath = path.join(temp, "events.ndjson")
  const events = [
    {
      schemaVersion: 2,
      id: "mcp-a-1",
      traceId: "mcp-trace-a",
      type: "tool",
      name: "charge",
      status: "error",
      input: { apiKey: "sk-should-not-leak" },
      output: { success: false, error: "declined" },
      timestamp: 1,
      source: { path: "src/payments.ts", line: 10 },
    },
    {
      schemaVersion: 2,
      id: "mcp-a-2",
      traceId: "mcp-trace-a",
      type: "reasoning",
      name: "think",
      timestamp: 2,
    },
    {
      schemaVersion: 2,
      id: "mcp-b-1",
      traceId: "mcp-trace-b",
      type: "tool",
      name: "lookup",
      status: "ok",
      output: { ok: true },
      timestamp: 3,
    },
  ]
  writeFileSync(
    storePath,
    `${events.map((event) => JSON.stringify(event)).join("\n")}\n`,
    "utf8",
  )

  try {
    const responses = await runMcp(
      [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
        { jsonrpc: "2.0", id: 2, method: "tools/list" },
        {
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: { name: "analyze_trace", arguments: { traceId: "mcp-trace-a" } },
        },
        {
          jsonrpc: "2.0",
          id: 4,
          method: "tools/call",
          params: {
            name: "compare_traces",
            arguments: { traceIdA: "mcp-trace-a", traceIdB: "mcp-trace-b" },
          },
        },
        {
          jsonrpc: "2.0",
          id: 5,
          method: "tools/call",
          params: { name: "get_cause_package", arguments: { traceId: "mcp-trace-a" } },
        },
        { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "does_not_exist" } },
        { jsonrpc: "2.0", id: 7, method: "unknown/method" },
        { jsonrpc: "2.0", method: "notifications/initialized" },
        { jsonrpc: "2.0", method: "unknown/method" },
        { jsonrpc: "2.0", id: null, method: "unknown/method" },
      ],
      {
        AGENT_DEBUGGER_STORE: storePath,
        AGENT_DEBUGGER_CLAUDE_LOCAL: "disabled",
      },
    )

    const byId = new Map(responses.map((response) => [response.id, response]))
    assert.equal(responses.length, 8)
    assert.equal(byId.size, 8)

    const init = byId.get(1)!.result!
    assert.equal(init.protocolVersion, "2025-06-18")
    assert.equal(init.serverInfo.name, "agent-debugger-mcp")
    assert.equal(init.capabilities.tools.listChanged, false)

    const names = byId.get(2)!.result!.tools.map((tool: { name: string }) => tool.name)
    assert.ok(names.includes("analyze_trace"))
    assert.ok(names.includes("get_cause_package"))
    assert.ok(names.includes("read_claude_local_usage"))
    assert.ok(names.includes("read_codex_local_usage"))

    const analysisText = byId.get(3)!.result!.content[0].text
    const analysis = JSON.parse(analysisText)
    assert.equal(analysis.traceId, "mcp-trace-a")
    assert.ok(analysis.observed.some((item: { kind: string }) => item.kind === "status_error"))
    assert.equal(analysisText.includes("sk-should-not-leak"), false)

    const comparisonText = byId.get(4)!.result!.content[0].text
    assert.equal(JSON.parse(comparisonText).kind, "case-comparison")

    const packageText = byId.get(5)!.result!.content[0].text
    const packageValue = JSON.parse(packageText)
    assert.equal(packageValue.kind, "cause-package")
    assert.equal(packageValue.fingerprint.length, 64)
    assert.equal(packageText.includes("sk-should-not-leak"), false)

    assert.equal(byId.get(6)!.result!.isError, true)
    assert.equal(byId.get(7)!.error?.code, -32601)
    assert.equal(byId.get(null)!.error?.code, -32601)
    assert.equal(responses.some((response) => response.id === undefined), false)

    await testCodex(temp, storePath)
    console.log("mcp protocol tests ok")
  } finally {
    rmSync(temp, { force: true, recursive: true })
  }
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
