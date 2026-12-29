# AGENTS

When adding or changing a debug target, update the [agent registry](docs/agent-registry.md). Record tested support in [compatibility](docs/compatibility.md).

## Resource use

- Work in the primary agent by default. Use at most one subagent at a time, only when necessary, with a bounded assignment.
- Start from this file, ROADMAP.md and existing investigation results. Inspect files relevant to the current issue. Repeat a repository-wide audit only when evidence or scope changes.
- Batch independent reads, limit logs to relevant evidence and keep progress updates brief. Recheck changing PR heads and release conditions.
- Preserve test coverage, security checks, implementation quality, English repository artifacts, localization parity, GitHub review requirements, commit trailers and npm release gates. Continue with the next eligible issue after verification.

## Development and security

Read ROADMAP.md and docs/development-status.md before starting. Work in English and report progress to the owner in Japanese. Preserve local-first operation, strict redaction, explicit opt-in for external transfers, provider independence and public API compatibility. Use synthetic data. Record major decisions in docs/adr. Assign independent tasks to separate files or worktrees and review each result.

## GitHub and commits

Search existing issues first. Record motivation, scope, plan, components, acceptance criteria, tests, dependencies, risks and priority. Apply area, priority and status labels and a release milestone. Update at meaningful checkpoints. Branch from current main using type/issue-N-description or release/version. Never commit directly to main. Inspect diffs for secrets and generated files. Make small Conventional Commits. End every Codex-authored commit message after a blank line with:

Co-authored-by: Codex <codex@openai.com>

Keep attribution through squash merges. Link one focused PR to its issue and describe tests, security, configuration, compatibility, limitations and rollback. Require review, green checks and resolved conflicts before merging. Review dependency diffs, lockfiles and migrations individually. Never weaken protections.

## Tests and release gates

Run `npm run verify`, exercise the real entry point and update docs, translations, status, roadmap and changelog. Report skipped checks. Close only after acceptance and verified merge. Obtain owner approval for major breaks, security settings, license or ownership changes, paid services, irreversible data changes and external announcements.

Follow the [npm release process](docs/release-process.md). Check registry versions and SemVer. Require successful CI and independent maintainer approval on the latest release PR commit. Reject bot self-approval and fork publication. Enable RELEASE_ENABLED only after verifying all gates. Publish through release.yml from main in the npm environment with minimal permissions. Verify provenance, clean installs and runtime behavior after publication.
