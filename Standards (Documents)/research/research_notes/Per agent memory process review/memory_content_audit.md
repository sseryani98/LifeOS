# Per-agent memory: content audit

State as of 2026-12-08, branch `sprint/W1-S3`, HEAD `a7a04e1`. Local files and git history only.
All memory paths below are relative to `.claude/agent-memory/` unless they start with a module
name. `file:NN` is a line number in the working copy. "Checked" means I ran Grep/Glob/`ls` against
the current tree in this session.

How the numbers were produced: bytes and lines from `wc`; bullets from `grep -c "^- "`; dates from
`git log --follow` per file and from file mtimes; classification of lessons (durable / log /
status) is my reading of every file, so treat those counts as plus or minus a few.

## Inventory: files, size, root vs module split, index integrity, load size

### Takeaway

34 files, 1,204 lines, 153,789 bytes across 10 agent folders. Every topic file is indexed and every
index link resolves, but the index is not where the weight is: 47,525 bytes sit inline in the ten
`MEMORY.md` files, and two of them (functional-tester 15.7 KB, test-author 12.4 KB) carry most of
their lessons inline instead of in topic files.

### Cited Findings

Per agent (files / lines / bytes; `MEMORY.md` bytes are what the memory block says is loaded at
start):

| Agent | Files | Lines | Bytes | `MEMORY.md` lines / bytes | Root topic files | `modules/` files |
| --- | --- | --- | --- | --- | --- | --- |
| build-briefer | 2 | 17 | 1,503 | 5 / 509 | 0 | 1 (PT) |
| doc-writer | 4 | 126 | 9,283 | 13 / 701 | 2 | 1 (PT) |
| functional-tester | 2 | 134 | 23,733 | 55 / 15,658 | 0 | 1 (PT) |
| gate-runner | 2 | 35 | 2,807 | 10 / 1,298 | 1 | 0 |
| implementer | 2 | 98 | 13,014 | 41 / 5,470 | 1 | 0 |
| quality-reviewer | 7 | 290 | 43,490 | 16 / 1,959 | 2 | 4 (2 FP, 2 PT) |
| research-scout | 2 | 36 | 2,343 | 3 / 223 | 1 | 0 |
| test-author | 5 | 129 | 20,849 | 65 / 12,403 | 4 | 0 |
| ui5-test-author | 6 | 212 | 19,486 | 18 / 1,523 | 3 | 2 (1 FP, 1 PT) |
| ux-tester | 2 | 127 | 17,281 | 90 / 7,781 | 0 | 1 (FP) |
| **Total** | **34** | **1,204** | **153,789** | **316 / 47,525** | **14** | **10** |

- File split: 10 `MEMORY.md`, 14 root topic files, 10 `modules/<slug>/` files (4 financial-planner, 6 project-tracker).
- Index integrity: 24 of 24 topic files are linked from their agent's `MEMORY.md`; 24 of 24 index links resolve to a file on disk. No orphan file, no dead index line.
- All 10 agents have a `MEMORY.md`. All are under the 200-line cap the memory block sets (`Standards (Technical + Linting)/agentMemoryBlock.md:16`); the longest is ux-tester at 90 lines.
- The line cap hides the size. `functional-tester/MEMORY.md` is 55 lines but 15,658 bytes: lines 28-55 are single-line paragraphs of 300 to 1,400 characters each. `test-author/MEMORY.md` is 65 lines, 12,403 bytes.
- Lessons held inline in `MEMORY.md` instead of a topic file (the block says "move detail to a linked topic file", `agentMemoryBlock.md:16`): functional-tester 35 of 36 bullets, test-author 35 of 39, implementer 24 of 25, ux-tester 30 of 31, gate-runner 5 of 6. Only doc-writer, quality-reviewer, research-scout and ui5-test-author use `MEMORY.md` as a pure index.
- Total bullets (`^- `): 436, of which 24 are index links, so about 412 lesson bullets plus three prose-only files (`build-briefer/modules/project-tracker/relayed_blockers_go_stale.md`, `ui5-test-author/worktree_base_lag.md`, `ui5-test-author/modules/financial-planner/shared_formatter_timezone.md`).
- Frontmatter: all 24 topic files carry `name`, `description`, `metadata.type` (14 `reference`, 6 `feedback`, 4 `project`). No `MEMORY.md` has frontmatter.
- Wikilinks: 5 in total. 4 resolve to a sibling's `name:`. 1 does not resolve inside agent memory: `quality-reviewer/modules/financial-planner/integration_review_checks.md:24` links `[[feedback_no_framework_tests]]`, which is a file in the user auto-memory folder, not in the agent's directory.
- Name and file disagree in 3 places: `quality-reviewer/modules/project-tracker/test_gaps.md:2` is named `project-tracker-test-review-gotchas`; `quality-reviewer/reference_review_gotchas.md:2` is `review-gotchas`; `ux-tester/modules/financial-planner/playwright_driving.md:2` is `fp-playwright-driving`.
- Stray copies: three module-level `.claude/agent-memory` directories exist on disk and are empty: `Financial Planner/.claude/agent-memory`, `Financial Planner/app/transactions/webapp/.claude/agent-memory`, `Project Tracker/.claude/agent-memory`. They are gitignored (`.gitignore:27`).
- Two agents defined in `.claude/agents/` with `memory: project` have no memory folder at all: `domain-scout` and `smoke-tester` (`.claude/agents/domain-scout.md:6`, `.claude/agents/smoke-tester.md:6`; `ls .claude/agent-memory` shows 10 folders for 12 agents).

### Inferences

- Rough token cost at about 4 bytes per token: functional-tester loads about 3,900 tokens of memory at start, test-author about 3,100, ux-tester about 1,900, implementer about 1,400; the other six load under 500 each. The whole corpus is about 38,000 tokens, but an agent only pays for its topic files if it opens them.
- The "under 200 lines" rule is the only size control and it is satisfied by writing very long lines. A byte cap would bind; the line cap does not.
- The empty stray directories mean the root-pinning fix in commit `7d67581` works for content: no lesson is currently stranded in a module copy.

### Gaps

- I could not verify locally what the harness actually injects (whole `MEMORY.md`, or a line/byte-limited prefix). The only local statement is the block's own text ("its `MEMORY.md` is loaded into your prompt", `agentMemoryBlock.md:3`). Whether topic files are ever read during a run is not observable from the repo; there is no read log.

## Growth: when lessons were written, by which commits, and by whom

### Takeaway

Memory grew in one burst: 15 commits between 2026-11-02 and 2026-11-22, with 1,090 of roughly 1,380 inserted lines landing on 11-02 to 11-05. Agents do write during runs (file mtimes and today's uncommitted doc-writer edits prove it), but the lessons only reach git when a main session sweeps them into a commit, sometimes two weeks later. Nothing has been committed since 11-22.

### Cited Findings

- 15 commits touch `.claude/agent-memory` (`git log -- .claude/agent-memory`). All are authored by the one git user; all carry a Claude co-author trailer.
- By kind:
  - 5 dedicated memory-filing commits: `258fe58` (11-02), `7d67581` (11-02), `fe4c289` (11-03), `16cdf48` (11-04), `63154d2` (11-22).
  - 4 harness-structure commits that also touch memory: `f16236f` (11-02, the feature itself), `a11f1c7` (11-04, spec-writer folded into doc-writer), `a83a33b` (11-04), `921913d` (11-04).
  - 6 story or standards commits that carried memory edits along: `354dfd8` (SPEC-03), `8e668c7`, `dc8d1b5`, `c4d67a8`, `00b2573`, `3599f6d` (SPEC-04/05).
- Insertions by date (from `--stat`): 11-02 about 323; 11-03 48; 11-04 about 522; 11-05 245; 11-06 90; 11-22 149.
- Commit messages describe a main session filing lessons after the fact, not agents committing: `7d67581` "This seeds them where the agents that hit them will read them again"; `16cdf48` "Lessons from earlier runs are recorded where those agents will read them again"; `63154d2` "those lessons are only useful to the next run once committed".
- Evidence agents wrote the files themselves during runs:
  - File mtimes in the root memory tree: 1 file on 11-02, 7 on 11-04, 7 on 11-05, 4 on 11-06, 10 on 11-08, 2 on 11-09, 3 on 12-08. The 12 files modified 11-08 and 11-09 were committed on 11-22 by `63154d2`, a lag of 13 to 14 days.
  - Three doc-writer files are modified and uncommitted today (`git status`): `doc-writer/doc_editing_mechanics.md:8-13` and `doc-writer/modules/project-tracker/amendment_ripple_checks.md:30-36` carry lessons dated 2026-12-08 (D-276).
  - First-person voice: `functional-tester/MEMORY.md:15` "once pointed my seed at the sibling's DB"; `ux-tester/MEMORY.md:85` "My contrast helper treats `rgba(0,0,0,0)` as black".
  - Round entries out of order (`functional-tester/MEMORY.md:48-55`: Round-7, Round-5, Round-8, Round-9, Round-11, Round-10, Round-12, Round-13), which is what parallel in-place appends look like.
- Per-agent write activity (commits touching the agent's files / first / last committed):
  - test-author: `MEMORY.md` 8 commits, 11-02 to 11-22.
  - implementer: `MEMORY.md` 7 commits, 11-04 to 11-22.
  - quality-reviewer: 6 commits on `MEMORY.md` and both root topic files, 11-02 to 11-22.
  - gate-runner: 5 commits, 11-02 to 11-06. Nothing since.
  - ui5-test-author: 5 commits, 11-04 to 11-22.
  - functional-tester: 4 commits, 11-04 to 11-22.
  - ux-tester: 4 commits, 11-02 to 11-22.
  - doc-writer: 2 commits (11-04 both), plus today's uncommitted edits. Its two oldest files were inherited from the deleted `spec-writer` memory (`258fe58`, moved in `a11f1c7`/`16cdf48`).
  - build-briefer: 2 commits (11-04, 11-22). Three lessons in total.
  - research-scout: 1 commit (`c4d67a8`, 11-05). One topic file, never touched again.
- Never wrote a lesson: `domain-scout` and `smoke-tester` (no folder, no history).
- 13 of 34 files have exactly 1 or 2 commits; 8 files have been edited in 5 or more.

### Inferences

- The write path is "agent edits its files in a run, main session commits later". Because the files are tracked and loaded from the working tree, an uncommitted lesson is still live for the next local run; the lag only matters for other clones and for reviewability.
- No lesson dated between 2026-11-09 and 2026-12-08 exists anywhere in the corpus. Either no agent runs happened in those four weeks or agents ran and wrote nothing. Git cannot tell the two apart.
- The seeded commits (`7d67581`, `16cdf48`, `f16236f`) mean an unknown share of the early content was written by a main session on the agents' behalf. Authorship per lesson is not recoverable.

### Gaps

- Git records one human author for everything, so "agent wrote it in a run" versus "main session filed it" can only be inferred from mtimes, voice and commit messages, never proven per lesson.
- Deletions: `git log --stat` shows 106 deletions in `16cdf48` (the spec-writer removal and file moves) and small edits elsewhere. I did not diff every commit to count lessons that were deleted because a later task proved them wrong; I found no commit message that claims one.

## Quality: what kind of lesson is each entry

### Takeaway

Most of the corpus is durable and evidence-backed: roughly 375 of about 412 lesson bullets are reusable rules or facts with a named file, value or selector. About 35 bullets (8%) are run logs, status snapshots or defect reports, and they are concentrated in three files. Explicit "Why / How to apply" structure exists in 10 of 24 topic files and in none of the `MEMORY.md` files.

### Cited Findings

- Run logs written as memory. The memory block forbids this ("Never this task's results", `agentMemoryBlock.md:14`):
  - `functional-tester/MEMORY.md:41-55`: 12 "Round-N facts" paragraphs (Round-3 through Round-13). Example, line 54: "Round-12 facts: scratch-dir copy + sed (4212/9342/`r12`) again, ~55 calls".
  - `functional-tester/modules/project-tracker/verb_server_driving.md:63-79`: two "run facts" sections, 11 bullets.
  - `ux-tester/modules/financial-planner/playwright_driving.md:32,35,36,37`: Round 9, 11, 12, 13.
- Defect findings stored as lessons (task results, not reusable technique):
  - `functional-tester/MEMORY.md:43` "Split dialog 400 ... shows NO user-visible message"; `:45` "re-opening Split on an already-split txn shows an EMPTY dialog"; `:51` then records "Fixed since r4".
  - `functional-tester/modules/project-tracker/verb_server_driving.md:68` "`TaskQueueItems/$count` -> 500"; `:79` "Findings that recur as real behaviour".
  - `ux-tester/MEMORY.md:86` and `:90` "SPEC-05 build: UI text says 'Sprint' where spec/DS say 'Initiative'".
- Status snapshots: `quality-reviewer/modules/project-tracker/test_gaps.md:23` "Built scope (2026-11-02): only SPEC-01 + S-00"; `doc-writer/doc_editing_mechanics.md:8-11` lists per-file line endings and then says "never trust this list".
- Dating: 123 lines carry an ISO date. It is uneven. `quality-reviewer/modules/project-tracker/test_gaps.md` 23 dated lines for 25 bullets; `quality-reviewer/reference_review_gotchas.md` 21 for 31. Zero dated lines in `functional-tester/MEMORY.md` (36 bullets, rounds numbered but undated), `implementer/MEMORY.md` (25 bullets), `gate-runner/MEMORY.md`, `quality-reviewer/modules/project-tracker/verb_review_notes.md`.
- Decision IDs: 41 lines cite a `D-nn`/`D-nnn`. Highest: `doc-writer/modules/project-tracker/amendment_ripple_checks.md` 7 lines, `ux-tester/.../playwright_driving.md` 6. Thirteen files cite none.
- Explicit structure: `**Why:**` appears 10 times in 10 files, `**How to apply:**` 12 times in 10 files. Good examples: `build-briefer/modules/project-tracker/relayed_blockers_go_stale.md:10-12`, `ui5-test-author/worktree_base_lag.md:12-17`, `gate-runner/jest_json_no_coverage_table.md:22-25`. No `MEMORY.md` inline bullet uses the markers; most embed an imperative ("use X", "grep Y") in the same sentence instead.
- Evidence standard is generally met. Typical durable entry: `test-author/cap_rejection_shapes.md:10` (@mandatory omitted gives HTTP 400, `ASSERT_MANDATORY`, target = bare field name, with the spec file and date it was observed in).
- Volatile anchors inside otherwise durable lessons: `doc-writer/modules/project-tracker/amendment_ripple_checks.md:12-22` cites "~line 288", "~line 299-303", "~lines 30, 49, 858-948", "~836/842", "~174/~2025"; `functional-tester/MEMORY.md:35,41,47` cite screen coordinates "(223,76)", "(870,134)", "(979,134)".
- Machine-specific content: 4 drive-letter paths (`functional-tester/MEMORY.md:16`, `quality-reviewer/reference_review_gotchas.md:13`, `test-author/MEMORY.md:24`, `ux-tester/.../playwright_driving.md:12`). `lint:harness` bans drive-letter paths in harness files but scans only `agents/`, `commands/`, `workflows/`, `skills/` (`Standards (Technical + Linting)/scripts/lintAgentPrompts.ts:61-64`), so memory is outside it. `npm run lint:harness` passes today.

### Inferences

- The tester agents (functional-tester, ux-tester) treat memory as a run journal; the reviewer and author agents treat it as a checklist. The journal style is what produces the 15 KB `MEMORY.md`.
- Round logs do contain reusable facts (selectors, harness recipe), but each later round restates or corrects an earlier one instead of sharpening it, which the block explicitly asks for ("Sharpen an existing lesson instead of adding a near-duplicate", `agentMemoryBlock.md:15`).

### Gaps

- Classification is by my reading, not by a script. The "about 35" figure breaks down as: functional-tester `MEMORY.md` 14, `verb_server_driving.md` 11, ux-tester 2 + 5, quality-reviewer 2, doc-writer 1.

## Staleness: concrete claims checked against the tree

### Takeaway

I checked 44 concrete claims (paths, symbols, script names, ports, pins, line numbers). 27 hold, several to the exact line. 17 are stale, and 13 of the 17 are in quality-reviewer's files: it records defects with file and symbol names, the defects get fixed, and the lesson keeps describing code that no longer exists.

### Cited Findings

Stale (17):

1. `quality-reviewer/reference_review_gotchas.md:11` "PT has no app/, so `lint:i18n` scans 0 files". `Project Tracker/app/project-view/` exists.
2. `quality-reviewer/modules/project-tracker/test_gaps.md:114-115` "`app/project-view/` shipped `.ts` with no UI5 leg (no `ui5-test-runner.json`, no `webapp/test/`)". Both exist: `Project Tracker/ui5-test-runner.json`, `Project Tracker/app/project-view/webapp/test/`.
3. `test_gaps.md:18` and `:21`, and `reference_review_gotchas.md:18`, cite `db/schema.cds`. No such file; the model is split into `Project Tracker/db/{hierarchy,methodology,reference,registers}/schema.cds`.
4. `reference_review_gotchas.md:25` and `:28` cite `test/shared/support/migrationModule.ts` and say "Grep `loadMigrationExport`". File missing, 0 hits for `loadMigrationExport` or `require(join(` under `Project Tracker/test`.
5. `test_gaps.md:71` cites `test/unit/tracker/support/nextActionResolverModule.ts`. Missing.
6. `test_gaps.md:54-55` and `:122` cite `mcp/verbs/projectView.ts` `_sortQueueByTier`. 0 hits in `Project Tracker/mcp`.
7. `reference_review_gotchas.md:25`, `test_gaps.md:74` and `:128` describe a test-only `HealthEngine.evaluate` beside a production `evaluateWithSummary`. `evaluateWithSummary` has 0 hits in `srv/` and `test/`; only `evaluate` remains (`Project Tracker/srv/modules/tracker/healthEngine.ts:32`).
8. `test-author/MEMORY.md:27` gives `suggestRecurringSplitOn` in FP `test/unit/transaction/support/transactionMocks.ts` as the pattern to copy; `quality-reviewer/test_review_gotchas.md:34` cites `suggestRecurringSplitFor` and `RecurringSplitSource`. All three have 0 hits.
9. `test_review_gotchas.md:15` cites `integration/migration/data/storeTables.ts`. It now lives at `Project Tracker/test/shared/data/storeTables.ts` (import at `test/integration/migration/support/readMigration.ts:3`).
10. `test_review_gotchas.md:10` says `getAlertTypeId` is stubbed "ignoring its argument". It is keyed now: `Financial Planner/test/unit/ingestion/support/simplefinMocks.ts:140` `jest.fn(async (name: string) => ALERT_TYPE_IDS[name] ?? null)`.
11. `test_review_gotchas.md:23` says the shell has "one `_pendingRoute` field shared by every" container and the test "is red today". It is a per-component map now: `Financial Planner/app/shell/controller/App.controller.ts:23` `_pendingRoutes = new Map<string, string>()`.
12. `reference_review_gotchas.md:20` says `HEALTH.SEVERITY_ORDER` twins mcp `DEFECT_SEVERITIES`. It is an alias now: `Project Tracker/srv/modules/tracker/constants.ts:59` `SEVERITY_ORDER: CODES.DEFECT_SEVERITIES`.
13. `test_gaps.md:60` cites parity helper `readVerbHeaderHealth`. 0 hits under `Project Tracker/test`.
14. `test_gaps.md:87-88` "the file is gone and grep finds 0 hits" about `scripts/migrateFinancialPlanner.ts`. The file exists and is the target of the `migrate-financial-planner` npm script (`Project Tracker/package.json:14`). The correction is itself wrong.
15. `ui5-test-author/modules/financial-planner/shared_formatter_timezone.md:8-16` and its index line `ui5-test-author/MEMORY.md:14` say `formatDate("2026-02-21")` renders a day early. Fixed in source: `Financial Planner/app/shared/util/formatter.ts:41-46` parses a date-only string as a local date (last change `77fd778`, 2026-11-05).
16. `doc-writer/modules/project-tracker/amendment_ripple_checks.md:40` cites `PLAN.md:10` ("decisions run to D-256"). The phrase "decisions run to" has 0 hits in `Project Tracker/PLAN.md`; line 10 is different text.
17. `test_gaps.md:23` "Built scope (2026-11-02): only SPEC-01 + S-00". SPEC-03 is committed (`354dfd8`) and SPEC-04/05 are built.

Hold (27), sample of the exact ones:

- `quality-reviewer/modules/financial-planner/functional_coverage_gotchas.md:14` `consistent_params` at `node_modules/@sap/cds/lib/env/defaults.js:49`. Exact.
- `reference_review_gotchas.md:36` `Initiative.status` at `db/hierarchy/schema.cds:95`. Exact.
- `reference_review_gotchas.md:34` `serveOneOrigin.mjs:14` `?? "/service/trackerSvcs"`. Now line 15; the module leak it flagged is still there.
- `gate-runner/jest_json_no_coverage_table.md:8` both modules run `jest --json --outputFile=... --coverage` (`Project Tracker/package.json:15`, `Financial Planner/package.json:13`).
- `gate-runner/jest_json_no_coverage_table.md:19` Facade excluded from coverage (`Project Tracker/jest.config.ts:26`, `Financial Planner/jest.config.ts:19`).
- Ports: FP gate 4104 (`Financial Planner/ui5-test-runner.json:8`), PT gate 4105 with `CDS_ENV=journey` (`Project Tracker/ui5-test-runner.json:3,8,9`), PT `npm start` 4005 (`Project Tracker/package.json:11`).
- Pins: `@sap/cds` 9.8.4, Playwright 1.56.1, `ui5-test-runner` 5.14.2, `@types/qunit` 2.5.4, `@sapui5/types` 1.150.0, UI5 CDN 1.136.16 (root `node_modules/*/package.json`, `Project Tracker/app/project-view/webapp/index.html:10`).
- Symbols present: `_isHealthRequested` (`workspaceHealthService.ts:36`), `formatHealthReasons` (`formatter.ts:64`), `_runSilentDeploy` (`mcp/server.ts:182`), `TrackerMcpServer.startRuntime` (`mcp/server.ts:102`), `ENTITIES.ACTOR` (`srv/modules/shared/constants.ts:4`), `_toNullableNumber` (`transactionMapper.ts:24`), `methodVerbRegex` (`eslint.config.mjs:40`), threshold glob `./srv/modules/**/*Service.ts` (`jest.config.ts:44`), `holdClock`, `gateTileOf`, `HEALTH_NOW`, `RejectedWrite`, `idNoFocusSetYetText` (`ProjectView.view.xml:111`), `registerTransactionHandlers` (`test/integration/transaction/support/transaction.ts:229`).
- Scripts live: `lint:design-counts`, `lint:ui-helpers`, `lint:tracking-ids`, `lint:test-structure`, `lint:comment-length`, `lint:annotations`, `lint:grouped-constants`, `migrate-financial-planner`. `ui5_test_lint_gotchas.md:17` correctly notes `lint:ui-helpers` "was `lint:messaging`".
- `test_gaps.md:14` "`@lifeos.sortKey` has no runtime consumer": still 0 hits in `srv/` and `mcp/`.
- `test-author/MEMORY.md:26` red-phase loaders `workspaceHeaderValidatorModule.ts` and `healthEngineModule.ts` still exist under `Project Tracker/test/unit/tracker/support/`, so the reviewer's "loaders outlive green" lesson (`test_gaps.md:72-73`) is still an open finding in the tree.

### Inferences

- Stale rate in this sample: 17 of 44 (39%). The sample was not random; I leaned toward checkable names, and reviewer lessons name more of them.
- The failure mode is specific. A lesson of the form "check X; example: symbol Y in file Z is wrong" goes stale the moment Y is fixed. The check stays valid, the example turns into a false statement about the code. Items 4, 5, 6, 7, 8, 10, 11, 12, 13 are all this.
- Facts about the pinned toolchain (CAP shapes, versions, ports) held 100% in the sample. They are keyed to pins that have not moved.
- No lesson was removed when its subject was fixed. Item 15 even states its own expiry condition ("until source fixes it") and is still indexed a month after the fix.

### Gaps

- Not checked: runtime behaviour claims (CAP error shapes, draft behaviour, UI selectors, screen coordinates). Those need a running server; this audit was read-only and static.
- `quality-reviewer/modules/financial-planner/integration_review_checks.md:18-19` ("`AdminService.ProviderConnections` exposed `accessUrlEnc`"): `excluding` has 0 hits in `Financial Planner/srv/**/*.cds`, which is consistent with the claim still being true, but I did not read the projection to confirm.

## Duplication and contradiction

### Takeaway

The same shell and CAP facts are rediscovered separately by up to five agents because memory is per-agent and nothing is shared. I counted 14 facts stored in two or more agents, 8 bullets duplicated inside a single file, 10 lessons that restate a rule already in `CODING_STANDARDS.md` or a live linter, 6 direct contradictions, and 9 files or bullets filed in the wrong reach.

### Cited Findings

Same lesson in several agents:

- Bash heredoc edits fail ("unexpected EOF"): 5 agents. `doc-writer/doc_editing_mechanics.md:21-25`, `implementer/MEMORY.md:37`, `test-author/tooling_gotchas.md:8-9`, `functional-tester/MEMORY.md:19`, `ui5-test-author/ui5_test_lint_gotchas.md:97-99`.
- CRLF/LF mix makes scripted replaces silently miss: 4 agents. `doc-writer/doc_editing_mechanics.md:8-11`, `implementer/MEMORY.md:35`, `test-author/MEMORY.md:30-31`, `ui5_test_lint_gotchas.md:22-23`.
- `cds.test` / plain `cds-serve` does not load the TypeScript service impl: 4 agents. `test-author/cap_test_facts.md:8`, `quality-reviewer/.../integration_review_checks.md:10`, `functional-tester/MEMORY.md:30`, `ux-tester/.../playwright_driving.md:18`.
- `req.params` is `{ ID }` at 9.8.4: 4 places. `test-author/cap_test_facts.md:9`, `implementer/cap_runtime_gotchas.md:55`, `quality-reviewer/.../functional_coverage_gotchas.md:14`, `test-author/MEMORY.md:6`.
- After-READ handlers see only the DB page; `$expand` does not fire the target's handler: 3 agents, 6 bullets. `implementer/MEMORY.md:6-7`, `quality-reviewer/reference_review_gotchas.md:32`, `quality-reviewer/test_review_gotchas.md:28` and `:36-40`, `quality-reviewer/.../test_gaps.md:110-115`, `test-author/MEMORY.md:59`.
- Projection `virtual` stripped on INSERT unless `@Core.Computed: false`: `implementer/cap_runtime_gotchas.md:8-10`, `test-author/cap_test_facts.md:13`, `test-author/MEMORY.md:6`, `functional-tester/.../verb_server_driving.md:34`.
- `req.warn` arrives in the `sap-messages` header: `implementer/cap_runtime_gotchas.md:57`, `test-author/cap_test_facts.md:18`, `functional-tester/.../verb_server_driving.md:74`.
- In-process `req.reject(409, key)` shape: `implementer/cap_runtime_gotchas.md:14-16` and again `:27`, `test-author/cap_test_facts.md:14`.
- Supplied `managed` stamp survives a db-level INSERT: `implementer/cap_runtime_gotchas.md:21`, `test-author/cap_test_facts.md:15`.
- Never `prettier --write` existing files: `implementer/MEMORY.md:21`, `ui5_test_lint_gotchas.md:50-52`, `doc-writer/doc_editing_mechanics.md:14-17`, `test-author/tooling_gotchas.md:13`.
- Parallel runs collide on port 4104: `gate-runner/MEMORY.md:8`, `ui5_test_lint_gotchas.md:66-73`, `ui5-test-author/opa_journey_recipe.md:38-39`.
- A red `test:ui5` prints only the name and `undefined`: `gate-runner/MEMORY.md:7`, `ui5_test_lint_gotchas.md:90-92`.
- Shared Playwright MCP browser gets hijacked by a sibling run: `functional-tester/MEMORY.md:31` and `:37`, `ux-tester/.../playwright_driving.md:22` and `:37`.
- Transactions list "Last 7 Days" excludes today; header row matches `tr.sapMListTblRow`: `functional-tester/MEMORY.md:32,47`, `ux-tester/.../playwright_driving.md:23`, `research-scout/ui5_spike_techniques.md:24-29`.

Duplicated inside one file:

- `ui5_test_lint_gotchas.md:15` and `:16` (no `assert.true`/`assert.false`), `:24` and `:34` (`lint:frontend-constants`), `:66-70` and `:71-73` (parallel authors on 4104).
- `quality-reviewer/reference_review_gotchas.md:19` and `:27` (spec-mandated twins, same SPEC-03 example); `:25` and `:28` (red-phase loaders outlive green); `:20` repeats its own constants-twin paragraph twice within one bullet ("Same for non-key constants ..." then "Same for plain values ..." with the same two examples).
- `quality-reviewer/.../test_gaps.md:37-40` and `:42-44` (guard-order pairs, same reopen example), repeated a third time at `:51-52`.
- `quality-reviewer/test_review_gotchas.md:28` and `:36-40` (`$expand`-only specs).

Restates a rule already in the standards or enforced by a linter (candidates for deletion):

- `implementer/MEMORY.md:13` JSDoc prose cap of 5 lines. `CODING_STANDARDS.md` §TypeScript "Comment prose" and `lint:comment-length`.
- `test-author/lint_gotchas_test_tree.md:8` and `implementer/MEMORY.md:16` no `BR-nn`/`FUT-nnn` in code. `CODING_STANDARDS.md` §Do NOT and §Test Rules, `lint:tracking-ids`.
- `test-author/lint_gotchas_test_tree.md:10` 3-line inline cap. Same standard.
- `ui5_test_lint_gotchas.md:11-14` QUnit 2.3.2 has no `assert.rejects`. `CODING_STANDARDS.md` §Test Rules "UI5 test layout" says so in the same words.
- `ui5_test_lint_gotchas.md:28-29` test layout is linted. Same paragraph of the standard.
- `ui5_test_lint_gotchas.md:30-31` `lint:test-data` applies to every `*.qunit.ts`. Same paragraph.
- `ui5_test_lint_gotchas.md:53-54` the `/// <reference types="qunit" />` line. Same paragraph.
- `ui5_test_lint_gotchas.md:40` `lint:domain-types`; `:78` `lint:grouped-constants`. Both in §TypeScript.
- `test-author/cap_rejection_shapes.md:11` "Never an ASSERT_UNIQUE code". `CODING_STANDARDS.md` §CDS and §Test Rules.
- `implementer/cap_runtime_gotchas.md:25` `@assert.range` goes on the service entity: partly covered by §CDS "Annotations over code".

Contradictions:

- Python. `doc-writer/doc_editing_mechanics.md:22-23` "apply with a small Python script" and `ui5_test_lint_gotchas.md:97` "Write a `.py` to the scratchpad" versus `implementer/MEMORY.md:36` "`python` hangs (Store stub)" and `test-author/tooling_gotchas.md:11` "Never call `python` from Bash here".
- `req.params` shape. `quality-reviewer/.../integration_review_checks.md:15-17` "`req.params` shape is not stable ... flag it" versus `quality-reviewer/.../functional_coverage_gotchas.md:14` "Not a defect: `req.params[0]` is `{ID}` on cds 9". Same agent, same module folder. Also `implementer/cap_runtime_gotchas.md:33` "as an id string or a `{ ID }` object" versus `:55` "never a bare string".
- `scripts/migrateFinancialPlanner.ts`. `quality-reviewer/.../test_gaps.md:87-88` "the file is gone" versus `functional-tester/.../verb_server_driving.md:49` (drive it with `npm run migrate-financial-planner`) and `quality-reviewer/reference_review_gotchas.md:26` (review its `runMigration` JSDoc). The tree agrees with the latter two.
- `migrationModule.ts`. `test_gaps.md:67` "deleted later the same day — re-grep, don't cite it" versus `reference_review_gotchas.md:25,28`, which still cite it and tell the reader to grep for it.
- FP hash deep links. `ux-tester/.../playwright_driving.md:8` (list hashes work since D-096) and `:30` ("`location.hash` ... DOES navigate") versus `:15` ("Hash deep links ... never navigate on load or hashchange"); `functional-tester/MEMORY.md:35` "shell hash routing ignored" versus `:54` "`#/Transactions` in a fresh tab now renders the list".
- FP dialog buttons. `playwright_driving.md:21` "`hasListeners("press") === false` ... Check this first on any dialog review" versus `:23` and `:32` "no longer reproduced" / "no longer reproduce (D-082 fixed)". The superseded line was never deleted. Line 32 also says "gotchas below", but the entries it refers to sit above and below it.
- Against the standards: none found in agent memory. `test-author/MEMORY.md:54` contradicts Project Tracker's `TEST_STRATEGY §10` (SQLite does enforce code-list FKs) and says so explicitly; that is a finding against the doc, not a memory fault.

Wrong reach (module-specific content in root, per the block's "file a lesson by reach" rule, `agentMemoryBlock.md:17-20`):

- `quality-reviewer/reference_review_gotchas.md` is a root file; its own description says "reviewing Project Tracker specs" (`:3`), and 24 of its 31 bullets name PT or FP files.
- `quality-reviewer/test_review_gotchas.md` is root, `type: project`, description "test-quality reviews of Financial Planner" (`:3,5`).
- `test-author/lint_gotchas_test_tree.md` is root; description "Financial Planner test-tree lint traps" (`:3`).
- `implementer/cap_runtime_gotchas.md` is root; description "in Project Tracker" (`:3`); it mixes PT and FP file facts (`:23`, `:31-32`, `:45`).
- `doc-writer/doc_editing_mechanics.md` is root; description "Project Tracker design docs" (`:3`), with an FP paragraph at `:18-20`.
- `test-author/cap_rejection_shapes.md` is root; every observation is from a PT spec (`:8`).
- `research-scout/ui5_spike_techniques.md:24-27` is root; the filter-bar gotcha is the planner's Transactions list.
- `implementer/MEMORY.md:30` (PT coverage row) sits under `## UI5`, not `## Project Tracker`; `:6` and `:25,28` name PT files under theme headings.
- `ux-tester/MEMORY.md:4-63`: the root section encodes the planner's theme contract (no SAP blue, 0 radius, DM Sans) and says so at `:38-39`; `:63` cites FP `THEME.md §5.6`.
- Wrong layer: `build-briefer/MEMORY.md:1-5` files everything under `## Project Tracker` (correct); `quality-reviewer/.../test_gaps.md:117-123` is a `##` section about mcp structure inside a test-gaps file while `verb_review_notes.md` exists for that.

### Inferences

- The cross-agent duplicates are almost all environment facts (Git Bash on Windows, CAP 9.8.4, the shared ports), not role knowledge. Per-agent memory has no place to put a fact every agent needs, so each one pays to rediscover it.
- The Python contradiction is the costly kind: two agents are told to do the thing two other agents recorded as a 120-second hang. The difference may be `python` versus a working interpreter path; the memory does not say.
- Root-versus-module filing is decided by file location only. The descriptions show the author knew the lesson was module-specific and filed it in root anyway.

### Gaps

- I compared lessons to `CODING_STANDARDS.md` and the root `CLAUDE.md` loaded in this session. I did not read `Financial Planner/CLAUDE.md`, `Project Tracker/CLAUDE.md` or either `TEST_STRATEGY.md`, so duplication against those is not counted.

## Overlap with the user auto-memory

### Takeaway

Almost no factual overlap. The user auto-memory (60 files, 119,891 bytes) holds preferences and standards; agent memory holds runtime and tooling facts. The two touch in three places, and one of those is a contradiction where the agent memory is the correct one.

### Cited Findings

- Probe: I grepped the user memory folder for 11 terms that are prominent in agent memory (`assert.rejects`, `heredoc`, `python`, `4104`, `sap-messages`, `consistent_params`, `Core.Computed`, `ASSERT_MANDATORY`, `SQLITE_CONSTRAINT`, `cds-tsx`, `lcov`). 0 files matched.
- Topic overlap by rule, not by fact: 9 user-memory entries state a lint rule whose edge cases an agent recorded separately. `feedback_no_fricew_in_code` vs `implementer/MEMORY.md:16-17`; `feedback_comment_length` vs `implementer/MEMORY.md:13`; `feedback_grouped_constants` vs `implementer/MEMORY.md:19` and `ui5_test_lint_gotchas.md:78`; `feedback_frontend_data_constants` vs `ui5_test_lint_gotchas.md:24,34`; `feedback_domain_types_location` vs `:40`; `feedback_frontend_controller_shape` vs `:32`; `feedback_test_jsdoc` vs `:30`; `feedback_no_default_attributes` vs `ux-tester/MEMORY.md:77-79`; `feedback_no_framework_tests` vs `test-author/cap_rejection_shapes.md:16`. In each case the agent entry adds an edge case the user entry lacks.
- Cross-reference: `quality-reviewer/.../integration_review_checks.md:24` links `[[feedback_no_framework_tests]]`, a user-memory file the agent's directory does not contain.
- Contradiction: user memory `reference_ui5_typescript_toolchain.md:12` says the toolchain is "`@sapui5/types@1.136.16` (compile-time types, must match CDN)". `ui5-test-author/ui5_test_lint_gotchas.md:12` says "`@sapui5/types` resolves to 1.150", and `node_modules/@sapui5/types/package.json:3` confirms 1.150.0.
- User memory describing the agent-memory process itself: `feedback_agents_self_learn.md:16-19` (every agent carries `memory: project`; lessons filed by reach). It lists `domain-scout` and `smoke-tester` among the agents held to memory-only writes; neither has ever written.
- User memory still names deleted agents: `feedback_verify_writer_agent_output.md:11` "`spec-writer` / `ba-writer` / `vision-writer`", folded into doc-writer by `a11f1c7`.

### Inferences

- The division of labour is working: preferences in user memory, mechanics in agent memory. Merging the two would not remove much.
- User memory is not loaded by subagents as far as the repo shows, so a rule that lives only there (and not in a CLAUDE.md) never reaches an agent.

### Gaps

- I read 5 of the 60 user-memory files in full plus the index; the rest were covered only by the grep probe and their index one-liners.

## Promotion: lessons already turned into rules, and lessons that should be

### Takeaway

Four lessons were promoted into a linter or standard and still sit in memory. At least seven more are mechanical enough to be a lint rule or hook, and three belong in a shared environment note instead of five private copies.

### Cited Findings

Promoted, still in memory:

- `ux-tester/MEMORY.md:77-79` FE column alignment: "`lint:default-attrs` now bans it". Rule is in `CODING_STANDARDS.md` §SAPUI5 "No default attributes".
- `ui5_test_lint_gotchas.md:11-14` QUnit 2.3.2 / no `assert.rejects`. Written into `CODING_STANDARDS.md` §Test Rules (Financial Planner D-334).
- `ui5_test_lint_gotchas.md:26-31,53-54` the `app/**/test/**` ESLint block, linted layout and qunit reference. Same paragraph of the standard.
- `implementer/cap_runtime_gotchas.md:19` records its own origin as a promotion in the other direction: "Moved here from source comments 2026-11-04", which `CODING_STANDARDS.md` §Do NOT now mandates ("CAP gotchas go in `.claude/agent-memory/implementer/cap_runtime_gotchas.md`"). That file is therefore a standards-designated artifact, yet its description still says "in Project Tracker".

Should be a lint rule or hook (mechanical, repeated, currently caught only by memory):

- `assert.rejects`, `assert.true`, `assert.false` in `*.qunit.ts` (`ui5_test_lint_gotchas.md:11-16`). `tsc` accepts them and they fail in the browser. The shared ESLint config has no restriction on them (0 hits for `assert.rejects|assert.true|assert.false` in `Standards (Technical + Linting)/eslint.config.mjs`).
- Red-phase computed-path loaders that outlive green (`reference_review_gotchas.md:25,28`, `test_gaps.md:67-75`): "the test-author re-creates this pattern every TDD-red story, so expect it on every post-build review". Two are in the tree now. A check for `require(join(` / `*Module.ts` loaders in `test/**/support` once the target exists is scriptable.
- `as unknown as {` contract casts in `support/` (`test_review_gotchas.md:34`, `reference_review_gotchas.md:25`).
- Test-data exports with zero importers and declared-but-unasserted `*_KEYS` (`test_review_gotchas.md:15,18`, `reference_review_gotchas.md:37`): the memory already gives the grep loop.
- Twin constants between `srv/modules/shared/constants.ts` and `mcp/verbs/shared/constants.ts` (`reference_review_gotchas.md:20`): found on SPEC-02, SPEC-04 and SPEC-05, three stories running.
- Module name leaking into a shared script through an env fallback (`reference_review_gotchas.md:34`). `serveOneOrigin.mjs:15` still has it, and root `CLAUDE.md` §Do NOT forbids a module path in a shared script.
- Method names outside the verb list (`implementer/MEMORY.md:12,15`, `ui5_test_lint_gotchas.md:41-49`, `test-author/MEMORY.md:11`, `opa_journey_recipe.md:20-23`): already a lint rule; the lesson is that briefs and specs fix names that fail it. That is a build-briefer check, not a memory entry in three agents.
- Drive-letter paths in memory (4 found): `lint:harness` has the rule but does not scan `agent-memory/`.

Should be shared, not private:

- The Windows shell facts (heredoc, `python`, CRLF, `$?` after a pipe, backslash mangling): 5 agents.
- The CAP 9.8.4 measured behaviours: split across `implementer/cap_runtime_gotchas.md`, `test-author/cap_test_facts.md`, `test-author/cap_rejection_shapes.md` and several reviewer bullets.
- The parallel-run hazards (shared scratchpad, shared Playwright browser, ports 4004/4104): `functional-tester/MEMORY.md:13-15,31,37`, `ux-tester/MEMORY.md:64,88`, `gate-runner/MEMORY.md:8`, `ui5_test_lint_gotchas.md:60-73`.

### Inferences

- Nothing in the process removes a lesson once its rule exists. Promotion is one-way: the linter appears, the memory line gets a "now banned" suffix and stays.
- Quality-reviewer's memory is effectively a backlog of unbuilt linters. Its most repeated findings (twin constants, surviving loaders, dead test exports) recur every story because they are remembered, not enforced.

### Gaps

- I did not check `Standards (Documents)/HARNESS_BACKLOG.md` for whether any of these linter candidates is already an open backlog item.
- I did not test whether each candidate is cheaply lintable; "scriptable" above is a judgment from the grep recipes the memory itself gives.
