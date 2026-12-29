# Local development

Use Node.js 22 and npm from the repository root. Run `npm ci` against the committed lockfile. Start the server and Vite UI with `npm run dev`, then run `npm run demo` in another terminal. Select the new run in the UI and check that each cited event appears in the timeline. Use synthetic data in a disposable checkout.

Run `npm run typecheck` for package boundaries. Run `npm run build:dist` before `npm test` so the CLI tests can load compiled code. Run `npm run verify` before submitting changes. It also checks executable syntax, package builds, the web bundle and documentation generation.

For a new source, start with [compatibility](compatibility.md) and the [ingestion decision](adr/0001-local-ingestion.md). Record fixture provenance, consent requirements and unsupported fields in the PR. Keep real transcripts out of fixtures.
