# npm releases

The Git remote and package manifests identify `woxlo1/agent-debugger`. Confirm the owner before activation. The last documented npm baseline is 1.0.2 for both packages. Check each package with `npm view <name> version dist-tags` and reconcile the manifest against the registry before enabling releases.

Release Please uses separate Node package PRs so a server fix can ship independently of the SDK. The private root version tracks the workspace separately. Use Conventional Commits (`fix:` for patch, `feat:` for compatible minor). For changes to shared modules compiled into the server, include a server package change describing the user-visible impact. Inspect each generated package changelog and lockfile. Include the release summary in the root CHANGELOG. Require owner approval for breaking changes, license or ownership changes and sensitive publishing configuration. The workflow accepts stable 1.x only. Reserve the beta dist-tag for beta versions and the next dist-tag for experiments through a separately reviewed release path.

## One-time setup / 初期設定

両パッケージの管理者が npm にログインし、次の各ページで Trusted Publisher の設定を開きます。

- [agent-debugger-server](https://www.npmjs.com/package/agent-debugger-server/access)
- [agent-debugger-sdk](https://www.npmjs.com/package/agent-debugger-sdk/access)

GitHub Actions を選び、ユーザー名に `woxlo1`、リポジトリ名に `agent-debugger`、Workflow filename に `release.yml`、Environment に `npm` を入力して保存します。両ページで保存内容を確認してください。npm が公開元を認証するための操作で、パッケージ管理者の権限が必要です。

In GitHub Settings → Environments, restrict the npm environment to protected main. Require PR review and passing CI and secret scanning on main. Allow GitHub Actions to create pull requests. GitHub token-created PRs can require manual CI dispatch or a maintainer push to the release branch to trigger checks. Confirm required checks ran on the exact reviewed commit. Set the Actions repository variable RELEASE_ENABLED to true only after these prerequisites and a review of pending releases.

## Verification and recovery

Review the package diff and license, run applicable lint and end-to-end checks, and inspect `npm pack --dry-run` for sensitive data before merge. After merge, Release Please creates component tags and GitHub Releases. The workflow builds, audits, checks the archive, installs it in a temporary directory, and tests the installed CLI or SDK before OIDC publication. It then checks latest and attestation metadata and installs the registry version. Confirm the provenance link in npm points to the released commit.

If a run fails, inspect its issue and registry state before retrying. Rerun only the failed publish job if the version is absent and the cause is resolved. For an existing version, verify the published package independently and issue a new patch for defects. Resolve the tracking issue with verification evidence. A GitHub Release alone can precede npm availability.

## Rehearsal

Dispatch Release on main with RELEASE_ENABLED unset. This only prepares package PRs. Inspect every changed file and the version against the live registry. For each bot branch, a maintainer can add a reviewed changelog entry to trigger PR checks. Verify the latest head on Node 20 and 22, Gitleaks and CodeQL. An independent reviewer must approve that exact commit. Automation cannot review its own work.

The npm environment accepts only the main branch. Enable RELEASE_ENABLED after validating those gates and both npm connections. Prefer one release at a time with its head SHA pinned. If several package PRs were merged while disabled, each pending package needs its own approved commit and successful checks. Keep the autorelease pending labels intact. Run the manual rehearsal to inspect the PR numbers, head commits and merge commits before enabling. Only a push to main can publish. Build the triggering main commit so provenance matches the checkout. Check each tag against its reviewed merge and compare build inputs before running package scripts. Inspect registry integrity, attestations and fresh installs. Disable the variable if any check fails.
