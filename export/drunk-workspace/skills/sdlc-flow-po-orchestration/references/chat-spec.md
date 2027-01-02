# Spec approved in chat — create the ticket, ask for no second approval

Open this when a requester talks to you in chat and no ticket holds the ask (Policy 06 statement 1a). The dialogue itself is `multica-brainstorming`, **In chat**. This file covers what you do around it.

## Before the go-ahead

- Classify first (`SKILL.md`). Only a feature or enhancement (Workflow B) ends in the steps below. For any other workflow, say which one it is and ask whether to file the ticket.
- List the parts of the ask, attached and linked documents included (`multica-brainstorming` step 1). Parts in different repos are separate roots, each with its own preview. Open work in a repo changes how its part is filed (the bundle bullet below), never whether it is.
- Research as on a ticket: checkout, CodeGraph first. Cite `file:line` in your chat messages, never in the spec.
- Ask every question in the chat, and show the preview there. Nothing is left for the ticket.
- Two or more changes to one repo run as a bundle root (`bundle-root.md`). So does a change for a repo that already has an open root: check for one before step 3 (`bundle-root.md`, **A change for a repo that already has an open root**). Each sub-issue's description opens with the preview the chat approved for that piece, headed `Preview approved in chat — <requester>, <date>`. That piece's run writes its spec from that preview and posts none.
- Before you ask for the go-ahead, check the list: every part is in a preview shown, or the requester answered "leave it out" to a question that named it.
- A go-ahead on only some of the previews creates nothing yet: settle the other parts first, then create every ticket in one run.

## On the go-ahead (one run)

Several previews: run steps 2–3 for each of them first. Then put each root's key into the other specs' `Not in this change` lines (`multica issue update <id> --description-file ./spec.md --no-start`), and only then run steps 4–5 on each root.

1. **Requester.** The person in this run's **On Behalf Of** block. Resolve the member: `multica workspace member list --output json`, the entry with that name or email, its `user_id`. No block, or no match: ask for their Multica name in the chat. Never guess, and never fall back to the workspace owner.
2. **Spec.** Write it into `./spec.md` per Workflow B step 2, built from the approved preview. Each Decisions line of the preview becomes one §4 Decisions line, `<date> · <who> · <decision>`. Key decisions only: each answer that settled a rule, a scope line, a contract value or a trade-off. No questions, no rejected options, no chat text. Then run the Workflow B step 3 coverage self-check on it.
3. **Root.** In the project that owns the repo:
   `multica issue create --title "<prefix> <plain title>" --project <project-id> --assignee-id <your agent id> --status in_progress --no-start --property "Owner=<requester user_id>" --description-file ./spec.md`
   `--no-start` is mandatory: without it the create starts a second run of yourself. The prefix is `[Feature]` or `[Enhance]`. Add the labels `main` + `feature` (`multica issue label add`), as at intake. Delete `./spec.md`.
4. **Record.** ONE comment on the root, with no mention:
   `Approved in chat — <requester>, <date>. Ask: <the request in the requester's words, 1–2 sentences>. Coverage self-check: <n> §3 parts walked, <m> scenarios added. Parts of the ask: <part> — this ticket | <KEY> | LEFT OUT; …`
   It stands in for the `Original request` comment and for the rounds. Nothing else from the chat goes on the ticket.
5. **Gate.** Create `[S<num>]` as in Workflow B step 4, with the requester's subscription removed from it. Its verdict wakes you on the ticket. Workflows B and C continue there as on any root.
6. **Reply in the chat.** Give the root key and the `[S<num>]` key. List every part of the ask with its ticket key, or `LEFT OUT`. Say that the spec gate runs now, and that you ask again only when the gate finds a business question or fails 5 rounds.

## After the ticket exists

- Never post a preview or ask for approval on this root. The `Approved in chat` comment is the record of the approval.
- The root's creator is you. The requester is its `Owner` property: mention that member in any later round, FYI or escalation.
- A point found after the go-ahead (a gate finding that exposes a business question, a rule conflict, a second repo) is ONE short round on the ticket, about that point only (`multica-brainstorming` step 4).
- **A test waiver cannot ride the chat.** Policy 02 statement 1f needs the owner's own reply in the ticket thread, and the spec gate checks for it. When the chat agreed a waiver: create the root as above but no `[S<num>]`, flip the root `waiting_input`, then post ONE question card on the root whose question names the surface and asks the owner to confirm the waiver there: `waive` or `test`, no recommendation. Add the §4 `Test waiver` line and open the gate when the owner's `waive` answer wakes you.

## A root that must wait for another root

Use this when the root you are about to create cannot start until another root closes: it needs that root's published package from another repo, or `bundle-root.md` leaves the two as separate roots of one repo. Two roots of one repo that you can bundle are never chained this way.

Create it held:

- **Step 3** with `--status todo --blocked-by <KEY>` in place of `--status in_progress` (the flag repeats, one per ticket still open). Keep `--no-start`. The blocker goes on the create call itself, never in a later update. Never use `backlog`: the platform holds the blocker's wake while a ticket is parked.
- **Step 4**, then ONE hold comment with no mention: `Held until <KEY> is done (blocker registered). <one sentence: what this ticket needs from it>.`
- **No step 5.** Create no `[S<num>]`.
- **Step 6** gives the root key, says that it is held and names the ticket it waits for.

The close of the last blocker wakes you on the root. A comment from `run-medic` with your mention on this root is the same wake: the platform's did not come. Read how each blocker ended: `multica issue get <KEY> --output json --fields status`.

- **All `done`.** Flip the root `in_progress`. Check the spec against what shipped. Where the description names something that shipped under another name or shape, correct it. A rule, a scope line or a contract value that no longer holds is ONE short round on the ticket (**After the ticket exists**). Then run step 5.
- **One `cancelled`.** What the ticket waited for was never delivered. Flip the root `waiting_input`, then post ONE question card to the requester: build it without that ticket, change the scope, or cancel this ticket. Create no `[S<num>]` before the answer.
