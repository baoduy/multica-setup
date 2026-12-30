# drunk setup improvement loop and live sync

How the drunk workspace improves its own agents, skills and policies from
recorded mistakes, and how an approved change reaches the live workspace.
The rule behind it is drunk Policy 03 statement 11
(`export/drunk-workspace/docs/policies/03-source-control-branching.md`); the
charter is in Policy 09 (**setup-steward**).

<a href="../.archify/workflow-setup-improvement-loop/setup-improvement-loop.html">
  <img alt="multica-setup improvement loop (drunk-workspace)" src="../output/improvement-loop-presentation/improvement-loop-animation.gif">
</a>

Interactive diagram: `.archify/workflow-setup-improvement-loop/setup-improvement-loop.html`
(open it in a browser).

## The flow at a glance

```
 Monitor        Improve              Develop            Sync to live            Record
 ───────        ───────              ───────            ────────────            ──────
 agent runs ─▶  🔁 Weekly Setup  ─▶  setup-steward  ─▶  owner session     ─▶   dev→main PR
 record gate    Retro (Mon 09:00     commits the fix    shows what changed      owner merges;
 verdicts,      SGT) files ≤3 fix    on dev, adds an    since live/drunk,       the merge cuts
 rounds and     issues in            entry to the one   asks the owner, then    a release and
 failed runs    drunk-setup          open PR, issue     runs scripts/           pushes nothing
                                     goes blocked       drunk-live-sync.py      live
                                                          │
                                 tag live/drunk moves ◀───┘
```

The tag `live/drunk` marks the `dev` commit that live matches. Nothing reaches
live without the owner's yes in an owner session: the owner's own coding
session in a clone of this repo, on the owner's `multica` login. No agent and
no webhook pushes live. `main` is the record of what went live.

<a href="../.archify/workflow-setup-gitflow/setup-gitflow.html">
  <img alt="multica-setup improvement loop git flow (drunk-workspace)" src="../output/gitflow-presentation/gitflow-archify-animation.gif">
</a>

Interactive diagram: `.archify/workflow-setup-gitflow/setup-gitflow.html`.

## Parts

| Part | Where | What it does |
|---|---|---|
| `drunk-setup` project | live workspace | Holds the retro and fix issues. Led by the owner; only `baoduy/multica-setup` is attached, so the delivery pipeline never routes its issues. |
| `setup-steward` agent | `export/drunk-workspace/agents/setup-steward.*` | Runs the retro and delivers fixes. Claude Opus, `xhigh`, one run at a time (all fixes commit to `dev`). |
| `🔁 Weekly Multica Setup Retro` autopilot | `autopilots/weekly-setup-retro.*` | Mondays 09:00 Asia/Singapore. Its description is the retro procedure. |
| Sync script | `scripts/drunk-live-sync.py` | Run by an owner session. Pushes the changed resources, reads them back, moves the tag. |
| Health script | `scripts/setup-health.py` | The retro's six lens counts. Read-only. |
| Tag `live/drunk` | GitHub | The `dev` commit live matches. Only the sync script moves it. |

## 1. Monitor: what counts as a mistake

The workspace already records them. The retro reads the last 7 days of:

- review sub-tasks: the `Gate verdict`, `Gate round` and `Gate score`
  properties, and the rule ids and severities named in rework comments
  (the gate-digest script from the monthly insights autopilot, run with
  `DAYS=7`);
- failed agent tasks, grouped by agent and error;
- `Run recovery needs attention` escalations from run-medic.

## 2. Improve: the weekly retro

`setup-steward` files an issue only when the same cause shows up at least
twice and a bundle file should have prevented it. At most 3 issues a week,
deduped against open ones, each with:

- **Problem**: one sentence.
- **Evidence**: issue keys, counts, rule ids.
- **Where**: the bundle file and section to change.
- **Watch**: the metric that should move if the fix works.

One-offs, transient infrastructure errors (run-medic hands them to the owner) and anything
that would change a gate bar, cap, weight or deduction go into the retro's
report for the owner instead of an issue. The retro also checks whether
earlier fixes moved their Watch metric and asks about reverting one that did
not move in 3 weeks.

Upstream releases are the one exception to the recurrence rule. Outside the
cap of 3, the retro files `[Enhance] archify: sync to <tag>` when the vendored
archify is behind upstream, and `[Enhance] multica: adopt releases after
<tag>` when lens 5 lists Multica releases. On the first, `setup-steward`
syncs archify as the root `CLAUDE.md` says. On the second it runs
`multica-release-review`, implements the proposals that amend no policy and
change no gate, and commits the report and the advanced
`release-reviews/last-run.json` with them.

Every retro also reports the setup's health. `scripts/setup-health.py`
prints one count per lens, and the report compares each with last week's:

| Lens | Counts |
|---|---|
| 1 Duplication | 10-word runs shared with the Workspace Context, identical agent instructions, dangling `references/` paths |
| 2 Wording | agents over the 24,000-byte always-loaded budget, lines over 600 characters, ticket keys in always-loaded text |
| 3 Structure | SKILL.md over 10 KB with no `references/`, skills with no frontmatter |
| 4 Practices | agents with no Goal line or Never list, skill descriptions with no "Use when", bundle descriptions that differ from live |
| 5 Built-ins | Multica releases since the last release review |
| 6 Performance | per gate: first-pass %, mean rounds, escalations (from the gate digest) |

Lens findings are report only: they file no issue (Policy 09, setup-steward
charter), except lens 5, which the retro turns into the Multica release issue. The owner picks what to act on. The baseline is
[`drunk-setup-audit-2026-10-07.md`](drunk-setup-audit-2026-10-07.md).
`setup-steward` never edits the script; owner sessions maintain it
(`python3 scripts/setup-health.py --selftest` checks its parsers).

## 3. Develop: a fix

On each fix issue `setup-steward`:

1. clones the repo at `dev` and follows the root `CLAUDE.md` (policy first,
   cascade everywhere a rule is quoted, one CHANGELOG entry);
2. edits `export/drunk-workspace/` only, plus `release-reviews/` on a
   Multica release issue;
3. commits `drunk: <change> [DRK-n]` onto fresh `origin/dev` by refspec and
   proves the push with `git ls-remote`;
4. opens the `dev`→`main` PR, or adds a bullet to the open one:
   `[DRK-n] <change> — evidence: … — watch: …`;
5. comments the SHA, PR and metric on the issue and sets it `blocked`
   (waiting on the owner).

Its commit is not live yet. It goes live with the next sync from an owner
session. Owner sessions commit to `dev` too; their commits ride the same PR.

## 4. Sync to live: the owner's yes

After a push to `dev`, an owner session shows what changed since the tag
(`git log live/drunk..origin/dev`, and the diff under
`export/drunk-workspace/`), which includes any `setup-steward` commit made
since the last sync. It asks the owner. The yes is the approval to go live,
and the session runs `python3 scripts/drunk-live-sync.py`.

- **Close the fix issues yourself.** Once a fix is live, set its `blocked`
  issue `done`. The sync reads no issue key and touches no issue.
- **Rework:** comment on the fix issue. `setup-steward` adds a commit on `dev`.
- **Reject:** say so on the fix issue. `setup-steward` reverts its commit on
  `dev`, removes its PR entry and cancels the issue.

The script runs the bundle lint first and pushes nothing when it fails. It
holds a lock, so overlapping runs wait and then find nothing to do.

It diffs `live/drunk..origin/dev` under `export/drunk-workspace/` and handles
each changed file:

| File | Result |
|---|---|
| agent instructions and description, squad instructions and description, project and autopilot descriptions, the Workspace Context | pushed byte-exact, read back |
| skill `SKILL.md`, skill files (added, changed, deleted), skill `config.json` | pushed, read back |
| agent `.json`: `model`, `thinking_level`, `max_concurrent_tasks`, `skill_names` | pushed, read back |
| squad `.json`: `leader_name` and agent `members` (name and role) | pushed (`squad member add`, `set-role`, `remove`, `squad update --leader`), read back |
| any agent, squad, project or autopilot `.json` that live already matches | `already_live`: counts as synced |
| `docs/`, `README.md`, `manifest.json` | ignored (not live) |
| an agent avatar file (`avatar_file` in its json) | `multica agent avatar`; read-back downloads the live image and compares bytes; the json `avatar_url` is then ignored |
| an agent, squad, project, autopilot or skill the commits removed from the bundle | retired (archived or deleted), then checked gone |
| anything else that differs from live: new resources, other agent or squad keys, triggers, labels, properties | `unsupported`: a manual step |

Outcomes:

- **`synced`** (exit 0): every change is live and the tag moves.
- **`up-to-date`** (exit 0): nothing to do.
- **`blocked`** (exit 2): something is unsupported or failed. The tag stays,
  and the report lists the manual steps. The session asks the owner, applies
  them, and re-runs with `--accept`, which moves the tag.
- **`lint-failed`** (exit 2): the bundle breaks a rule below. Nothing was
  pushed.
- **error** (exit 1): the report quotes the error.

Mistakes the sync would hit are caught before it pushes: the sync runs the lint itself, and
the `drunk bundle lint` workflow runs `python3 scripts/drunk-live-sync.py --lint` on every PR
and `dev` push that touches the bundle, after `scripts/test_drunk_lint.py` proves each rule
still fires.

| Rule | Fails when |
|---|---|
| L1 | an agent description is over 255 characters (live rejects it) |
| L2 | a squad's leader or member is not an agent in `manifest.json` |
| L3 | an agent, squad, autopilot or project `.json` is missing from `manifest.json`, or a file it points at does not exist |
| L4 | `manifest.json`'s copy of a squad's leader or members differs from the squad file |
| L5 | an agent names a skill not in `manifest.json`, or the manifest's `skill_names` differ from the agent file |
| L6 | an autopilot is assigned to an agent not in the bundle (archived or deleted) |
| L7 | two avatar files are the same image |
| L8 | the bundle README's skill, agent, squad, project or autopilot count differs from `manifest.json` |
| L9 | the README model table lacks an agent, or its runtime, model or thinking differs from the agent file |
| L10 | Policy 09's "Applies to" count word differs from the agents it lists, or names an agent not in the bundle |

## 5. Record: the PR to `main`

After the sync, the session opens the `dev`→`main` PR or updates the open one.
The owner merges it. The merge cuts a release
(`.github/workflows/release-on-main.yml`) and pushes nothing live.

- **Prefer a merge commit.** A squash merge leaves `dev` diverged from `main`,
  so the next PR shows old commits again. After a squash, merge `main` back
  into `dev` (`git merge origin/main` on `dev`; no content changes).

## Owner runbook

| Task | Command |
|---|---|
| Check `dev` vs live without pushing | `python3 scripts/drunk-live-sync.py --check` |
| Sync `dev` to live | In an owner session, after your yes: `python3 scripts/drunk-live-sync.py` |
| Run the retro now | `multica autopilot trigger 2deb281e-87f0-4592-9e72-1960656e675b` |
| Pause the loop | `multica autopilot update 2deb281e-87f0-4592-9e72-1960656e675b --status paused` |

## Guardrails

- `setup-steward` never pushes live, moves the tag, merges or approves the PR,
  or touches `scripts/`, `.github/` or the root
  `CLAUDE.md`.
- No agent changes a gate bar, cap, weight or severity deduction; those go to
  the owner.
- Only an owner session runs the sync, and only after the owner's yes. It
  uses `--accept` only after the owner's yes to the manual steps.
- The sync moves the tag only when every pushed file reads back equal.

## Limits

- The Mac mini must be on: the Multica backend and the runtimes run there.
- A `setup-steward` fix waits on `dev` until the next owner session syncs it.
- New resources, triggers, labels and properties are still manual steps,
  unless they are applied live before the sync. Agent avatars
  are pushed from their `avatar_file`.
