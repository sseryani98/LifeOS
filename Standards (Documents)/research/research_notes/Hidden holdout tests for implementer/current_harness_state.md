# Current state of the Life OS build harness, measured against backlog item H-06

Read-only repository research, 2026-12-08, branch `sprint/W1-S3`. Every citation is a repo-relative
path with line numbers as read on disk that day. "Prompt-only" means the rule exists only as text an
agent is asked to follow; "mechanical" means code, a hook, a config or a permission enforces it.
Nothing here was executed against Claude Code itself: whether a `permissions.deny` rule holds for a
subagent or for `Bash cat` was **not tested** (see Gaps).

## 1. What `build.js` does: phases, agents, the implementer's prompt, the freeze, the gate, Build Done

### Takeaway

The implementer is handed the full brief (every BR and every FUT with preconditions, steps and
expected values, verbatim) plus the list of test file paths, and nothing stops it reading those
files. "Frozen" is a write-freeze only: a `git hash-object` comparison over the red-phase file list,
relayed by a Haiku agent. No FUT is executed as a FUT inside the workflow; Build Done depends on the
gate (tsc, lint, `npm test`, `cds build`), coverage and, for UI stories, a smoke test.

### Cited Findings

**Phases and agents**

- Seven declared phases: Brief, Red, Implement, Gate, Coverage, Smoke, Handoff — `.claude/workflows/build.js:6-14`.
- Brief → `build-briefer`, Sonnet — `.claude/workflows/build.js:368`.
- Red → `test-author`, Opus (single author `:456`; scaffolding author `:493` plus one author per FRICEW object in parallel `:541`, `:545`); UI5 QUnit red → `ui5-test-author`, Opus — `.claude/workflows/build.js:582`.
- Gate → `gate-runner`, Haiku, low effort — `.claude/workflows/build.js:658`.
- Implement → `implementer`, Opus — `.claude/workflows/build.js:717`; repair rounds → `implementer`, Sonnet on round 1 for mechanical-only failures, Opus otherwise — `.claude/workflows/build.js:762-799`; at most 3 repair rounds — `.claude/workflows/build.js:17`, `:759`.
- Coverage → `test-author` (Sonnet) and/or `ui5-test-author` (Sonnet), only when the gate reports a coverage shortfall — `.claude/workflows/build.js:848`, `:884`, `:913`.
- Smoke → `smoke-tester`, only when `layers` includes `ui5` — `.claude/workflows/build.js:959-992`.
- Handoff → `implementer` (Sonnet), only when the module has a board — `.claude/workflows/build.js:1020`, `:1043-1071`.

**What the brief carries**

- The brief schema requires `businessRules` (id, verbatim text, covers) and `futs` with `id`, `covers`, `title`, `preconditions`, `steps`, `expected` ("Expected result, quoted with its exact numbers") — `.claude/workflows/build.js:26-56`.
- It also requires `testPlan`: intended test file paths with the rule or FUT each protects — `.claude/workflows/build.js:59-71`.
- The briefer is told to quote, not summarise, because "The Red agent writes the test suite from your `businessRules` and `futs` text alone" — `.claude/workflows/build.js:337-339`; same in `.claude/agents/build-briefer.md:58-59`.

**What is put in the implementer's prompt**

- One shared block, `contextFor(rules, futs)`, renders: story summary, spec file path, every BR as "id (covers) — text", every FUT with Covers / Preconditions / Steps / Expected, files to create and modify, and "The TDD list" of test file paths with purposes — `.claude/workflows/build.js:386-409`.
- That same block (`briefContext`, `:411`) is interpolated into the Red prompt (`:439`), the Implement prompt (`:685`), every Repair prompt (`:773`), both Coverage prompts (`:859`, `:891`) and the Smoke prompt (`:966`).
- The Implement prompt additionally carries the red gate's summary and each failure's raw detail (`:687-691`), the list of locked test file paths (`:693-697`, rendered by `lockedTests()` at `:298`), and the test author's free-text note (`:699`).
- The implementer is told the spec's path ("Spec: `<specFile>`") — `.claude/workflows/build.js:391`. Only the Red agent is told "Do not open the spec" — `.claude/workflows/build.js:428`; the Implement prompt contains no such line (`:683-716`).
- The implementer is told to iterate with `npx jest <the test files you are working against> --coverage=false` — `.claude/workflows/build.js:291-295`, included at `:711`.
- Repair prompts tell it to "Re-read the BR the test cites before you change code" — `.claude/workflows/build.js:781`.

**How "tests are frozen" is enforced**

- Mechanism: the gate agent runs `git hash-object <file>` on each file in `red.testFiles` and returns the output — `.claude/workflows/build.js:636-642`; the workflow keeps the red-run hashes as a baseline (`:677`) and compares every later gate's hashes with `findTestDrift` (`:302-310`, `:749-750`); any drift ends the run with `built: false` and `testDrift` — `.claude/workflows/build.js:815-825`. The coverage gate is checked the same way — `.claude/workflows/build.js:926-939`.
- The hashed set is exactly the files the Red agents report: "The workflow hashes exactly that list to lock the suite against the implementer — a file you omit is a file he can silently rewrite" — `.claude/workflows/build.js:430-431`.
- The hashes are produced and relayed by an LLM agent (Haiku), instructed to return them verbatim — `.claude/workflows/build.js:640-642`, `.claude/agents/gate-runner.md:25-27`. The workflow script has no filesystem of its own — `.claude/workflows/build.js:245`, `Project Tracker/PLAN.md:403-405`.
- The broader rule "You may not create, edit, or delete anything under `test/`" is in the agent file only — `.claude/agents/implementer.md:14-19` — and for a story with no red, in the prompt — `.claude/workflows/build.js:697`.
- The freeze concerns edits only. No line in `build.js` or `implementer.md` forbids reading tests; the workflow gives the implementer their paths and tells it to run them (`:291-295`, `:693-697`).
- A red that passes before implementation stops the run: `.claude/workflows/build.js:665-675`.
- A dispute channel exists: the implementer sets `hasDispute` and the run stops for a human — `.claude/workflows/build.js:188-189`, `:700-703`, `:722-732`, `.claude/agents/implementer.md:21-25`.

**What the gate runs**

- Four commands in the module directory: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` — `.claude/workflows/build.js:616-621`. Where the module has a UI5 leg, `npm run test:ui5` runs via `posttest`, or by hand when Jest fails — `.claude/workflows/build.js:630-635`.
- Failures are classified `mechanical` / `logic` / `coverage` by the gate agent — `.claude/workflows/build.js:644-653`.
- Project Tracker: `npm test` is `jest --json --outputFile=coverage/test-results.json --coverage`, `posttest` is `npm run test:ui5` — `Project Tracker/package.json:15-17`; `npm run lint` is `eslint .` plus 23 `lint:*` scripts — `Project Tracker/package.json:18`.

**Conditions for a green result / Build Done**

- The run returns `built: true` only if: no brief blockers (`:373-382`); red confirmed failing (`:665-675`); no dispute (`:722-732`, `:802-810`); no hash drift (`:815-825`); no non-coverage gate failure after at most 3 repair rounds (`:827-842`); coverage met after the Coverage phase (`:943-954`); and, for a `ui5` story, smoke `works`, `verified` and no blocking issue (`:998-1015`).
- "Build Done, Awaiting Review" is a board status written by the Handoff agent, only for a module with a board — `.claude/workflows/build.js:1048-1060`, `.claude/agents/implementer.md:51-59`. Project Tracker has no board, so the workflow returns `built: true, boardless: true` and marks nothing — `.claude/workflows/build.js:1020-1039`, `.claude/commands/build.md:28-31`.
- The workflow never commits — `.claude/workflows/build.js:1062-1069`, `.claude/commands/build.md:10-11`.
- For a story with neither a Jest red nor a UI5 red, the workflow logs "The FUT contract is verified by /functional-test after the build" — `.claude/workflows/build.js:603`.

### Inferences

- Options B and C of H-06 both target this one block: `contextFor` at `build.js:386-409` is the single place FUT steps reach the implementer, and it is shared by six prompts, so thinning it for the implementer alone means a second renderer, not an edit to the existing one.
- The hash lock covers only the files the Red agents listed. An implementer edit to an older story's test file, or to a new file under `test/`, is not in the baseline map (`:300`, `:677`) and would not register as drift; only the prompt/agent-file prohibition covers it.
- A UI5-only story appears to have no hash lock at all: `redGate` is run only when `hasJestLayer` (`:661`), `baselineHashes` is an empty map otherwise (`:677`), and `findTestDrift` iterates the baseline (`:304`). In that case the Implement prompt also takes the "This story wrote no red" branch (`:683`, `:697`) even when a QUnit red was written (`:556-583`, `:587-590`). Read from the code, not executed.
- The integrity of the lock rests on a Haiku agent copying hashes faithfully; the workflow cannot compute them itself.

### Gaps

- No run transcript was inspected, so whether implementers actually open the locked test files (as opposed to only running them) is not established here. The prompt invites it; the files do not record it.

## 2. The agent files: tools, prohibitions, anything about reading tests or FUTs

### Takeaway

Tool lists are scoped per agent, but every agent that writes code or tests holds `Bash`, and none of
the files restricts what an agent may *read*. All restrictions are write restrictions stated in prose.

### Cited Findings

- `implementer`: tools `Read, Grep, Glob, Write, Edit, Bash, Skill`, model Opus — `.claude/agents/implementer.md:4-5`. Prohibitions: no create/edit/delete under `test/` (`:14-16`); no routing around it with `Bash`, `sed`, `git checkout` or a heredoc (`:18-19`); never `git add`/`commit`/`stash`/branch (`:66-69`). Nothing about reading tests or FUTs. Its memory directory is the one stated write exception (`:99-100`).
- `test-author`: tools `Read, Grep, Glob, Write, Edit, Bash` — `.claude/agents/test-author.md:4`. Writes only under the module's `test/` except `test/e2e/`; never touches source (`:15-21`). "Write from the brief, not the spec" (`:30-34`). "FUT scenarios go under `test/integration/scenarios/`, never a new top-level folder" (`:43-44`). It states the risk H-06 names from the other side: "the implementer will make whatever you write pass, and no later phase re-checks your judgment" (`:9-11`).
- `ui5-test-author`: `Read, Grep, Glob, Write, Edit, Bash, ToolSearch` plus Playwright browser tools — `.claude/agents/ui5-test-author.md:4`. Writes only app test trees, `app/shared/test/`, `Shared/app/test/`, `test/e2e/` (`:16-21`). QUnit before the implementation, OPA5 journeys and E2E after the page renders (`:36-42`).
- `gate-runner`: frontmatter tools `Read, Grep, Bash`, model Haiku — `.claude/agents/gate-runner.md:4-5`; "You have no Edit and no Write" (`:10`); hashes returned exactly as printed (`:25-27`).
- `build-briefer`: frontmatter tools `Read, Grep, Glob` — `.claude/agents/build-briefer.md:4`; "You have no Write, no Edit, no Bash" (`:15`); reads FUTs from the owning spec only, never by grepping a FUT number (`:48-51`).
- `functional-tester`: `Read, Grep, Glob, Bash, ToolSearch` plus Playwright tools, model Sonnet — `.claude/agents/functional-tester.md:4-5`. Finds the spec's `Functional Unit Tests` section by heading text (`:29-33`); drives each FUT through browser, OData, MCP verb or script (`:41-55`); always on a throwaway Postgres database (`:59-74`); about three probes per FUT for integrity, validation, repeat/order (`:82-95`); verdicts pass / fail / blocked / internal-only (`:106-111`); "You fix nothing" (`:14`).
- Every agent file carries `memory: project` (e.g. `.claude/agents/implementer.md:6`, `.claude/agents/gate-runner.md:6`) and a shared "Learn from every task" block allowing writes to its memory directory.
- The backlog itself records the Bash exposure: "`tools:` lists are already scoped per agent, but 9 of 12 agents hold `Bash`, which can read and write anything" — `Standards (Documents)/HARNESS_BACKLOG.md:197-198`.

### Inferences

- An implementer denied the `Read` tool on a path still has `Grep`, `Glob`, `Bash` and `Skill`; any of the first three can return file contents. A holdout that relies on a Read rule alone is not hidden from this agent as configured.
- The agent registry visible in this research session listed `gate-runner` and `build-briefer` with `Write, Edit` in addition to their frontmatter tools. That is an observation from the session's agent list, not from a repo file; the likely cause is `memory: project`. If so, the frontmatter `tools:` line is not the effective tool set, which matters for any per-agent restriction design.

### Gaps

- The effective tool set and inherited permissions of a workflow-spawned subagent were not measured. H-12 E lists the same question as unverified — `Standards (Documents)/HARNESS_BACKLOG.md:212-214`.

## 3. Where FUTs live, where they are executed, and whether a failed FUT can block Build Done

### Takeaway

FUTs are spec sections. They are turned into Jest/QUnit tests during Red (visible to the
implementer), and separately executed by `/functional-test` as chain stage 4, after `/build` has
already returned green. A failed FUT in stage 4 is reported to Sandro; nothing mechanical ties it to
Build Done or to the commit.

### Cited Findings

**Where they live**

- Project Tracker specs carry `## 7. Functional Unit Tests` with `### FUT-nnn`, `**Covers:**`, `**Preconditions:**`, `**Steps:**`, `**Expected Result:**` — `Project Tracker/design/specs/SPEC-04-NEXT-ACTION.md:307-338`.
- Expected results cite the BRs they exercise and exact values (e.g. "Resolves to `sprint-build` at position 10 … (BR-02)") — `Project Tracker/design/specs/SPEC-04-NEXT-ACTION.md:319-321`.
- Financial Planner has 21 specs under `Financial Planner/design/specs/` (directory listing); 19 of 21 number the FUT section 8 — `.claude/agents/functional-tester.md:29-31`.
- Project Tracker totals: 181 FUTs across 370 business rules in twelve specs — `Project Tracker/design/TEST_STRATEGY.md:657-659`, `Project Tracker/design/BUILD_PLAN.md:305-307`. Measured for this note: SPEC-04 34 BRs / 16 FUTs, SPEC-05 37 / 14, SPEC-06 31 / 15 (grep counts on the spec files).

**Where they are executed**

- Rule: "A FUT names an observable outcome, so it is written at the outermost tier that can observe it — once. Unit tests are driven by business rules and the coverage targets, not by FUTs" — `Project Tracker/design/TEST_STRATEGY.md:664-665`.
- 164 of 181 run under Jest (60 verb, 59 script, 41 OData, 4 protocol); 10 are Browser; 7 are one-time verifications — `Project Tracker/design/BUILD_PLAN.md:269-275`, `Project Tracker/design/TEST_STRATEGY.md:678-692`.
- Scenarios tier (`test/integration/scenarios/`): one spec per FUT, named by identifier, driven through a real client; a deliberate exception to "once" — `Project Tracker/design/TEST_STRATEGY.md:694-708`, `Standards (Documents)/CODING_STANDARDS.md` §Test Rules "Functional Test evidence". It holds SPEC-01 (16), SPEC-02 (19) and SPEC-03 (12) — `Project Tracker/CLAUDE.md` §Status. It is "for no-UI stories only", and SPEC-04 got no scenarios spec by ruling D-266 — `.claude/agent-memory/quality-reviewer/modules/project-tracker/test_gaps.md:103-106`; SPEC-04's FUTs live in `test/integration/tracker/tests/nextAction*.test.ts` and `projectView*.test.ts` (same lines).
- The scenarios tier is part of `npm test` (Jest `roots: ["<rootDir>/test"]`, `testMatch: ["**/*.test.ts"]` — `Project Tracker/jest.config.ts:6-7`), so it runs at the gate and is written by `test-author` in the visible tree.
- Browser FUTs: `/functional-test` per story, plus since D-261 an OPA5 journey (runs every `npm test`) or a Playwright E2E spec (runs at the sprint boundary) — `Project Tracker/design/TEST_STRATEGY.md:743-766`. Journeys are written after the page renders, not in Red — `.claude/workflows/build.js:413-416`, `.claude/agents/ui5-test-author.md:40-42`.
- `/functional-test` is "methodology stage 4 of the Sprint Build chain, after `/code-quality` and `/test-quality`" and runs every FUT against real Postgres and the real server — `.claude/commands/functional-test.md:9-14`. It refuses to run if "The build gate is not green" or a `/build` run is still in progress — `.claude/commands/functional-test.md:34-35`.
- The nine-stage chain order: Sprint Build, Code Quality, Test Quality, Functional Test, UX Test, Human Review, Documentation, PM Update, Commit — `Project Tracker/PLAN.md:385-396`, `Project Tracker/design/BUILD_PLAN.md:431-441`.

**Does a failed FUT block anything**

- Not inside `/build`: the workflow never invokes `functional-tester`; its only FUT evidence is whatever the Red agents encoded as tests (section 1).
- After `/functional-test`: "Fix nothing … A failing FUT or a finding goes to Sandro, who decides whether it is a defect in the build or a defect in the spec" — `.claude/commands/functional-test.md:71-73`.
- The definition of done requires both the gate (Part A) and the story's FUTs by ID (Part B) — `Project Tracker/design/BUILD_PLAN.md:246-265` — and requires every Required stage complete (`:256`). The same document lists "The definition of done as a whole" under "Enforced by nothing": "The gate is green and Part B was never checked" — `Project Tracker/design/BUILD_PLAN.md:487-493`. `TEST_STRATEGY.md` likewise lists "The FUT contract (§14) — a FUT with no test" as enforced by nothing — `Project Tracker/design/TEST_STRATEGY.md:981-988`.
- `/defect-sweep` reruns `functional-tester` on Done stories and fixes Medium-and-worse findings test-first — `.claude/skills/defect-sweep/SKILL.md:55-75`; it is a post-commit loop, not a gate.
- Project Tracker's own stage guards refuse out-of-order stage completion (e.g. `complete_stage` on `code-quality` before `sprint-build` → `409 verb.stage.blocked`) — `Project Tracker/PLAN.md:756-763`. The build tooling is not yet rewired onto those verbs; that is SPEC-08 / the cutover — `Project Tracker/design/BUILD_PLAN.md:447-452`.

### Inferences

- "Build Done" today means "gate green (+ smoke)". Option C as written ("a failed FUT blocks Build Done") would move stage 4, or a subset of it, inside or directly behind `build.js`, which needs a running server and a scratch Postgres database that the current gate does not start.
- H-09 records a reason not to put adversarial probing inside `/build`: "adversarial findings would loop the gate" — `Standards (Documents)/HARNESS_BACKLOG.md:103-105`. The FUT verdicts themselves are not adversarial, but `functional-tester` returns both in one run.
- For 164 of 181 Project Tracker FUTs the FUT is already a gate test, and already visible. Option C adds independent execution only where stage 4's surface differs from Jest's (real Postgres, real process, real browser).

### Gaps

- Financial Planner's FUT tier table and DoD were not read in the same depth; the Project Tracker documents are the ones cited.

## 4. Permission and hook configuration today

### Takeaway

There is no `permissions.deny` entry anywhere in the project settings, no `PreToolUse` hook, and no
per-agent restriction beyond each agent's `tools:` line. The settings files are gitignored, so any
deny rule would have to ship through a tracked installer script.

### Cited Findings

- `.claude/settings.json` has `permissions.allow` (lines 3-83), `additionalDirectories` (84-86) and one hook. There is no `deny` and no `ask` key — `.claude/settings.json:1-102`.
- The allow list includes a blanket read rule, `Read(//c/Projects/**)` — `.claude/settings.json:23` — and broad shell rules such as `Bash(node -e ' *)`, `Bash(npx tsx *)`, `Bash(git checkout *)`, `Bash(git stash *)`, `Bash(xargs grep:*)` — `.claude/settings.json:10`, `:34`, `:40`, `:63`, `:75`.
- The only hook: `PostToolUse` on `Write|Edit`, running `lintOnEditHook.mjs` — `.claude/settings.json:88-101`. It "never blocks and never fixes" and returns lint output as context — `Standards (Technical + Linting)/scripts/lintOnEditHook.mjs:1-3`, `:95-100`.
- `installHooks.mjs` registers exactly that one `PostToolUse` entry and nothing else — `Standards (Technical + Linting)/scripts/installHooks.mjs:15-22`.
- `.claude/settings.local.json` has `permissions.allow` only (lines 3-71) and `enabledMcpjsonServers` (73-76); no deny — `.claude/settings.local.json:1-77`.
- Both settings files and `.mcp.json` are gitignored — `.gitignore:8-9`, `.gitignore:13`; hence "a tracked installer, not a committed config" — `Standards (Technical + Linting)/scripts/installHooks.mjs:1-2`.
- Git `pre-commit` runs `npm run lint` only — `.git/hooks/pre-commit:1-3`; confirmed by H-07 — `Standards (Documents)/HARNESS_BACKLOG.md:86-87`.
- Two `PreToolUse` guards are designed for Project Tracker's cutover (markdown-state protection) and are deliberately not enabled — `Project Tracker/PLAN.md:486-503`, `Project Tracker/CLAUDE.md` §Do NOT.
- A `.claude/worktrees/` folder exists and is gitignored as "Claude Code agent worktrees (machine-local)" — `.gitignore:32-33`.

### Inferences

- No precedent exists in this repo for a read restriction of any kind, per agent or global. H-06 A would be the first.
- A project-level `permissions.deny` is not per-agent by construction: it would also blind the test author, the gate runner and the main session unless the mechanism can key on the agent. A `PreToolUse` hook that inspects the calling agent is the other shape the backlog names (H-11 D, H-12 C/D).

### Gaps

- Whether a `Read` deny holds for subagents, and whether it stops `Bash cat`, `Grep`, `Glob` or `git show`, is recorded in the backlog as unverified in two places — `Standards (Documents)/HARNESS_BACKLOG.md:79-80`, `:209-211` — and was not tested here.
- Whether a hook payload identifies the calling subagent type for a `PreToolUse` decision was not tested. The backlog verified only that `SubagentStart`/`SubagentStop` payloads carry `agent_id` and a transcript path — `Standards (Documents)/HARNESS_BACKLOG.md:139-143`.

## 5. The harness backlog and prior decisions touching H-06

### Takeaway

H-06 is Open and unranked, with no recorded rationale, incident or decision behind it beyond its
five lines. Several neighbouring items overlap with it directly: H-12 D depends on the same
unverified deny, H-09 and H-08 address the same risk from the detection side, and H-10's decided
evals would be the way to show whether a holdout helps.

### Cited Findings

- H-06 text — `Standards (Documents)/HARNESS_BACKLOG.md:75-82`. Status Open — `:14`. All items are Open "until Sandro picks an option; options are candidates, not decisions" — `:4-5`. No item is ranked — `:24-26`.
- H-12 D: "Read-deny rules: no agent reads `.env` or `db/seed/`; testers do not read `srv/`; the implementer does not read a holdout (H-06 A). _verify_ a deny holds for subagents and `Bash cat`" — `Standards (Documents)/HARNESS_BACKLOG.md:209-211`.
- H-12 C: close the `Bash` hole with a `PreToolUse` hook or per-agent permission rules — `:207-208`. H-12 G: "Thin briefs and returns. A workflow prompt carries pointers, not pasted documents" — `:217-218` (overlaps H-06 B).
- H-11 D: a `PreToolUse` hook confining the seven read-only agents' writes to their memory folder — `:186`.
- H-09: `functional-tester` probes "stay near the happy path; nothing tries to reach a state the BRs forbid"; recommended first step is a loophole probe category; "Not inside `/build`: adversarial findings would loop the gate" — `:101-109`.
- H-08: "`/human-review-loop` fixes escapes but nothing counts them" — `:93-99`.
- H-07: `tsc`, tests and `cds build` run only inside workflows; no CI — `:84-91`.
- H-10 (decided 2026-12-08): code measures, never an LLM (`:118-119`); first eval is golden-story replay scored on "gate green, FUTs pass, tokens, time" (`:132-133`); proposed seeded-defect recall including "a broken BR" (`:148-150`); brief-fidelity eval diffing BR and FUT IDs in the brief (`:153-154`); escape rate as the long-run correctness score (`:155`).
- Agent memory loads matter for hiding: `functional-tester` and `test-author` each load a `MEMORY.md` over 13 KB — `:197`. The implementer's memory already names test and fixture paths (e.g. `.claude/agent-memory/implementer/MEMORY.md:6-7`, `:30`).
- Searches of `Project Tracker/design/DECISIONS_LOG.md`, `Project Tracker/PLAN.md` and `.claude/agent-memory/` for "holdout", "hold-out", "overfit", "special-cas", "fit … to", "teach to the test" returned no hit other than H-06 and H-12 D themselves. "frozen" appears there only about data-model literals and chain snapshots (`Project Tracker/PLAN.md:617`, `Project Tracker/design/DECISIONS_LOG.md:1160`), not about tests.
- `git log -S"H-06"` returns one commit, `6ef034e` ("docs(repo): trim the harness backlog to its open items").

### Inferences

- H-06 A cannot be judged independently of H-12 C/D: both rest on the same unverified enforcement primitive, and the implementer's `Bash` access is the stated hole.
- H-10's golden-story replay is the only decided mechanism that could measure a holdout's effect, and it does not exist yet.
- The gap statement in H-06 is a hypothesis in the backlog, not a recorded observation.

### Gaps

- Commit `6ef034e` trimmed the backlog; an earlier, longer version of H-06 (if any) in git history was not read.

## 6. Recorded evidence that the implementer fitted code to assertions

### Takeaway

**None found.** No defect log entry, decision, agent-memory lesson, sweep ledger row or session log
records an implementer special-casing a test, hard-coding an expected value, or a hash-drift or
test-dispute event. What the records do show, repeatedly, is a different failure: the tests
themselves were too weak or ran in the wrong environment, so correct-looking code passed while a
rule was broken.

### Cited Findings

**Searches that came back empty**

- No `testDrift`, `testDispute`, `hasDispute` or "weaken" hit in `.claude/agent-memory/`, `.claude/skills/defect-sweep/`, `.claude/skills/human-review-loop/`, `Project Tracker/PLAN.md`, `Project Tracker/design/DECISIONS_LOG.md` or `Project Tracker/design/BUILD_PLAN.md` (grep, 2026-12-08).
- The defect-sweep ledger has one row, a run that stopped at its pre-check with 0 raised — `.claude/defect-sweep/ledger.md:7`. The four scheduled-run logs are one line each; the latest reads `error: unknown option '--pick'` — `.claude/defect-sweep/logs/2026-12-03-04-00.log`.
- `.claude/agent-memory/implementer/MEMORY.md` (41 lines) holds CAP, lint, UI5 and shell gotchas; no lesson about tests being fitted, read or disputed.

**Escapes that are recorded (gate green, behaviour wrong) — 17 Project Tracker items, classified**

- SPEC-02's first `/functional-test` found build defects logged as items 5-11, and the re-runs added 12-17; "thirteen defects, all fixed" — `Project Tracker/PLAN.md:805-813`, `:596-597`, `:647-649`.
- Environment gap, not fitting: "Jest runs on `:memory:`, so the gate stays green" while every verb returned 500 on Postgres; 13 of 19 SPEC-02 FUTs failed on it — `Project Tracker/PLAN.md:599-606`. Items 6 and 10 share that cause — `:608-610`, `:634-639`.
- A test that could not fail: BR-15's stage kind was read live instead of frozen, and "FUT-007's 'kinds identical' check therefore cannot fail" — `Project Tracker/PLAN.md:617-621`. This is the closest recorded case to H-06's concern; the record attributes it to the model and the assertion, not to implementer behaviour.
- Rules with no test at all, found by probes beside a FUT: `resolve_defect` on a Closed defect overwrote the resolution (`:657-660`); `plan_sprint` with `stories: []` created an empty Active sprint, BR-21 (`:662-665`); `record_test_run` accepted `passed` > `total` (`:684-688`); message-content defects (`:641-645`, `:651-655`, `:667-675`).
- One finding was a misreading of the spec and was closed as not a defect — `Project Tracker/PLAN.md:623-632`; one went to the spec, not the code — `:818-819`.
- The verb server could not start from the client's cwd since SPEC-01, and "Every protocol test spawned from the module root, which is exactly the one cwd that hid it" — `Project Tracker/PLAN.md:850-856`.
- SPEC-03's functional test passed 12/12 with one repeat-call finding (duplicate register rows), accepted as D-252 — `Project Tracker/PLAN.md:781-783`.

**Financial Planner defect log (D-001 … D-060 read by title; five read in full)**

- D-004: `bulkCategorize` returned the requested count rather than rows written; found by `/test-quality`, i.e. the original suite did not assert it — `Financial Planner/project/DEFECT_LOG.md:8`.
- D-028: a QUnit test ("opening blank") "pins today's behaviour" that contradicted SPEC-02 BR-23 — a test fitted to the code, written by the test side — `Financial Planner/project/DEFECT_LOG.md:32`.
- D-033: "Each tier proves its half against a stub … so a broken wire between them ships green" — `Financial Planner/project/DEFECT_LOG.md:37`.
- D-034: dialog Save and Cancel did nothing; "QUnit drives the handlers directly, so no tier caught it" — `Financial Planner/project/DEFECT_LOG.md:38`.
- D-040: draft save left `auto` where SPEC-02 FUT-015 step 5 expects `user_corrected`; found by `/functional-test` — `Financial Planner/project/DEFECT_LOG.md:44`. D-037, D-038, D-039, D-043, D-044, D-055 were found by `/functional-test` probes beside a FUT — `Financial Planner/project/DEFECT_LOG.md:41-43`, `:47-48`, `:59`.

**Reviewer memory: weak-oracle patterns, post-build**

- "these were the only real gaps a 99.5%-coverage suite still had; the numbers point elsewhere" — `.claude/agent-memory/quality-reviewer/modules/project-tracker/test_gaps.md:63`.
- Reverting a guard-order change "stayed green" because no fixture had both conditions true — `.claude/agent-memory/quality-reviewer/modules/project-tracker/test_gaps.md:37-44`.
- A model `where` clause "can be dropped with every test green" (`:18-19`); the verb's queue sort "can be deleted green" (`:54-56`); a `description` "pinned only by" `expect.stringMatching(/\S/)` (`:57-58`); singleton fixtures leave "latest of N" unpinned (`:125-127`); "executed-but-unasserted virtuals look 100% covered" (`:129-130`).
- The red phase leaves artefacts in source: "The red-phase surface can also leave a test-only public method in srv (`HealthEngine.evaluate`, a copy of the `evaluateWithSummary` prod calls)" — `.claude/agent-memory/quality-reviewer/modules/project-tracker/test_gaps.md:73-75`. This is production code shaped by a test's needs, recorded twice (SPEC-04, SPEC-05).
- Mocks whose values equal production defaults make "falls back to defaults" tests prove nothing — `.claude/agent-memory/quality-reviewer/modules/financial-planner/functional_coverage_gotchas.md:11`.

**Structure fitted to the gate (not to assertions)**

- The implementer's own memory advises placing code by coverage threshold: "Validators are 100/100, so a spec rule with no test (e.g. a fatal 400 guard) belongs in the Service as `req.reject`, not in the Validator" and moving null-normalising to the Mapper because Istanbul counts `??` as a branch — `.claude/agent-memory/implementer/MEMORY.md:14`; "Keep DataServices branch-free" because the Service threshold glob matches them — `.claude/agent-memory/implementer/MEMORY.md:41`.

**An existing check aimed at the same risk**

- `/test-quality` (chain stage 3) asks each reviewer, per test, to "name a change I could make to the source that this test would not catch", and names weak assertions and mock-echo tests as findings — `.claude/workflows/test-quality.js:396-399`. A functional-coverage lens maps each rule and FUT to the test protecting it — `.claude/workflows/test-quality.js:459-460`.

### Inferences

- Count of recorded incidents of an implementer fitting code to a visible assertion in a way that broke the rule: **0**. Count of recorded hash-drift or test-dispute events: **0** (none logged; absence from logs is not proof none occurred in an unrecorded run).
- The recorded escapes fall into four classes: environment (SQLite vs Postgres, cwd), a rule with no test, a test with a weak oracle, and a stubbed seam between tiers. A hidden suite written from the same brief by the same kind of agent on the same SQLite profile would share the first, second and fourth blind spots; it could help with the third only where the hidden author happened to pick a different fixture.
- Three items do show code or structure bending toward the test apparatus rather than the rule: the test-only public method left in `srv` (twice), code placement chosen by coverage threshold, and FUT-007's unfalsifiable check. None is an implementer gaming an assertion's expected value.
- Nothing counts escapes (H-08), so there is no baseline rate against which a holdout's benefit could be shown.

### Gaps

- Workflow transcripts and `journal.jsonl` files (outside the repo, under the user's Claude projects folder) were not read; a drift or dispute that ended a run without a PLAN.md entry would be visible only there.
- Financial Planner defects D-061 onward and the other 55 defect rows were read by title only.
- `/human-review-loop` findings are recorded as rules mechanised (e.g. `Project Tracker/PLAN.md:840-849`), all about code shape; no per-finding log exists to search for a "passes test, breaks rule" finding.

## 7. Size of the existing test surface per story

### Takeaway

A Project Tracker story adds roughly 2,300 to 4,700 lines under `test/` (8 to 17 spec files plus
data and support files), more than the production code it ships, and UI stories add another
1,100 to 1,200 lines of UI5 tests. A second full suite per story would roughly double the most
expensive authoring phase in the run.

### Cited Findings

- Current tree, Project Tracker: 18 unit specs, 33 integration specs (5 of them under `scenarios/`), 3 protocol, 3 script; 11,395 lines across `*.test.ts` files; 567 `it`/`test` calls (measured with `find`/`wc`/`grep` on `Project Tracker/test`, 2026-12-08). UI5 tree `Project Tracker/app/project-view/webapp/test/`: 16 files, 2,882 lines.
- Last full gate on record: 48 suites / 449 tests, then 7 journeys and 18 unit QUnit tests — `Project Tracker/PLAN.md:711-712`.
- Per story, from `git show --numstat` on each story's commit (the commit may include small non-story changes):

  | Story (commit) | `test/` files touched | `test/` lines added | of which `*.test.ts` | UI5 test lines added | `srv`/`mcp`/`db`/`scripts` code lines added | `app/` source lines added |
  | --- | --- | --- | --- | --- | --- | --- |
  | SPEC-02 (`c7d29bb`) | 46 | 3,550 | 17 files, 1,850 | 0 | 1,362 | 0 |
  | SPEC-03 (`354dfd8`) | 34 | 3,846 | 16 files, 1,717 | 0 | 1,411 | 0 |
  | SPEC-04 (`3599f6d`) | 18 | 2,292 | 8 files, 1,312 | 1,106 (20 files) | 1,146 | 723 |
  | SPEC-05 (`5470dcb`) | 35 | 4,681 | 12 files, 2,495 | 1,229 (12 files) | 1,952 | 686 |

- Roughly half of each story's test lines are `data/` and `support/` files, not specs (e.g. SPEC-05: 4,681 total against 2,495 in specs), because `lint:test-data` and `lint:test-cql` forbid inline payloads and CQL in a spec — `Standards (Documents)/CODING_STANDARDS.md` §Test Rules; `Project Tracker/design/TEST_STRATEGY.md:506-510`.
- Spec inputs per story: SPEC-04 34 BRs / 16 FUTs; SPEC-05 37 / 14 (grep on the spec files); per-story FUT table — `Project Tracker/design/BUILD_PLAN.md:288-303`.
- Red-phase cost on record: SPEC-02's serially written red was "the longest phase in the run (SPEC-02: 28 minutes, 19 FUTs over three objects)", which is why Red now fans out to one Opus author per object — `.claude/workflows/build.js:459-461`; `/build` describes this as "4 Red agents instead of 1 … for more spend" — `.claude/commands/build.md:56-58`.
- Financial Planner: 28 unit and 7 integration spec files under `Financial Planner/test/` (measured), one `integration/scenarios/csvImport.test.ts`.

### Inferences

- A holdout covering only the FUTs (14 to 19 scenario-style cases per story) is a much smaller thing than a second copy of the suite. SPEC-01 to SPEC-03's scenario specs are 51 to 396 lines each (`wc -l` on `Project Tracker/test/integration/scenarios/*.test.ts`) because they reuse the visible tree's `data/` and `support/` helpers.
- That reuse is itself a leak path: a hidden scenario spec that imports visible fixtures and harnesses tells the implementer what worlds it will be run against, and a hidden spec that does not reuse them must duplicate several hundred lines of seeding per story.
- A holdout author working from the same brief would need a ruling on what differs from the visible suite (different fixtures, boundary values, the middle state of a three-state guard), or the two suites assert the same things.

### Gaps

- Token and wall-clock cost per Red phase is not recorded anywhere in the repo (H-10's gap: "No tokens, no outcome, no history" — `Standards (Documents)/HARNESS_BACKLOG.md:113-114`), so the cost of a second suite can be estimated by size only.

## 8. Feasibility of each option against the repo's own rules

### Takeaway

Every existing convention assumes tests live under `<module>/test/` or an app's `webapp/test/`, are
type-checked by the module `tsconfig.json`, linted by `eslint .` and three test linters, collected
by one Jest config, and feed one coverage number. A holdout either lives there (and is trivially
readable by an agent with `Bash`, `Grep`, `Glob` and a blanket Read allow) or lives elsewhere (and
needs its own Jest invocation, lint coverage and a ruling on coverage). No location in the repo is
unreadable to the implementer as configured today.

### Cited Findings

**Constraints a holdout suite meets**

- Jest collects only `<rootDir>/test`, `**/*.test.ts`, with a `setupFiles` lever at `<rootDir>/test/setEnv.ts` without which handlers silently never register — `Project Tracker/jest.config.ts:6-12`. Financial Planner's config has the same `roots`/`testMatch` and no `setupFiles` — `Financial Planner/jest.config.ts:6-7`.
- Coverage thresholds are computed from whatever that one run executes: global 85/80, Validators 100/100, Services 90/85, `mcp/verbs` 90/85 — `Project Tracker/jest.config.ts:33-52`. `/test/` is excluded from the coverage subject — `Project Tracker/jest.config.ts:29-31`. "a group matching none is a hard error, not a skip" — `Project Tracker/jest.config.ts:38-39`.
- `lint:test-structure` roots at `process.cwd()/test` — `Standards (Technical + Linting)/scripts/lintTestStructure.ts:8-9`. A `*.test.ts` must sit under a path containing a `tests` or `scenarios` segment (`:18`, `:164-172`); a non-spec file must sit under `data/` or `support/` (`:177-188`); only four runner-lifecycle files may sit at the `test/` root (`:44-49`, `:174-175`). It keys on those segments, not on a closed list of test types — `Project Tracker/design/TEST_STRATEGY.md:547-550`.
- `lint:test-data` and `lint:test-cql` scan the same `test/` root — `Standards (Technical + Linting)/scripts/lintTestData.ts:9`, `:214`; `Standards (Technical + Linting)/scripts/lintTestCqlAccess.ts:9`, `:87`.
- `lint:tracking-ids` bans FUT/BR identifiers everywhere under `test/` except a path containing `/test/` and `/data/` — `Standards (Technical + Linting)/scripts/lintNoTrackingIds.ts:60-70`; hence scenario titles interpolate IDs from `scenarios/data/` — `Project Tracker/PLAN.md:884-887`.
- ESLint: the module leg is `eslint .`; the test block covers `test/**/*.ts` — `Standards (Technical + Linting)/eslint.config.mjs:307`; a final catch-all fails any `.ts` outside `*.ts`, `srv/**`, `mcp/**`, `db/**`, `scripts/**`, `test/**`, `app/**` — `Standards (Technical + Linting)/eslint.config.mjs:454-466`. Global ignores are generated/output folders only — `Standards (Technical + Linting)/eslint.config.mjs:239-250`.
- `tsc` includes `test/**/*.ts` — `Project Tracker/tsconfig.json:24-30`; the gate's first command is `npx tsc --noEmit` — `.claude/workflows/build.js:617`.
- The per-edit hook lints any edited `test/**.ts` with the three test linters — `Standards (Technical + Linting)/scripts/lintOnEditHook.mjs:21`.
- Shared linters must root at cwd and name no module or outside path — root `CLAUDE.md` §The Shared Lint Suite; and a missing folder must be skipped, not fatal (same section).
- Repo-root rule: nothing at the root that is not a module, `Shared/` or a Standards folder — root `CLAUDE.md` §Do NOT.
- `test-author` is told "never a new top-level folder" for FUT scenarios — `.claude/agents/test-author.md:43-44`.
- The gate agent runs fixed commands from the prompt — `.claude/workflows/build.js:616-621` — and has `Read, Grep, Bash` — `.claude/agents/gate-runner.md:4`.
- The red-must-fail check and the hash lock both operate on `red.testFiles` — `.claude/workflows/build.js:608-609`, `:636-642`, `:661-675`.
- Read access today: `Read(//c/Projects/**)` is allowed — `.claude/settings.json:23`; the implementer has `Bash`, `Grep`, `Glob` — `.claude/agents/implementer.md:4`; the implementer is told to run `npm test` and `npx jest` itself — `.claude/workflows/build.js:291-295`.

**Option A — a holdout suite in a path the implementer cannot read, run at the gate**

- In-tree candidate: a new test-type folder such as `<module>/test/holdout/{data,support,tests}` satisfies `lint:test-structure` as written (segment rule, `lintTestStructure.ts:164-188`), is covered by ESLint's `test/**` block, by `tsc`, by `lint:test-data`/`lint:test-cql`, and is collected by Jest with no config change (`jest.config.ts:6-7`).
- The same properties defeat the hiding: `npm test` and `npx tsc --noEmit` run it and print its failures, file paths and assertion diffs to whoever runs them, and the implementer is instructed to run both `npm test` (once) and `npm run lint` (`build.js:291-295`, `:713`).
- Out-of-tree candidate: a folder outside the module needs its own Jest `roots`/config and `setupFiles` lever (`jest.config.ts:6-12`), falls outside `tsconfig.json` `include` (`tsconfig.json:24-30`), is invisible to the three test linters (cwd-rooted), and if it is inside the repo but outside the listed globs it trips the ESLint catch-all (`eslint.config.mjs:454-466`) or, at the repo root, breaks the root-layout rule.
- Either way the gate prompt needs a second test command and the workflow needs to keep holdout failures out of the repair prompt, which today pastes each failure's raw `detail` (file:line, expected/received) to the implementer — `.claude/workflows/build.js:775-777`, `:655-657`.
- Coverage: the thresholds are met or missed by the one `npm test` run (`jest.config.ts:33-52`). If the holdout runs in that run it contributes coverage the implementer cannot see or reproduce; if it runs separately it contributes none.

**Option B — thin the brief to BRs only**

- The FUT block is one template shared by Red, Implement, Repair, Coverage and Smoke — `.claude/workflows/build.js:386-411`. The Red and Coverage agents need FUTs (test-author: "Every test traces to a BR-nn or FUT-nnn" — `.claude/agents/test-author.md:32-34`), and the smoke tester uses the same block (`:966`).
- For a UI-only story in a module with no UI5 leg, the FUTs are stated to be the implementer's contract: "the business rules and FUTs below are your contract" — `.claude/workflows/build.js:683`.
- Thinning the prompt does not remove the FUTs from reach: the prompt names the spec path (`:391`), the spec is readable, and the red tests that encode the FUTs are listed by path (`:693-697`).
- The red gate's raw failure output, which quotes assertions, is also pasted into the Implement prompt — `.claude/workflows/build.js:687-691`.
- BRs alone can be underspecified without their FUT: the briefer is asked to flag "an FUT whose expected result contradicts its BR" (`.claude/workflows/build.js:358-360`), and FUT expected results carry exact numbers the BR text may not (`:51`).

**Option C — gate on FUTs**

- For Jest-tier FUTs (164 of 181 in Project Tracker) the gate already fails on a failed FUT test, because they are Jest specs — `Project Tracker/design/BUILD_PLAN.md:269`.
- For execution "as it really runs", `functional-tester` needs a throwaway Postgres database, `cds deploy`, a started server or a spawned verb server, and for browser FUTs Playwright — `.claude/agents/functional-tester.md:59-74`, `:41-55`. `/defect-sweep` already states the same preconditions for unattended runs (clean tree, sprint branch, local Postgres up) — root `CLAUDE.md` §Conventions.
- `functional-tester` returns free text (a matrix and findings), not a schema — `.claude/agents/functional-tester.md:113-125`; `build.js` consumes only schema-typed results (e.g. `GATE_SCHEMA` `:141-181`).
- The existing stop condition runs the other way: `/functional-test` refuses to run on a red gate — `.claude/commands/functional-test.md:34`.
- Its verdict classes include `blocked` and `internal-only`, which are "Not a fail and not a pass" — `.claude/agents/functional-tester.md:109-111`; a gate needs a rule for them.
- Precedent that it catches what the gate cannot: 13 of 19 SPEC-02 FUTs failed in stage 4 with the gate green — `Project Tracker/PLAN.md:599-606`.

### Inferences

- No path inside `c:\Projects\Life OS` is unreadable to the implementer today: one blanket Read allow, `Bash`, `Grep`, `Glob`, and no deny or `PreToolUse` hook. Option A therefore depends entirely on new, unverified enforcement (H-12 C/D), and on closing every read channel, not only the `Read` tool: `Bash` (`cat`, `git show`, `node -e`), `Grep`, `Glob`, test-runner output, `tsc` output, lint output, coverage reports under `coverage/`, and the repair prompt.
- The least disruptive physical home for a holdout that still satisfies every linter is a new test-type folder under the module's `test/`, with Jest told to exclude it by default (`testPathIgnorePatterns`) and a separate gate command that includes it. That keeps `tsc`, ESLint and the three test linters working, but all of those tools then read the holdout on the implementer's behalf, so their output would have to be withheld or filtered.
- The alternative that actually removes the files from reach (outside the working tree, e.g. a separate worktree or directory the gate copies in and removes) needs the gate agent to do file operations with only `Bash`, plus its own Jest config, and leaves the holdout outside `tsc`, ESLint and the test linters unless each is pointed at it explicitly — which conflicts with "every `.ts` file is linted" and the cwd-rooted linter rule.
- A holdout failure creates a routing problem the workflow does not have today: the repair agent is the implementer, and the only useful repair input (which assertion failed) is exactly what must stay hidden. The run would have to stop for a human, or hand the implementer a rule ID only.
- The red-must-fail check (`build.js:665-675`) would need to cover the holdout too, or a holdout that passes vacuously is never noticed; that means running it once before implementation, with its output kept from the workflow's prompts.
- Options B and C need no new enforcement primitive. B is a prompt change limited by the spec and tests staying readable; C is an orchestration change that reuses an agent and a stage that already exist and already produced the largest batch of recorded escapes.

### Gaps

- Not verified: whether Jest `testPathIgnorePatterns` plus a second invocation composes with the `--coverage` thresholds without tripping the "group matching none is a hard error" behaviour (`jest.config.ts:38-39`).
- Not verified: any Claude Code behaviour (deny rules for subagents, hook visibility of the calling agent, whether a workflow agent can run in a different worktree or with a different permission set). These are the `_verify_` items in H-06 A and H-12 and need an executed probe.
- The UI5 leg (`runUi5Gate.ts`, `ui5-test-runner.json`, per-app `ui5-test.yaml`) was not read in detail; where a hidden QUnit or OPA5 suite could live was not assessed.
