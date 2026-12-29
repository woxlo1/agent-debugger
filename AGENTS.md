# AGENTS

When adding or changing a debug target, update the [agent registry](docs/agent-registry.md). Record tested support in [compatibility](docs/compatibility.md).

## Low-usage development

- Prefer GPT-6 Luna Light when available. Keep Fast mode off. Report unavailable model controls honestly. Never claim a switch without confirmation.

- Work in the primary agent by default. Use at most one subagent at a time, only when necessary, with a bounded assignment.
- Start from this file, ROADMAP.md and existing investigation results. Inspect files relevant to the current issue. Repeat a repository-wide audit only when evidence or scope changes.
- Batch independent reads, limit logs to relevant evidence and keep progress updates brief. Recheck changing PR heads and release conditions.
- Preserve test coverage, security checks, implementation quality, English repository artifacts, localization parity, GitHub review requirements, commit trailers and npm release gates. Continue with the next eligible issue after verification.

Split large features into independently testable issues. Focus on one issue at a time and reuse existing components. Avoid unrelated refactoring, broad rewrites, repeated searches, redundant commands and unnecessary external calls. Keep the full roadmap and quality gates intact.

If a fix fails, use the evidence to change the approach. When blocked, record the cause, experiments and next step in the issue, save a recoverable checkpoint and continue with the next eligible task. Before reaching a usage limit, preserve work and leave a concise handoff.

Suggest temporary escalation only when the current model cannot resolve a difficult architecture, time-travel, concurrency, critical security, compatibility or persistent test problem. State the issue, reason, findings, recommended model and reasoning level. Let the owner choose.

Report outcomes briefly in Japanese. Include relevant tests, commits, issue and PR links, npm results, blockers, required owner actions and the next task. Reuse the roadmap instead of restating it.

## Development and security

Read ROADMAP.md and docs/development-status.md before starting. Work in English and report progress to the owner in Japanese. Preserve local-first operation, strict redaction, explicit opt-in for external transfers, provider independence and public API compatibility. Use synthetic data. Record major decisions in docs/adr. Assign independent tasks to separate files or worktrees and review each result.

## GitHub and commits

Write code, comments, commits, issues and PRs in English. Preserve multilingual features and translation coverage. Keep independent reviews and required CI on the current head, branch protections, Dependabot checks, automated npm publishing and GitHub Releases. Never bypass approvals to save usage.

Search existing issues first. Record motivation, scope, plan, components, acceptance criteria, tests, dependencies, risks and priority. Apply area, priority and status labels and a release milestone. Update at meaningful checkpoints. Branch from current main using type/issue-N-description or release/version. Never commit directly to main. Inspect diffs for secrets and generated files. Make small Conventional Commits. End every Codex-authored commit message after a blank line with:

Co-authored-by: Codex <codex@openai.com>

Keep attribution through squash merges. Link one focused PR to its issue and describe tests, security, configuration, compatibility, limitations and rollback. Require review, green checks and resolved conflicts before merging. Review dependency diffs, lockfiles and migrations individually. Never weaken protections.

## Tests and release gates

Run `npm run verify`, exercise the real entry point and update docs, translations, status, roadmap and changelog. Report skipped checks. Close only after acceptance and verified merge. Obtain owner approval for major breaks, security settings, license or ownership changes, paid services, irreversible data changes and external announcements.

Follow the [npm release process](docs/release-process.md). Check registry versions and SemVer. Require successful CI and independent maintainer approval on the latest release PR commit. Reject bot self-approval and fork publication. Enable RELEASE_ENABLED only after verifying all gates. Publish through release.yml from main in the npm environment with minimal permissions. Verify provenance, clean installs and runtime behavior after publication.
