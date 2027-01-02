---
name: multica-brainstorming
description: "You MUST use this before specifying or designing any feature, enhancement or behaviour change, and whenever an ask is underspecified (missing who, why, success or the binding constraint) before you plan, write or file anything. Runs the requester dialogue on the Multica ticket, or in chat when no ticket exists - a hypothesis with a confidence number, a question card with your best guess on every question, approaches, then a confirmed intent or a spec preview the requester approves - then hands off through the SDLC flow."
---

# Brainstorming Ideas Into Designs (Multica)

Turn an idea into an agreed design through dialogue with the requester, record it **on the Multica issue**, and hand it to the SDLC flow. On a ticket every wake is one turn: each round is ONE question card, and only the requester's answer moves the dialogue on. The design lives in the platform — never in a local file, never in a git commit.

What people ask for and what they actually want are different things. The cheapest moment to find that gap is before any spec, post or code exists: once building starts, the misfit gets rationalized into "good enough".

**When to skip:** an unambiguous, self-contained ask; a pure information request; a mechanical operation. **Needs a live requester:** the ticket thread is the requester, and each wake is one turn. With no ticket yet, the chat is the requester (**In chat**, below). Never run the dialogue in an autopilot or scheduled run — flag the underspecified ask as a blocker instead of guessing.

<HARD-GATE>
Write no spec, design or code, scaffold nothing, and take no implementation action until the requester has approved the spec preview (step 4): the `approved` answer on its card, or a written approval. This applies to EVERY change regardless of perceived simplicity.

A reply approves only the stage actually presented. Answers to a round, or a pick between options, do not approve a preview that has not been posted yet.

A preview the requester approved in chat is approved (**In chat**, below). Never post it again on the ticket.
</HARD-GATE>

## Precedence

Where your role skill already defines the procedure — product-owner's Workflow B, the seven sections of `sdlc-spec-template`, and the spec-review gate in `sdlc-flow-po-orchestration` — **that procedure owns the deliverable's shape and location.** This skill governs only the dialogue that produces it and the hand-off that follows. Workflows with no spec (A, D, E) use step 2 only, limited to what genuinely blocks the work. Never blend two contradictory procedures: follow the role skill and flag the mismatch to the workspace owner.

**Where you stop depends on your role.** product-owner runs every step and confirms through the spec preview (step 4) — never a separate intent confirmation first. Every role that never writes a spec — `claude_ultra`, Mika, blog-writer, docs-writer — runs steps 1–2, stops at the confirmed intent (step 2a), and then follows its own procedure.

## Anti-Pattern: "This Is Too Simple To Need A Design"

"Simple" work is where unexamined assumptions waste most effort. The preview may be five lines, but you MUST present it and get approval.

## Red Flags

| Thought | Reality |
|---------|---------|
| "They answered every question, so the preview is approved" | Answers release the preview, not the spec. Post it and wait for `approved`. |
| "The requester decided it, so the spec can say it" | A decision that waives a gate rule fails the gate. Raise it in the round (step 4). The one exception is the ticket owner's test waiver on code that never ships (step 4). |
| "I'll fold this new finding into the spec quietly" | Something new after approval re-opens step 2 with a short round. |
| "The message names one repo, so the rest of the attached document is out" | The document is the ask. Every part gets a ticket or the requester's own "leave it out". |
| "One more question round is cheap" | Every round costs the requester a reply round-trip. Ask everything independent now. |

## Checklist

Track these in your own todo list — never as Multica issues — and complete them in order:

1. **Read context** — ticket and thread first, then code
2. **Clarify** — questions, each with your best guess, ONE question card per round
2a. **Confirm intent** — roles that never write a spec stop here, confirmed on its card
3. **Propose approaches** — only when the requester has a real choice
4. **Present the spec preview** — ONE card, approved by the requester
5. **Record the design** — where your role skill says; the original ask survives
6. **Self-review what you recorded** — placeholders, contradictions, ambiguity, scope
7. **Hand off through the SDLC flow** — never implement off the back of your own design

Steps 2–4 loop until the requester approves the preview.

## 1. Read context

The ticket is context, not just the code:

- `multica issue get <id> --output json` — description, status, assignee, creator, parent, project.
- `multica issue comment list <id> --output json` — decisions already made. Read this BEFORE asking anything; never ask what the thread already answered.
- `multica issue children <id> --output json` and `multica issue metadata list <id> --output json` when the ticket has structure.
- Then code: `multica repo checkout <url> --ref dev`, CodeGraph before grep (`codegraph explore "<symbols or question>"`), every conclusion citing `file:line`. No evidence → say so; never guess.
- Pipeline YAML, build scripts and chart values are NOT in the code graph — read those files directly. A claim about a document (README, `docs/` page, design file) is checked against the document itself, never against a code inventory of it.

**Assess scope before detail.** If the request is several independent subsystems, say so in the first round and help decompose it into separate tickets rather than refining a design that should be three designs. Each piece gets its own ticket → design → delivery cycle. product-owner files pieces that change the same repo as staged sub-issues of ONE bundle root (Policy 05 statement 1c): pieces with no file in common share a stage and build in parallel, and a piece that must wait for another sits a stage later. The stage plan, with the reason for every later stage, is the guess on the scope question.

**List the parts of the ask** (Policy 06 statement 1b). The ask is the message plus every document it attaches or links as the requirement. Read all of it, and write down each separate thing to build or change with the repo that owns it. Check out every one of those repos, not only the one the message names: a repo named in the message places one part, it does not narrow the ask.

- The list goes into the first round, and your guess on scope is ALL of it. Never recommend leaving a part out. "It is another repo", "it needs its own ticket" and "that repo has open work" decide how a part is filed, never whether.
- Never offer "only <one part>" as a scope option. A part you think the requester may not want gets its own question that names it: "Build <part> too?", options `yes` (recommended) and `leave it out`.
- When the document and the message disagree on how wide the ask is, take the wider reading as your guess.

## 2. Clarify

Ask ONLY what research cannot answer: business rules, scope, priorities, trade-off preferences.

Each round is ONE question card (Workspace Context, **A person is asked with a question card**) that mentions the requester in its text: `mention://member/<id>`, from `creator_type`/`creator_id` of `multica issue get`. On a ticket product-owner created itself (a root from chat, a bundle root, a bundle sub-issue) the creator is product-owner, so the requester is the root ticket's `Owner` property. The card has two parts:

- **The text above the card** (`--content-file`): the requester's mention, then **My read:** your one-line hypothesis of what the requester wants, with an honest 0–100% confidence. Below ~70%, add on the same line what is still missing (who it is for, why now, what success looks like, the binding constraint). Keep what the requester said apart from what you assumed.
- **One question per open point** (`--file`), with `id` `q1`, `q2`, …: the `title` is the question, and the `description` is the evidence behind your guess. The options are the real answers, 2–6 of them. Your **guess** is the option with `"recommended": true`. Leave `allow_other` on, so the requester can write an answer you did not offer. Ask only questions that do not depend on each other's answers; a dependent question waits for the next round. One card holds at most 10 questions.

```json
{"questions": [{"id": "q1", "type": "single", "title": "Should the export include archived orders?",
  "description": "Guess from `OrderExport.cs:42`: the filter drops them today.",
  "options": [{"id": "no", "label": "No, keep them out", "recommended": true},
              {"id": "yes", "label": "Yes, include them"}]}]}
```

The answer names each question and the chosen option `id`, so every answer is traceable. A requester that is an agent (`creator_type` `agent`) gets no card, because only a person can answer one: ask it in ONE numbered comment with its `mention://agent/<id>`, a **Guess:** on every question.

A guess on every question, because reacting to a wrong guess is faster than writing an answer from nothing, and it exposes YOUR assumptions — which is what the dialogue exists to find. Guess where you expect push-back now and then, so agreement is not just politeness.

**Listen for "want vs. should want".** Answers that sound like best practice without specifics — "scalable", "clean architecture", "the standard approach", "we're supposed to…" — hide the real ask. Ask in the next round: *"If you didn't have to justify this to anyone, what would you actually want?"*

**Post every round as a card on the root ticket.** `multica issue question ask <root-id> --file ./questions.json --content-file ./round.md`, with no `--parent`. product-owner on a sub-issue it runs asks on the ROOT ticket and opens the text with the sub-issue's key and title: a person is asked on the root only (Policy 10 statement 8). Any other agent whose ticket is a sub-ticket asks no person: it hands the question up (Workspace Context). The server rejects a new thread from a run that a comment on that same ticket started: there the card goes under that trigger comment (`--parent`). The requester's answer wakes you wherever the card sits. The same holds for the confirmation (step 2a), the preview (step 4) and every reminder.

Flip the root `waiting_input` (a sub-issue you run: `blocked`, and its root `waiting_input`), post the card as the last command of the turn, then **STOP and wait**. The card is the whole ask; post no separate `## BLOCKER`. The requester's answer wakes you; flip the ticket `in_progress` before you work on it (the root stays `waiting_input` while another card on it is open). Repeat until zero open questions remain.

**What answers.** A submitted card answers the questions it names. A typed reply under the card answers what it settles. A question the requester left `- Not answered` takes your recommended option: carry it as `guess — <answer>` in the preview's Decisions (step 4), or on the intent lines (step 2a), so the approval covers it. A dismissed card, a status move, a resolved thread, or silence is not an answer and never confirms a guess. On such a wake, ask what is still open on ONE new card, and stop.

**Cover these before the preview** — they are what the spec gate most often finds nobody asked:

- **Out of scope** — what this change does NOT do.
- **Examples** — for each business rule, 1–2 cases with real values, plus one refusal or edge case. Agreed examples become the §5 scenarios.
- **Contract** — for each new or changed field: required or optional, allowed values, default, and what existing rows get. For each refusal: which field is at fault.
- **Break or add** — must any existing caller change (a package consumer, another service, an external client)? Additive or breaking is the requester's call, never yours.
- **Prerequisites** — anything outside the team the change waits on (a consent, a secret, another ticket), and who owns it.
- **Test scope** (Policy 02 statement 1e) — only for a touched surface that is wiring (an orchestration host such as an Aspire AppHost, container, compose or identity-realm definitions, configuration data, demo or load tools) and that the repo's coverage config on `dev` does not settle. Read the config first: `coverage.runsettings` `<Include>`/`<Exclude>`/`<ExcludeByFile>`, jest `collectCoverageFrom`/`coveragePathIgnorePatterns`, coverage.py `omit`, `codecov.yml` `ignore`. Config excludes it → no question; tag the scenarios only the running stack can show `@stack`. Config includes it → no question; it is tested like any code. Config missing or silent → ask once per surface: "Is <surface> proven by automated tests, or by a check on the running stack?" with your guess. A "running stack" answer becomes the §4 decision `<date> · <who> · Test scope: <surface> — proven on the running stack`. Never ask it about a surface with business rules or branching: that is tested, unless the owner waives it (step 4).

A decision made anywhere else — a side thread, another ticket, a chat — goes into the next round's text, so it lands on this ticket.

**Stop test.** You are done clarifying when you can predict the requester's answer to the next three questions you would ask. Several rounds without your confidence rising means the questions are wrong, not the requester: say so in the round and ask what you are missing.

## 2a. Confirm intent (roles that never write a spec)

When the stop test passes, post ONE card. Its text restates the intent in the requester's own words, one confirmable line each:

```
- Outcome:      <one line>
- User:         <who benefits>
- Why now:      <what changed>
- Success:      <how we know it worked>
- Constraint:   <the binding limit>
- Out of scope: <what we are explicitly NOT doing>
```

It asks ONE question, `id` `intent`, with two options and no recommendation: `yes` (Yes, that is it) and `change` (Change it: the requester names the lines in the note).

"Out of scope" is never optional: half of all misalignment is silent disagreement about what is NOT being built. Then STOP, statuses as for a round. A yes is the `yes` answer, or a written yes under the card. Not a yes: `change`, `- Not answered`, a dismissed card, "whatever you think is best" (delegation — re-ask with two concrete options), "sounds good" or "sure, go" (ambiguous — ask "anything to refine?"), a status move, a resolved thread, or silence. Fold corrections in and restate until an explicit yes. The confirmed restate is your deliverable's input; product-owner skips this step, because the spec preview carries the same lines.

## 3. Propose approaches

Only when the requester has a real choice: one question on that round's card with 2–3 lettered options (`id` `A`, `B`, `C`), your recommendation marked `"recommended": true` with its reason in the option's `description`. YAGNI ruthlessly — strip speculative features out of every option before you present it.

Options differ in behaviour, scope or contract — never in classes, layers or files. For product-owner that design belongs to dev-leader (Policy 06 statement 2).

## 4. Present the spec preview

ONE card, before any spec is written. Its text mentions the requester and holds:

- **Parts of your ask** — first, whenever the ask has two or more parts: one line per part, `<part> — <repo> — this ticket | own ticket | LEFT OUT (your answer, <date>)`.
- **Summary** — two sentences: what changes, who benefits.
- **Done means** — the result a person can observe when the change works.
- **Rules** — each business rule, with its agreed examples.
- **Contract** — each new or changed field and endpoint, or `none`.
- **Placement** — the owning repo, each new dependency, additive or breaking, or `stays inside <repo>`.
- **Not in this change** — one per bullet.
- **Decisions** — each answer so far, with who gave it and where. A question the requester left unanswered is listed as `guess — <answer>`.

Before posting, check the rules against each other. Two rules that cannot both hold ("an empty group can be moved" and "no group is its own parent") are a question for the requester, not a spec.

Then check each rule and decision against what the spec gate never accepts. The one requesters hit most: testing is never optional (`sdlc-spec-template`), so any answer that waives, defers or skips a test is a gate `blocker`, whoever decided it. Two answers pass. One is a `Test scope` decision on wiring the repo's coverage config does not settle (the **Test scope** item in step 2, Policy 02 statement 1e). The other is a test waiver from the ticket's resolved owner (Policy 10 statement 2), in their own reply, for code no shipped artifact uses: an Aspire AppHost and the apps only it starts, test projects, test helpers (Policy 02 statement 1f). Check the repo first: no deployed or packed project references the surface, and it holds no security or authorization code, no published package's public API and no bug fix's reproduction. If the checks pass, record it in §4 as `<date> · <owner> · Test waiver: <surface> — <reason>`. If a check fails, name the code the waiver cannot cover, and ask about it. Never carry any other waiver into the preview. Ask about it in the next round: quote the gate rule, and offer options that can pass. A change to the rule itself is a policy change for the workspace owner, never a spec decision.

The card asks ONE question, `id` `preview`, with two options and no recommendation: `approved` (Approved as shown) and `change` (Change it: the requester names the lines in the note). Then **STOP**, statuses as for a round. Only the `approved` answer, or a written `approved` under the card, releases step 5. Anything else starts a new round: `change`, `- Not answered`, a dismissed card.

The approval covers only what the preview said. If you find something new after it (a rule conflict, a hidden caller, a second repo), stop, post a short round about that point only, and get a new approval.

## 5. Record the design on the issue

The Multica issue is the durable home of the design.

- **Keep the original ask.** Before the first description write, post the requester's original description as ONE comment headed `Original request` (no mention) unless the thread already has one.
- **product-owner** — the spec goes into the ticket description per `sdlc-flow-po-orchestration` Workflow B, built from the approved preview; every Decisions line becomes a §4 Decisions entry.
- Write the file **inside your working directory** (e.g. `./spec.md`), then `multica issue update <id> --description-file ./spec.md`. Delete the file afterwards. Treat a failed write as fatal — never let a stale file from another run leak in.
- Diagrams, screenshots, renders: `multica attachment upload <path>`. That command is the only thing that actually delivers a file to a reader.
- **Never make a local path the deliverable** — no `docs/…/design.md` as the record, no git commit, no absolute path or `file://` link in a comment. A runtime path is dead to every reader but you. Reference code locations as inline code (`path/to/file.cs:42`), never as a link.
- **No ticket yet?** Run the dialogue in the conversation (**In chat**, below). product-owner creates the ticket on the requester's go-ahead and assigns it to itself: the root of a spec approved in chat (Policy 06 statement 1a), or a bundle root and its sub-issues (Policy 05 statement 1c), which no stage would wake otherwise. Every other role ASKS whether to create an issue, never auto-creates one, and never assigns it to itself.

## 6. Self-review what you recorded

Re-read it with fresh eyes and fix inline — one pass, no loop:

1. **Placeholders** — any "TBD", "TODO", empty section, or vague requirement?
2. **Consistency** — do sections contradict each other, or the approved preview?
3. **Coverage** — every part of the ask is carried, ticketed or left out by the requester; every preview decision is recorded; every agreed example is a scenario.
4. **Scope** — is this one deliverable, or does it need splitting into separate tickets? Same-repo pieces are staged sub-issues of one bundle root.
5. **Ambiguity** — could a requirement be read two ways? It is a question for the requester, not your pick.

## 7. Hand off through the SDLC flow

The approved design is input to the delivery pipeline, never a licence to implement. Shared contract: `sdlc-flow-delivery-pipeline`. Your terminal step depends on your role:

- **product-owner** — the design becomes the main-ticket spec. Feature or enhancement → spec-review gate, then Workflow C once APPROVED. CI/CD or a Helm chart → Workflow D, straight to `devops`, no spec gate. A new service → Workflow F: the settled brief goes to `service-architect` as `[P<num>-1] Design`, no spec gate. You stay read-only on code throughout.
- **blog-writer and docs-writer** — the confirmed intent (step 2a) is the brief for your post or docs PR; carry on with your own procedure.
- **`claude_ultra` and Mika** — you never spec or implement. Stop at the confirmed intent (step 2a), write it into the ticket you file, and route per your own routing rules: product work to `product-owner` (a new service's design included), CI/CD and Helm charts to `devops`, docs to `docs-writer`.

## In chat (no ticket yet)

The conversation is the dialogue, in plain text: a chat has no question card. Steps 1–4 run in it, with the same content and in the same order. What changes:

- **A round is one chat message.** Replies are fast, so ask a few questions at a time, the most important first, each numbered and with its **Guess:**. Play back what you understood before you go on.
- **Finish every question in the chat.** Walk the whole **Cover these before the preview** list and pass the stop test (step 2) before the preview. A question left for the ticket costs the requester a second trip.
- **One preview per ticket.** Each `own ticket` part gets its own preview, all shown before you ask for the go-ahead. The chat is not finished while a part has no ticket and no "leave it out" from the requester.
- **Show the preview in the chat** (step 4). End it with: "Reply `approved` and I create the ticket, or name the lines to change."
- **The go-ahead is the approval.** A written reply that clearly says to go ahead (`approved`, `ok`, `yes, create it`) approves the preview as shown. A reply that changes or adds a line starts a new round: show the changed preview and ask again. A go-ahead before any preview approves nothing: answer with ONE message that holds the questions still open, your guess on each, and the preview built on those guesses. List each such guess under Decisions as `guess — <answer>`, so the next go-ahead covers it.
- **Record decisions, never the conversation.** The ticket gets the key decisions as Decisions lines (`<date> · <who> · <decision>`): each answer that settled a rule, a scope line, a contract value or a trade-off. Never paste or summarise the chat on a ticket.

Then, by role:

- **product-owner** — on the go-ahead, create the ticket with the finished spec and open the spec gate in the same run. Ask for no approval on the ticket (Policy 06 statement 1a). Procedure: `sdlc-flow-po-orchestration` `references/chat-spec.md`.
- **Every other role** — confirm the intent in the chat (step 2a), then follow your own routing rules. A ticket you file carries the confirmed intent lines, never the chat.

Mention only the requester in a dialogue card or comment. Never mention another agent there: every agent mention link enqueues a run, even a quoted one.

Status discipline on your own ticket: finished → `done` (never `in_review` — it fires no trigger and strands the ticket); waiting on the requester's answer (a round, the confirmation or the preview) → the root `waiting_input` (a sub-issue you run: `blocked`), flipped before you post the card, because hourly run recovery hands an agent-assigned `in_progress` ticket whose run has ended to its human owner; genuinely stuck → `blocked` plus a plain comment for whoever must unblock you.
