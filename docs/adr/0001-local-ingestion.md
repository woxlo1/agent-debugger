# 0001. Keep trace import and usage extraction local

Accepted. Records the existing design.

An imported event may contain credentials or conversation text. Cost accounting needs only a subset of the event. Normalize trace events through the server schema and importer. Extract usage through the adapters in `packages/ingest/src/adapters` and keep source and confidence alongside counts. Require explicit consent for local transcript reads. The analyzer can then run offline with reproducible inputs.

This boundary requires two kinds of fixtures. Exercise malformed or legacy event shapes through the importer and provider-specific counters through the ledger. Check redaction on exported artifacts as well as stored events. A future remote adapter needs a separate opt-in and a documented data boundary.
