# Debug target registry

Use this directory to find an agent to replay or inspect and the adapter that reads its data. The [compatibility matrix](compatibility.md) tracks tested formats, platform coverage and verification evidence.

## Registered targets

### Example checkout agent

- Name: `agent-debugger-example-agent`
- Description: Emits a synthetic failed checkout trace through the local SDK.
- Version: See the [workspace manifest](../packages/example-agent/package.json).
- Runtime: Node.js, tsx and the workspace SDK.
- Entry point: Run `npm run demo` from the repository root with the local server running. See [run.ts](../packages/example-agent/run.ts).
- Configuration: The SDK defaults to `http://127.0.0.1:4317`. It reads `AGENT_DEBUGGER_URL` and `AGENT_DEBUGGER_TOKEN` when configured.
- Notes: Verify the destination before sending a trace. The demo sets its own trace ID.

### Codex

- Name: `codex_local`
- Description: Reads cumulative token counts from one explicitly selected local rollout.
- Runtime: Node.js with the repository MCP server.
- Entry point: Start `npm run mcp` and call [read_codex_local_usage](../packages/mcp/src/codexLocal.ts).
- Configuration: Set `AGENT_DEBUGGER_CODEX_LOCAL=enabled` for this process. Supply an absolute JSONL path, narrow allowed roots and explicit consent on each call.
- Notes: No automatic discovery or upload. Use [synthetic rollouts](MCP_CODEX_LOCAL.md) in tests.

### Claude Code

- Name: `claude_code_local`
- Description: Reads usage counters from an explicitly selected transcript.
- Runtime: Node.js with the repository MCP server.
- Entry point: Start `npm run mcp` and call [read_claude_local_usage](../packages/mcp/src/claudeLocal.ts).
- Configuration: Set `AGENT_DEBUGGER_CLAUDE_LOCAL=enabled` for this process. Supply the [required scope and consent arguments](MCP_CLAUDE_LOCAL.md).
- Notes: Enabling this reader grants no access to Codex rollouts through the Codex reader.

## Register a target

1. Add an entry above with a unique name, a short description, runtime and dependencies, a repository entry point or runnable command, configuration keys and any limitations. Include a version when known, preferably in SemVer format.
2. Add a target-specific README if setup or troubleshooting needs more space. Link it here. Record supported versions and verification evidence in the [compatibility matrix](compatibility.md).
3. Describe configuration changes, affected callers and behavioral impact in the PR. Include a synthetic test and document external services, licensing terms, data transfers and how to opt in.

Keep credentials out of entries, fixtures, logs and PRs. Use GitHub Actions secrets for CI credentials when needed. Use trusted publishing for npm.

### Illustrative entry

This fictional agent demonstrates the format. The path is a placeholder.

- Name: `sample-agent`
- Description: Calls an external API for testing.
- Version: `0.1.0`
- Runtime: Node.js 18
- Entry point: `packages/agents/sample/src/index.ts`
- Configuration: `API_KEY`, `AGENT_MODE=debug`
- Notes: Use a synthetic endpoint for tests. Keep the API key private.
