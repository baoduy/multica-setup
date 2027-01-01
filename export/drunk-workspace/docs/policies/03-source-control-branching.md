# Policy 03 — Source Control & Branching

| | |
|---|---|
| **Policy ID** | DRK-POL-03 |
| **Version** | 1.18 |
| **Status** | Active |
| **Owner** | release-manager (`dev`→`main`) · dev-leader (cycle git-flow) |
| **Applies to** | Every agent that branches, commits, pushes, or opens a PR in a drunk repo |
| **Related skills** | [`sdlc-gitflow`](../../skills/sdlc-gitflow/SKILL.md) · [`leader-gitops`](../../skills/leader-gitops/SKILL.md) |
| **Enforced at** | `pr-review-gate` (base-branch check) · dev-leader · release-manager |

> **Authority.** This policy is the source of truth for branch topology and PR discipline
> in the drunk factory. `sdlc-gitflow` (mechanics) and `leader-gitops` (leader procedure)
> **implement** it; `pr-review-gate`'s base-branch check derives from it. Amend this policy
> first, then cascade — see [change control](00-policies-index.md#change-control). Where a
> skill and this policy disagree, this policy wins and the skill is corrected.

## Branch topology at a glance

```
   feature/<key>  ──PR──▶  dev  ──ONE release PR──▶  main
        ▲                (INTEGRATION)              (RELEASE)
        │                     ▲                          ▲
   cut from fresh          every cycle PR           release-manager
   origin/dev              lands here                ONLY, per cycle
   (dev-leader only)       (pr-reviewer merges)      (product-owner authorizes)

   Rules: never `git checkout` a shared branch (locks it) · push by refspec ·
          every PR carries explicit --head AND --base · a PR based on main = defect ·
          merging main triggers CI publish (NuGet/npm/image) — there is no deploy step.
```

## Purpose

drunk-workspace has **no deployed environment** — merging `main` is the release act
itself (CI publishes the package or image straight off it). A careless checkout or a
mis-targeted PR does not just risk a bad merge, it risks accidentally shipping. This
policy fixes a branch/PR discipline that is safe under multi-agent concurrency and keeps
`main` reserved for exactly one custodian.

## Scope

Every repo in scope of the factory: every repo attached to a workspace project
([Policy 05](05-sdlc-delivery-lifecycle.md) statement 7c), whatever its stack. All of them follow the same `feature → dev → main` model — there is
no separate branch strategy for a different repo class.

## Policy statements

1. **Topology.** `feature/<issue-key> ──PR──> dev ──PR──> main`. `dev` = INTEGRATION; `main` = RELEASE (merging it triggers the CI publish). Every feature branch is cut from freshly fetched `origin/dev`; every squad/feature PR targets `dev`.
2. **`main` has exactly one custodian.** `release-manager` is the **only** agent permitted to target or merge `main`, in every repo except the setup repo (statement 11), via the single `dev`→`main` release PR (`[P<num>-2]`), authorized by product-owner. A feature or CI/CD PR based on `main` is a defect — fix the base to `dev`.
3. **Only dev-leader cuts branches and opens the cycle PR into `dev`** — inline, per [`leader-gitops`](../../skills/leader-gitops/SKILL.md), never as separate Branch/PR sub-tasks. Exactly one PR per cycle: head = the feature branch, base = `dev`. No QC squad and no separate git custodian exist in drunk — the squad leader is both.
3b. **Squad members never create a branch, and never push one of their own.** The `agent/...` branch the runtime puts a member on is a scratch worktree, not a delivery target. A member delivers only by refspec onto the leader's feature branch, and **never runs a bare `git push`** — with no refspec git pushes the current branch to origin under its own name, which delivers nothing and leaves a stray `agent/...` branch behind. A member whose sub-task names no branch, or whose named branch is absent from origin (`git ls-remote origin <branch>` empty), stops and asks the leader for it (`blocked` on its OWN sub-task + its handoff line on the parent, [Policy 05](05-sdlc-delivery-lifecycle.md) statement 5); it never cuts the branch itself, not even when the code is finished and correct.
3c. **A push is proved against the remote.** `git rev-parse HEAD` must equal the SHA `git ls-remote origin <feature-branch>` prints, and that SHA goes in the completion report. The local `origin/<feature-branch>` tracking ref is not proof: after a bare push it still points where it did before, so the usual `git rev-parse origin/<branch>` check passes while the remote never moved (a bare push has stalled a feature branch this way before; see CHANGELOG).
4. **Never `git checkout` a shared branch** (`dev`, `main`, or any feature branch). A checkout locks it in one worktree until the task ends, stalling every other agent. Stay on the auto-generated `agent/...` branch and operate on the remote.
5. **Branch and push by refspec, without checking out.** Always branch from freshly fetched
   `origin/dev`, never a stale local ref, and verify local HEAD SHA == remote branch SHA
   before reporting done. The exact push commands live in
   [`sdlc-gitflow`](../../skills/sdlc-gitflow/SKILL.md).
6. **Every PR carries explicit `--head` AND `--base`.** `gh pr create` without `--base` silently targets the repo default (often `main`); without `--head` it produces an empty/wrong diff that still reports success. After creating, verify `baseRefName`, `headRefName`, a **non-empty** `--stat` diff, and `mergeable == MERGEABLE`. A wrong head is not editable — close and recreate.
7. **PR titles carry the ROOT main ticket's key in `[<KEY>]` form; bodies and titles never contain `Closes`/`Fixes`/`Resolves` next to an issue key** — that auto-completes the ticket and kills the remaining pipeline phases. Check for an existing open PR (`gh pr list --head <branch> --base <base> --state open`) before opening a second.
7a. **Every PR body shows what changed, proves it works, and says how risky the merge is.** Three sections, in order: **Summary** (one or two sentences and the smallest text visual that shows the change: call tree, file tree, pseudocode or a diff sketch), **Evidence** (the test that was red before and is green now, or the checks that ran, plus every check that could not run), and **Merge danger** (one-way or two-way door, and the blast radius, taken from the spec's §3b). The body is passed with `--body-file`. The shape and its rules live in [`sdlc-gitflow`](../../skills/sdlc-gitflow/SKILL.md) (**PR body**). The exception is the release PR: release-manager's `dev`→`main` PR keeps its own format. Cause: agent-written PR bodies had no shared shape, no risk statement, and evidence that often listed passing commands without showing a test could fail (2026-10-06 review against mattpocock/skills v1.3 `pr`).
8. **Devops CI/CD and Helm chart changes follow the same `dev` rule — there is no separate track.** `devops` branches `chore/<issue-key>` from freshly fetched `origin/dev`, opens exactly one PR to `dev`, and `pr-reviewer` scores and merges it on APPROVED — identical mechanics to a feature cycle. There is no Helm/GitOps exception in drunk: a Helm chart repo is just another repo in scope, its chart changes authored by `devops` and released the same `dev`→`main` way (merge triggers the chart/image publish, not a deploy).
8a. **docs-writer's docs changes follow the same rule.** `docs-writer` branches `docs/<issue-key>` from freshly fetched `origin/dev` (or the repo's default branch where it has no `dev`), opens exactly one PR to it, and `pr-reviewer` merges it after the mechanical docs check, with no score ([Policy 04](04-code-and-spec-review.md) statement 9b). It never commits to a squad cycle's feature branch — dev-team cycles carry no docs stage ([Policy 05](05-sdlc-delivery-lifecycle.md) statement 3a).
8b. **service-architect's design follows the same rule, except the merge.** `service-architect` branches `design/<issue-key>` from freshly fetched `origin/dev` of the new service's repo, which the requester created empty with a `dev` branch before the phase started, and opens exactly one PR to it. `pr-reviewer` scores it but merges it only on the owner's reply A ([Policy 04](04-code-and-spec-review.md) statement 9a). The diff touches `docs/architect/` only.
8c. **blog-writer works outside the factory, on the blog repo's own branches.** `hbd.astro-paper` (drunkcoding.net) belongs to no project and no squad. `blog-writer` branches `blog/<slug>` from freshly fetched `origin/develop` by refspec (statement 5), opens exactly one PR `--head blog/<slug> --base develop`, and never merges. The requester reviews and merges it and deploys `develop`→`main`; no pr-reviewer gate and no release-manager are involved. Statements 4, 5 and 6 bind it; the `dev`/`main` topology does not.
9. **Merge conflicts:** resolve mechanical ones (whitespace, import order, trivial renames) on a *detached* checkout of the feature branch (`git checkout --detach origin/<branch>` takes no lock), commit, push by refspec, re-check `mergeable`. Escalate **substantive** conflicts (overlapping logic, deleted code) to the code's owner (dev-backend or dev-frontend, via dev-leader) — never guess. **One exception:** when the conflict is an older duplicate root's fix already merged into `dev`, dev-leader closes the PR as superseded instead of resolving it, on the evidence [Policy 07](07-bug-and-defect-management.md) statement 8a requires.
10. **Release-manager's three acts and nothing else:** open `gh pr create --base main --head dev`; check whether the release is critical ([Policy 08](08-container-build-and-release.md) statement 2a) from PR labels alone; and merge it (`--merge`, no squash/rebase, preserving `dev` history) — a critical release only after the resolved owner replies. Never run, read, or wait on application code, tests, builds, or the CI publish itself — that is CI's job, out of scope even for the custodian of the branch it publishes from.
11. **The setup repo is outside the delivery topology.** `baoduy/multica-setup` holds this workspace's own setup (agents, skills, squads, autopilots, policies), not a product, so only statements 4 and 5 (no shared-branch checkout, push by refspec) apply to it. Its flow:
    - `setup-steward` is the only agent that commits there. It edits `export/drunk-workspace/` only, plus `release-reviews/` on a Multica release issue, commits onto fresh `origin/dev` by refspec, and opens or reuses the ONE open `dev`→`main` PR, adding one entry per fix.
    - Only the workspace owner reviews and merges that PR. No agent merges `main` in this repo; `release-manager` and `pr-reviewer` never touch it.
    - The owner's yes in an owner session is the approval to go live. An owner session is the owner's own coding session in a clone of the setup repo, on the owner's `multica` login. After a push to `dev`, it shows what changed since the tag `live/drunk`, asks the owner, and on a yes runs `scripts/drunk-live-sync.py`. The script pushes each changed resource from `origin/dev`, reads it back, and moves the tag only when everything matches. No agent and no webhook pushes live, and no agent moves the tag. The tag marks the `dev` commit the live workspace matches.
    - The session then opens or updates the one `dev`→`main` PR. `main` is the record: its merge cuts a release and pushes nothing live.
    - Cause: the owner wants the setup to improve itself from recorded mistakes, with a human review before anything reaches the live workspace (2026-10-07). Until 2026-12-30 the merge to `main` was the approval, and an autopilot ran the script as `Mika`. An agent token cannot update the workspace, so each merge that changed the workspace context left live half-synced until the owner re-ran the script (DRK-2690, DRK-2797).

## Roles & responsibilities

- **dev-leader** — cuts the cycle's feature branch, opens the single `feature`→`dev` PR after its own gate passes, resolves mechanical conflicts, closes a duplicate root's PR as superseded (statement 9), never merges (pr-reviewer owns the merge), never targets `main`.
- **devops** — cuts `chore/<issue-key>` from `dev`, opens one PR to `dev`, never merges its own PR, never targets `main`.
- **docs-writer** — cuts `docs/<issue-key>` from `dev`, opens one PR to `dev`, never merges its own PR, never targets `main`.
- **service-architect** — cuts `design/<issue-key>` from `dev`, opens one PR to `dev`, never merges its own PR, never targets `main`.
- **pr-reviewer** — merges every `feature`/`chore`/`docs` PR into `dev` on APPROVED, and a `design` PR only on the owner's reply A; treats a PR based on `main` as an automatic blocking finding; never touches `main`.
- **release-manager** — the sole agent that opens and merges the `dev`→`main` release PR, holding a critical one for the owner; never creates feature branches; never merges any other PR.
- **product-owner** — authorizes the release phase (`[P<num>-2]`); read-only on code and git, never branches or opens PRs.
- **setup-steward** — the setup repo only (statement 11): commits to `dev` by refspec, opens or updates the one `dev`→`main` PR, never merges it.

## Definition of Done / compliance

- Branch cut from freshly fetched `origin/dev`; no shared branch ever checked out.
- Push verified (local SHA == remote SHA) before any "done" report.
- PR created with both `--head` and `--base`; refs verified; `--stat` non-empty; `mergeable == MERGEABLE`.
- PR title carries the issue-key prefix; no `Closes/Fixes/Resolves` next to an issue key.
- PR body has Summary, Evidence and Merge danger (statement 7a).
- The `dev`→`main` release PR is the only PR in the cycle whose base is `main`, and it was opened and merged by release-manager alone (the setup repo follows statement 11 instead).

## Enforcement

`pr-review-gate` treats a PR based on `main` as an automatic `blocking` finding and
verifies the base is `dev` before scoring or merging. `dev-leader` owns cycle git-flow per
`leader-gitops`, including the branch-gate check on every wake (verify the feature branch
exists on origin before promoting a coding sub-task). `release-manager` owns the `dev`→`main`
line exclusively and self-verifies both refs before merging. In the setup repo the owner
merges `main` and `setup-steward` keeps the one PR (statement 11).

## Exceptions & waivers

- A **direct-commit-to-`dev`** exception exists only when stated explicitly in an agent's
  own instructions (e.g., a CI/CD maintenance agent). No exception ever permits committing
  directly to `main` — there is no deployment to protect against by skipping review, but
  `main` is the publish trigger and stays single-custodian regardless.
- Docs-only and config-only changes still go through a branch and PR — there is no
  direct-to-`dev` shortcut for content, only for the narrow, explicitly-stated CI/CD case
  above, and the setup repo, where `setup-steward` commits to `dev` and the owner approves
  every change before it goes live (statement 11).

## References

- [`sdlc-gitflow`](../../skills/sdlc-gitflow/SKILL.md) — mechanics: branch/commit/PR/conflict, the three failure modes, the verification checklist.
- [`leader-gitops`](../../skills/leader-gitops/SKILL.md) — how dev-leader runs cycle git-flow inline (branch cut, the one PR, worktree-lock recovery).
- Branch & release strategy in [`sdlc-flow-delivery-pipeline`](../../skills/sdlc-flow-delivery-pipeline/SKILL.md) (the "`main` monopoly" scope note).
- [`agents/release-manager.md`](../../agents/release-manager.md) — the two-acts boundary.
