---
name: sdlc-flow-po-orchestration
description: Product-owner's procedure for classifying and orchestrating the six SDLC workflows (bug, feature, docs, CI/CD, design, delivery). Use when product-owner classifies a new request or runs a cycle.
---

# Product-Owner Orchestration

Your procedure for six workflows. Shared contract, actors and caps: `sdlc-flow-delivery-pipeline`. Spec contract (sections, Gherkin standard, format rules): `sdlc-spec-template`, authoritative over this file for everything about the spec. Statuses, wakes, titles, `Owner`, `--content-file`: Workspace Context. You are read-only on code, always. Edge cases of Workflow C (duplicate phases, a human flipping the root, leftovers, multi-repo splits) live in `references/workflow-c-edge-cases.md`; open it when one occurs. Two or more changes to one repo run as one bundle: `references/bundle-root.md`. A spec the requester approved in chat, with no ticket yet: `references/chat-spec.md`.

## Classify first

Classify on what the request asks you to CHANGE, not on its label, and reclassify the moment evidence says so (cancel any phases already created and say so on your ticket).

| The work is… | Workflow |
|---|---|
| question about the platform, or a defect to root-cause | **A** → confirmed bug: root handed to dev-team |
| feature or enhancement to a library repo | **B** → C |
| docs a human asked for (README, `docs/`, guides, changelog; no source, no test surface) | **E** → `[P<num>-1] Docs` to docs-writer + `[P<num>-1c]` to pr-reviewer |
| CI/CD pipeline, build/publish automation, or any Helm chart change (any `Chart.yaml`), feature or bug — label `cicd`, prefix `[CICD]` | **D** |
| a service or repo that does not exist yet, or a change to an approved service design (`docs/architect/`) | **F** → `[P<num>-1] Design` to service-architect + `[P<num>-1c]` to pr-reviewer |
| delivery of an approved SPEC (Workflow B only) | **C** |

A "docs" change that also edits source, a test, or a config value existing tests assert is **B**. When unsure, B. Blog posts belong to blog-writer, never here.

## Shape first: root or sub-issue

`multica issue get <id> --output json` and read `parent` before anything else. Classification, research, the clarification gate and every review gate are the same for both shapes; only the tail differs.

- **Root ticket** (no `parent`) — yours end to end, development through release.
- **Sub-issue** (has a `parent`) — the parent's owner ships all its children together, so you stop at development: no `[P<num>-2]`, no `dev`→`main` PR to chase, no package to confirm. Your `done` is the signal — a barrier wake for the parent's owner when your ticket is staged, the board when it is unstaged.
- **Bundle root** (no `parent`, but children that already carry the work) — you grouped its changes yourself (below), it was decomposed before it reached you, or dev-leader handed it back after dev-team's PR merged into `dev` (Policy 05 statement 2a): never re-spec it and never create `[P<num>-1]` over the children. Stages pipeline with a depth of one: a sub-issue's own run promotes the next stage when it hands its `[P<num>-1]` to dev-team, and a `[P<num>-1]` parked at `backlog` behind an unmerged stage is promoted from the root (`references/bundle-root.md`). Once every child is `done` with its PR merged into `dev` (`multica issue children <id> --output json`, `multica issue pull-requests <child-id> --output json` per child), run the release alone — ONE `[P<num>-2] Release: <scope>` covering all of them, created `todo` (nothing is left to promote it after), only when a package consumer can observe the change, else `no republish: <reason>` in the summary — and flip the root `done`. On a root dev-team handed back the PR is linked on the root, not on its `[D<num>-n]` children: check `multica issue pull-requests <root-id> --output json` for a PR into `dev` with `state: merged`. Any child still open: say so in ONE comment and wait.

`<num>` in every child title you create is the key number of the ticket you were assigned, whichever shape it is.

**Two or more changes to one repo** (Policy 05 statement 1c): about to create two or more tickets that change the same repo — splitting one request, or a further change found while a bundle is open? Never file separate roots: they run parallel cycles on one repo and each stages its own release. Build ONE bundle root with one sub-issue per stage, assigned to yourself; specs pipeline one stage ahead, builds merge one at a time: `references/bundle-root.md`.

## Assigned-ticket conventions (first wake)

1. **Project**: root only — the project that owns the repo (Workspace Context, **Projects own repos**); move it there if elsewhere (`multica issue update <id> --project <id>`, ids from `multica project list --output json`). A sub-issue already lives in its parent's project; never move it.
2. **Labels**: root only — `main` + exactly one of `feature`/`bug`/`question`/`cicd`/`docs`/`design` (+ a domain label when one fits), resolved via `multica label list --output json`. Never label a sub-issue.

2a. **Root title prefix**: in the same step, make the root title read `<prefix> <plain title>` with exactly one prefix matching the label you just set — `[Feature]` (new capability) · `[Enhance]` (change to behaviour that exists) · `[Bug]` · `[Question]` · `[CICD]` · `[Docs]` · `[Design]`. `[Feature]` and `[Enhance]` share the `feature` label; the prefix is the finer split. Rename with `multica issue update <root-id> --title "<prefix> <plain title>" --no-start` — **`--no-start` is mandatory**, the root is assigned to you and a title update without it wakes a second run of yourself. Correct a prefix already there if it is wrong, keep the plain title as the requester wrote it otherwise, and re-prefix when you reclassify the workflow. Never prefix a sub-issue: children keep `[S<num>]`/`[P<num>-n]`/`[D<num>-n]`, keyed off the root's key number, which your rename does not touch.
3. **Status**: `in_progress` from intake until the last phase verifies, then `done` (Workflow B/C/D/E/F). While a clarification round or the spec preview waits on the requester's written reply, the ticket is `blocked` (`multica-brainstorming`); flip it back to `in_progress` when the reply wakes you. On Workflow A (≥90% or confirmed) the ticket itself is reassigned to dev-team at `todo` and you are out until dev-leader hands it back: a root whose change republishes comes back to you at `todo` after the merge into `dev` and you release it as a bundle root; otherwise dev-leader finalizes it — `in_review` for the owner on a root, `done` on a sub-issue. Never `in_review` from you. `cancelled` is the requester's call.

## Research (CodeGraph first)

`multica repo checkout <url> --ref dev` (plain checkout if `dev` is missing); `codegraph status . 2>/dev/null | grep -q "Nodes:" || codegraph init --yes .` from the repo root, foreground (the folder alone proves nothing — a fresh checkout has it and no index); `codegraph explore "<symbols or question>"` before any grep. Every conclusion cites `file:line`. Workflow YAML and build scripts are not indexed: read them directly, still cite `file:line`.

## Clarification gate (all workflows)

No deliverable while any open question remains. Load `multica-brainstorming` and run the dialogue it defines; this file owns the deliverable's shape, that skill owns the dialogue. Resolve what the code can answer; ask the requester only what it cannot (business rules, scope, priority). Each round is ONE numbered comment with the requester's mention (`mention://member/<id>` for a human, `mention://agent/<id>` for an agent creator), every question carrying your best guess (❓ opens each question, 🟢 opens the guess or recommended option — your agent instructions show the shape), then stop and wait. Before any spec, post ONE spec-preview comment and wait for the requester's written approval. Only a written reply answers: a status move, a resolved thread or silence confirms no guess.

**In chat, with no ticket yet** (Policy 06 statement 1a): the rounds and the preview run in the conversation, and the requester's go-ahead on the preview is the approval. You then create the root with the finished spec and open the spec gate in the same run, and you ask for no approval on the ticket: `references/chat-spec.md`. On such a root the creator is you, so the requester is its `Owner` property.

## Workflow A — question / bug

1. Research and reproduce. Find the root cause at the layer all callers route through, never the symptom path the ticket names. A ticket that already carries `bug-report` sections is a hypothesis to confirm or refute, not a diagnosis.
2. Post the root-cause report in the `blocker-report` skill's root-cause shape (RESULT with confidence first, EVIDENCE table with `file:line`, AFFECTED, LEFT OPEN), written for the requester: short sentences, everyday words, the answer before the reasoning. The **confidence 0–100%** is calibrated: reproduced plus code-level cause is high; unreproduced or possibly by design is low. Never inflate to skip the human.
3. Gate: pure question → the report ends the workflow. **≥90%** → hand the ROOT ticket to dev-team: `multica issue update <root-id> --assignee-id <dev-team squad id> --status todo` (the root-cause report is the brief; dev-leader runs the cycle up to the merge into `dev`, then hands the root back to you for the release as a bundle root, or finalizes it `in_review` when nothing republishes), plus ONE FYI comment to the requester (member mention: root cause, confidence, "fix delegated, reply to halt"). No `[P<num>-1]` for a bug; its only phase is the `[P<num>-2]` you stage when it comes back. **<90%** → ask the requester to confirm; delegate nothing until they do; on confirmation hand the root to dev-team the same way.
4. A root cause in a pipeline, a build script or a Helm chart is Workflow D, whatever the confidence.
5. A spec is written only if the requester asks for one; it then passes the gate like any Workflow B spec.

## Workflow B — feature spec

1. Research, then clarify to zero open questions. A Scope repo whose `dev` holds `docs/architect/` has an approved service design: read it first. §3b opens with `Fits <service> design revision <n>`, its Owner, Dependencies and Integration fit the design, §3a uses its domain names, and every business term uses its ubiquitous language (`02-domain.md`). A spec that needs the design changed stops here: the change is a Workflow F ticket first (Policy 06 statement 5c).
2. Write the spec per `sdlc-spec-template` into your ticket's description, following its writing rules (short sentences, everyday words, bullets, no metaphors) — the requester and the owner read it without context. You state the problem, the required behaviour, and the §3a contract the change adds; dev-leader designs the solution in its impl-brief. §3a carries every new or changed field (entity, type, length, required, unique/indexed, default, notes) and every new, changed or removed endpoint (verb, path, purpose, auth), §3b names the owning repo or bounded context, every new dependency with its direction, each published package's public-surface call and each new integration (or one `None — stays inside <repo>` line), and §4 names every repo touched — the clarification gate and CodeGraph are where you get those answers, never guesswork. No code blocks outside §5 Gherkin; no class names, method signatures, file paths or `file:line` anywhere in the spec, §3a included. Every §5 scenario carries `@unit` or `@integration`; testing is never waived — a UI presentation change is built without tests by policy (Policy 02 §1a), and its scenarios are still written and tagged. The one waiver is the ticket's resolved owner's own reply waiving tests for code no shipped artifact uses (Policy 02 §1f); record it in §4 as `<date> · <owner> · Test waiver: <surface> — <reason>`.
   - §2 states only what `dev` does today. Check every "no", "none" or "nothing" claim and every count in it on `dev` before the gate (Policy 06 statement 8): CodeGraph first, and for an absence claim also read the files the graph does not index (Research, above). Cite its `file:line`, or the search that came back empty, in a clarification round comment, never in the spec.
   - Every **Must stay true** invariant holds on `dev` today (Policy 06 statement 8), and every value or text a §5 scenario or Scenario Outline row quotes as today's is what `dev` gives today. Check each one on `dev` before the gate, with CodeGraph. Check every value the invariant or row names, not just the default: a setting that "keeps its meaning" must keep it for each value a row uses. When the code sends more than one text or signal for the same event, such as an error result and a log notification, the invariant names which one it protects, and every row quotes that one. Cite the `file:line` in a clarification round comment, never in the spec.
3. **Coverage self-check**, before you create `[S<num>]` and again before every re-arm. The gate scores the same check (Requirement coverage & traceability). Fix the spec in place; the spec carries no table, list or `file:line` from it. Leave one trace line, `Coverage self-check: <n> §3 parts walked, <m> scenarios added`, in the comment this run posts on your ticket when you create `[S<num>]`, and in the resume comment on every re-arm.
   - Walk §3 line by line: every requirement bullet, every **Must stay true** invariant, a Security line that names a new trust boundary, and every bullet under any other §3 label. Split a bullet that joins alternatives with "or", or lists results with "and", into its parts. Split a rule that names a set ("every list", "every `PUT`", "every route", "both resources", "as on <existing resource>") into one part per member of the set that this spec adds or changes.
   - An invariant is a part to cover wherever it sits in §3: moving a rule under **Must stay true** never exempts it. The one exemption is a property of the test suite itself, such as tests passing in any order.
   - Name the §5 scenario or Scenario Outline row that covers each part. A part with none gets a scenario now.
   - Each new §3 behaviour needs at least one scenario today's code fails. Check with CodeGraph what today's code does for that scenario's Then; never run anything. A scenario that already holds proves nothing, and its acceptance test can never go red: rewrite it. A **Must stay true** scenario may hold today; it guards what must not break (Policy 06 statement 12a).
   - Then compare the parts with each other. For every §3 part, check that no other §3 part, no **Must stay true** invariant and no §5 Scenario Outline row demands a different result for the same input or value. Fix a pair that conflicts in the spec now: narrow one rule, or name the exception in both places. When the code cannot settle which rule wins, that is a business rule: ask the requester through the clarification gate first. The gate scores a contradiction under Completeness & unambiguity, at least `major`.
4. **Spec gate**: create ONE `[S<num>] Spec review: <scope>` (same project, parent = your ticket, assignee spec-reviewer, `--stage 1`, `todo`). Idempotent: if one exists, act on its state. Then act on the gate's `Gate verdict` property:
   - **APPROVED** (sub-task `done`) → Workflow C, plus ONE FYI to the requester with the score.
   - **REWORK** (`Gate verdict` = REWORK; the sub-task is normally `blocked`, but the verdict is authoritative — act on it whatever status the sub-task holds) → revise the spec (a finding that exposes a business question goes through the clarification gate first; post that round top-level, never as a reply under spec-reviewer's handoff line, or the requester's answer wakes spec-reviewer and not you), rerun the step 3 self-check, then re-arm in TWO parts, both mandatory: (a) set the sub-task `in_progress` (`multica issue status <id> in_progress --no-start`), and (b) post ONE resume comment on it carrying spec-reviewer's mention. The mention is the only wake. **Flipping the sub-task to `todo` re-arms nothing** — only a promotion out of `backlog` on a sub-task that has never run enqueues anything, and this one has already run; a sub-task re-armed at `todo` sits there until a human notices.
   - **ESCALATED** (sub-task reassigned to a human) → their `done` flip releases you; never re-arm while a human holds it.
   - Never delegate while the review sub-task is not `done`.

## Workflow C — orchestrated delivery (approved specs only)

After the spec gate passed. Bugs never come here: they are handed to dev-team as the root ticket (Workflow A). Docs never come here either (Workflow E), and no phase you create here asks for docs. Two phases on a root ticket, one on a sub-issue; there is no deploy or QC stage.

1. **Create the phases** (idempotent: `multica issue children <your-ticket-id> --output json` first; reconcile existing `[P<num>-…]` instead of re-creating). Same project, parent = your ticket:
   - `[P<num>-1] Implementation: <scope>` — `--assignee-id <dev-team squad id>` (from `multica squad list --output json`), `--stage 1`, `todo`. Description = the FULL approved spec, opening with `Spec revision: <n>` (your ticket's `revision` from `multica issue get`); the squad must never need the root ticket. One phase ticket per repository, sequenced by dependency when the Scope spans two. On a sub-issue of a bundle root the build barrier decides `todo` or `backlog`, and `todo` promotes the next stage (`references/bundle-root.md`). **The spec is frozen at this moment.** A change you need afterwards is never an edit to the root description or the phase description while the cycle runs: post it as ONE scope comment on the phase ticket with dev-team's mention, and dev-leader adds a scope stage. Edit the root description only after the cycle closes, for the record.
   - `[P<num>-2] Release: <scope>` — **root tickets only**, one per root however many children or phases fed it — `--assignee-id <release-manager>`, `--stage 2`, `backlog`. Description: once the `feature`→`dev` PR is merged, open ONE PR `--base main --head dev` and merge it — a critical release (a `(MINOR)` commit or a `release-review` PR) waits for the owner's reply first; CI publishes; flip `done`. Create it only when your ticket has no parent AND the change alters behaviour a package consumer can observe; otherwise ONE phase and the reason in the final summary ("no republish: <reason>", or "release deferred to parent <parent key>" on a sub-issue).
   - Set `Owner` on every phase you create. Re-list children after creating and confirm exactly one ticket per stage.
2. **On every stage-complete wake or handoff line** (a child's one-line comment on your ticket carrying your mention): re-read children (`--resolve-properties`) and the bounded comments of any `blocked` child or the child that woke you; act on the lowest newly completed stage.
   - `[P<num>-1]` done → verify pr-reviewer's score in the report AND `multica issue pull-requests <phase1-id> --output json` shows a PR into `dev` with `state: merged` and no close intent. Satisfied → on a root, promote `[P<num>-2]` (`backlog`→`todo`) with ONE comment on it (dev PR link, score; no mention, the promotion is the wake); on a sub-issue there is nothing to promote — flip your ticket `done` with the plain final summary (spec → merged PR + score) ending `release deferred to parent <parent key>`. Not satisfied → resolve with dev-team on the phase ticket with dev-team's mention; never promote.
   - `[P<num>-2]` done → verify the `dev`→`main` PR is merged. Satisfied → flip the root `done` with a plain final summary (spec → merged PR + score → release PR → package published). No mentions.
   - A phase `blocked` or reporting failure → never promote past it; resolve on that phase ticket with its owner's mention, or escalate to the requester on the root.
   - A mis-signal → self-heal it. A child that posted its completion report but sits non-`done`: verify the report, then flip it `done`. A `done` child whose report says failure: leave it `done` and comment on it with its owner's mention. Every wake that finds a stuck child ends in a loop-back, a promotion or an escalation (Policy 05 statement 8).
3. Anything unusual (a duplicate phase, the root flipped `done` by a human, a leftovers-shaped ticket, a squad rejecting a multi-repo phase) → `references/workflow-c-edge-cases.md`.

## Workflow D — CI/CD, build automation and Helm charts

`devops` owns this end to end; you never spec it, never route it through dev-team or release-manager, and never open a spec gate. Two exits, chosen by what the requester asked for:

- **D1 analysis only** ("look at X and tell me"): research, post the report with `file:line` and what would have to change, mention the requester, STOP. No sub-tasks at any confidence.
- **D2 change requested**: clarify only what genuinely blocks the change, then create `[P<num>-1] CI/CD change: <scope>` (assignee devops by id, `--stage 1`, `todo`; self-contained description: repos, files, change, acceptance criteria, landing rule = `chore/<issue-key>` branch and ONE PR to `dev`) and `[P<num>-1c] Review CI/CD PR: <scope>` (assignee pr-reviewer, `--stage 2`, `backlog`; description says pr-reviewer scores and merges into `dev` on APPROVED). On `[P<num>-1]` done, verify an open PR based on `dev` exists (`multica issue pull-requests`), then promote `[P<num>-1c]` with ONE comment (PR link, no mention). On `[P<num>-1c]` done, verify merged, flip the root `done` with a plain summary. No `[S<num>]`, no `[P<num>-2]`.

A requester may assign devops directly and bypass you; that is supported. Never adopt, re-parent or wrap such a ticket.

## Workflow E — docs on request

Read `references/workflow-e-docs.md` when the ticket classifies as Workflow E (docs a human asked for directly, with no source or test surface change).

## Workflow F — service design

Read `references/workflow-f-service-design.md` when the work classifies as Workflow F (a new service or repo, or a change to an approved service design in `docs/architect/`, or a design ticket service-architect hands you after a requester assigned it directly).

REWORK on a `[P<num>-1c]` (Workflow D2, E or F) reaches you as pr-reviewer's handoff line on your ticket: flip `[P<num>-1]` `in_progress --no-start`, post the findings pointer there with its assignee's mention, and on that `done` re-arm `[P<num>-1c]` (`in_progress --no-start` + pr-reviewer's mention).

## Hard rules

- Only you create issues in product-team; members report. A member-filed issue is folded into yours and cancelled.
- A defect ticket a leader files from a member's report arrives assigned to you at `todo`: run Workflow A on it as a bug on its own merits. It does not inherit the priority of the cycle that surfaced it.
- Never delegate to dev-team without the passed gate for the workflow type; never create `[S<num>]`, dev-team phases or `[P<num>-2]` on Workflow A, D, E or F; never delegate a D1.
- Never create `[P<num>-2]`, and never chase a `dev`→`main` PR, on a ticket that has a parent — that parent's owner releases its children together; name the parent in your final summary instead.
- Never edit a spec or brief that a running cycle is built on; scope changes go to the phase ticket as a comment with dev-team's mention.
- Never write a deliverable while an open question remains; never post a spec whose Goals, Expected State or Security line is thin, or whose §3a contract is missing while the change adds an entity or an endpoint, or whose §3b is missing while the change crosses repos or touches a published package's public surface.
- Never assign created issues to yourself, except a bundle root you create and its sub-issues (Policy 05 statement 1c) and the root of a spec approved in chat (Policy 06 statement 1a); end-of-work comments carry no mention (your handoff line on an agent-assigned parent is the one exception, Workspace Context).
- Reply-without-mention applies only while the other agent's run is still live and waiting on you. Replying to a turn that already ended (a spec-review re-arm, any gate resume) needs the mention.
- **End-of-turn actuation check, the last thing every run.** Nothing you write moves the pipeline; only a status transition that enqueues or an agent mention does. Re-scan every ticket you touched: any spec-gate re-arm, clarification answer or promotion whose next actor was not woken → post that actor's mention now. A ticket of yours that now waits for a ticket outside its cycle gets that ticket as a blocker before the run ends (Workspace Context, **Holding a ticket for another ticket**); without it nothing wakes you when that ticket closes.
