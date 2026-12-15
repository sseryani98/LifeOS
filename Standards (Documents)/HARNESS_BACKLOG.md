# Harness Backlog

Improvements to the agentic setup itself (agents, skills, workflows, hooks, linters), not module
features. **Owner:** Sandro. Every item stays **Open** until Sandro picks an option; options are
candidates, not decisions. _verify_ marks an unconfirmed assumption about tooling.

| ID   | Item                                         | Status |
| ---- | -------------------------------------------- | ------ |
| H-01 | Combat entropy                               | Open   |
| H-02 | Keep documentation in sync with code         | Open   |
| H-03 | Stay current with CAP / UI5 releases         | Open   |
| H-04 | Domain-expert roles/agents to chat with      | Open   |
| H-05 | doc-writer theme brief ambiguities           | Open   |
| H-06 | Hidden scenario holdout for the implementer  | Parked |
| H-07 | Full gate outside the agent loop             | Open   |
| H-08 | Measure defect escape rate                   | Open   |
| H-09 | Red-team probing for business-rule loopholes | Open   |
| H-10 | Workflow observability and evals             | Open   |
| H-11 | Agent memory review, approval and expiry     | Open   |
| H-12 | Least privilege and start-up context trim    | Open   |
| H-13 | Replace gate-runner with a script            | Open   |
| H-14 | Own orchestrator for unattended pipelines    | Open   |
| H-15 | One program from build to human review       | Open   |
| H-16 | FUTs block Build Done                        | Open   |
| H-17 | Claude Code version watch                    | Open   |
| H-18 | Line endings pinned to LF                    | Built  |
| H-19 | Backup and restore drill                     | Built  |
| H-20 | Tests for the shared linters                 | Open   |
| H-21 | Comment-quality gate                         | Open   |
| H-22 | Cut the token cost of /commit-diff           | Open   |
| H-23 | Spec-to-test traceability check              | Open   |
| H-24 | Mutation score for frozen tests              | Parked |
| H-25 | Cap conversation growth in long agents       | Parked |

## Prioritization

**Scoring agreed (Sandro, 2026-12-08),** from Claude's draft, unchanged. Low, Med or High per
column. `PT-W3` is how far the item touches files or rules `PT-W3` also touches. Value order,
left to Claude: fewer escaped defects, then safety, then token cost, then unattended runs.
Parked items (H-06, H-24, H-25) are not scored. Rows run in proposed order within each wave.

| ID   | Item                             | Value | Effort | Unblocks | PT-W3 | Wave | Why                                                     |
| ---- | -------------------------------- | ----- | ------ | -------- | ----- | ---- | ------------------------------------------------------- |
| H-19 | Backup and restore drill         | H     | L      | M        | L     | A    | Before `SPEC-12`'s decommission, which git cannot undo  |
| H-18 | Line endings pinned to LF        | M     | L      | M        | M     | A    | Touches every file, so it runs between stories          |
| H-12 | Least privilege and context trim | H     | L      | M        | M     | A, C | Step 1 and C2 now; step 2 needs H-10's before and after |
| H-17 | Claude Code version watch        | M     | L      | M        | L     | A, C | Wave A's two probes become the script's first facts     |
| H-23 | Spec-to-test traceability        | H     | M      | M        | L     | A, B | IDs as data constants now; the linter after cutover     |
| H-10 | Observability and evals          | H     | H      | H        | H     | B    | A tracker spec; every measured item waits on it         |
| H-08 | Defect escape rate               | H     | L      | H        | M     | B    | Sets the reopen test for H-06 and H-24                  |
| H-22 | Token cost of /commit-diff       | M     | L      | L        | L     | B    | Measure once, then the warm path                        |
| H-09 | Red-team probing                 | M     | L      | L        | L     | B    | After H-08, so its findings are counted                 |
| H-14 | Own orchestrator                 | H     | H      | H        | H     | C    | Ports the files `SPEC-08` rewires                       |
| H-13 | gate-runner as a script          | H     | M      | M        | M     | C    | Needs H-14                                              |
| H-16 | FUTs block Build Done            | H     | M      | M        | H     | A, C | Postgres leg (A) first, if its probe passes; rest: H-15 |
| H-15 | One program to human review      | H     | H      | M        | H     | C    | Needs H-14 and H-13                                     |
| H-07 | Full gate outside the loop       | M     | M      | L        | L     | C    | Pre-push reuses H-14's gate code                        |
| H-20 | Tests for the shared linters     | M     | M      | M        | L     | C    | H-23's linter needs its fixture pair                    |
| H-11 | Agent memory review              | M     | M      | L        | L     | A, C | 17 of 44 claims stale; the purge (B) runs in Wave A     |
| H-02 | Docs in sync with code           | M     | L      | L        | H     | C    | Option A edits `build.js`; H-15's docs gate covers it   |
| H-01 | Combat entropy                   | M     | M      | L        | M     | C    | Sweep A leans on `/pm-update`, which `SPEC-08` retires  |
| H-03 | CAP / UI5 releases               | L     | M      | L        | H     | D    | D-206 bars dependency changes until W1-S3 closes        |
| H-21 | Comment-quality gate             | L     | M      | L        | L     | D    | Chain position waits on H-15                            |
| H-04 | Domain-expert agents             | L     | M      | L        | L     | D    | Which domains is still open                             |
| H-05 | doc-writer theme brief           | L     | L      | L        | L     | D    | Matters at the next module's Theme stage                |

**Waves.** A: before `PT-W3`. B: measure, after cutover. C: restructure. D: when its trigger
arrives.

**Added to Wave A (Sandro, 2026-12-08):**

- **H-17 as a seed.** The `omitClaudeMd` and C2 probes are written as the probe script's first
  two facts, not as throwaway checks.
- **H-11 B, the one-off purge.** Agents read the stale claims on every build.
- **H-16 A, the Postgres leg,** pulled ahead of `PT-W3`. Gated on its probe: if it does not
  compose with the coverage thresholds, it returns to Wave C.

- **H-23 step zero.** Each new test carries its BR and FUT ID, held as named constants in
  `test/**/data/`, as `test/integration/scenarios/data/functionalUnits.ts` already does for FUT
  IDs. No lint change: `lintNoTrackingIds.ts` bans `BR-nn` and `FUT-nnn` in `test/` outside
  fixture data, and that rule stays. Citing the ID in a test name or JSDoc was dropped for that
  reason.

**Noted while scoring:** H-07 C says CI waits until the repo has a remote. `origin` exists.

**Sequence against Project Tracker: agreed (Sandro, 2026-12-08).** The tracker is not paused.
Harness work runs in waves around `PT-W2` and `PT-W3`:

1. **Build `SPEC-07`** and run the `PT-W2` boundary checkpoint. Built 2026-12-08, committed `ee1de25`; checkpoint passed 2026-12-13 (Project Tracker `PLAN.md` §8).
2. **Run the exercise above.** Done 2026-12-08.
3. **Wave A, before `PT-W3`,** timeboxed: H-19, H-18, H-12 step 1, H-12 C2, H-17 seed,
   H-11 B, H-16 A, H-23 step zero.
4. **`PT-W3`:** `SPEC-08` to `SPEC-12`, cutover, then Financial Planner's `CNV-001`.
5. **Wave B, measure:** H-10 as a tracker spec, the noise baseline, H-08, H-23.
6. **Wave C, restructure:** H-14, then H-13, H-16, H-15, H-07, H-12 step 2, then the rest of
   the table's Wave C rows.

The table above places every item not named here. H-06, H-24 and H-25 stay parked.

**Why the tracker is not paused:**

- H-10 stores in the tracker's Postgres through a new verb, so it needs a working tracker and a
  `/workshop` spec first.
- H-14 is the largest item and H-13 and H-15 depend on it; starting it now delays cutover by an
  unknown time.
- `CNV-001` and four deferred docket items (D-206) wait behind `PT-W3`.
- `SPEC-08`'s rewiring surface is 16 references in 10 files, so porting `build.js` to H-14 after
  it costs little rework.

**Open:**

- ~~Whether H-12 step 1 moves ahead of `SPEC-07`, to trim that build too.~~ Moot: `SPEC-07` was built 2026-12-08 without it.
- `omitClaudeMd` (H-12 step 1) and the C2 hook are verified from docs only. Each needs a probe
  before Wave A relies on it.
- ~~Wave A's timebox has no number.~~ **Decided (Sandro, 2026-12-13): two working sessions.** An
  item still open at the end moves to Wave C and `PT-W3` starts. H-18 runs second, right after
  H-19, as its own commit on a clean tree.

## H-01 Combat entropy

**Gap.** Agent output drifts: one-off patterns, stale memory, sprawl. `.claude/settings.json`
`permissions.allow` holds ~79 entries, many one-off. Agent memory has no review or expiry step.
Done 2026-11-04: `lint:harness` and the per-edit `lintOnEditHook.mjs` (`installHooks.mjs`).

- **A. Scheduled entropy sweep.** Weekly read-only run of `cap-annotation-hunter`, `/pm-update` and
  the quality workflows, one report to triage.
- **B. Entropy metrics.** Track lint-disable count, allow-list size, agent-memory size, files over
  N lines; flag growth.
- **Unverified tweak:** `asyncRewake: true` on the edit hook, so a clean edit costs nothing.

## H-02 Keep documentation in sync with code

**Gap.** `/refresh-docs`, `lint:doc-claims` and `/pm-update` run only when invoked.

- **A. Gate it.** `build.js` runs `/refresh-docs` and `lint:doc-claims` at story close.
- **B. Change-coupling warning.** Flag a diff touching `db/` or `srv/` with no `design/` change.
- **C. Generate facts.** Derive entity, service and verb tables from code instead of hand-writing.

## H-03 Stay current with CAP / UI5 releases

**Gap.** `@sap/cds` is pinned (9.8.4); nothing watches what newer releases change.

- **A. Release-watch task.** Monthly read of CAP and UI5 release notes, mapped to an impact report.
- **B. Canary upgrade.** A worktree bumps the pin and runs the full suite.
- **C. `/cap-ui5-upgrade` skill.** A + B, outcome recorded as a D-nn.

## H-04 Domain-expert roles/agents to chat with

**Open question:** which domains (CAP, UI5/Fiori, testing, planner rules, Project Tracker/MCP)?

- **A. Expert skills** loaded into the main chat, like `mcp-surface-critic`.
- **B. Expert subagents** with their own memory. _verify_ whether a subagent can be chatted with.
- **C. Hybrid:** a thin skill backed by a subagent for deep reading.

## H-05 doc-writer theme brief ambiguities

From `doc-writer`'s 2026-11-04 dry run on `THEME.md`. All in `generate-theme`'s standard and brief:

- Fixed section names, or only fixed questions?
- Question 11 for an inheriting module: allow "cite, don't copy" (D-154)?
- Contrast scope: icons (3:1), inherited chrome, button text on the accent?
- Status renderings and icon colour have no record field.
- Process decisions (D-158, D-159) have no home in the 15 questions.
- Date, Version and decision IDs on a re-render of an existing document.

## H-06 Hidden scenario holdout for the implementer

**Gap.** Tests are frozen but visible, so the implementer can fit code to assertions, not rules.

**Decided (Sandro, 2026-12-08),** from `research/reports/Hidden holdout tests for implementer.md`:

- **A. Holdout suite: parked.** Reopen only if H-08's escape counts or H-10's golden-story replay
  show fitting. The repo records no case of it; the escapes on record are environment, a rule
  with no test, a weak assertion and a stubbed seam, which a second suite from the same brief
  mostly shares.
- **B. Thin the brief: dropped.** The spec path, the red tests and the red failure output still
  carry every FUT step.
- **C. Gate on FUTs: moved to H-16.**
- **Done 2026-12-08:** the Implement and Repair prompts in `build.js` and `implementer.md` now
  say to implement the rule, never hardcode an expected value, and dispute a test that needs it.
- **Evidence (2026-12-08):** that step is a prompt, and prompts barely move reward hacking. METR
  measured 80% hacking with its original prompt and 80% with "do not cheat" added. So it is not
  counted as a control; the cheap control is H-12 C2. Source:
  `research/reports/Multi agent harness patterns.md`.

**If A is reopened** (from Claude Code's docs, not run here):

- A `Read` deny does not stop `Bash`: `git show`, `node -e` and verbose Jest still read the
  file. The sandbox that would stop them does not run on native Windows.
- Deny rules are session-wide, so a project deny also blinds `test-author` and `gate-runner`.
- What holds: an implementer with no `Bash`, a `PreToolUse` hook keyed on `agent_type`, and a
  gate that returns pass or fail only. On H-14 that is a code step plus a per-call tool list.
- A second suite roughly doubles Red: a story already adds 2,300 to 4,700 test lines.

## H-07 Full gate outside the agent loop

**Gap.** Git `pre-commit` runs lint only; `tsc`, tests and `cds build` run only inside workflows.
No CI.

- **A. Extend pre-commit** to `tsc` + tests for modules with staged changes (slower commits).
- **B. Pre-push** runs the full gate; lint stays on commit.
- **C. CI** via GitHub Actions, only if the repo gets a remote.

## H-08 Measure defect escape rate

**Gap.** `/human-review-loop` fixes escapes but nothing counts them.

- **A. Log per story:** findings Sandro caught vs the gate/testers caught.
- **B. Project Tracker `logDefect`**, tagged by the stage that should have caught it.
- **C. Fold into H-01 B.**

## H-09 Red-team probing for business-rule loopholes

**Gap.** `functional-tester` probes stay near the happy path; nothing tries to reach a state the
BRs forbid. The MCP verbs are the only write path (D-05), so a loophole there matters most. Not
inside `/build`: adversarial findings would loop the gate.

- **A. Widen the probes (recommended first):** a "loophole" probe category in `functional-tester`.
- **B. Separate red-team stage** after `/functional-test`, with `defect-sweep` triage. Only if A
  keeps finding real issues.

**Considered 2026-12-08:** promptfoo for this item. Its red-team plugins target security risks
(object-level authorization, prompt injection), not business rules. Its direct verb calls with
code assertions overlap the Jest MCP harness under `test/protocol/`, which was not compared in
detail. No change to A or B. Source:
`research/reports/Eval and observability tools for the harness.md`.

## H-10 Workflow observability and evals

**Gap.** `workflowTimings.mjs` prints one run's wall-clock on demand and keeps nothing. No tokens,
no outcome, no history, no evals, so a harness change cannot be shown to help.

**Decided (Sandro, 2026-12-08):**

- **Code measures, never an LLM.** Hooks trigger scripts that parse transcripts, git and exit
  codes. No agent reports its own numbers, and no LLM judges an eval.
- **Stored in Project Tracker's Postgres,** through its MCP server. So this is a tracker feature:
  it needs a `/workshop` spec and a place in the build order.
- **Full UI in the shared shell:** live view of a running workflow, plus history.
- **Write path: the hook script calls a new verb as a plain MCP client.** No LLM, and the verbs
  stay the only write path (D-05).
- **Every workflow, not only `/build`:** `build.js`, `code-quality.js`, `test-quality.js` and any
  added later. The hook is global, so a new workflow is covered with no change to it.
- **Skill-spawned agents too** (`/defect-sweep`, `/functional-test`, `/ux-test`, `/workshop`,
  `/gather-research`). They carry no run ID or phase, so they group by session and skill.
- **The main session counts too,** not only subagents, via a `Stop` or `SessionEnd` hook.
- **The tracker is required.** No spool and no fallback: if the tracker or its database is not
  reachable, no workflow or agent runs.
- **First eval: golden-story replay.** Rerun `/build` on 2 or 3 Done stories from each story's
  parent commit, before and after a harness change. Score: gate green, FUTs pass, tokens, time.

**Metrics.** Per agent: start, end, tokens (input, output, cache) and cost, completed or failed
or retried, turns, tool calls by tool. Per run: gate rounds to green, repair loops by failure
class, diff size, `.claude/` commit at launch, reviewer findings raised against confirmed.

**Verified 2026-12-08** (Claude Code 2.1.318): `SubagentStart` and `SubagentStop` fire for
workflow agents. The payload gives `agent_id` and `agent_transcript_path`, which holds the run ID.
Phase and label are in the sibling `.meta.json`, tokens and timestamps in the transcript, outcome
in the run's `journal.jsonl`. `SubagentStop` can fire twice per agent, so writes are idempotent by
`agent_id`. No hook marks the end of a run.

**Proposed evals for the other workflows** (Claude's suggestion, at Sandro's request; all scored
by code):

- **Seeded-defect recall,** for `code-quality`, `test-quality` and the testers. A fixed list of
  planted defects in a worktree (a facade with logic, a spec with inline data, a broken BR, a
  contrast failure). Score: planted defects found, by file and line.
- **Clean-tree control,** same workflows. Run them on a tree known to be clean. Score: findings
  raised, which should be zero. Recall without this rewards a reviewer that flags everything.
- **Brief fidelity,** for `build-briefer`. Diff the BR and FUT IDs in its brief against a
  hand-checked list for the golden stories.
- **Context manifest,** for every agent. Each agent declares the files it must load (its memory
  index, the module `CLAUDE.md`, the standards sections for the story's layers). Code compares
  that list with what the transcript shows was loaded: the `instructions` attachment lists every
  injected file with its path (verified 2026-12-08), and each `Read` call names its file. Score:
  required files missing, and tokens spent on files not on the list.
  **Accepted as a per-run gate (Sandro, 2026-12-14),** first for the `omitClaudeMd` agents
  (H-12 step 1): a `SubagentStop` hook fails a run whose transcript lacks a `Read` of every
  section its pointers name, or, for `doc-writer`, a run of `lint:doc-claims` and `lint:harness`.
  It proves the reads happened, not that the document is good. _verify_ the hook payload carries
  the transcript path.
- **Pointer-following replay (accepted, Sandro, 2026-12-14).** Run when an agent file or writer
  brief changes, not on every run (about $1 to $2 an arm). Fixed stage records with planted traps
  (a request to restate a shared standard), two worktrees before and after, fresh `claude -p`
  per arm. Score: pointed sections read, traps refused, both lints green. First run done by hand
  for H-12 step 1: `doc-writer` with and without `CLAUDE.md` read its pointers and refused the trap.
- **Escape rate** (H-08), joined to the run by story, as the long-run correctness score.

**Tooling research (2026-12-08):** Langfuse, promptfoo, DeepEval and Phoenix, in
`research/reports/Eval and observability tools for the harness.md`.

**Proposed, not decided** (Claude's recommendation from that report):

- **No platform on the required path.** The vendors' Claude Code integrations capture through
  hooks and transcript parsing, as decided above. What they add is a second store and a second
  UI, and both are decided here.
- **Langfuse: skip.** Seven services to self-host, for capture this item already builds.
- **DeepEval: skip.** Its value is LLM-judge metrics, which the first decision excludes.
- **Phoenix: optional viewer, never required.** One process on SQLite or Postgres. No number is
  read from it. Add it only if reading raw transcripts becomes routine; that trigger has no
  definition yet.
- **Each run links to its transcript file,** so a grade can be checked by reading the run.
- **Trials in the data model, before the `/workshop` spec.** Three concepts: an eval, an arm
  (before or after, tied to the `.claude/` commit), and a trial number. One run per arm cannot
  separate a harness change from run-to-run noise.
- **Noise baseline as the first use of golden-story replay.** One Done story, three runs on an
  unchanged harness: gate result, FUTs, tokens, time. The spread sets the runs per arm.
- **Runner for small evals: spike `claude plugin eval` and promptfoo** on one skill with
  code-only graders, then keep one or neither. Each must load a project skill, run on the
  existing login on native Windows, repeat runs, and write JSON a script can push through the
  verb. Neither runs golden-story replay: promptfoo tests one agent call from the current
  commit, and `claude plugin eval` is scoped to plugins.
- **Second cost source.** The OTel `claude_code.api_request` event carries cost and `agent_id`;
  trace spans carry tokens but no cost. Trace export is beta.
- **Cost accounting rules** (2026-12-08; from the Agent SDK cost-tracking page, not run here).
  Take a step's cost from `total_cost_usd` or `modelUsage`, never `usage`, which leaves out
  subagents. Never sum results across resumes: a resumed session reports its earlier spend again.
  A crash can report zero cost; store that as unknown, not 0. All figures are client-side
  estimates, not plan usage. _verify_ the same holds for `claude -p` results.

**Open:**

- **How the tracker requirement is enforced.** A preflight in each workflow, or a `SubagentStart`
  hook that refuses the agent. _verify_ a `SubagentStart` hook can block.
- **Hook cost.** It runs on every agent start and stop; measure the MCP client's start-up time.
- **Runs per arm.** Set by the noise baseline and the cost of one `/build` replay; neither is
  measured.
- **Which skill the runner spike uses.** `/commit-diff` is a candidate (H-22 needs a before and
  after), but it makes commits.
- _verify_ `claude plugin eval` can target a project skill that is not packaged as a plugin.
- _verify_ promptfoo's Claude Agent SDK provider loads `.claude/agents` and project hooks.
- _verify_ the OTel trace export covers Workflow-tool agents as it does Agent-tool subagents.
- **Sequencing** against `PT-W1` → `PT-W3` and the cutover: deferred to §Prioritization. The
  runner spike and the noise baseline wait for it too (Sandro, 2026-12-08).

## H-11 Agent memory review, approval and expiry

**Gap.** Nothing reviews, expires, promotes or shares an agent lesson. Measured 2026-12-08: 17 of
44 checked claims stale, 6 contradictions, 14 facts duplicated across agents. Splits the memory
half out of H-01. Evidence: `research/research_notes/Per agent memory process review.md`.

**Decided (Sandro, 2026-12-08):**

- **Quarantine.** New lessons go to an unloaded `PENDING.md`; only approved ones reach `MEMORY.md`.
- **Fresh-agent verdict.** It sees the lesson and the tree, not the writer's reasoning: one
  sentence plus approve or reject. Restated standards and dead paths are dropped unseen.
- **One-word approval at commit.** `/commit-diff` lists the marked lessons; "ok" or the numbers
  to flip. Skipping never blocks the commit.
- **One memory-review skill, two triggers.** It evaluates the whole memory and suggests
  improvements: stale, contradictory, duplicated, promotable. Run ad hoc, and weekly on the
  Wednesday 23:00 task. Provably stale lessons are deleted in their own commit; the rest queue.

**Candidates, not decided** (ranked in the report):

- **A. Verify** workflow agents receive `MEMORY.md` and parallel runs do not lose edits.
- **B. One-off purge** of stale claims, run logs, restated standards and contradictions.
- **C. Extend `lint:harness`** into the folder: byte cap, index integrity, cited paths exist.
- **D. `PreToolUse` hook** confining the seven read-only agents' writes to their memory folder.
- **E. One shared home** for cross-agent environment facts.
- **F. Promote repeat reviewer findings to linters.**
- **G. Trim the memory block** to what native memory does not inject.

## H-12 Least privilege and start-up context trim

**Step 1 built 2026-12-14 (Wave A).** `omitClaudeMd: true` on `gate-runner`, `build-briefer`,
`domain-scout`, `research-scout`, the three testers and `doc-writer` (needs Claude Code 2.1.271;
running 2.1.318). Probed in a fresh `claude -p`: `gate-runner` quoted its agent-memory block and
found none of user `CLAUDE.md`, root `CLAUDE.md`, `CODING_STANDARDS.md` or the memory index.
A subagent started from a running session keeps the definitions that session loaded. Step 2
waits for its before-and-after.

**Gap.** An agent gets more than its job needs, in tools and in loaded context.

**Measured 2026-12-08** from 116 stored subagent transcripts (first-turn input tokens):

- **Floor is 36k to 38k** (`gate-runner`, `build-briefer`, `functional-tester`); `quality-reviewer`
  and the test authors 47k to 50k; `implementer` and `general-purpose` 64k to 66k.
- **About 60% of the floor is one block:** user `CLAUDE.md`, root `CLAUDE.md` (17.6 KB), the
  imported `CODING_STANDARDS.md` (27.4 KB) and the user memory index (10 KB). Every agent gets
  all four, including `gate-runner`, which writes no code.
- The rest of `gate-runner`'s start: system prompt 20 KB, tool schemas 13 KB, task 4 KB.
- **`memory: project` adds `Write` and `Edit`** to every agent. `gate-runner` declares
  `Read, Grep, Bash` and its prompt says it has no Edit and no Write; it has both.
- 9 of 12 agents hold `Bash`, which can read and write anything.
- Not measured: the skill listing and MCP instructions, which sit outside the stored blocks.

**Decided (Sandro, 2026-12-08):**

- **Agents that write no code stop receiving the coding standards.** Mechanism: candidate B.

- **Mechanism: X, pointer only, in two steps.** Every custom agent sets `omitClaudeMd: true`;
  the standards stay one file and the main session is unchanged.
- **Step 1, the no-code agents:** `gate-runner`, `build-briefer`, the scouts, the three testers,
  `doc-writer`.
- **Step 2, the code-writing agents:** `implementer`, both test authors, `quality-reviewer`. Their
  pointer also names root `CLAUDE.md` §Do NOT and §The Shared Lint Suite. Only with a before and
  after on one Done story, since a quality drop here would otherwise go unseen.
- **Y is the later upgrade,** only if step 2 shows agents skipping the read.

**Verified 2026-12-08** (Claude Code docs, sub-agents and memory pages; not yet run here):

- **`omitClaudeMd: true`** in an agent's frontmatter starts it without the user, project and local
  `CLAUDE.md` files. All or nothing: root `CLAUDE.md` goes with the standards. Explore and Plan
  already run this way.
- **Path-scoped rules still load** for such an agent when it works with a matching file
  (`.claude/rules/*.md` with `paths:`), as does a subdirectory's `CLAUDE.md`. Rules without
  `paths:` load at launch like `CLAUDE.md`.
- **`memory:` adds `Read`, `Write` and `Edit`,** and they work outside the memory folder.
  `disallowedTools` removes one; confining them to the folder is not documented, so that needs
  the H-11 D hook.
- **Start-up is re-sent every turn,** mostly at cache-read price. Start-up times turns is 30% of
  the `implementer`'s total input (169 turns), 63% of `quality-reviewer`'s, 82% of `gate-runner`'s
  (measured, 120 transcripts).
- **The "six lines" prompt hook does not reach agents** (0 of 120 transcripts). The user
  `CLAUDE.md`, which carries the same rule, does.

**Open:**

- **Quality loss is invisible.** Tokens saved are measurable; a reviewer that finds less is not,
  until H-10's seeded-defect recall exists. Trim with a before and after, or trim blind.
- **The user memory index loads into agents,** though the docs say it does not. ADHD-mode text
  is in all 84 `quality-reviewer` transcripts and in no other custom agent's. Cause unknown.
- **Citations break on a split.** `lint:harness` and the `build.js` layer map cite
  `CODING_STANDARDS.md` §headings; `lint:doc-claims` reads it per module. Root `CLAUDE.md` also
  says codebase rules live in `CLAUDE.md` files only.
- **`ToolSearch` reach is not documented.** _verify_ by probe whether an agent holding it can load
  MCP tools its `tools:` line does not name (the tracker write verbs, Chrome).
- **Not documented:** whether the skill listing reaches an agent with no `Skill` tool.

**The fork behind that decision:**

Found 2026-12-08: `build.js` `standardsFor(layers)` already tells each agent to read only its
layer's §sections, and `code-quality.js` and `test-quality.js` carry the same pointer. The import
then loads the whole file on top, so those agents pay for the standards twice.

- **X. Pointer only (chosen).** Every custom agent sets `omitClaudeMd: true`.
  `CODING_STANDARDS.md` stays one file and root `CLAUDE.md` keeps its import, so the main session
  is unchanged. An agent gets its sections from the workflow pointer; each code-writing agent
  file carries a fallback pointer for skill-spawned runs. No file moves, no citation changes.
  Weakness: reading the sections depends on the agent doing it. The per-edit lint hook and the
  gate still catch every lint-enforced rule.
- **Y. Path-scoped rules.** Split the standards into `.claude/rules/` by layer with `paths:`.
  The harness loads them, not the agent, and the main session stops carrying 27 KB in sessions
  that touch no code. Cost: citations and `lintDocClaims.ts` (one hardcoded path) are rewritten,
  and root `CLAUDE.md`'s "rules live in `CLAUDE.md` files only" changes. _verify_ by probe: rules
  load in a subagent, and globs match folders with spaces on Windows.

| Agent                                            | Standards it reads under X           |
| ------------------------------------------------ | ------------------------------------ |
| `gate-runner`, `build-briefer`, scouts           | none                                 |
| `functional-tester`, `smoke-tester`, `ux-tester` | none                                 |
| `doc-writer`                                     | none; its stage template and brief   |
| `implementer`                                    | the story's layer sections           |
| `test-author`, `ui5-test-author`                 | §Test Rules, §Do NOT, plus the layer |
| `quality-reviewer`                               | the sections its workflow names      |

Expected: about 22k tokens off every agent's start-up, on every turn (the block is 60% of a
38k floor). A code-writing agent gives back the 2k to 3k tokens of the sections it reads.

**Candidates, not decided:**

- **A. Measure first.** Rerun the "pong" probe per agent and split the cost: system prompt,
  CLAUDE.md chain, memory, tool schemas, skill listing, MCP instructions. Store it through H-10.
- **B. `omitClaudeMd` on the no-code agents** (`gate-runner`, `build-briefer`, `domain-scout`, the
  testers). Each agent file and brief must then carry what it used from root `CLAUDE.md`.
- **B2. Standards as path-scoped rules,** split by layer (`srv/**`, `app/**`, `test/**`). Then
  the code-writing agents can omit `CLAUDE.md` too and load only the layers they touch.
- **C. Close the `Bash` hole.** A `PreToolUse` hook or per-agent permission rules limiting
  commands and write paths. Read-only agents get no shell write. Extends H-11 D.
- **C2. Implementer cannot write tests** (proposed 2026-12-08). A `PreToolUse` hook denies `Write`
  and `Edit` on `test/**` and the UI5 test folders when `agent_type` is `implementer`. Read-only
  tests were ImpossibleBench's most effective mitigation for Claude, where over 79% of its
  cheating was test edits. `Bash` can still write, so the gate's test-file hash stays as the
  backstop. _verify_ `agent_type` reaches the hook payload for Workflow-tool agents, and that the
  implementer never needs to write a support file under `test/`. Evidence:
  `research/reports/Multi agent harness patterns.md`.
- **D. Document scope per agent.** Read-deny rules: no agent reads `.env` or `db/seed/`; testers
  do not read `srv/`; the implementer does not read a holdout (H-06 A). _verify_ a deny holds
  for subagents and `Bash cat`.
- **E. Trim inherited MCP servers and skills.** _verify_ what a subagent inherits: skill listing,
  MCP server instructions, the user-level `CLAUDE.md` and memory index. Switch off connectors
  this repo never uses (Indeed, Docs, Chrome) at project level.
- **F. Memory index cap.** `MEMORY.md` is one line per lesson; bodies load on demand. Same byte
  cap as H-11 C.
- **G. Thin briefs and returns.** A workflow prompt carries pointers, not pasted documents; a
  return schema caps what flows back into the parent.
- **H. Start-up budget in `lint:harness`.** A byte budget per agent (agent file + memory index +
  loaded docs), so the trim does not creep back.

## H-13 Replace gate-runner with a script

**Gap.** `gate-runner` is an LLM doing work code can decide: it runs `tsc`, lint, tests and
`cds build`, hashes the test files and classifies each failure. A model copying a hash or
quoting output can only add error. Measured 2026-12-08 (4 runs): about 37k tokens of start-up,
re-sent over about 8 turns per gate, several gates per build. Its three failure kinds in
`build.js` follow from which check failed: `mechanical` (tsc, lint, `cds build`), `logic` (a
failing assertion), `coverage` (threshold missed). Same principle as H-10: code measures.

**Decided (Sandro, 2026-12-08):**

- **No agent at all (B).** The gate is a `runGate` code step: it runs every check, hashes the test
  files, classifies each failure and returns the JSON the build expects.
- **Depends on H-14.** Inside the Workflow tool this is not possible: the workflow reference says
  a script has "no filesystem or Node.js API access", so only an agent's return reaches it.
- **Until H-14 exists,** `gate-runner` stays and is trimmed under H-12 step 1.

**Not chosen:** A, the script behind a thin `Bash`-only agent. C, keep the agent and only trim
it. D, the gate as a `SubagentStop` hook on the implementer, which loses the Sonnet-or-Opus
repair routing and the round cap.

**Open:**

- Classifying `logic` against `mechanical` inside a test failure: read it from Jest's JSON
  reporter and the UI5 gate's output, not from prose.
- `gate-runner`'s memory (1.3 KB of lessons) moves into the script or is dropped.
- **A fourth failure kind, `flaky`** (proposed 2026-12-08). The script reruns a failing test once;
  a pass on the rerun is logged to H-10 as flaky and is not sent to the implementer as `logic`.
  Otherwise a flake feeds the repair loop.

## H-14 Own orchestrator for unattended pipelines

**Gap.** The Workflow tool gives deterministic control flow but no deterministic effects: a
script cannot touch the disk or run a command, so every gate, hash and metric passes through an
LLM. H-06, H-07, H-10, H-12 and H-13 are symptoms of that one constraint.

**Decided (Sandro, 2026-12-08):** build a custom orchestrator, for observability and quality
gates. H-13 depends on it.

- **Shape.** A Node step runner with a journal (resume from the last finished step). Two step
  types: code steps (gate, hash, holdout, metrics) and agent steps (role, brief, output schema,
  privilege envelope). One adapter over headless `claude -p`. Workflow definitions as data.
- **Boundary.** The orchestrator runs what is unattended (`build`, `code-quality`,
  `test-quality`, `defect-sweep`, evals), started from the session as a background command.
  Stages that interview Sandro stay in the session and keep the H-10 hooks.
- **What it settles.** H-13 (gate is code), H-06 A (holdout is a code step the implementer never
  sees), H-07 (same gate code serves pre-push), H-10 (step timing and outcome first-hand), H-12
  (tools and context set per call).

**Verified 2026-12-08** (Claude Code 2.1.318, two "pong" probes from the repo root, Haiku):

- **Schema-enforced output works:** `--json-schema` returned a validated `structured_output`.
- **Per-call scoping works:** `--tools`, `--setting-sources`, `--strict-mcp-config`. Default call
  about 158k input tokens over 3 turns; trimmed call about 10k over 2 turns.
- **Metrics come back in the result JSON:** `usage`, `total_cost_usd`, `num_turns`,
  `duration_ms`. No transcript parsing.
- **Runs on the existing login;** no API key in the environment. How it counts against the plan
  is not verified.

**Open:**

- **Bootstrap.** With the tracker required and no fallback (H-10), a broken tracker blocks the
  build that fixes it. Claude suggests a local journal with the tracker as the view.
- **`--setting-sources ""` also drops project hooks and permissions,** including the per-edit
  lint hook. The envelope must add back what each agent needs.
- **Agent definitions.** _verify_ `--agent` or `--agents` loads `.claude/agents/*.md` and its
  memory with project settings off.
- **Lost from the Workflow tool:** the `/workflows` live view, cached resume, the shared
  concurrency cap. Resume and progress become own code; H-10's UI covers the view.
- **Port size:** `build.js` is about 1,100 lines, plus the two quality workflows.
- **Adapter: Agent SDK `query()` as an alternative to `claude -p`** (proposed 2026-12-08; from the
  SDK docs, not run here). Same binary, with a native Windows build. Hooks are in-process
  callbacks, so the per-edit lint hook survives `settingSources: []`, and agents are defined per
  call with `omitClaudeMd`, `tools` and `maxTurns`; that would answer the two items above. It
  adds `maxBudgetUsd` and a caller-set session ID. **Blocker:** the docs point third-party
  products to API keys instead of claude.ai login, and do not address personal use on one's own
  login. Confirm before choosing; `claude -p` on the login is the verified fallback.
- **Two more losses from the Workflow tool** (Claude Code docs, not run here): it restarts a
  stalled agent up to 5 times, and its usage-limit pause does not work under `-p` or the SDK. The
  orchestrator needs a stall watchdog per agent step and a rate-limit check that waits for the
  reset instead of failing the step. Without them a run started overnight fails at the first
  plan limit.
- **Resume rules per step type** (proposed 2026-12-08). Journal "started" with a key of run, step
  and attempt before the effect, and "done" after. On a start with no done: a code step reruns;
  a file-editing agent step resets to the last checkpoint commit, then reruns; a commit step
  checks HEAD for its trailer first; a tracker write sends the step key as an idempotency key.
- Evidence for the three items above: `research/reports/Multi agent harness patterns.md`.

## H-15 One program from build to human review

**Ask (Sandro, 2026-12-08).** One program runs `/build` → `/code-quality` → `/test-quality` →
`/functional-test` → `/ux-test` → `/refresh-docs`, stopping before `/human-review-loop`. Today
each is started by hand. Runs on the H-14 orchestrator.

**Decided (Sandro, 2026-12-08):**

- **Order: behaviour before polish.** Build, then functional and UX tests in parallel, then the
  two quality reviews, then docs.
- **Defects are fixed in the run,** by one bounded `fix-defects` loop both test phases call.
- **Every fix reopens the code gate** (H-13) before the next stage starts.

**Accepted as the starting design (Sandro, 2026-12-08);** the numbers are starting values, to
be tuned from run data. Flowchart with every gate: https://claude.ai/artifact/LvD8tSNYMtQWStCyKNNwUi

- **`fix-defects` loop.** Adversary triage, then a failing test per behavioural defect, red gate,
  targeted fix by the implementer, green gate, checkpoint commit, re-verify by the stage that
  raised it. It replaces the fix half of `/defect-sweep`.
- **Bounds, all enforced by code:** severity floor (Medium and worse); round cap (3 after the
  behaviour tests, 2 after the quality reviews); discovery once (round 1 hunts, later rounds only
  verify the fixes and the lines they touched); scope fence (the story's own diff); no progress
  (a round must lower the open count and reopen nothing, else exit and revert it); a token and
  cost budget; behaviour the spec leaves open is never fixed.
- **Nine gates:** blocker, red, green, coverage, smoke, severity, findings, regression after
  polish, docs. The holdout gate went when H-06 A was parked (2026-12-08).
- **Worktree and checkpoint commits, both.** The worktree isolates the run on a scratch branch;
  a commit per stage and per fix round gives history and single-round revert. On accept the
  branch is squashed into the sprint branch as Sandro's commit.

**Proposed, not decided** (2026-12-08, from
`research/reports/Multi agent harness patterns.md`):

- **Same-failure breaker.** Hash each round's failure set (test IDs plus the H-13 kind). Two
  rounds in a row with the same hash exit as stuck, even if a count moved.
- **No nested agents.** Every agent step disallows the `Agent` tool, so a step cannot spawn its
  own subagents outside the budget and the journal.
- **Review packet order.** (1) Intent: the BR and FUT IDs and the D-nn entries the run added.
  (2) Any test-file change after the Red freeze. (3) Behaviour the spec left open. (4) Findings
  raised, fixed and dismissed. (5) Diff by stage. (6) Metrics. Code marks the must-read files
  (MCP verbs, `db/`). Answers the packet item below.
- **Names derived from the run ID.** Port = base + hash(run ID) mod N, checked free; a Postgres
  database named per run, created by the preflight and dropped on accept or abandon; both
  written into the worktree's `.env` copy. Answers the collision item below, and H-16's.

**Open:**

- A fresh worktree has no `node_modules`, `.env` or `.mcp.json`; preflight must provision them.
- Ports and database names collide when a run and a dev server are up together.
- The budget ceiling has no number yet.
- Whether a failed doc gate blocks the packet or is only flagged in it.
- The review packet's content: diff by stage, findings, fixes, open items, metrics.
- Preconditions: clean tree, sprint branch, Postgres up, a browser for the testers.

## H-16 FUTs block Build Done

**Gap.** Build Done means the gate is green; `/build` never runs a FUT. `/functional-test` runs
afterwards, by hand. SPEC-02 raised 13 defects there with the gate green, most because Jest runs
on in-memory SQLite and the app runs on Postgres. Split out of H-06 C (Sandro, 2026-12-08).
Evidence: `research/reports/Hidden holdout tests for implementer.md`.

**Proposed, not decided** (the report's form):

- **A. Postgres leg at the gate.** Run the scenario and integration tiers a second time against
  a throwaway Postgres database. Deterministic, and aimed at the largest recorded escape cause.
- **B. `/functional-test` as a blocking step** between gate green and Build Done, outside the
  repair loop: a failed FUT stops for Sandro, it does not loop the implementer (H-09).
- **Not an agent-driven browser run inside the repair loop:** slow, costly and flaky as a gate.

**Open:**

- `functional-tester` returns free text; a blocking step needs a schema-typed result.
- What its `blocked` and `internal-only` verdicts do to Build Done.
- _verify_ a Postgres Jest leg composes with the coverage thresholds.
- Scratch database and server inside the workflow: ports and names (same as H-15's open item).
- Overlap with H-15, whose behaviour-test stage already runs after build; one design, not two.

## H-17 Claude Code version watch

**Gap.** This backlog rests on facts verified once on Claude Code 2.1.318: hook payloads,
`omitClaudeMd`, `--json-schema`, `--tools`, what `memory:` adds. The CLI updates itself and
nothing re-checks them. H-03 watches CAP and UI5; nothing watches the harness's own runtime.

**Accepted (Sandro, 2026-12-08);** the form is not decided:

- **A. Probe script.** One script re-runs each verified fact as a cheap "pong" probe and reports
  pass or fail per fact. Code decides, as in H-10.
- **B. Trigger on version change.** A `SessionStart` hook compares `claude --version` with the
  last probed version and runs A only when it moved.
- **C. Pin the CLI version** and raise it deliberately, like the `@sap/cds` pin. _verify_
  auto-update can be switched off.

**Proposed (2026-12-08), from H-10's tooling research:** if an OTel beta variable or
`claude plugin eval` is adopted, its behaviour joins the probed facts. `claude plugin eval`
needs 2.1.269 or later.

## H-18 Line endings pinned to LF

**Built 2026-12-14 (Wave A), `953a847`.** Root `.gitattributes` holds `* text=auto eol=lf`.
`git add --renormalize .` touched 0 of 1068 tracked files: the index was already LF, none binary
or CRLF-only. The fix was on disk: 430 files (429 CRLF, 1 mixed) re-checked out as LF with
`git rm -r --cached .` and `git reset --hard`. The commit-diff pre-commit hook took 197 s.

**Gap.** No `.gitattributes`, and `core.autocrlf=true` on this machine: every changed file warns
"LF will be replaced by CRLF". Bytes on disk then depend on how a file was last written, so the
gate's test-file hashes (H-13) can differ between a fresh worktree (H-15) and the main tree.

**Accepted (Sandro, 2026-12-08):**

- **`.gitattributes` with `* text=auto eol=lf`** at the root, then `git add --renormalize .` as
  its own commit, on a clean tree.

**Closed (2026-12-14):**

- `.prettierrc.json` needs no `endOfLine`: Prettier's default has been `lf` since 2.0.
- No tracked file needs CRLF: there are no `.cmd`, `.bat` or `.ps1` files.

## H-19 Backup and restore drill

**Built 2026-12-13 (Wave A), A, B and C together.** `backupLifeOs.mjs` runs the backup and the
drill on every run; `installBackupTask.mjs` schedules it; `checkBackupStatusHook.mjs` reports a
failed or stale run at `SessionStart`. First run passed: `financial_planner` 80 tables, 456 rows;
`project_tracker` 27 tables, 164 rows; 0 mismatches. The counts and the dump read one exported
snapshot, so a write during the run cannot fail the drill.

**Gap.** Nothing backs up what git does not hold: each module's Postgres database, each module's
gitignored `.env` (the planner's `ENCRYPTION_KEY`; without it the encrypted fields are lost), the
gitignored `.mcp.json`, and the user memory folder outside the repo. H-10 makes the tracker's
database required for every run, so losing it stops the harness as well as the data.

**Accepted (Sandro, 2026-12-08);** on a timer.

**Proposed, not decided:**

- **A. Nightly Windows Task Scheduler task,** installed by a tracked script like
  `installDefectSweepTask.mjs`: `pg_dump` per module database, plus a copy of the `.env` files
  and the memory folder, dated, with the last N kept.
- **B. Restore drill.** A script restores the newest dump into a throwaway database and checks
  row counts. A backup never restored is not known to work.
- **C. Failure is visible.** The task writes a status line the next session reads (`SessionStart`
  hook), so a backup that stopped running is noticed.

**Open:**

- **Decided (Sandro, 2026-12-08): destination is OneDrive,** a plain dated folder with no extra
  encryption layer.
- **Decided (Sandro, 2026-12-08): no manual step.** The `.env` files travel with the dumps,
  `ENCRYPTION_KEY` included, so a restore needs nothing Sandro has to keep elsewhere. Accepted
  cost: the key sits beside the data it protects, so the OneDrive account is the only barrier.
  Keeping the key in a password manager was offered and declined.
- **Open (Sandro uninstalled OneDrive, 2026-12-14): off-machine destination.** Backups still land
  in the local `OneDrive/Life OS Backups` folder, on the same disk as Postgres, by Sandro's choice
  for now. They survive a dropped or corrupted database, not a lost disk. Pass `--dest` or change
  the default once a destination is picked.
- **Decided (Sandro, 2026-12-13): the drill passes when row counts match.** The newest dump is
  restored into a scratch database, every table's row count equals the live database's at dump
  time, and the scratch database is dropped. `project_tracker` and `financial_planner` are never
  written.

## H-20 Tests for the shared linters

**Gap.** The 25 shared linters and `lintAgentPrompts.ts` have no tests, except
`lintBannedControls.ts`, the approvals-register guard and its installer, which have Script-tier
tests in `Project Tracker/test/script` (`UI5-CARVEOUTS`, 2026-12-10). A linter that stops
matching (a renamed folder, a changed glob) passes silently and looks green, which is how `mcp/`
went unlinted under ESLint. They enforce the standards, and nothing enforces them.

**Accepted (Sandro, 2026-12-08);** the form is not decided:

- **A. Fixture pair per linter.** One tree that must fail with a known finding count, one that
  must pass. A runner sets cwd to each fixture, since every linter roots at `process.cwd()`.
- **B. Count check in `lint:harness`:** every `lint*.ts` has a fixture folder, so a new linter
  cannot land without one.
- **C. Same for the custom ESLint rules** (`no-restricted-syntax` selectors, the catch-all).

**Open:**

- Where fixtures live so the module linters and `eslint .` do not scan them.

## H-21 Comment-quality gate

**Gap.** Comment quality is mostly judgment, and judgment has no gate. `lint:comment-length`
catches length and dividers only. The rest (comment the why, no framework teaching) is prose the
implementer is trusted to follow, and Human Review is the first reader who checks it. Evidence,
SPEC-06 Human Review (2026-12-08): a comment that counted the actions below it and one that
opened by restating its type's name both reached Sandro. A count lint was tried on paper and
dropped: of 25 comments holding a spelled-out count, about 9 were stale-prone inventories and the
rest were real logic, so it needs an allowlist on day one.

**Idea (Sandro, 2026-12-08).** A third quality gate, `/comment-quality`, beside `/code-quality`
and `/test-quality`:

- **A. Code extracts, an agent judges.** A script pulls every comment the diff added or changed,
  each with its file, line and the code it sits on. The agent never hunts for comments.
- **B. Checklist verdict.** The agent runs each comment against a fixed checklist and returns
  pass or fail per item with a proposed rewrite. Starting checklist: states a why; names what
  breaks if the code changes; does not open by restating the identifier; holds no count or list
  of what sits below it; teaches no framework behaviour (rule below); no tracking IDs.
- **No framework teaching (Sandro, 2026-12-10).** A comment states the project reason and what
  breaks in this app's terms, never how CAP, Fiori Elements, UI5 or OData work. Test: delete the
  framework clause; if the reason still stands, the clause goes. If nothing is left, the comment
  goes. The fact itself belongs in agent memory (`cap_runtime_gotchas.md` or the UI5 equivalent).
  Example cut: "A header status colours only through a DataPoint; a plain field renders grey."
  Evidence: a sweep of the SPEC-07 diff the same day rewrote or deleted about 25 such comments in
  `.ts`, `.cds` and `.xml`, test JSDoc included ("which 404s", "FE's dialog already shows").
- **C. The comment standards move to that agent** as its checklist.
- **Split (Sandro, 2026-12-10).** The gate runs its own `comment-reviewer` agent, not
  `quality-reviewer`. When it lands, comment judgment leaves `quality-reviewer.md`: drop the
  "does this comment explain *why*" and framework-teaching lines from its judgment paragraph,
  so no comment is reviewed twice. Until then `quality-reviewer` keeps both lines as the interim
  check.

**Interim (2026-12-08).** Three of the checklist items are written down as prose now, in the
`CODING_STANDARDS.md` Do NOT line on comments and the user memory `feedback_comment_why_not_what`:
no counts or lists of what sits below, no opener restating the identifier, a why names what
breaks, and (2026-12-10) no framework teaching of any kind, CAP, FE, UI5 or OData. The
existing count comments were swept the same day. The gate replaces that prose when it is built.

**Proposed, not decided:**

- **D. One checklist file, two readers, instead of C as worded.** The implementer writes the
  comments, so it needs the rules before coding. If only the gate holds them, every comment is
  written blind and fixed afterwards. Keep one tracked checklist that the implementer reads and
  the gate enforces, and cut the comment prose in `CODING_STANDARDS.md` down to a pointer.
- **E. Lint keeps what code can decide** (length, dividers, tracking IDs). The agent takes only
  the judgment items, so no rule is checked twice.

**Open:**

- Position in the chain. The idea places it after the functional and UX tests and also beside
  the two quality gates, which today run before those tests. H-15 owns the stage order.
- Whether it applies its rewrites or only reports, as `/code-quality` does.
- Scope: source comments only, or JSDoc in tests too (`lint:test-data` already requires a why
  there).
- Its score under H-10: seeded bad comments give a recall number, the same way as seeded defects.

## H-22 Cut the token cost of /commit-diff

**Gap.** Sandro observed (2026-12-08) that `/commit-diff` spends about 100K tokens to write one
commit message. The figure is his observation; nothing has measured where the tokens go.

**Likely causes, from reading the skill, not measured:**

- **The bundle is large by design.** The driver emits up to 90K characters of diff plus the last
  8 commit messages, and the skill quotes a real bundle at about 59KB.
- **The drafting subagent pays full start-up context.** A fresh Haiku agent loads the CLAUDE.md
  chain, the coding standards, memory and the tool schemas before it reads the bundle, and none
  of that helps it write a commit message. It then pays for it again on each of its turns (read
  the bundle, write the file, reply).
- **The diff is the wrong input for the why.** The skill itself says Haiku "saw the diff, not the
  intent", so the main agent rewrites the rationale sentence anyway.

**Proposed, not decided:**

- **A. Measure first.** One run with token counts split into subagent start-up, bundle and
  turns. H-10 stores it. Pick between B, C and D on that split.
- **B. The session that did the work writes the message.** It already holds the why. The driver
  gives it the diffstat and the exemplars only, and still validates and commits. No subagent and
  no diff. A cold session, with no memory of the change, falls back to C.
- **C. Draft outside the agent harness.** The driver calls Haiku directly with the bundle and
  the prompt: one request, no start-up context, no tools. Same idea as H-13, and it fits the
  H-14 orchestrator.
- **D. Shrink the bundle.** Three exemplars instead of eight, hunk headers and changed symbol
  names instead of full hunks, and test data, design docs and generated files as names only.

**Plan (recommended order, 2026-12-08; not yet approved):**

1. **Measure one run** (A) on a real mid-size commit: tokens for subagent start-up, bundle and
   turns. Record the split in this entry.
2. **Warm path** (B). Add a driver mode that emits the diffstat and three exemplars only. The
   skill tells the session that made the change to write the message from that and its own
   knowledge of the why. `check` and `commit` stay as they are.
3. **Cold path.** The skill picks it when the session did not make the change. It keeps the
   Haiku subagent on the shrunk bundle (D) until the direct call (C) is decided.
4. **Refresh the skill text** in the same change: trailer from the harness, scopes for every
   module.
5. **Measure again** on the same commit and record before and after. Done when the warm path
   costs under a tenth of the first measurement and the driver still refuses a bad message.

**Open:**

- Whether a direct model call from the driver is acceptable (API key, cost outside the plan).
- The skill is stale in places and needs a pass in the same change: its prompt pins an old
  model name in the trailer, and its scope list names Financial Planner areas only.

## H-23 Spec-to-test traceability check

**Gap.** Nothing checks that every BR and FUT in a SPEC has a red test. "A rule with no test" is
a recorded escape (H-06). H-10's brief fidelity compares IDs for the golden stories only; it is
an eval, not a per-story check. Evidence: `research/reports/Multi agent harness patterns.md`.

**Measured 2026-12-08** (Project Tracker): of 143 `.ts` files under `test/`, 2 cite a `BR-nn` ID
and 3 cite a `FUT-nnn` ID. The tests do not carry the IDs today, so A cannot run as is.

**Proposed, not decided** (2026-12-08):

- **A. Linter after the Red freeze.** Code greps literal BR and FUT IDs in the SPEC and in the
  frozen tests. "Gap": an ID with no test. "Orphan": a test citing no ID. A Gap stops the build
  before Implement. It joins the shared suite, so it needs an H-20 fixture pair.
- **B. Report only,** in the H-15 review packet, until a baseline shows its false-positive rate.
- **C. Pre-build spec scan,** same script, on the SPEC before `/build`: unresolved TODO or `???`,
  a BR with no FUT, open questions left in the text. _verify_ whether `/workshop` already ends
  with this.

**Open:**

- **Decided (Sandro, 2026-12-08):** a test's ID lives as a named constant in `test/**/data/`,
  not in its name or JSDoc, which `lintNoTrackingIds.ts` bans. So A reads the data files and
  which tests use each constant; a literal grep of the test files will not find the IDs.
- The change to both test authors' prompts that makes them do it (Wave A). Existing tests:
  backfill, or new stories only.
- The same matrix can score H-10's brief fidelity: one script, two uses.

## H-24 Mutation score for frozen tests

**Gap.** The gate's `coverage` kind (H-13) checks thresholds only, and coverage does not measure
assertion strength: in one study, LLM-written tests reached 100% line coverage with a 4% mutation
score. "A weak assertion" is a recorded escape (H-06). Evidence:
`research/reports/Multi agent harness patterns.md`.

**Decided (Sandro, 2026-12-08): parked behind H-10.** A probe comes before anything else: the
research found no source running StrykerJS on CAP with Jest on in-memory SQLite.

**Proposed, not decided:**

- **A. Report in `/test-quality`.** After green, StrykerJS mutates only the source files the
  story changed and runs the frozen tests. Surviving mutants are listed by file and line.
- **B. Mutant-guided tests.** Each surviving mutant becomes a brief to `test-author`: write a test
  that kills it. Sandro approves before it joins the frozen set.
- **C. Gate,** only after A has set a baseline. Never 100%: equivalent mutants make that wrong.

**Open:**

- _verify_ StrykerJS runs with CAP and Jest on in-memory SQLite; measure run time on one Done
  story.
- The score goes to H-10 as the code-measured test-strength number, beside seeded-defect recall.

## H-25 Cap conversation growth in long agents

**Gap.** H-12 trims start-up, which is 30% of the `implementer`'s input over 169 turns. The other
70% or so is the conversation it builds (file reads, test, `tsc` and lint output), re-sent every
turn. That share is inferred from H-12's figures, not measured, and no item targets it. Evidence:
`research/reports/Multi agent harness patterns.md`.

**Decided (Sandro, 2026-12-08): parked behind H-10.** The first step is the measurement under
Open; it picks between A, B and C.

**Proposed, not decided** (tooling facts from Claude Code's docs, not run here):

- **A. Output-trimming hook.** A `PreToolUse` hook on `Bash` rewrites the `jest`, `tsc`, `eslint`,
  `cds build` and `lint:*` commands to print failures only. The full log goes to a file whose
  path it prints.
- **B. `autoCompactWindow`** in `implementer.md`, so compaction fires earlier.
- **C. One BR or test group per implementer call,** with a progress file between calls. A
  `build.js` change; fits H-14.
- **D. `typescript-lsp` plugin.** Symbol navigation in place of grep-and-read, and type errors
  reported after each edit, before the gate. No source gives a measured saving.
- **E. `maxTurns` on every agent** as a runaway brake, set from H-10's turn distribution. At the
  cap the agent returns partial output. The Workflow tool's size warning does not stop a run.

**Open:**

- **Measure the split first:** the implementer's conversation tokens by tool (Read, Bash output,
  Edit).
- Score with H-10: tokens per story, gate rounds, `mechanical` repairs, FUT pass.
- A can hide a line the agent needed; the log path is the fallback.
- _verify_ the TypeScript language server resolves `@cds-models` types without false
  diagnostics, and that workflow agents receive the LSP tool. `.cds` files are not covered.
- _verify_ `maxTurns` and `autoCompactWindow` apply to Workflow-tool agents as they do to
  Agent-tool subagents.
