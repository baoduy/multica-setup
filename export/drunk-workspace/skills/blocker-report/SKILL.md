---
name: blocker-report
description: Defines the fixed completion-report, blocker-report and owner-escalation comment shapes every agent posts. Use when an agent finishes work, hits a blocker, escalates a decision to the owner on the root ticket, or writes a status comment on a sub-task.
---

# Reports — completion and blocker

Every report an agent posts uses one of the shapes below. The shape is fixed; only the EVIDENCE table grows with the work. Humans scan headings and tables, so the headings are literal and the prose is short.

**Writing rules for both shapes:** one idea per sentence, under 20 words, everyday words, no metaphors. One line per table cell. Commands and error text go in code blocks, never inside a sentence. Numbers as digits. Lead with the result.

## Completion report — any finished work

ONE comment in this shape when work is finished: sub-task done, stage promoted, fix verified, cycle delivered.

```markdown
## RESULT

✅ done — <what changed, one line> · <repo> · `<branch>` · `<commit>`
Deviations from the brief: none | <n>, see below

## DEVIATIONS

| # | Brief said | Done instead | Why (`file:line`) |
|---|---|---|---|

## EVIDENCE

| Check | Result |
|---|---|
| Build | 0 errors, 0 warnings |
| Tests | <n> passed, 0 failed, 0 skipped |
| @existing / @new | green / green |
| AT drift | `git diff <at_sha>..HEAD -- <paths>` empty; added tests: <file>, … |
| Repro RED | `bug-build` only: `at_sha <sha>` (tests + stubs only, pushed before any fix commit); <scenario> red at `at_sha` — <reason>, … |
| Coverage (touched classes) | min <n>% (<class>); all ≥ 80% |
| Branch hits | <n>/<n> new branches hit — or `none added` |
| Mutation | Stryker <score>%, <n> survivors dispositioned — or — manual: <n> guards, each went red |
| Assertions | fragment grep over added asserts: <n> matches, each anchored — or `0 matches` |
| Brief re-read | <n> edge cases named, <m> type-dispatch sites, each case and type a fact or "no fact, <reason>" |
| Comments | <n> comments re-read against the code; <n> fixed |
| Standards | <skills opened> · rule-ids: <ids> · reuse: <result> · SRP: <numbers> · DRY: <result> · docs: <n/a / url> |
| CodeGraph | <n> explore calls — or `unavailable — <why>` |
| Pack | clean |
| CI parity | gating checks (PR #<n>): <check>, … · `<workflow>: <step>` ✓, … · not local: <names> · jscpd <n> clones — or `jscpd n/a — no SonarCloud check on PR #<n>` · SonarCloud (pulumi component repos only): PR #<n> @ `<sha>` <n> open · Quality Gate <OK | ERROR: <metric>, …> · intended: `<rule>` `<file:line>` — <reason>; … — or `SonarCloud pending — <no PR yet | <sha> not analysed>` · CI facts cite their run: `<run id or check>`, … · on a throwaway merge with `origin/dev` `<sha>` — nothing skipped; a running sibling's `@new` red named by key (Policy 02 statements 6b, 6c, 1c) |
| Pre-review | <b> blocking, <i> important, <n> nit found · fixed <n> · LEFT OPEN <n> · subagent \| inline (<why>) |
| Diff | <n> files, +<a>/−<b>, inside §3 |
| Push | `HEAD` == `origin/<branch>` |

## LEFT OPEN

- <one line each> — or `none`
```

A `build-ui` Build (UI presentation, Policy 02 §1a) writes `n/a — UI presentation` in the @existing / @new, AT drift, Coverage, Branch hits, Mutation and Assertions rows, puts typecheck and lint in the Build row, counts its skips in the Tests row, and adds one row: `Skipped tests | <n>: <file> · <test> · <control it drove>, …` — or `none`.

A `build-excluded` Build (coverage-excluded wiring, Policy 02 §1e) writes `n/a — coverage-excluded (<Coverage scope row>)` in the Coverage, Branch hits and Mutation rows (and in @new, AT drift and Assertions when it has no `at_sha`), and adds one row: `Stack evidence | <scenario>: <literal output>; …` — one entry per `@stack` scenario.

A `build-waived` Build (owner test waiver, Policy 02 §1f) writes `n/a — waived by <owner> (§4 Test waiver)` in the Coverage, Branch hits, Mutation, @new, AT drift and Assertions rows. It adds no `Stack evidence` row.

Rules:

- **RESULT is one line plus the deviation count.** A deviation is anything the brief said that you did differently. It goes in the DEVIATIONS table with its reason, never in prose. Delete the DEVIATIONS section when there are none.
- **EVIDENCE rows are the checks your brief's "done when" names**, using the keys above so the leader and the gate read the same row every time. A skipped check is a row that says `skipped — <why>`, never a missing row. Roles without code (docs, release, review) keep only the rows that apply.
- **No other sections.** A large table (routes, endpoints, per-file numbers) goes into the PR description or a file in the repo, and EVIDENCE links to it.
- **Under 40 lines.** One comment per event: a stage promotion is ONE comment in this shape (RESULT = what closed and what is now `todo` with whom).
- Status and mention rules are unchanged and owned by your role skill.

## Blocker report — work cannot proceed

Whenever you flip an issue to `blocked`, escalate, or hand back a stuck cycle, the report on that ticket opens with these sections, in this order, before anything else. What the owner reads on the root ticket is the Escalation shape further down. A clarification round or spec preview (`multica-brainstorming`) keeps its own shape: its question card is the whole ask.

```markdown
## BLOCKER

**Ticket:** <KEY> · <title>
**Stuck on:** <one sentence: what cannot happen>
**Because:** <one sentence>
```
<the exact error line or command output, if any>
```
**I tried:** <1–3 bullets, one line each>
**I need:** <one action or one decision>
**From:** [@name](mention://agent/<uuid>)

## OPTIONS

**A ✅ Recommended — <action>.** Effort: <low / medium / high>. Risk: <one phrase>. Trade-off: <one phrase>.
**B — <action>.** Effort: … Risk: … Trade-off: …
**C — <park it / ship without X>.** Effort: … Risk: … Trade-off: …

Reply with the letter.

## QUESTIONS

1. <Question>? My guess: <answer>.
```

Rules:

- Headings are literally `## BLOCKER`, `## OPTIONS`, `## QUESTIONS` so they stay greppable. One blocker comment per event.
- Every field filled, each at most 2 short sentences. **I need** names a decision or action, never "please advise".
- 2 or 3 options. Exactly one `✅ Recommended`, first. Each option is decidable from its line alone. Include "park it" or "ship without" whenever it is a real choice. Options are things YOU can do once approved, unless the blocker is access, credentials or a business decision.
- `## QUESTIONS` only when a real question remains beyond choosing an option. Delete the section otherwise.
- Under 25 lines. Evidence, logs and links go below the three sections.
- The report is additive, not the delivery: an agent hop still needs `blocked` plus the handoff line on the parent (Workspace Context). A human hop goes up by a mention of your parent's agent at the end of this report, on your own ticket and with no handoff line on the parent (Workspace Context), until the root's agent posts the `## ESCALATION` below. A `## BLOCKER` on a sub-ticket never carries a member mention, and no ticket is assigned to a person: there **From:** names who must act in plain words.
- When it clears, reply in the same thread with what unblocked it, one line.

## Escalation — a decision for the owner, on the root ticket

The owner is asked on the ROOT ticket only (Workspace Context, Policy 10 statement 8). The root's assignee agent posts this, from the report on the ticket that waits: ONE question card on the root, with no `--parent` (Workspace Context, **A person is asked with a question card**). `run-medic` posts its own for a stopped run as a plain comment, a reply under the root agent's newest thread.

The text above the card (`--content-file`):

```markdown
## ESCALATION

**Ticket:** <KEY> · <title of the ticket that waits>
**Needs:** <one sentence: the decision or action only the owner can give>
**Because:** <one sentence>
**Details:** <KEY> — <its `## BLOCKER`, verdict or PR link>
**For:** [@<owner name>](mention://member/<owner user_id>)
```

The card (`--file`) asks ONE question, `id` `decision`. Each option's `id` is its letter:

```json
{"questions": [{"id": "decision", "type": "single", "title": "<the Needs line, as a question>",
  "options": [{"id": "A", "label": "A — <action>", "description": "<effect and risk, one line>", "recommended": true},
              {"id": "B", "label": "B — <action>", "description": "<effect and risk, one line>"},
              {"id": "C", "label": "C — park", "description": "<what waits>"}]}]}
```

Rules:

- The text carries the owner's member mention and no agent mention. The waiting ticket's own report carries no member mention.
- The options are the waiting ticket's own, with the same letters, so the answer maps back with no translation. Exactly one is `recommended`.
- Under 20 lines of text. Findings, logs and round histories stay on the waiting ticket; **Details** points at them.
- Flip the root `waiting_input` before you post the card, also when other work under it goes on. Flip it back to `in_progress` when the answer wakes you, unless another card on it is still open (Workspace Context).
- The answer wakes you, and it names the letter: ``- A — <action> (`A`)``. The owner's note under it is the guidance that option asks for. `- Not answered`, an `- Other: …` or a typed reply you cannot map to a letter: ask ONE new card in the same thread and stop. Otherwise relay it, unless your role skill gives that option another action: flip the waiting ticket `in_progress --no-start`, then ONE comment there with its assignee's mention, quoting and linking the answer. Then answer in the escalation thread with one line that says what you did.
- The server rejects a new thread from a run that a comment on the root itself started. There, post the card under that comment (`--parent`).

## Root-cause report (product-owner, Workflow A)

Same discipline. Open with the answer and the confidence, then the evidence table, then what is affected, then LEFT OPEN:

```markdown
## RESULT
<Confirmed defect | Not a defect | Question answered> — confidence <n>%. <One sentence: what is wrong and where.> <Next step: fix handed to dev-team | waiting for your confirmation | none needed.>

## EVIDENCE
| Claim | Evidence (`file:line`) |
|---|---|

## AFFECTED
- <component or user, one line each>

## LEFT OPEN
- <one line each> — or `none`
```
