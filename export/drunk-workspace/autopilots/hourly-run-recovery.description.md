# Goal

Every hour, find the tickets whose agent run stopped without finishing and hand each one to its human owner. A stuck ticket is the owner's to resolve, never automation's (Policy 05 statement 9d): this autopilot never wakes, retries or nudges an agent. Two classes, both handed over the same way:

- **A — the run was killed.** The task ended `failed`: an API error, the runtime going offline, the daemon restarting mid-task, or a permanent error such as a spend limit or context length.
- **B — the run abandoned its turn.** The task ended `completed` with no error, but the ticket never reached `done` or `blocked`, typically because the agent ended its turn waiting on something it backgrounded.

# Context

- **Audience** — each ticket's human owner (resolved per the Workspace Context, **Tickets**), and the workspace owner for an escalation. This autopilot runs in `run_only` mode and creates NO run issue: the `blocked` flip and the hand-off comment on the ticket's root are the record. A run that finds nothing stranded leaves no trace at all.
- **Scope** — every agent in this workspace, read at run time with `multica agent list --output json`, never hardcoded. Only a LEAF issue (no sub-issues) that is ASSIGNED TO AN AGENT, sits at `todo` or `in_progress`, has no task in flight and no open blocker is handed off. A ticket held by an open blocker (Workspace Context, **Holding a ticket for another ticket**) waits for that ticket, and the platform wakes its assignee when the blocker closes. An issue assigned to a member is already with a person; one assigned to a squad or to nobody has no agent run.
- **Detection signal.** Issue status alone tells you nothing: a run that dies or gives up leaves the issue exactly as it was. The signal is the AGENT TASK joined against the issue (`multica agent tasks <agent-id> --output json`: `status`, `error`, `issue_id`, `created_at`, `completed_at`). Since Multica 0.17.3 an `agent tasks` row carries `result: null`, so the script reads a run's last output from `multica issue runs <issue-id> --output json`, the row whose `id` is the task's `id`. **Never filter class B on the wording of `result.output`**; the structural fact (task completed, leaf issue still open, no newer task) is the signal.
- **Constraints**
  - **You never decide for the owner.** No retry, no wake, no agent mention, no judgment on whether the error is transient. The owner reads the error and decides.
  - **A hand-off ends the matter for this autopilot.** The ticket is then `blocked`, so the script drops it from every later sweep. Nothing else to record.
  - Lookback is 6 hours. Ignore runs older than that.
  - **Blast-radius guard**: more than 3 stranded tickets in one run means the detection logic is wrong, not that the platform melted. Hand off nothing and escalate instead (step 6). Steady state is zero or one.
  - No self-loop is possible: `run_only` tasks carry an empty `issue_id`, so they never appear as stranded work.
  - **The owner is asked on the ROOT ticket, and the answer must reach the root's agent** (Policy 10 statement 8). A stopped ticket is never assigned to a person. A stopped sub-ticket gets one park line from you (step 5), never the escalation. When a human later replies inside a thread, the backend wakes the agent that authored that thread's ROOT comment. Step 5's `--parent` exists for exactly that; do not simplify it away.
  - **`/note` opens every hand-off comment.** An agent's comment on a squad-assigned ticket, or on a sub-task under one, wakes the squad leader unless it carries an agent mention or opens with `/note`; a member mention does not stop that wake.
  - Your only writes are the `blocked` flip, the park line on a stopped sub-ticket, the hand-off comment on the root and the escalation issue of step 6. You never cancel, close or create work otherwise, and never touch code or branches.
- **Inputs** — none; hourly schedule.

# Steps

1. **Build the candidate list with the fixed script — never your own pipeline.** Write this script to `./detect.sh` in your working directory exactly as given, and run it with this exact line, in one shell call: `bash ./detect.sh 2> ./detect.err; echo "detect_exit=$?"; grep -c 'SWEEP PARTIAL' ./detect.err || true`. It prints the script's exit code as `detect_exit=<n>` and then the number of `SWEEP PARTIAL` lines in `./detect.err`. Do not rewrite, "simplify" or re-implement it in Python, and never keep its files in `/tmp`: a hand-rolled pipeline that parses a shared `/tmp` file line by line silently drops the rows it cannot parse, among them a RUNNING task.

   ```bash
   multica agent list --output json > ./agents.json || echo "SWEEP PARTIAL: agent list failed" >&2
   jq -r '.[].id' ./agents.json | while read -r a; do
     multica agent tasks "$a" --output json || echo "SWEEP PARTIAL: agent tasks failed for $a" >&2
   done > ./tasks.json
   jq -s --slurpfile agents ./agents.json --argjson now "$(date -u +%s)" '
     def ts: sub("\\.[0-9]+"; "") | fromdateiso8601;
     ($agents[0] | map({(.id): .name}) | add) as $names
     | [.[][] | select((.issue_id // "") != "")]
     | group_by(.issue_id)
     | map((sort_by(.created_at) | last) as $n
         | select(all(.[]; .status | IN("running", "pending", "dispatched", "queued") | not))
         | select(($n.created_at | ts) >= $now - 6*3600)
         | (if $n.status == "failed" then "A"
            elif $n.status == "completed" and ($n.completed_at | ts) <= $now - 1800 then "B"
            else empty end) as $class
         | {class: $class, issue_id: $n.issue_id, agent_id: $n.agent_id, agent_name: $names[$n.agent_id],
            task_id: $n.id, created_at: $n.created_at, completed_at: $n.completed_at,
            error: ($n.error // "" | .[0:200])})
   ' ./tasks.json > ./raw.json || echo "SWEEP PARTIAL: candidate join failed" >&2
   jq -c '.[]' ./raw.json | while read -r row; do
     i=$(jq -r .issue_id <<<"$row"); t=$(jq -r .task_id <<<"$row")
     issue=$(multica issue get "$i" --output json </dev/null) && kids=$(multica issue children "$i" --output json </dev/null) \
       && runs=$(multica issue runs "$i" --output json </dev/null) \
       && out=$(jq -r --arg t "$t" '[.[] | select(.id == $t) | .result.output // ""] | .[0] // "" | tostring | .[0:200]' <<<"$runs") \
       || { echo "SWEEP PARTIAL: issue lookup failed for $i" >&2; continue; }
     jq -c --argjson issue "$issue" --argjson kids "$kids" --arg out "$out" --slurpfile agents ./agents.json '
       select($issue.assignee_type == "agent" and ($issue.status | IN("todo", "in_progress")) and $kids.total == 0
              and ($issue.blocked_by // [] | all(.closed)))
       | . + {identifier: $issue.identifier, title: $issue.title, status: $issue.status,
              assignee_name: ([$agents[0][] | select(.id == $issue.assignee_id) | .name] | .[0]), output: $out}' <<<"$row" \
       || echo "SWEEP PARTIAL: issue filter failed for $i" >&2
   done | jq -s . > ./candidates.json
   ```

   A `detect_exit` other than 0, or a `SWEEP PARTIAL` count above 0, means the sweep is partial: hand off nothing and go to step 6. Only `SWEEP PARTIAL` lines count; the "More runs available" note in `./detect.err` is expected. The runtime shell can be zsh, where `status` is a read-only variable: never store the exit code in a variable named `status`, read the printed `detect_exit=` line instead. An exit code or count you cannot read also means the sweep is partial: go to step 6. `./candidates.json` is the ONLY source of stranded tickets for the rest of the run; `agent_name` names the stopped agent, `assignee_name` the ticket's agent assignee, `identifier` / `title` the ticket. An issue missing from the file is not stranded — never look it up, count it, comment on it or report it.

2. **What the script already decided — do not re-filter it.** It concatenates every agent's recent task history and reduces it to the NEWEST task per `issue_id` across all agents (any agent's later task on the issue means it moved on). It keeps an issue only when the `issue_id` is non-empty, the newest task was created within the last 6 hours, and NO task on that issue is `running`, `pending`, `dispatched` or `queued`. It then keeps it only when it is a LEAF (`total == 0`), ASSIGNED TO AN AGENT, at `todo` or `in_progress`, and every ticket in its `blocked_by` is closed. It adds `assignee_name`, the agent the ticket is assigned to, which is often not `agent_name`, the agent whose run stopped (a leader's run on a member's sub-task, a gate's run on a leader's ticket). Its `class` is `A` for a newest task `failed`, `B` for a newest task `completed` at least 30 minutes ago; the grace period keeps you from racing a leader about to promote the next stage in its own turn.

3. **Apply the guard.** More than 3 rows in `./candidates.json`: hand off NOTHING and go to step 6.

4. **Resolve each root, its agent and its owner.** For each row, walk up to the root: `multica issue get <id> --output json`, then the same for its `parent_issue_id`, until that field is null. A ticket with no parent is its own root. The owner is the root's `Owner` property (`multica issue property list <root-id> --output json`), else the root's creator when `creator_type` is `member`, else the workspace owner (Workspace Context, **Tickets**). Read that member's `name` and `user_id` from `multica workspace member list --output json`. The root's agent is its `assignee_id` when `assignee_type` is `agent`, and that squad's `leader_id` (`multica squad list --output json`) when it is `squad`; treat a root held by a member or by nobody as having none.

5. **Hand each ticket off.** Immediately before each one, re-run `./detect.sh` with the step-1 run line, read its result as in step 1, and confirm the ticket is still listed: `jq -e --arg i <issue-id> 'any(.[]; .issue_id == $i)' ./candidates.json`. A non-zero exit means something moved it while you worked: skip it silently. Then:

   a. Park it: `multica issue status <issue-id> blocked`. It stays assigned to its agent. If that fails, post no comment: the sweep is partial; go on with the next ticket and end at step 6.

   b. Find where to attach, on the ROOT: `multica issue comment list <root-id> --roots-only --output json | jq -r --arg a <root agent id> '[(if type == "array" then . else .comments end)[] | select(.author_type == "agent" and .author_id == $a)] | sort_by(.created_at) | last | .id // empty'`. It prints the newest thread root the root's agent wrote. Post the hand-off as a reply to it: `multica issue comment add <root-id> --content-file <path> --parent <that-comment-id>` (the file inside your working directory, never `/tmp`). When it prints nothing, or the root has no agent, post without `--parent`. The body:

   ```
   /note
   ## ESCALATION

   **Ticket:** <identifier> · <title>
   **Needs:** your decision. The <agent_name> run on this ticket stopped and nothing has picked it up since (Policy 05 statement 9d). Nothing was retried.
   **Because:** class <A: run failed | B: run ended with the ticket still <status>> at <completed_at, or created_at for a failed run> UTC. Last error or output: `<the row's error for class A, its output for class B; first 200 chars>`
   **Details:** <identifier> stays assigned to <assignee_name> and is now `blocked`.
   **For:** <member link for the owner>

   ## OPTIONS

   **`resume <identifier>`** — <assignee_name> starts the ticket again. The previous run may have done part of the work.
   **`cancel <identifier>`** — the ticket is cancelled.
   **Something else** — say what to do instead.

   Reply in this thread with one of them, in those words. <the closing sentence below>

   Handed over by the hourly run-recovery autopilot.
   ```

   The closing sentence, posted with `--parent`: `Your reply wakes <root agent name>, which carries it out.` Posted without `--parent`: `Add the mention of <root agent name, or <assignee_name> when the root has no agent> to your reply; a plain reply here wakes nobody who can act.` Write that name as plain text. Never put an agent link in the comment: that would wake an agent, and you never wake one.

   c. When the stopped ticket is not the root, leave the park line on it, so its leader does not re-arm it before the owner has answered: `multica issue comment add <issue-id> --content "/note Parked by run recovery: the run on this ticket stopped. The owner decides on <root identifier>. Do not re-arm it before that reply."`. No mention of any kind.

   d. Unsubscribe: `multica issue subscriber remove <root-id>`, and the same for `<issue-id>` when you left a park line (it defaults to you; "nothing to remove" is success). Never fail a hand-off because the park line or an unsubscribe failed; record it and continue.

6. **Escalate only when the guard tripped or the sweep went partial.** A complete sweep within the guard creates no issue. The escalation lists only rows of `./candidates.json` (none when the file is missing or unreadable). First check for an open one: `multica issue search "Run recovery needs attention" --output json`. One already open: create nothing. Else create ONE issue: `multica issue create --title "Run recovery needs attention (<UTC date>)" --description-file ./escalation.md --assignee-id <workspace owner user_id> --priority high --project <project_id of the first listed ticket>` (`multica issue get <issue-id> --output json`; with no ticket listed, leave `--project` out). The description carries exactly three things:

   - one line naming the reason — the guard tripping with its count, or which step left the sweep partial;
   - one table, one row per listed ticket, by its ticket identifier (`DRK-1673`), never its UUID, and the agent by `agent_name`, never its id:

     | Ticket | Title | Class | Agent | Stopped at (UTC) | Error / last output |
     |---|---|---|---|---|---|
     | DRK-1673 | Wire the accounts screen | B | dev-backend | 2026-09-23 23:09 | first 120 chars, single line |

   - exactly which steps you could not complete.

7. **Stay silent otherwise.** A quiet hour posts nothing and creates nothing — never a "nothing to do" comment anywhere. Report a partial sweep as partial, never as clean.
