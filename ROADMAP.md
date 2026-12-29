# Release roadmap

Both local manifests start at 1.0.2. Check npm before assigning versions. See [development status](docs/development-status.md) and [release gates](docs/release-process.md).

| Target | Acceptance gate |
| --- | --- |
| 1.1 Core | Validate bounded Claude reads on Linux and Windows. [NDJSON replay tests](packages/server/test/importer.test.ts) cover event identity, parent links, redaction and evidence. |
| 1.2 Integrations | Import synthetic Codex and Claude sessions with tool failures and compare redacted usage |
| 1.3 Visual debugging | Use Up/Down to step, Left for the parent and Right for the first child. Verify focus and detail updates with assistive technology. |
| 1.4 Diagnosis | Link each diagnosis to trace evidence and test false positives |
| 1.5 Time travel | Restore a checkpoint and compare branches without repeating external writes |
| 1.6 Localization | Verify English fallback and Japanese key parity |
| 1.7 Evaluation | Fail CI on a reproducible case regression |
| 1.8 Extensions | Validate adapter version negotiation and isolation |
| 1.9 Performance and security | Repeat startup benchmarks and verify privacy boundaries across platforms |
| 2.0 Production | Rehearse migrations, rollback and clean registry installs |

The Codex MCP reader covers cumulative counters in one file. Next, validate failed tool calls across providers and compare usage without exposing arguments. Track benchmarks, competing tools and launch drafts against tested releases.
