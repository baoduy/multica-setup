# Bundle root — same-repo changes, specs pipelined, builds one at a time

Open this when you are about to create two or more tickets that change the same repo, when a change arrives for a repo that already has an open root, or when a bundle root you built wakes you (Policy 05 statement 1c). A service is the repo that holds it. Changes to different repos stay separate roots.

## Build it

1. **Plan in the clarification round.** The round that settles scope carries the stage plan as the guess on its scope question: one piece per stage, a piece another builds on first, a docs piece the requester asked for last. The requester's answer to that question approves it; there is no extra gate.
2. **Root.** The requester's ticket that holds the asks is the bundle root. With no such ticket (a chat request, after the requester said yes to creating one), create ONE root in the repo's project with a plain title, `Owner` set, assigned to yourself, `in_progress`. Either way, label and prefix it by the type of its main change, as at intake.
3. **Sub-issues.** For each piece: `multica issue create --parent <root-id> --stage <n> --status <todo on stage 1, backlog after> --assignee-id <your agent id>`, same project, plain title, no labels, no `Owner` (the root carries it). Right after creating each one, remove the owner's subscription from it (Workspace Context, **A sub-issue never notifies a person**). Description: the piece as the requester stated it, the repo, the decisions already settled on the root (from a chat: the preview the chat approved for this piece, headed `Preview approved in chat — <requester>, <date>`, which that piece's run never posts again, `chat-spec.md`), and `Stage <n> of <root key>; a sub-issue: no release. Build barrier: [P<num>-1] Implementation starts only after stage <n-1> (<key>) is done with its PR merged into dev.` (stage 1 carries no barrier line). A piece's own run then asks only what is still open, and it asks on the bundle root, never on the sub-issue (`owner-escalations.md`).
4. **Stage table.** Append `## Stages` (stage · sub-issue · workflow) to the root description, after the `Original request` comment (`multica-brainstorming`). Re-list children: exactly one sub-issue per stage.

## A change for a repo that already has an open root

Before you create a root, or on the first wake of a requester's ticket, look for an open root that changes the same repo: `multica issue list --project <project-id> --status backlog,todo,in_progress,in_review,waiting_input,blocked --limit 100 --output json --fields identifier,title,status,parent_issue_id,assignee_type,assignee_id`, the rows with no `parent_issue_id`. What you do depends on that root (`multica issue children <root-id> --output json`):

- **It is a bundle root with no `[P<num>-2]`.** Add the change as its next stage (**Run it**, last bullet).
- **Its `[P<num>-2]` exists.** The change is a separate root and starts now. No bundle, no blocker.
- **It is a single change, assigned to you, with the same owner as the new change.** Make the two a bundle:
  1. Create the bundle root as in **Build it** step 2: a plain title that covers both changes, the prefix and labels of the main one, `Owner` set to the open root's owner (Workspace Context, **Tickets**), assigned to yourself, `in_progress`, `--no-start`.
  2. Move the open root under it: `multica issue update <open-root-id> --parent <bundle-root-id> --stage 1 --no-start`. Then make it a sub-issue: drop the prefix from its title, remove its labels (`multica issue label remove`) and its `Owner` (`multica issue property unset`), and remove the owner's subscription (Workspace Context, **A sub-issue never notifies a person**). Its description, its children and its status stay; a frozen spec is never edited. Post ONE comment on it, with no mention: `Moved under <bundle key> as stage 1. A sub-issue now: no release of its own; <bundle key> releases.`
  3. Add the new change as stage 2, as in **Build it** step 3. From chat you create the sub-issue. A requester's ticket that holds the change is moved as in step 2, with `--stage 2`. Its status is `todo` when stage 1 already has its `[P<num>-1]` out of `backlog`, else `backlog`. At `todo`, wake it as a promotion does (**Run it**): ONE comment on it carrying your own mention. On a requester's ticket you are running, set `backlog` and end the run instead; stage 1 promotes it.
  4. Write the `## Stages` table on the bundle root (**Build it** step 4). Post ONE comment there, with no mention: `Bundle: <open key> (stage 1) and <new key> (stage 2) change <repo>. One release after stage 2.`

  A question card already open on the moved root stays there, and its answer still wakes you. A moved root at `waiting_input` is now a sub-issue: flip it `blocked` and the bundle root `waiting_input`. Every later ask goes on the bundle root.
- **It is assigned to dev-team, or its owner is another person.** Never move it. The change is a separate root held until that root closes: from chat, `chat-spec.md`, **A root that must wait for another root**; on a ticket run, add the blocker to the requester's ticket and post the hold comment (Workspace Context, **Holding a ticket for another ticket**).

A requester who asks to start a change "after <KEY>" on the same repo gets the stage order: the build of a stage never starts before the stage before it has merged. Never put a blocker between two roots of one repo that you could have bundled.

## Run it

Stages pipeline with a depth of one (Policy 05 statement 1c): the next slice's clarification, design and spec run while this slice builds; builds merge in stage order. Two wakes do the promoting.

**From a sub-issue's own run**, at Workflow C step 1 (the moment you create its `[P<num>-1] Implementation`):

- Check the stage before yours (`multica issue children <root-id> --output json`): every sub-issue `done` (or `cancelled`) and, for each, `multica issue pull-requests <child-id> --output json` shows a PR into `dev` with `state: merged` (a `cancelled` one, or a question with no change, needs none). Closed, or you are stage 1 → create `[P<num>-1]` at `todo` as usual. Not closed → create it at `backlog`, post ONE comment on your sub-issue (`[P<num>-1] <key> created at backlog: build barrier, stage <n-1> (<key>) not merged yet. <root key> promotes it.`), and end the run; the root promotes it. Your sub-issue stays `in_progress`.
- Only when you created `[P<num>-1]` at `todo`: promote the next stage, `multica issue update <next-id> --status todo`. Post ONE comment on the root: `Stage <n> building: [P<num>-1] <key> handed to dev-team. Stage <n+1> promoted: <key>.` Then, last, ONE comment on the promoted sub-issue carrying your own mention: `Stage <n> is building. Start this stage.` The platform holds a later stage while an earlier one is open, so the promotion alone starts nothing; the mention is the wake. Never promote more than one stage ahead: a stage whose `[P<num>-1]` waits at `backlog` promotes nothing.

**From a wake on a sub-issue that says the tasks it waited for have ended** (the platform's stage rule: the stage before yours closed). A sub-issue that never started (no round posted, no `[S<num>]` or `[P<num>-1]` child) starts now: run it. One that already started ends the run with no comment and no status change; the root's wake verifies the closed stage and promotes your `[P<num>-1]`.

**From a wake on the bundle root**: `multica issue children <root-id> --output json`.

- **`[P<num>-2]` exists.** Leave it out of the stage scan below. Not `done` yet: nothing to do; end the run with no comment. `done`: verify the `dev`→`main` PR is merged, then flip the root `done` with the final summary (Workflow C step 2).

Otherwise find the lowest stage with a sub-issue that is not `done`/`cancelled`:

- **Its sub-issues are running** (`todo`, `in_progress`, `blocked`) and none holds a `[P<num>-1]` at `backlog`. A `blocked` one is handled on its own ticket; never promote past it. Nothing else to do: end the run with no comment.
- **A sub-issue of it is `in_progress` with its `[P<num>-1]` at `backlog`** (`multica issue children <child-id> --output json`). The stage before it closed. Verify each sub-issue of that stage: `done`, and `multica issue pull-requests <child-id> --output json` shows a PR into `dev` with `state: merged`. Then promote the waiting phase, `multica issue update <phase-id> --status todo`, and the stage after it (its sub-issue `backlog` → `todo`) when one exists. The phase promotion is a wake; post no mention there. Post ONE comment on the root: `Stage <n> closed (<keys>, PR links). Stage <n+1> building: [P<num>-1] <key> promoted. Stage <n+2> promoted: <key>.` The stage after sits above a stage that is still open, so wake it last with ONE comment on it carrying your own mention, as above. Not verified → resolve on that sub-issue; promote nothing.
- **Its sub-issues wait in `backlog`.** The stage before it closed without promoting (its sub-issue was cancelled, or a question with no change). Verify that stage the same way, then promote: `multica issue update <next-id> --status todo`. Post ONE comment on the root: `Stage <n> closed (<keys>, PR links). Stage <n+1> promoted: <key>.`
- **No such stage.** The last stage closed. Verify it the same way, then release per the bundle-root shape in `SKILL.md`: ONE `[P<num>-2]` at stage `<last + 1>`, `todo`. When no package consumer can observe the change, stage none: flip the root `done` with `no republish: <reason>` in the final summary.
- **A further change for the same repo.** Found while the bundle is open and before `[P<num>-2]` exists: add it as a new last stage at `backlog` and add its row to `## Stages`; it is promoted when the stage before it hands its `[P<num>-1]` to dev-team. Never re-stage a sub-issue that has already started. Once `[P<num>-2]` exists, the change starts a new root.
