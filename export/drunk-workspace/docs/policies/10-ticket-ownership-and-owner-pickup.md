# Policy 10 — Ticket Ownership & Owner Pickup

| | |
|---|---|
| **Policy ID** | DRK-POL-10 |
| **Version** | 1.7 |
| **Status** | Active |
| **Owner** | product-owner (sets `Owner` on the roots it creates; every agent shares the resolution duty) |
| **Applies to** | Every ticket in the workspace — main tickets, spec-review sub-tasks, phase tickets, dev sub-tasks, gate handoffs, arch/BDD findings, and autopilot-filed issues |
| **Related skills** | [`sdlc-flow-delivery-pipeline`](../../skills/sdlc-flow-delivery-pipeline/SKILL.md) · [`sdlc-flow-po-orchestration`](../../skills/sdlc-flow-po-orchestration/SKILL.md) · [`sdlc-flow-squad-leader-playbook`](../../skills/sdlc-flow-squad-leader-playbook/SKILL.md) · [`spec-review-gate`](../../skills/spec-review-gate/SKILL.md) · [`pr-review-gate`](../../skills/pr-review-gate/SKILL.md) |
| **Enforced at** | product-owner, squad leaders, spec/PR gates, arch-reviewer, autopilots |

> **Authority.** This policy is the source of truth for *who the human owner of a ticket is*
> and *how an agent finds them*. The related skills **implement** the resolution order and
> the root-only ownership rule; the `Owner` custom-property definition below is the shared
> mechanism. Amend this policy first, then cascade — see
> [change control](00-policies-index.md#change-control).

## Owner pickup at a glance

```
   agent needs the human owner of a ticket
                 │
                 ▼
   walk parent_issue_id up to the ROOT ticket (a root is its own root)
                 │
                 ▼
   ① ROOT ticket's `Owner` property set? ──────────────── yes ─▶ that member
                 │ no
                 ▼
   ② ROOT ticket creator_type == member? ───────────────── yes ─▶ root creator_id
                 │ no (agent creator / lookup failed)
                 ▼
   ③ workspace owner (multica workspace member list, role owner)  ◀── LAST resort

   A person owns the ROOT only, and is asked there only: ONE `## ESCALATION` question
   card on the root, with their mention. A sub-ticket is owned by its assignee agent:
   no `Owner`, no member assignee, no member mention, no member subscriber.
```

## Purpose

Before this policy, agents that needed a human — a gate handing back a review, a squad
escalating a blocker — resolved the human inconsistently. Some walked to the ROOT creator
first; the review gates skipped straight to the **workspace owner**. On an agent-created
root (a QC-filed defect, an arch finding promoted to a bug) that shortcut always landed on
the workspace owner, so *every* ticket appeared to be owned by one person (an owner-pickup incident in a sibling
workspace, see CHANGELOG). This policy makes ownership **explicit, held on the root ticket, and resolved the same
way by every agent**, so the right human is reached and the workspace owner is only ever the
fallback.

## Scope

- **In scope**: resolving the human owner of any ticket; stamping ownership at create time;
every human handoff (a gate out of rounds, a squad escalation, a clarification, an FYI) and where it is delivered.
- **Out of scope**: *agent* assignment and wake mechanics (Policy 05 statements 5 and 6;
the Workspace Context, "Status and wakes"); which human makes which *decision* (Policy 05 escalation
map). This policy answers only **which human**, not what they are asked to do.

## The `Owner` custom property

- The workspace defines a custom issue property named `**Owner**` (drunk-workspace type
`actor` — a single member). It is the deliberate, machine-readable designation of a
ticket's human owner.
- Read it: `multica issue property list <issue-id> --output json`.
- Set it: `multica issue property set <issue-id> --name Owner --value "<member-name-or-id>"`.

## Policy statements

1. **Every ticket has exactly one resolvable human owner.** An agent that needs a human for
 a ticket MUST be able to name that member — resolution never ends in "unknown".
2. **The owner is resolved from the root ticket** (the "owner pickup" order). Walk
 `parent_issue_id` up to the root, the ticket with no parent. The owner is (1) the root's
 `Owner` property; else (2) the root's `creator_id` when its `creator_type` is `member`;
 else (3) the workspace owner (`multica workspace member list --output json`, role
 `owner`). The first step that yields a member wins. This is the single order every agent
 uses; no role resolves ownership any other way. An `Owner` value a sub-ticket still
 carries from before v1.5 is ignored.
3. **The `Owner` property is authoritative when set.** Because it is the deliberate
 designation, a set `Owner` on the root outranks the root creator — it is checked first
 (statement 2). This lets an agent-filed root name a human the automatic creator lookup
 could not.
4. **A person owns the root ticket only; an agent owns every sub-ticket.** `Owner` is set on
 the root and nowhere else. A sub-ticket's owner is its assignee agent: it carries no
 `Owner`, it is never assigned to a member, and no comment on it carries a member mention.
 Right after creating a sub-ticket, its creator removes the subscription the platform gave
 the owner — and the root's member creator, when that is someone else:
 `multica issue subscriber remove <new-id> --user-id <user_id>`. A removal that fails never
 fails the creation; the creator notes it in its report. So a person's inbox follows root
 tickets, and the tree under a root stays agent traffic. Why: in the 30 days to 2026-12-26,
 115 of the owner's 151 inbox rows were on sub-tickets (see CHANGELOG).
5. **An agent that files a ROOT ticket sets `Owner` to the human the work is for.** A root
 created by an agent (QC-consolidated defect, arch finding routed as a bug, autopilot
 escalation) has no member creator, so step 2 of the order cannot help a descendant — the
 creating agent MUST stamp `Owner` explicitly.
6. **Never hardcode a member name or UUID for owner routing.** Resolve at runtime, every
 time, via statement 2. A pinned name/UUID in a skill, agent instruction, squad briefing,
 or autopilot is a policy violation — it silently breaks when ownership changes and it
 reintroduces the "one person owns everything" failure.
 The same rule holds for every other id an instruction could pin — agent, squad and project — resolved with `multica agent|squad|project list --output json` at run time. An agent mention link is the sharpest case: it is a wake wherever it appears, so an instruction states the recipe and never the link (Workspace Context, Status and wakes). A platform-generated squad roster is not a pin.
7. **The workspace owner is the last resort, never the default.** Reaching step 3 means
 steps 1–2 both failed; if that happens often it signals agent-filed roots with no `Owner`
 (statement 5), not correct routing.
8. **A human handoff is an `## ESCALATION` question card on the root, never an assignment.** A
 sub-ticket that needs the owner goes up the tree: its agent flips it `blocked` and reports
 on its own ticket, ending the report with the mention of its parent's agent, and each
 leader passes it on the same way ([Policy 05](05-sdlc-delivery-lifecycle.md) statement 5).
 The hand-up never lands on the root as a handoff line: the platform refuses a new
 top-level comment from a run that a comment on that same ticket started, so the root's
 agent must be woken on the child.
 The root's assignee agent — a squad's leader; or, when a member or nobody holds the root,
 the agent that owns the highest ticket under it — flips the root `waiting_input` and posts
 ONE `## ESCALATION` on it as a question card ([Policy 05](05-sdlc-delivery-lifecycle.md) statement 5): the options,
 each under its letter, and the owner's member mention (`blocker-report`). That mention is
 the notification: it puts the card in the owner's inbox and starts no run. The owner
 answers the card with a click, or replies in its thread. The answer wakes that agent,
 which flips the root back to `in_progress` (unless another card on it is still open) and
 relays the decision down to the ticket that waits. No agent assigns a ticket to a member to get a decision.
 product-owner's own comments to a person — a clarification round, a spec preview, an FYI —
 go on the root ticket too, also when the work is a sub-issue. Two things are not handoffs
 and stay as they are: a root whose deliverable awaits a human sits `in_review`
 ([Policy 05](05-sdlc-delivery-lifecycle.md) statement 5), a triage finding is filed for a
 person (statement 10), and `run-medic`'s guard issue is a root filed for the workspace
 owner.
9. **Gates never contact a person.** `spec-review-gate` and `pr-review-gate` pin `ESCALATED`,
 report on their own sub-task and hand up (statement 8). `release-manager` hands a critical
 release up the same way. The root's agent resolves the owner by statement 2 — no
 workspace-owner shortcut. `run-medic` is the one agent outside a cycle that posts an
 `## ESCALATION`: a stopped run may be the very chain that would have carried it
 ([Policy 05](05-sdlc-delivery-lifecycle.md) statement 9d).
10. **Finding-filers file to the resolved triager.** `arch-reviewer` (and any monthly sweep)
  assigns findings to the human triager resolved at runtime — for an unattended sweep with
  no member-created parent, that resolves to the workspace owner via step 3, but it is
  resolved, never hardcoded. A finding is a triage item for a person, not a delivery
  sub-ticket: it keeps its member assignee and its `Owner`, also when it is filed under the
  sweep's run issue. It is the one exception to statement 4.

## Roles & responsibilities

- **product-owner** — sets `Owner` on any root it files itself, never on a child; removes the
owner's subscription from every child it creates; posts the `## ESCALATION` on its roots and
relays the owner's reply (statement 8).
- **Squad leaders** — create sub-tasks with no `Owner` and remove the owner's subscription from
each; on a root cycle they post the `## ESCALATION` themselves, on a phase cycle they hand up
to product-owner.
- **spec/PR review gates, release-manager** — hand up (statement 9); they never mention or
assign a person.
- **run-medic** — posts the `## ESCALATION` for a stopped run on that ticket's root.
- **arch-reviewer / autopilots** — resolve the triager/audience at runtime (statement 10),
never a pinned UUID.
- **workspace owner** — the escalation valve of last resort (step 3); not the default owner.

## Definition of Done / compliance

- Any open ticket resolves to a **non-null member** through the order in statement 2.
- No open sub-ticket is assigned to a member, and none created after v1.5 carries `Owner` or
keeps the owner subscribed (triage findings excepted, statement 10).
- Every decision asked of a person is a question card on a root ticket (`run-medic`'s
hand-off, a plain comment, excepted), and that root sits `waiting_input` until the answer.
- No skill, agent, squad, or autopilot contains a hardcoded member name/UUID for owner
routing (`grep` for the workspace owner's UUID returns only the Policy 09 identity header,
historical audit notes, and the blog domain).

## Enforcement

- **At every human handoff** — the root's agent resolving the human applies statement 2; an
escalation that jumped to the workspace owner while the root had an `Owner` or a member
creator is a defect, and so is a decision asked on a sub-ticket.
- **At create time** — an agent-filed root with no `Owner` is a defect in the creating agent's
run. So is a sub-ticket created with an `Owner`, a member assignee or a member mention, or left
with the owner subscribed.
- **Monthly architecture-review sweep** and code review catch hardcoded UUIDs reintroduced
into skills/agents.

## Exceptions & waivers

- The Policy 09 workspace-identity header (`Owner | <workspace owner>`) legitimately names
the human — it is the single source of who the current owner *is*, not a routing hardcode.
- Historical/audit references naming a person (e.g. "authorized the REST exception on
2026-07-27") and the `drunkcoding.net` blog-domain references are not owner routing and are
out of scope.
- No agent may waive statement 6 (no hardcoding) on its own; a genuine need for a fixed
assignee is a policy amendment, not a local exception.

## References

- [Policy 05 — SDLC Delivery Lifecycle](05-sdlc-delivery-lifecycle.md) — escalation map, wake/status discipline.
- [Policy 09 — Agent Roles & Responsibilities](09-agent-roles-and-responsibilities.md) — workspace-identity header, triager routing.
- The Workspace Context, **Tickets** ("The human owner lives on the root ticket" and the resolution order) and **Status and wakes** ("A person is asked on the root ticket only") — the implementing contract every agent run carries.
- Incident: an owner-pickup incident in a sibling workspace (see CHANGELOG) — gate resolved to workspace owner because the 2-step order skipped the `Owner` property; the fix that motivated this policy.

