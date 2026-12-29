# AGENTS

## Resource use

- Work in the primary agent by default. Use at most one subagent at a time, only when necessary, with a bounded assignment.
- Start from this file, ROADMAP.md and existing investigation results. Inspect files relevant to the current issue. Repeat a repository-wide audit only when evidence or scope changes.
- Batch independent reads, limit logs to relevant evidence and keep progress updates brief. Recheck changing PR heads and release conditions.
- Preserve test coverage, security checks, implementation quality, English repository artifacts, localization parity, GitHub review requirements, commit trailers and npm release gates. Continue with the next eligible issue after verification.

## Codex usage adapter

- Name: codex_local
- Description: Read cumulative token counts from one explicitly selected local rollout.
- Runtime: Node.js with the repository MCP server
- Entry: packages/mcp/src/codexLocal.ts via npm run mcp
- Configuration: AGENT_DEBUGGER_CODEX_LOCAL=enabled, explicit roots and consent per call
- Limits: No discovery or uploads. Use synthetic rollouts in tests.

## Development policy

Read ROADMAP.md and docs/development-status.md before starting. Work in English and report progress to the owner in Japanese. Preserve local-first operation, strict redaction, explicit opt-in for external transfers, provider independence and public API compatibility. Use synthetic data. Record major decisions in docs/adr. Assign independent tasks to separate files or worktrees and review each result.

Search existing issues first. Record motivation, scope, plan, components, acceptance criteria, tests, dependencies, risks and priority. Apply area, priority and status labels and a release milestone. Update at meaningful checkpoints. Branch from current main using type/issue-N-description or release/version. Never commit directly to main. Inspect diffs for secrets and generated files. Make small Conventional Commits. End every Codex-authored message after a blank line with:

Co-authored-by: Codex <codex@openai.com>

Keep attribution through squash merges. Link one focused PR to its issue and describe tests, security, configuration, compatibility, limitations and rollback. Require review, green checks and resolved conflicts before merging. Review dependency diffs, lockfiles and migrations individually. Never weaken protections.

Run npm run verify, exercise the real entry point and update docs, translations, status, roadmap and changelog. Report skipped checks. Close only after acceptance and verified merge. Check published versions, use SemVer and the release process, verify provenance and clean installs after publication. Obtain owner approval for major breaks, security settings, license or ownership changes, paid services, irreversible data changes and external announcements.

このリポジトリで利用・検査する「エージェント」についての一覧と登録ルールをまとめます。

## 目的
- リプレイ／デバッグ対象のエージェント情報を一元管理する。
- 新しいエージェントを追加する際の最低限のメタ情報を明確にする。

## 記載フォーマット（各エージェントごと）
- 名前: エージェント名
- 説明: 何をするエージェントか（短く）
- バージョン: semver 形式が望ましい（任意）
- 実行環境: Node/Python/その他、ランタイムや依存の要約
- エントリポイント: リポジトリ内の起点ファイルやコマンド例
- 設定: 必要な環境変数や設定ファイルのキー（機密情報は含めない）
- 備考: 特記事項、既知の制約や注意点

### 例（任意）:
- name: sample-agent
- description: 外部APIを呼ぶテスト用エージェント
- version: 0.1.0
- runtime: Node 18
- entry: packages/agents/sample/src/index.ts
- config: API_KEY, AGENT_MODE=debug

## 追加手順
1. 上記フォーマットに従って新しいエージェントを AGENTS.md に追記する。
2. 必要であればエージェント単位の README を作成して詳述する。
3. 設定や挙動を変える場合は PR 本文に設定差分と影響範囲を記載すること。

## ライセンス / コントリビューション
- 外部サービスの利用やキーの管理に関する注意を記載する（例: secrets は GitHub Secrets を利用）。
