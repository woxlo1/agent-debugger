# Compatibility boundaries

For entry points, configuration and registration steps, see the [agent registry](agent-registry.md).

| Surface | Current coverage | Verification |
| --- | --- | --- |
| Node.js | CI targets 20 and 22 | Check the matrix in `.github/workflows/ci.yml` and the run for the intended commit |
| Trace files | JSON and NDJSON normalized to the v2 event model | Server importer and fixture tests |
| OpenTelemetry GenAI and OpenInference | Usage attributes supplied by the caller | Usage ledger tests and [field mapping](AI_SOURCE_MATRIX.md) |
| Claude Code | Opt-in local transcript counts via MCP | [Consent and path restrictions](MCP_CLAUDE_LOCAL.md) and MCP tests |
| Codex | Last valid cumulative token snapshot in one local rollout | [Synthetic example](MCP_CODEX_LOCAL.md) and MCP tests for duplicate counts, redaction and truncation |
| SDK and CLI | Built artifacts from the SDK and server workspaces | Publish-build and pipe tests in `npm run verify` |

Test Windows, Linux and macOS separately before promising parity. Include path separators, spaces in filenames, line endings, loopback binding and process shutdown. For schema changes, retain an old fixture and compare event IDs, ordering, redaction and Cause Package evidence after round-trip import.
