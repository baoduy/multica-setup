# Escalations to the owner — on the root ticket

Open this when a ticket under one of your roots needs a decision from the owner, when the owner answers one, or when you run a sub-issue and must ask a person. A person is asked on the ROOT ticket only (Policy 10 statement 8). You post the `## ESCALATION` there. No sub-ticket is assigned to a person or carries a member mention. On a bundle the root is the bundle root, never the sub-issue.

## Post it

1. Read the report on the ticket that waits: its `## BLOCKER` + `## OPTIONS`, or its verdict.
2. Resolve the owner from the root (Workspace Context, **Tickets**).
3. Flip the root `waiting_input`, also when other work under it goes on. Leave the waiting ticket as it is: `blocked`, with its agent.
4. Post ONE question card on the root (no `--parent`) in the `blocker-report` Escalation shape, as the last command of the turn: its text holds the waiting ticket's key and title, what the owner must decide and the owner's member mention; its options are the waiting ticket's own, each `id` its letter. No agent mention. The hand-up reaches you as a mention on the child's own ticket, so your run is on that child and may open a new thread on the root. When a comment on the root itself started your run, the server rejects a new thread there: post the card under that comment (`--parent`).

| What waits | Arrives as | Options |
|---|---|---|
| spec gate out of rounds | your mention at the end of spec-reviewer's verdict on `[S<num>]`; `[S<num>]` `blocked`, `Gate verdict` = ESCALATED | A accept the spec as it is · B one more round with guidance · C park · D cancel the ticket |
| standalone PR gate out of rounds (`[P<num>-1c]`, Workflow D2 or E) | your mention at the end of pr-reviewer's report on `[P<num>-1c]`; `Gate verdict` = ESCALATED | A merge as-is · B one more round with guidance · C park · D close the PR |
| design PR that passed (`[P<num>-1c]`, Workflow F) | your mention at the end of pr-reviewer's report on `[P<num>-1c]`; `Gate verdict` = APPROVED, sub-task `blocked` | A merge · B revise with guidance · C park · D close |
| critical release (`[P<num>-2]`) | your mention at the end of release-manager's report on `[P<num>-2]` | A merge now · B hold until a fix lands |
| dev-team's cycle (`[P<num>-1]`) | your mention at the end of dev-leader's comment on `[P<num>-1]`: an ESCALATED PR gate, 2 failed fix attempts, or a closed PR | the options in dev-leader's or pr-reviewer's report |

## Act on the reply

The owner answers the card, and that wakes you: the answer names the option's letter. A typed reply under the card wakes you too, and so does a reply posted top-level on the root. Flip the root `in_progress`, unless another card on it is still open (Workspace Context). Confirm the author is a member, the resolved owner. No letter, `- Not answered`, or an answer you cannot map: flip the root `waiting_input` again, ask ONE new card in the same thread and stop.

- **Spec gate.** A → flip `[S<num>]` `done` yourself. `Gate verdict` stays ESCALATED: a `done` `[S<num>]` at ESCALATED is a spec the owner accepted, and it is a passed gate. Go to Workflow C, and say in the FYI that the owner accepted the spec. B → revise the spec per the guidance, rerun the coverage self-check, then re-arm spec-reviewer (`in_progress --no-start`, then its mention, quoting and linking the reply). C → wait. D → cancel `[S<num>]` and the ticket.
- **Standalone PR gate.** A → flip `[P<num>-1c]` `in_progress --no-start`, then ONE comment there with pr-reviewer's mention, quoting and linking the reply; it merges. B → flip `[P<num>-1]` `in_progress --no-start` and post the guidance there with its assignee's mention; on that `done`, re-arm `[P<num>-1c]` the same way. C → wait. D → ask the PR's author to close it (flip `[P<num>-1]` `in_progress --no-start`, then ONE comment there with its mention), cancel `[P<num>-1c]`, and close the root as the owner said.
- **Design PR.** `workflow-f-service-design.md` step 6.
- **Critical release.** A → flip `[P<num>-2]` `in_progress --no-start`, then ONE comment there with release-manager's mention, quoting and linking the reply; it merges. B → wait. The owner replies A when the fix is merged into `dev`.
- **dev-team's cycle.** C → wait. Any other letter: relay it. Flip `[P<num>-1]` `in_progress --no-start`, then ONE comment there with dev-team's mention, quoting and linking the reply. dev-leader carries it out.

Then answer in the escalation thread with one line that says what you did.

## A stopped run (run-medic)

`run-medic` parks a sub-ticket whose run stopped at `blocked` and leaves a one-line park note on it. It flips the root `waiting_input` and posts its own `## ESCALATION` there, under a thread you started, so the owner's reply wakes you (Policy 05 statement 9d). Act only on the owner's reply, never on run-medic's note alone.

- `resume <KEY>` → re-arm that ticket: flip it `in_progress --no-start`, then ONE comment there with its assignee's mention ("the last run stopped; continue from what is on the ticket"). A ticket under dev-team's phase is dev-leader's to re-arm: relay the reply on the phase ticket with dev-team's mention.
- `cancel <KEY>` → cancel that ticket and reconcile its cycle.
- Anything else → do what it says.
- A reply you cannot tie to one ticket, or a thread that also holds another open question of yours: ask ONE question in the thread.

When the ticket named is your own (the root, or a sub-issue you run), resume it yourself.

## Your own questions on a sub-issue

You run some sub-issues yourself: a bundle stage, or a sub-issue under someone else's root. A round, a preview or a bug confirmation for one is a question card on the ROOT ticket too, and an FYI is a plain top-level comment there. Each opens with `<KEY> · <title>` of the sub-issue. For a card the sub-issue goes `blocked` and the root `waiting_input` first; the requester's answer wakes you: flip both `in_progress` (the root only when no other card on it is open) and continue on the sub-issue. An FYI changes no status.
