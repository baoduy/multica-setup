# CLAUDE.md — multica/export

Rules for editing workspace bundles here (in addition to `../CLAUDE.md`:
analyse first, local bundle first, ask before pushing live).

## Git

- Commit and push straight to `dev` in this repo — no feature branch, no PR
  into `dev`. The one `dev`→`main` PR comes after the live sync (see Live sync).
  This overrides the default "branch first when on the default branch" rule.
- Before committing, sync with `origin/dev` (`git fetch` + rebase or
  fast-forward); never force-push `dev`.
- One commit per accepted change, message prefixed `drunk:`.

## Avatars

- Every new agent or squad gets an origami animal avatar from
  `output/origami-avatars/animals/512x512/`, never an emoji. Pick an animal no
  agent, squad or workspace in the bundle already uses: compare file hashes
  (`md5 -q` of every `*.avatar.*` in `export/drunk-workspace/` against the pool),
  not `generation-plan.json`, which has drifted. Copy the file to
  `agents/<name>.avatar.png` (or `squads/<name>.avatar.png`), set `avatar_file`
  in the `.json`. The live sync uploads the file (`multica agent avatar`) and
  compares the live image bytes with it, so `avatar_url` in the json is not
  compared once `avatar_file` is set; still write the live URL back when you
  upload by hand.

## Live sync (drunk)

- Live follows `dev`, not `main` (drunk Policy 03 statement 11). The tag
  `live/drunk` marks the `dev` commit live matches. No agent, webhook or merge
  pushes live: only an owner session does, with `scripts/drunk-live-sync.py`.
- After every push to `dev` that touches `export/drunk-workspace/`:
  1. Show the owner what would go live: `git log --oneline live/drunk..origin/dev`
     and the changed bundle files. The range includes every `setup-steward`
     commit since the last sync. Read those diffs before you ask.
  2. Ask the owner. Each sync needs its own yes. An earlier yes does not carry
     over.
  3. On a yes, run `python3 scripts/drunk-live-sync.py`. It lints, pushes, reads
     back and moves the tag. On `blocked`, show the `unsupported` and `failed`
     entries, ask before you apply a manual step, then re-run with `--accept`.
  4. Run `python3 scripts/drunk-live-sync.py --check` and report what it lists.
  5. Open the `dev`→`main` PR, or update the open one
     (`gh pr list --head dev --base main --state open`). Keep every
     `setup-steward` entry in its body. The owner merges it. The merge cuts a
     release and pushes nothing live.
- On a no, leave `dev` as pushed, open no PR, and say that live is behind `dev`.
- `setup-steward` commits fixes to `dev` and adds its entry to the same PR. It
  never pushes live, so its fixes wait for the next sync here.

## Scoring rubrics (review gates)

When creating or editing any scoring rubric (pr-review-gate, spec-review-gate,
or a future gate), enforce all of these — rationale in `README.md` here:

- Deduction math is explicit and shared: start each category/dimension at 10;
  blocker/blocking −4, major/important −2, minor/nit −0.5 (max −1.5 from
  minors); floor 1; weighted sum; then hard caps; one decimal.
- Hard caps exist for finding COUNTS, not just weighted arithmetic:
  ≥2 open major/important findings anywhere → cap below the approve bar.
- "Wrong thing" caps independently of "built right": spec-conformance failure
  or missing spec link → cap 6.9, regardless of code quality.
- Caps beat floors; say so in the rubric.
- A security finding never rides along: one open security `important` → cap below
  the approve bar (PR gate: 8.4), even where one `important` may otherwise merge.
- Never reference a severity the severity list doesn't define.
- Calibration anchors (9.5 / 8.5 / 8.0 / 6.0 / 3.0 style) must agree with the
  deduction math — verify with arithmetic, not vibes.
- Approve bar is 8.5 on BOTH spec and PR gates. A gate replacing human approval
  is never softer than gates downstream of it.
- Changing any bar/cap/weight: grep the entire bundle for the old value —
  policies 04 and 06, sdlc-flow-delivery-pipeline, and both gate skills quote
  these numbers.

## Policy is the source of truth

`docs/policies/` in each bundle governs the flow; skills, agents, squads and
the workspace context implement it. Two rules follow from that:

- **A change that contradicts a policy needs the owner's approval first.**
  Before editing, check the policies the change touches. If the request
  conflicts with one, stop and say which policy and which statement, what the
  change would make it say, and wait for an explicit yes — never resolve the
  conflict yourself, in either direction. A change that merely adds to a
  policy still amends it: amend the policy first, then cascade.
- **Never leave the setup out of sync with the policy.** Every accepted change
  lands everywhere it is quoted in the same pass: the policy statement, the
  skills, agents, squads and workspace context that restate it, the changelog
  (`docs/policies/CHANGELOG.md`), and the live workspace. Grep the whole bundle for the old wording or value before
  declaring it done, and after pushing live, read each updated resource back
  and diff it against the local file. Live and bundle drift is a defect, not a
  pending task.

## Vendored upstream skills — archify

`export/drunk-workspace/skills/archify/` mirrors the `archify/` directory of
https://github.com/tt-a1i/archify for the Multica platform. The same skill is
installed globally for Claude Code at `~/.claude/skills/archify`.

- The `🔁 Weekly Multica Setup Retro` checks for a new upstream release and files
  `[Enhance] archify: sync to <tag>` for `setup-steward`, which syncs on
  `dev` and leaves the global copy to the owner. An owner session checks
  on every `multica-release-review` run too. The bundle version is in
  `skills/archify/skill-release.json`. The upstream version is
  `gh api repos/tt-a1i/archify/releases/latest --jq .tag_name`.
- Sync = replace the bundle dir with upstream `archify/` at the release tag,
  then re-apply the bundle patches below. Each patched line carries the
  comment `Multica bundle patch`, so
  `grep -rl 'Multica bundle patch' export/drunk-workspace/skills/archify`
  lists the patched files.
  - The bundle drops `test/` and the rendered `examples/*.html` when upstream
    ships them (v3.4.0 ships neither). It keeps the bundle-only `config.json`
    (the Multica import origin).
  - Live drops NUL bytes from skill files, so each raw NUL in an upstream
    file becomes the escape `\u0000`. Lint L11 blocks the sync if one is
    left. v3.4.0 has none: `renderers/shared/diagnostics.mjs` uses the escape
    upstream.
  - Live caps a skill at 1 MB per file and 8 MB (8388608 bytes) of supporting
    files in total. So the bundle drops `modules/code-analysis/` (22 MB with
    its vendored parsers). `SKILL.md` says that the module is absent in two
    places: a paragraph at the top of Repository diagrams and the Code
    Analysis paragraph.
  - Three upstream files ship gzipped and base64-encoded
    (`gzip -9nc <file> | base64`), each behind a small loader:
    `renderers/shared/generated-validators.mjs` (1.6 MB) as
    `generated-validators.gz.b64` and
    `renderers/shared/generated-brand-marks.mjs` as
    `generated-brand-marks.gz.b64`, each behind a loader of the same name;
    `assets/template.html` (1.2 MB) as `assets/template.html.gz.b64`, behind
    the bundle-only `renderers/shared/template-source.mjs`.
  - Four files read the template through `readTemplate()` from that loader:
    `bin/archify.mjs` (its file check names the `.gz.b64`),
    `renderers/shared/cli.mjs`, `renderers/shared/svg-bake.mjs` and
    `renderers/sequence/render-sequence.mjs`.

  Diff first (`diff -rq <clone>/archify export/drunk-workspace/skills/archify`),
  so the only differences are those listed here. Check that each `.gz.b64`
  decodes to the upstream file:
  `base64 -d < <file>.gz.b64 | gunzip | cmp - <upstream file>`. Before you
  commit, check that no file is over 1 MB and that the supporting files total
  under 8 MB.
- Read the upstream `CHANGELOG.md` before you sync. A major or minor bump can
  change the CLI, the schemas or the IR shape. Re-check everything in the
  bundle that quotes archify commands, types or file names. Find them with
  `grep -rli archify export/drunk-workspace --exclude-dir=archify`: agents,
  doc/design templates, both gate skills, the delivery pipeline and Policies
  05, 06 and 09.
- Never pin `ARCHIFY_CHROME` in an agent's `custom_env`. A runtime can be
  macOS or Ubuntu, and archify finds Chrome by itself only when the variable
  is unset (`findChrome` in `bin/visual-check.mjs`). On macOS it checks
  `/Applications`. On Linux it searches `PATH` for `google-chrome`,
  `google-chrome-stable`, `chromium` and `chromium-browser`, so each Ubuntu
  host needs one of those on `PATH`. `ARCHIFY_CHROME_NO_SANDBOX=1` stays in
  `custom_env` on docs-writer and service-architect. It never selects a
  path, so it is safe on every OS, and it lets Chrome start on an Ubuntu
  host that cannot run its sandbox. Re-check `findChrome` after every sync.
- Update the global copy in the same pass:
  `npx -y skills add tt-a1i/archify --skill archify --agent claude-code --global --copy --yes`.
- Push live like any other skill: ask first. Use `multica skill update` for
  `SKILL.md` and `multica skill files upsert` for every changed file. Use
  `multica skill files delete` for files that upstream removed. Then read the skill back and diff it against
  the bundle.
- Commit as `drunk: sync archify to vX.Y.Z`.

<!-- rtk-instructions v2 -->
# Command output

Command output here is condensed to save tokens, keeping every signal and
dropping costly noise. Treat it as the complete result: run commands
normally, and batch related commands into one call to avoid extra turns.
Truncated results state their recovery path in their own output. Re-run a
command as `rtk proxy <cmd>` only when its result is unusable: empty when
output was clearly expected, contradicting its exit code, or garbled.
<!-- /rtk-instructions -->