# Spec approved in chat — create the ticket, ask for no second approval

Open this when a requester talks to you in chat and no ticket holds the ask (Policy 06 statement 1a). The dialogue itself is `multica-brainstorming`, **In chat**. This file covers what you do around it.

## Before the go-ahead

- Classify first (`SKILL.md`). Only a feature or enhancement (Workflow B) ends in the steps below. For any other workflow, say which one it is and ask whether to file the ticket.
- Research as on a ticket: checkout, CodeGraph first. Cite `file:line` in your chat messages, never in the spec.
- Ask every question in the chat, and show the preview there. Nothing is left for the ticket.
- Two or more changes to one repo run as a bundle root (`bundle-root.md`). Each sub-issue's description opens with the preview the chat approved for that piece, headed `Preview approved in chat — <requester>, <date>`. That piece's run writes its spec from that preview and posts none.

## On the go-ahead (one run)

1. **Requester.** The person in this run's **On Behalf Of** block. Resolve the member: `multica workspace member list --output json`, the entry with that name or email, its `user_id`. No block, or no match: ask for their Multica name in the chat. Never guess, and never fall back to the workspace owner.
2. **Spec.** Write it into `./spec.md` per Workflow B step 2, built from the approved preview. Each Decisions line of the preview becomes one §4 Decisions line, `<date> · <who> · <decision>`. Key decisions only: each answer that settled a rule, a scope line, a contract value or a trade-off. No questions, no rejected options, no chat text. Then run the Workflow B step 3 coverage self-check on it.
3. **Root.** In the project that owns the repo:
   `multica issue create --title "<prefix> <plain title>" --project <project-id> --assignee-id <your agent id> --status in_progress --no-start --property "Owner=<requester user_id>" --description-file ./spec.md`
   `--no-start` is mandatory: without it the create starts a second run of yourself. The prefix is `[Feature]` or `[Enhance]`. Add the labels `main` + `feature` (`multica issue label add`), as at intake. Delete `./spec.md`.
4. **Record.** ONE comment on the root, with no mention:
   `Approved in chat — <requester>, <date>. Ask: <the request in the requester's words, 1–2 sentences>. Coverage self-check: <n> §3 parts walked, <m> scenarios added.`
   It stands in for the `Original request` comment and for the rounds. Nothing else from the chat goes on the ticket.
5. **Gate.** Create `[S<num>]` as in Workflow B step 4, with the requester's subscription removed from it. Its verdict wakes you on the ticket. Workflows B and C continue there as on any root.
6. **Reply in the chat.** Give the root key and the `[S<num>]` key. Say that the spec gate runs now, and that you ask again only when the gate finds a business question or fails 5 rounds.

## After the ticket exists

- Never post a preview or ask for approval on this root. The `Approved in chat` comment is the record of the approval.
- The root's creator is you. The requester is its `Owner` property: mention that member in any later round, FYI or escalation.
- A point found after the go-ahead (a gate finding that exposes a business question, a rule conflict, a second repo) is ONE short round on the ticket, about that point only (`multica-brainstorming` step 4).
- **A test waiver cannot ride the chat.** Policy 02 statement 1f needs the owner's own reply in the ticket thread, and the spec gate checks for it. When the chat agreed a waiver: create the root as above but no `[S<num>]`, flip the root `blocked`, then post ONE question card on the root whose question names the surface and asks the owner to confirm the waiver there: `waive` or `test`, no recommendation. Add the §4 `Test waiver` line and open the gate when the owner's `waive` answer wakes you.
