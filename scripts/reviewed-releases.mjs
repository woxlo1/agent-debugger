import { execFileSync } from "node:child_process"
import { appendFileSync } from "node:fs"
import assert from "node:assert/strict"

const repo = process.env.GITHUB_REPOSITORY
const expected = new Map([
  ["verify (Node 20)", "github-actions"],
  ["verify (Node 22)", "github-actions"],
  ["Detect committed secrets", "github-actions"],
  ["Analyze JavaScript/TypeScript", "github-actions"],
  ["CodeQL", "github-advanced-security"],
])

function api(path) {
  const json = execFileSync("gh", ["api", "repos/" + repo + "/" + path, "--paginate", "--slurp"], {
    encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
  })
  return JSON.parse(json).flat()
}

function verify(pr) {
  const sha = pr.head.sha
  assert.equal(pr.base.ref, "main")
  assert.equal(pr.head.repo.full_name, repo)
  assert.equal(pr.user.login, "github-actions[bot]")
  const component = pr.head.ref.match(/^release-please--branches--main--components--agent-debugger-(server|sdk)$/)
  assert.ok(component, "Unexpected release branch")
  const path = "packages/" + component[1]
  const decisions = new Map()
  for (const review of api("pulls/" + pr.number + "/reviews")) {
    if (review.commit_id !== sha || review.user.type !== "User" || review.user.login === pr.user.login) continue
    if (!["OWNER", "MEMBER", "COLLABORATOR"].includes(review.author_association)) continue
    if (["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(review.state)) {
      decisions.set(review.user.login, review.state)
    }
  }
  assert.ok([...decisions.values()].includes("APPROVED") && ![...decisions.values()].includes("CHANGES_REQUESTED"),
    "Missing independent approval on " + sha)
  const checks = api("commits/" + sha + "/check-runs?per_page=100").flatMap(page => page.check_runs)
  for (const [name, app] of expected) {
    const check = checks.find(run => run.name === name && run.app.slug === app)
    assert.equal(check?.conclusion, "success", name + " must pass on " + sha)
  }
  console.log("Verified PR #" + pr.number, sha, path, pr.merge_commit_sha)
  return path
}

// Separate package PRs can be merged before the first enabled run.
const approved = {}
for (const issue of api("issues?state=closed&labels=autorelease%3A%20pending&per_page=100")) {
  if (!issue.pull_request?.merged_at) continue
  const [pr] = api("pulls/" + issue.number)
  const path = verify(pr)
  assert.ok(!Object.hasOwn(approved, path), "Multiple pending releases for " + path)
  assert.match(pr.merge_commit_sha, /^[a-f0-9]{40}$/)
  approved[path] = pr.merge_commit_sha
}
appendFileSync(process.env.GITHUB_OUTPUT, "reviewed=" + JSON.stringify(approved) + "\n")
