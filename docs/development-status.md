# Development status

## Baseline audit

The checkout was on `main` tracking `origin/main`. The root lockfile covers four npm workspaces. The typecheck also covers shared, privacy, ingest, usage, artifact, cases and MCP code. The root manifest is private. Check registry versions separately for each publishable workspace.

| Status | Scope | Evidence or completion condition |
| --- | --- | --- |
| Implemented and verified | Synthetic import, analysis and export in a previous run | [Recorded measurements](PERFORMANCE.md) for 10,000 events, including a failed startup target |
| Implemented but unverified | CLI, SDK, API, browser replay, desktop launcher, MCP, case comparison, usage accounting and redaction | Existing test entry points in the root manifest. Confirm the candidate build and exercise the UI manually |
| Partially implemented | Trace interoperability, streaming and diagnosis | v2 import, local NDJSON subscriptions, attribute normalizers and deterministic analyzer rules. Validate large imports and provider-specific failure cases |
| Planned | Cross-platform validation and translated interfaces | [Compatibility checks](compatibility.md) and [locale checks](localization.md) |
| Not implemented at baseline | Dedicated Codex usage adapter and general plugin lifecycle | The ingest export list contains SDK, Claude, OpenAI, Anthropic, LangChain, OpenInference and OTel normalizers |
| Blocked pending evidence | Release certification | Require reviewed merge, passing checks, registry version and clean install smoke test |

## Follow-up evidence

Issue #46 adds an opt-in [Codex usage reader](MCP_CODEX_LOCAL.md). Synthetic MCP tests cover cumulative totals, redaction, consent, containment and truncation. Tool failure reconstruction remains open.

[PR #41](https://github.com/woxlo1/agent-debugger/pull/41) adds bounded Claude reads. Windows verification passed with symlink containment skipped. Open dependency PRs #33 through #39 require individual CI review. The changelog records both packages at 1.0.2. Registry access was unavailable for independent confirmation.

The existing [demo GIF](assets/demo.gif) needs a visual check against the release build. Inspect CI and dependency updates against the lockfile. Record remote branch, issue, PR, Dependabot and release findings with links when available. Use the [roadmap](../ROADMAP.md) for sequencing and [release process](release-process.md) for publication.
