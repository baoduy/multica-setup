# Policy 02 — Testing & Quality

| | |
|---|---|
| **Policy ID** | DRK-POL-02 |
| **Version** | 1.20 |
| **Status** | Active |
| **Owner** | dev-backend, dev-frontend |
| **Applies to** | Every code or behaviour change in a drunk repo, across every stack |
| **Related skills** | [`test-driven-development`](../../skills/test-driven-development/SKILL.md) · testing rules embedded in [`nodejs-typescript-standards`](../../skills/nodejs-typescript-standards/SKILL.md) (`TS-TEST-*`) · [`python-mcp-standards`](../../skills/python-mcp-standards/SKILL.md) (`MCP-TEST-*`) · [`pulumi-azure-iac-standards`](../../skills/pulumi-azure-iac-standards/SKILL.md) (`PULUMI-TEST-*`) |
| **Enforced at** | PR review gate ([`pr-review-gate`](../../skills/pr-review-gate/SKILL.md)) |

> **Authority.** This policy is the source of truth for testing and quality across every
> drunk stack. `test-driven-development` and the per-stack `*-TEST-*` rules **implement** it;
> `pr-review-gate`'s testing dimension derives its bar from it. Amend this policy first, then
> cascade — see [change control](00-policies-index.md#change-control).

## Testing at a glance

```
   Every change:   [Acceptance tests run] spec §7 ──▶ executable ATs, RED, pushed
                   [leader, inline]       read ATs vs spec ──▶ pin at_sha (frozen)
                   [Build run]            implement ──▶ ATs GREEN · suite green · ≥80% · mutation report · drift check empty
   Bug fix (Prove-It):  reproduction AT authored RED and frozen ──▶ fix in Build ──▶ green ──▶ full suite
   Parallel surfaces (1c): ATs + shared stubs ──▶ ≤3 Builds at one stage ──▶ last to finish proves the full suite
   UI presentation (1a): no AT stage, no new tests ──▶ Build done on build · typecheck · lint · existing suites green
                         a test the change breaks ──▶ skipped with a note ──▶ ONE follow-up issue (dev-leader)
   Coverage-excluded (1e): repo coverage config on dev (or a §4 Test scope decision) ──▶ `build-excluded`
                         @unit/@integration scenarios ──▶ ATs as usual · @stack ──▶ literal output on the running stack
                         build · existing suites · CI parity green ──▶ no coverage figure, no mutation report
   Owner test waiver (1f): owner's own reply ──▶ §4 Test waiver ──▶ `build-waived` (code no shipped artifact uses)
                         no AT stage, no new tests, no coverage, no mutation ──▶ build · existing suites · CI parity green
   Helm chart (1d, devops): one chore/<key> PR ──▶ helm-unittest assertions (or before/after render) · helm lint · helm template · verify scripts clean

   No deployed environment to test against — these are published packages.
   Coverage is measured on the feature branch, per TOUCHED class/module, never repo-wide:

        git diff --name-only origin/dev...origin/<feature-branch>   (production files only)

   Sign-off = FULL suite green (pre-existing + new) + ≥80% on every touched class + clean
   `dotnet pack` / `npm pack`, expressed ONLY by the surface's developer (dev-backend or
   dev-frontend, statement 1g) flipping its Build sub-task to `done`.
```

## Purpose

drunk ships open-source packages with nothing to deploy — the test suite is the only proof
a change works before it reaches `main` and is published. This policy sets the bar (test-first,
behaviour not implementation, per-stack runner) and the coverage gate that decides whether a
cycle's verification can go green, so a red suite never silently reaches a release.

## Scope

Every behaviour change across the five drunk stacks (.NET, TypeScript/Pulumi, Python, Helm,
Docker). Test code is exempt from [Policy 01](01-coding-standards.md)'s production-code
statements but follows the runner and structure conventions below.

## Policy statements

1. **Acceptance-test-first, authored and implemented in separate runs, verified by outcome.**
   Every change is proven by acceptance tests derived from the spec's Gherkin before its PR
   opens — except a UI presentation change (statement 1a). The surface's developer (statement 1g) owns both halves, in separate runs except for a confirmed bug fix (statement 1b): the **`Acceptance tests:` stage**
   turns the brief's §7 into executable, RED tests against the package's public API (plus the
   §5 signature stubs so they compile) and pushes them; dev-leader reads them against the spec
   and pins `at_sha`; the **`Build:` stage** implements against those frozen tests until green.
   A modified or deleted approved test after `at_sha` is a `blocking` review finding — a wrong
   test goes back to the leader, never gets edited to pass. How the developer reaches green inside
   Build (unit red/green/refactor) is its own business and is not reported; what IS reported and
   re-measured is the outcome: frozen ATs green, full suite green, ≥80% coverage and a mutation
   report per touched class, empty drift check. Why: a single run that writes a test and then
   attests "it failed first" proves only that it ran; the independent read before implementation
   and the lock afterwards are what make red-then-green evidence. For a defect the acceptance
   test is the Prove-It reproduction — see `test-driven-development`.
1b. **A confirmed bug fix proves itself in one run.** A root cycle carrying product-owner's
   root-cause report (Workflow A), whose acceptance tests are only the Prove-It reproductions
   of the reported defect on one surface and whose brief adds no public signature, gets ONE
   `Build:` sub-task with `Mode: bug-build` instead of the Acceptance-tests + Build pair. In
   that run the surface's developer (statement 1g) first commits and pushes the reproduction tests alone (plus any §5
   stub), each `@new` scenario red for the reason the report names; that commit is `at_sha`,
   reported with its per-scenario RED table. Only then does it implement, in the same run,
   against those frozen tests. dev-leader approves nothing in between. The independent read
   moves to the PR gate, which checks that `at_sha` holds only tests and stubs, predates every
   implementation commit, reproduces the defect (red at `at_sha`, from CI or a local run of the
   AT paths), and matches the root's Gherkin with literal expected values. A failure of any of
   these is `blocking`. Why: a bug's acceptance test is one reproduction whose expected value
   the root-cause report already fixes, so the separate run and the leader's read cost a full
   fresh checkout and a stage hop for little extra assurance; features keep the pair.
1c. **Independent surfaces build in parallel against one frozen test set.** A cycle whose §3
   splits into two or more surfaces with disjoint file sets builds them in parallel: the
   Acceptance-tests stage writes every surface's scenarios and every §5 stub they share
   (interfaces, DTOs, registration seams) — one Acceptance-tests sub-task when any stub is
   shared, else one per surface at the same stage — so a surface that depends on another
   codes against its contract, never its implementation; then one Build per surface, all at
   the next stage, at most 3 at once (one runtime host). Shared wiring files (DI
   registration, project and package files, barrel exports) belong to exactly one Build's §3
   and sit in every other Build's §4. A parallel Build is done when its own `@new`
   scenarios, every `@existing` one and every pre-existing test are green, and so are the
   `@new` scenarios of every sibling Build already `done`; a sibling still running may leave
   its own `@new` scenarios red. A push rejected because a sibling pushed first is rebased on
   the moved feature branch and the suite re-run, so the last Build to finish proves the
   whole suite green; the PR gate's CI check is the backstop. Surfaces run in sequence only
   when one must change a file the other changes, or needs the other's behaviour — not its
   signature — to turn its tests green and no fake can stand in. A brief over 10 KB splits
   into parallel surfaces, never into a sequence for size alone. Why: running every Build in
   sequence forced each one to finish on a fully green suite that held its sibling's red
   tests (see CHANGELOG).
1a. **UI presentation ships without new tests, for now.** A UI presentation change — the screens
   and layouts, components, styling and copy of a front-end app (for example, in DKNet.Accounts.Api:
   `ui/components/**` and the `page`, `layout` and `.css` files under `ui/app/**`) — has no
   Acceptance-tests stage, no `at_sha`, no new tests, no coverage figure and no mutation report.
   Its Build is done when the app's build, typecheck and lint pass and its existing test suites
   pass. The rest of a front-end app keeps the full bar in the same cycle: server route handlers
   (`ui/app/**/route.ts`), data access, auth, session and contract code (`ui/lib/**`,
   `ui/contract/**`), middleware and build config. An existing test the change breaks is skipped
   with the runner's own skip and a one-line note naming the ticket — never deleted, never
   rewritten to pass — and dev-leader files ONE follow-up issue per cycle naming the change's §5
   scenarios and every skipped test: the scope of the later UI test pass. The §5 scenarios are
   still written in the spec. A bug fix and a PR-gate rework finding keep their reproduction test
   ([Policy 07](07-bug-and-defect-management.md)). Why: drunk has no UI test standard yet, and the
   owner chose to build the console's presentation first and test it in its own pass (DRK-1745,
   2026-09-25).
1d. **A Helm chart change is proven inside devops' one PR.** A change to a Helm chart (any
   `Chart.yaml`) is Workflow D ([Policy 05](05-sdlc-delivery-lifecycle.md) statement 3): it
   has no spec, no Acceptance-tests stage, no `at_sha`, no coverage figure and no mutation
   report. `devops` proves it in the same `chore/<issue-key>` PR: a `helm-unittest` assertion
   for every new or changed conditional render (`HELM-DEL-001`) where the repo has a
   `helm-unittest` suite, else the `helm template` output before and after in the PR body;
   `helm lint`, `helm template` and the repo's own verify scripts, where it has them, clean; and every existing consumer chart rendering
   unchanged unless it opts into the new behaviour. Why: a chart has no public API to freeze
   tests against, and the owner moved chart work to devops (2026-10-04).
1e. **Code the repo keeps out of coverage is proven by build and run, not by coverage.** A
   file is coverage-excluded when the repo's committed coverage config on `origin/dev` leaves
   it out: `coverage.runsettings` on .NET (`<Exclude>`, `<ExcludeByFile>`, or no match in
   `<Include>`), jest `collectCoverageFrom` or `coveragePathIgnorePatterns`, coverage.py
   `omit`, or `codecov.yml` `ignore`. When the repo has no coverage config, or the config does
   not cover a touched project, product-owner asks the requester at clarification, once per
   such surface: automated tests, or a check on the running stack. A "running stack" answer
   becomes a §4 decision `Test scope: <surface> — proven on the running stack`, which counts as
   the exclusion for that cycle only ([Policy 06](06-requirements-and-spec.md) statement 10).
   Either way, only wiring can be excluded: orchestration hosts (an Aspire AppHost), container,
   compose and identity-realm definitions, configuration data, and demo or load tools. A
   surface whose §3 holds only coverage-excluded files is built with `Mode: build-excluded`:
   no coverage figure, no mutation report, no coverage review. Its §5 scenarios tagged `@unit`
   or `@integration` still get acceptance tests in the Acceptance-tests stage, frozen at
   `at_sha`. A scenario tagged `@stack` is run on the running stack and its literal output is
   quoted in the Build report's `Stack evidence` row. The Acceptance-tests stage is dropped
   only when no scenario on the surface is `@unit` or `@integration`. The Build is done when
   the build, every existing suite and `CI parity` are green, its own ATs (if any) are green,
   and every `@stack` scenario has its literal output. A covered file in the same cycle keeps
   the full bar in its own Build. New branching or decision logic in a coverage-excluded file
   is an `important` finding: it belongs in a covered project, unless the owner waived the
   surface's tests (statement 1f). A PR that adds or widens a
   coverage exclusion is `blocking` unless its ticket asks for it ([Policy 04](04-code-and-spec-review.md)
   statement 5a). Why: a repo's own coverage config can already exclude a file from testing,
   so asking it for coverage and a mutation report anyway demands something the config had
   already ruled out (see CHANGELOG).
1f. **The ticket's owner can waive tests for code that never ships.** A surface can be waived
   only when no shipped artifact uses it: no project that is deployed to production or
   published as a package references it, and no released image or package contains it. For
   example: an Aspire AppHost and the console or demo apps only the AppHost starts, test
   projects, and test helpers. Never waivable: code a shipped project uses, security or
   authorization code (authentication, token validation, permission checks), the public API
   of a published package, and a bug fix's reproduction test (statement 1b,
   [Policy 07](07-bug-and-defect-management.md)). Only the ticket's human owner, resolved by
   [Policy 10](10-ticket-ownership-and-owner-pickup.md) statement 2, grants the waiver, in a
   reply of their own in the ticket thread — the root ticket's, when the spec's ticket is a
   sub-issue ([Policy 10](10-ticket-ownership-and-owner-pickup.md) statement 8) — to a question or
   request that names the surface. A requester who is not the owner, product-owner's guess and any agent cannot grant it. product-owner records the reply
   in §4 as `<date> · <owner> · Test waiver: <surface> — <reason>`
   ([Policy 06](06-requirements-and-spec.md) statement 10); it holds for that cycle only. A
   waived surface is built with `Mode: build-waived`, even when the coverage config also
   leaves it out: the waiver takes precedence over statement 1e for the surface it names. That
   Build has no Acceptance-tests stage, no `at_sha`,
   no new tests, no coverage figure, coverage review or mutation report, and no `@stack`
   evidence. Its §5 scenarios are still written and tagged. The Build is done when the build,
   every existing suite and `CI parity` are green. An existing test the change breaks is
   fixed, never skipped; a test is removed only together with the code it covers. Branching
   or decision logic in a waived file is not a finding. A covered file in the same cycle keeps
   the full bar in its own Build. Why: on DRK-2163 the owner chose no tests at all for
   `DKNet.Accounts.EmailProcessor`, a console app only the Accounts AppHost starts. No rule
   could honour that, so the spec gate would have rejected it, and the owner's only way
   through was to approve an ESCALATED gate by hand after three rework rounds.
1g. **Front-end and back-end code have separate developers.** A front-end app is a repo's
   browser UI project: everything under `ui/` in DKNet.Accounts.Api. dev-frontend writes the
   acceptance tests and the Build for every file inside a front-end app, its tests included: UI
   presentation under statement 1a, the rest of the app at the full bar. dev-backend does the
   same for every other file. dev-leader assigns each §3 file to its developer by path when it
   writes the briefs; a file outside a front-end app is dev-backend's. A cycle that touches
   both is split into surfaces under statement 1c, one developer per surface, and every
   statement of this policy binds the developer of that surface (a `bug-build`, a Route B
   update, a `build-ui`, `build-excluded` or `build-waived` Build alike). A §5 stub that a
   front-end and a back-end surface share is written by the developer whose surface owns the
   stub's file, in that surface's Acceptance-tests sub-task; the other developer's
   Acceptance-tests sub-task runs at the next stage, against the pushed stub. The statement 1c
   cap on parallel Builds counts both developers together: they share one runtime host. Why:
   the owner moved front-end development off dev-backend (2026-10-19).
2. **Correct runner per stack — no substitutions.** TypeScript repos run **jest via ts-jest**
   (`jest.config.js`, `preset: ts-jest`); do not add mocha/vitest (`TS-TEST-001`).
   Python repos run **pytest**, patching at the import path the code under test actually uses
   (`MCP-STR-003`, `MCP-TEST-001`). .NET repos run **xUnit** (or the project's existing
   runner) with FluentAssertions and Moq/NSubstitute **on abstractions only**, `[Theory]` for
   parameterized cases, `WebApplicationFactory<T>`/Testcontainers for integration —
   `TEST_DB_PROVIDER` left unset so tests run InMemory, never `SqlServer`.
3. **Test naming and placement per stack.** TypeScript: `<unit>.test.ts` matching the
   `testMatch` glob, beside or under the source (`TS-TEST-002`). Python: `tests/` alongside
   the `src/` package it covers (`MCP-STR-001`).
4. **New logic ships with a test — authored by the surface's developer, in the same Build.** New
   builder/helper/type-composition TS logic ships with a `*.test.ts` (`TS-TEST-003`); new
   Pulumi builder behaviour ships with a unit test under Pulumi mocks
   (`pulumi.runtime.setMocks`) (`PULUMI-TEST-001`); every class touched in a DEV Team cycle
   reaches the coverage gate in statement 6 before Build can go `done`. Tests are part of
   the developer's done: a Build reported `done` without them is a defect against this policy.
   **Coverage review is a mandatory Build step**: after the implementation is green,
   the developer measures coverage per touched class and reads each class against its tests —
   every public behaviour, branch, and error path the change added must be exercised; gaps are
   closed with behaviour tests before sign-off, never left for review to find. UI presentation
   files are exempt under statement 1a, coverage-excluded files under statement 1e, and
   owner-waived files under statement 1f.
5. **Test behaviour and contracts, not implementation.** Tests survive behaviour-preserving
   refactors: no asserting on private members, internal call order, or brittle selectors.
   Assert on state/outcome. Pulumi tests mock the SDK/cloud-provider calls, never real cloud
   APIs, and cover resource/property mapping, input validation, and error paths — no snapshot
   tests as a behavioural substitute.
5a. **A side effect is proven by its effect, through the real adapter.** A test of an
   operation that deletes, overwrites, moves or purges stored state first arranges the state
   the operation must change and asserts that state is present before the act, so the test
   cannot pass on an empty store. After the act it asserts the change itself: the items gone,
   the count changed, the old content replaced. A returned success flag or "no exception
   thrown" is never that proof. When the change touches an outbound storage or queue adapter
   (blob, object storage, queue), that test also runs the adapter against the repo's emulator
   fixture, not only against the in-memory fake: the fake proves the port, the emulator proves
   the adapter's paths, prefixes and request mapping. In DKNet the fixtures are the
   Testcontainers ones in `src/Services/Svc.BlobStorage.Tests/Fixtures` (Azurite, MinIO). A
   repo with no emulator fixture for that vendor says so in the report's LEFT OPEN, and
   dev-leader decides whether a later cycle adds one. Database adapters stay under statement 2
   (InMemory, `TEST_DB_PROVIDER` unset). Why: on DKNet PR #495 (DRK-1898) the Azure folder
   delete matched no blob because of a leading-slash prefix, and the test meant to prove it
   passed on a store it never filled. The PR gate found the defect by reproducing it against
   Azurite, which cost a rework round.
6. **Coverage gate — scoped to the change, both conditions required.** All existing tests
   pass — full suite green (parallel Builds: statement 1c), zero errors, zero warnings, and a clean `dotnet pack` (.NET) or
   `npm pack` (TS). Combined unit + BDD-unit coverage of every class/module **touched** in the
   cycle reaches **≥80%**, measured only over files the feature branch changed
   (`git diff --name-only origin/dev...origin/<feature-branch>`, excluding test files) — never
   a repo-wide figure. UI presentation files (statement 1a), coverage-excluded files
   (statement 1e) and owner-waived files (statement 1f) are outside this gate.
6a. **Mutation report per touched class — coverage's honesty check.** Coverage says a line ran; only mutation says an assertion would have caught it changing. Every Build except a UI presentation one (statement 1a), a `build-excluded` one (statement 1e) and a `build-waived` one (statement 1f) reports a mutation run scoped to the lines the cycle changed in the classes it touched — `dotnet stryker --since:origin/dev` on .NET, `npx stryker run --mutate "<file>:<start>-<end>,…"` over the diff's hunks on TypeScript — never the whole class, whose unchanged code the cycle does not own; reported per touched class, with **every survivor dispositioned** — `killed — added <test>` / `equivalent` / `accepted — <why>`. Tool genuinely unavailable → the manual equivalent: invert each guard the change added, run, confirm RED, restore, and say in the report that the tool was unavailable. A Build reported `done` without a mutation report and its dispositions is incomplete the same way a missing coverage row is; dev-leader sends it back and never promotes past it.
6b. **Nothing is reported skipped, and CI runs locally first.** A Build in any mode, and a Build's rework fix, never reports `done` with a check it was asked to run marked skipped or deferred. A check that cannot run is a `blocked` with the reason, or the manual fallback its own statement names. Before its last push the implementer runs every `pull_request` workflow check locally first, on a throwaway merge of fresh `origin/dev` into its HEAD, not only the test project it changed. A step that needs a secret, uploads, publishes or deploys is listed as `not local: <step>`, which is a declared boundary, not a skip. The mechanics — the throwaway merge, the exact workflow steps, the `jscpd` substitution (statement 7a of [Policy 01](01-coding-standards.md)) — live in `sdlc-flow-squad-worker-playbook` check 9, which owns them. It reports them in a `CI parity` row. A red also present on `origin/dev` is noted with that proof, and so are a still-running parallel sibling's own `@new` scenarios (statement 1c), named by its key; any other red is the implementer's to fix. A merge conflict there is reported in the row, not resolved: conflicts with `dev` are dev-leader's (`leader-gitops`). dev-leader sends back a Build whose report marks any check skipped. Why: DRK-1830 deferred Stryker and two mutants survived to the gate; DRK-1867 was red on the merge head; DRK-1777 broke a compose job no one ran locally.
6c. **SonarCloud is clean before a pulumi component PR passes.** In `drunk-pulumi-azure-components`, `drunk-pulumi-cloudflare-components` and `drunk-pulumi-intune-components`, a Build in any mode and a Build's rework fix read, after the last push, SonarCloud's open issues on the cycle's PR at every severity and the PR's Quality Gate, and fix every issue before `done`. SonarCloud's public Web API answers without a token (project key `baoduy_<repo>`); agents have no SonarCloud login. An issue the code means to have (Pulumi's `new Resource(...)` flagged as an object created and dropped, `typescript:S1848`) is not changed: the implementer lists it with its reason, and the owner marks it Accepted in SonarCloud. The `CI parity` row states the open-issue count and the Quality Gate status, or `pending` when the PR does not exist yet or SonarCloud has not analysed the pushed head; pr-reviewer then reads it and fails the PR on what it finds ([Policy 04](04-code-and-spec-review.md) statement 5c). The mechanics live in `sdlc-flow-squad-worker-playbook` check 9. In every other repo the `jscpd` substitution (statement 7a of [Policy 01](01-coding-standards.md)) is the only SonarCloud rule. Why: on 2027-01-02 `drunk-pulumi-azure-components` `dev` held 248 open SonarCloud issues (2 Blocker, 11 High, 114 Medium) and failed its Quality Gate on new reliability and security ratings, because no agent read SonarCloud's issues or Quality Gate (DRK-3090).
7. **Never inflate coverage.** No trivial tests on getters or framework code. If 80% on a
   touched class is genuinely unreachable, flag the untestable paths to dev-leader instead of
   padding; if code is untestable as written, propose the smallest design change rather than
   silently rewriting production logic to suit a test.
8. **FIRST.** Fast, Isolated, Repeatable, Deterministic — no real time, network, live cloud
   API, random seeds, or order dependence; mock only at boundaries that are slow,
   non-deterministic, or have uncontrollable side effects.
9. **Arrange-Act-Assert / Given-When-Then, one behaviour per test.** Name the test for
   scenario + expected outcome. DAMP over DRY in tests — each test reads as a self-contained
   spec, not one that requires tracing shared helpers.
10. **Test doubles, cheapest that works.** Real implementation > fake > stub > mock.
    Over-mocking produces a suite that passes while production breaks.
11. **Test pyramid.** ~80% small/unit, ~15% integration, ~5% E2E-equivalent (in-process
    BDD-style). The Beyonce Rule: if you liked it, you should have put a test on it.
12. **Commit and push tests with the code before reporting, pass or fail.** A run that ends
    in `blocked` (red suite, coverage gap, untestable path) still pushes its tests — the
    failing scenario IS the evidence the leader and the next run need.
13. **Never edit a test to make it pass.** A red test against correct spec behaviour is an
    implementation defect — fix the code. A test wrong against the spec is fixed as a test,
    stated as such in the report.

## Roles & responsibilities

- **dev-backend** and **dev-frontend** — each the **sole author of the tests and code of its
  own surfaces** (statement 1g), and owner of this policy's in-repo enforcement there: writes the tests first from the spec's acceptance criteria,
  implements against them, runs the coverage review, measures and reports per-touched-class
  coverage, and is the only role whose sign-off (a `done` flip on its Build with a green suite)
  satisfies statement 6. Never flips `done` on a red suite or a coverage gap.
- **dev-leader** — gates the cycle: no PR authorization or finalize while a Build sub-task is
  `blocked`, its report lacks per-touched-class coverage evidence, or the Review sub-task is
  `blocked` mid-rework. Never runs tests itself — reads the evidence and trusts the PR gate's
  independent re-check. On a UI presentation Build (statement 1a) there is no coverage evidence
  to read; dev-leader files the follow-up issue (§5 scenarios and skipped tests) before the PR opens.
  dev-leader checks the spec's §4 `Test waiver` first, then classifies every other §3 file against the repo's coverage config on `origin/dev`, or
  the spec's §4 `Test scope` decision, and routes a coverage-excluded surface to a
  `build-excluded` Build (statement 1e); on it dev-leader reads the `Stack evidence` row
  instead of coverage. A surface the spec's §4 `Test waiver` names goes to a `build-waived`
  Build (statement 1f), with no coverage or stack evidence to read.
- **product-owner** — when the repo's coverage config is silent on a touched project, asks
  the requester once per surface whether it is proven by automated tests or on the running
  stack, and records a "running stack" answer as a §4 `Test scope` decision (statement 1e).
  Records a §4 `Test waiver` only from the resolved owner's own reply, and only for a surface
  statement 1f allows; any other request to skip tests is raised as a gate conflict.
- **pr-reviewer** — re-checks coverage and behaviour-vs-implementation assertions at the PR
  gate as an independent pass over the same diff — the only pair of eyes on the tests that did
  not write the code, so a coverage miss or an implementation-shaped test here is REWORK.
- **devops** — proves a Helm chart change in its own PR (statement 1d): `helm-unittest`
  assertions where the repo has a suite (else the before-and-after render), `helm lint`/`helm template`
  and the repo's verify scripts, where it has them, clean.

## Definition of Done / compliance

- New/changed logic has a test (UI presentation: statement 1a; Helm chart: a `helm-unittest`
  assertion, or the before-and-after render in a repo without a suite, statement 1d;
  coverage-excluded wiring: its `@stack` scenarios' literal output, statement 1e; an
  owner-waived surface: build, existing suites and `CI parity` green, statement 1f); every bug fix carries a
  reproduction test that failed before the fix and passes after.
- Full suite green — pre-existing tests plus new ones — zero errors, zero warnings (parallel Builds: proved by the last one to finish, statement 1c).
- ≥80% combined coverage on every touched class/module, reported per file, never repo-wide
  (coverage-excluded files: statement 1e; owner-waived files: statement 1f).
- A mutation report per touched class, every survivor dispositioned (statement 6a; none on
  a `build-excluded` or `build-waived` Build, statements 1e and 1f).
- Every test of a destructive operation asserts the state before and the change after; a
  storage or queue adapter change is also tested against the repo's emulator fixture
  (statement 5a).
- No skipped/disabled test introduced to make the suite pass — except a test a UI presentation
  change broke, skipped under statement 1a with its note and listed in its follow-up issue.
- Clean `dotnet pack` / `npm pack` (or the Python package's equivalent build check).
- Every `pull_request` workflow command green locally on a throwaway local merge of `origin/dev` into HEAD, and no check reported skipped (statement 6b).

## Enforcement

`pr-review-gate`'s testing dimension verifies tests exist for changed logic, assert behaviour
not implementation, cover edge cases, and that changed-line coverage meets the gate (override
per repo via `.pr-review.json`). A coverage miss or missing tests on touched logic is a
`blocking`/`important` finding that forces REWORK regardless of the weighted score. A test of
a destructive operation without its before and after assertions, or a storage or queue adapter
change tested only against a fake while the repo has an emulator fixture, is an `important`
finding (statement 5a). UI
presentation files carry no test requirement (statement 1a); a test skipped without its note,
or a UI presentation cycle without its follow-up issue, is an `important` finding.
Coverage-excluded files (statement 1e) carry no coverage or mutation requirement; new
branching or decision logic in one is an `important` finding (not in an owner-waived one, statement 1f), a `@stack` scenario without its
literal output in the Build report is an `important` finding, and a PR that adds or widens a
coverage exclusion without its ticket asking is `blocking`. Owner-waived files (statement
1f) carry no test, coverage or mutation requirement. A waived file that a shipped project
references or a released image or package contains, a waived file holding security or
authorization code, or a waiver with no §4 `Test waiver` line from the resolved owner is
`blocking`.

## Exceptions & waivers

- The in-repo coverage gate (statement 6) has **no** waiver beyond statement 1a's UI
  presentation exception, statement 1d's Helm chart proof, statement 1e's coverage-excluded
  wiring and statement 1f's owner test waiver for code that never ships — there is no deployed environment or later integration stage to catch what it would
  have found; this is the only proof a published package works.
- A coverage override lives in a repo's `.pr-review.json` as merged on `dev`, never granted
  ad hoc per PR: the gate reads the file from `dev` on GitHub, and a PR that lowers the threshold
  is a `blocking` finding unless its ticket asks for it ([Policy 04](04-code-and-spec-review.md)
  statement 5a).
- No waiver exists for a bug fix shipped without its reproduction test.

## References

- [`test-driven-development`](../../skills/test-driven-development/SKILL.md) — RED/GREEN/REFACTOR, Prove-It, pyramid, anti-patterns.
- [`nodejs-typescript-standards`](../../skills/nodejs-typescript-standards/SKILL.md) — `TS-TEST-001..003` jest/ts-jest conventions.
- [`python-mcp-standards`](../../skills/python-mcp-standards/SKILL.md) — `MCP-TEST-001..002` pytest conventions.
- [`pulumi-azure-iac-standards`](../../skills/pulumi-azure-iac-standards/SKILL.md) — `PULUMI-TEST-001..003` builder/mock testing and publish-shape checks.
