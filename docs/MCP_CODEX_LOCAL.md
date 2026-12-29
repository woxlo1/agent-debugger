# Read local Codex usage

Set `AGENT_DEBUGGER_CODEX_LOCAL=enabled` only for the trusted local MCP process. Start it with `npm run mcp`. Select a single exported rollout and supply a narrow directory you control. The caller chooses the roots, so only grant the tool to a client you trust.

Example MCP tool call arguments for `read_codex_local_usage`

```json
{
  "path": "/tmp/example/rollout.jsonl",
  "allowedRoots": ["/tmp/example"],
  "consentGranted": true,
  "acknowledgedScope": true,
  "maxRecords": 500
}
```

Use absolute paths on the host. For a synthetic test, save this single line in the example file.

```json
{"type":"event_msg","payload":{"type":"token_count","info":{"total_token_usage":{"input_tokens":12,"cached_input_tokens":4,"output_tokens":6,"reasoning_output_tokens":2,"total_tokens":18}}}}
```

Expect 18 tokens including 4 cached and 2 reasoning tokens. The reader returns the last valid cumulative snapshot within the parsed prefix. A warning indicates truncation. The maximum is 5,000 nonblank records and 10 MiB. Keep one session per file. There is no automatic discovery, persistence or upload. Remove the environment variable and restart to disable access.
