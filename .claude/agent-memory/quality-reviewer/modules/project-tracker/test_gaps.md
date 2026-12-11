---
name: project-tracker-test-review-gotchas
description: Where real coverage gaps hide in Project Tracker's test suite despite ~100% numbers — facade registrations, merged-row guards, sortKey
metadata:
  type: project
---

- **Facade is excluded from coverage (`Facade\.ts$`), so 100% on trackerService.ts proves nothing about
  which events a guard is registered for.** Read `srv/modules/tracker/trackerFacade.ts` registrations against
  each rule: on 2026-11-02 TestRun guarded CREATE only; fixed by 2026-11-03 (all four guard CREATE+UPDATE). Re-check
  on every run rather than trusting either state.
- **Duplicate guards self-exclude via `excludeId` in trackerDataService.ts** — `.filter(row => row.ID !== excludeId)`
  is a line, not a branch, so coverage stays 100% even though no test writes a row's own name/storyId back.
- **`@lifeos.sortKey` has no runtime consumer** (grep srv/ mcp/ = 0 hits). A "$orderby against sortKey" test is
  CAP framework behaviour, not a gap — don't report it despite TEST_STRATEGY §7.2 listing it.
- **The brief's `support/*Mocks.ts` glob matches nothing here.** The unit doubles are
  `test/unit/tracker/support/requestDouble.ts` and `test/unit/verbs/support/fakeRunner.ts`; read those instead.
- **`TaskQueueItem` is model logic, not just a projection**: its `where status.code <> 'complete'` (db/schema.cds) is
  pinned only by `taskQueue.length > 0` in readPath/projectView specs, so it can be dropped with every test green.
- **Guard scope vs `@assert.unique` drift (2026-11-03, SPEC-02):** the Milestone story-ID 409 went workspace-wide while
  db/schema.cds keeps the per-Initiative `storyId` unique, so TrackerService's class JSDoc ("409s in front of the store's
  two unique constraints") went stale. When a guard's scope changes, diff it against schema.cds and the class-level doc.
- Built scope (2026-11-02): only SPEC-01 + S-00 (SPEC-02 in build 2026-11-03); `test/integration/scenarios/verbLayerFuts.test.ts` runs all 16
  SPEC-01 FUTs. A "tracker lens" run = SPEC-01 §4/§5 + TEST_STRATEGY §9's assertable surface. SPEC-02 entered build
  2026-11-03 and its FUTs began landing in that same SPEC-01 file (bare `FUT-nnn` ids collide across specs).
- **Addressability FUTs ("no call returns `verb.target.notFound`") are only meaningful if `resolveStage`/
  `resolveSubtask` run before every `assert*` guard in the verb** — otherwise a wfl refusal masks an unknown code.
  Checked 2026-11-03 in mcp/verbs/*.ts: resolve-first holds; negative controls live in addressing.test.ts +
  unit stageGuards.test.ts. Re-check the order rather than calling the FUT vacuous.
- **Three-state guards hide `!== complete` vs `=== notStarted`** (2026-11-03): every predecessor-open fixture in
  `test/integration/tracker/data/chainStates.ts` leaves the blocker Not Started, so an In Progress blocker is never
  exercised. For any status guard, check a fixture exists for the middle state. Likewise a UI story's materialised
  chain equals the whole library, so "rows vs library" mutations only show on the backend (`shipsUi` false) story.
- **`EXPECTED_*` in `test/integration/tracker/data/seededLibrary.ts` are oracles pinned to the deployed CSVs by
  `methodologySeed.test.ts`**, so a spec iterating them instead of a DB read is not a coverage gap — don't report it.

- **A diff that reorders guards needs a both-conditions-hold test, or the revert is invisible.** SPEC-02's
  guard table (line ~256, "X → Y") is the precedence oracle. 2026-11-03: reopen_stage moved the empty-reason check
  after the not-complete check; no spec sent both, so reverting stayed green. Same check for single-blocker-only
  fixtures: every build subtask shares driver `/build`, so the remediation's driver `Set` dedup was never exercised.

- **Guard-order diffs: test each adjacent pair with BOTH conditions true.** SPEC-02 §3.1's guard table fixes per-verb
  order; 2026-11-03 the build moved reopen's empty-reason check behind `assertStageComplete` and no test sent an empty
  reason to a non-complete stage, so reverting the order stayed green. `git diff mcp/verbs` and diff the assert sequence.
- **`if (kind === HUMAN) return` style guards: check the unseeded/undefined input.** `assertHumanCaller` refuses an
  identity absent from `Actor`, but only seeded actors were tested, so a fail-open `!kind ||` edit survives.
- **SPEC-02 seams (2026-11-03):** the `after CREATE` Milestone handler writes the chain inside the caller's tx, so a
  rollback spec must count `countChainRows()` too, not only Milestones (registers.test.ts plan-rollback missed it).
  A "library change never refreshes" spec is vacuous unless a write path (PATCH the story) runs *after* the edit.
  "Whole blocking set" specs need a fixture with ≥2 blockers — `orderOfAppearance`/`toContain` cannot see a
  first-only `.find` or a dropped driver dedupe on one blocker. Guard-order tables in SPEC-02 §5 (reopen: notComplete
  → empty reason) need a fixture where both conditions hold at once.

- **SPEC-04 twin paths (2026-11-05):** project_view's *verb* re-sorts its queue (`mcp/verbs/projectView.ts`
  `_sortQueueByTier`) separately from the OData `projectViewService.applyQueueDerivations`; `projectViewQueue.test.ts`
  reads OData only, so the verb sort can be deleted green. A "page == verb" parity spec proves nothing about
  tie-breaks when its world has one tier-1 candidate — check the parity world forces the tie. Also grep
  `expect.stringMatching(/\S/)` placeholders: next-action `description` was pinned only by that.
  SPEC-05 repeat (2026-11-08): the verb header gained `health` + `healthReasons`; the parity helper
  `readVerbHeaderHealth` (`arrangeHealthSignals.ts`) projects only `.health`, so verb `healthReasons` was unasserted.
  Migrated sprint positions are 10/20/30, so max+10 == (count+1)*10 — a position test on that world is blind to
  count-vs-max; seed a gap (2026-12-08).
  Diff every field a verb copies from an OData virtual against what its parity helper actually returns.
  SPEC-06 register order (2026-12-09): a verb `.sort()` over a gateway read that already `orderBy`s the first key
  (`readActivities` = `occurredAt desc`) only adds the ID tie-break — pinned only if a fixture shares that key.
  Migrated cuid IDs are random, so a 5-way tie is a 119/120 pin, but distinct-timestamp fixtures pin nothing.
  UI5-MACROS (2026-12-09): the verb sort was deleted; order now lives in gateway `.orderBy(…, "ID")` and is pinned by
  integration `projectViewVerbRegisters.test.ts` (page-vs-verb parity + `TIED_ACTIVITIES`). Unit `trackerGateway.test.ts`
  never inspects orderBy — not a gap while that parity spec stands; check it still seeds ties before calling one.

- **An uncovered `return;` right after `req.reject(...)` is unreachable, not a gap** — reject throws. 2026-12-09
  `sprintPlanningService.ts:58` read cold while `sprintPlanning.test.ts` asserts the 404 key. Grep the key under
  `test/` before reporting any "untested guard" from the coverage table's line list.

**Why:** these were the only real gaps a 99.5%-coverage suite still had; the numbers point elsewhere.
**How to apply:** on any Project Tracker test-quality run, start from the facade registrations and TEST_STRATEGY §9's
contract list, not from the coverage table.

- **TDD-red computed-path loaders outlive green** (2026-11-04, SPEC-03; that file was deleted later the same day — re-grep, don't cite it): `test/shared/support/migrationModule.ts`
  `require(join(...))`s srv/ so red-phase suites type-check before the domain exists; after green it makes the
  support re-declare srv types (`registerValidator.ts` vs `migration/types.ts`) and drift goes uncaught by `tsc`.
  Grep `require(join` under test/ on every domain review; other suites import srv directly.
  **Recurred SPEC-04 (2026-11-05):** `test/unit/tracker/support/nextActionResolverModule.ts` — the test-author
  re-creates this pattern every TDD-red story, so expect it on every post-build review. **SPEC-05 (2026-11-08):**
  `healthEngineModule.ts` + `workspaceHeaderValidatorModule.ts`. The red-phase surface can also leave a
  test-only public method in srv (`HealthEngine.evaluate`, a copy of the `evaluateWithSummary` prod calls). Grep each
  loader's `*Surface` method names for production callers. **UI5-CARVEOUTS (2026-12-10):** cast variant, no require —
  `sprintPlanningValidatorModule.ts` `validateSprintStoriesOf` calls through `as unknown as {…}` while its sibling spec
  calls `validateAddStoryTarget` directly; grep `as unknown as {` in `test/unit/*/support/*Module.ts`.
- **Fragment-only consumers (SPEC-05, 2026-11-08):** `ProjectViewHeaderWrites.qunit.ts` stubs
  `DialogManager.prototype.openWithModel`, so no test renders `NarrativeEntryDialog`/`CompleteInitiativeDialog` — press
  names, `form>/…` paths, `HEADER_FORM.DIALOG_IDS` vs fragment ids and the strip bound to the
  `currentInitiativeIncompleteStories` virtual are journey-only, and the journey only drives Save Focus. For every
  virtual a READ handler fills, grep `test/integration/**/tests` for its name — that one had 0 asserts.
- **Verb copies of OData-derived fields** (SPEC-04, D-266): `project_view` verb reads `TrackerService.TaskQueueItems`
  through the gateway so the after-READ fills `tier`; D-266 says that copy is "proven by the single handler", but no
  verb spec asserts it — a NaN comparator sort is silent. Check verb payloads that reuse a read handler's virtuals.
- **A file missing from the coverage table was never loaded by any test** (2026-11-04, SPEC-03): `scripts/` has no
  band until SPEC-09, so `scripts/migrateFinancialPlanner.ts` (call order, `process.exitCode = 1`) sat at 0% with the
  suite green; its scenario FUTs run one layer in, at `MigrationService`. The spawn pattern for a script-tier spec is
  `test/script/support/originHarness.ts`. Diff the table against the build's changed-file list. **Resolved by the
  next SPEC-03 pass (still 2026-11-04): the file is gone and grep finds 0 hits — a brief may still list it; ignore.**
- **Code-value constants are never pinned to their CSV** (2026-11-04): `CODES.FRICEW_TYPES` (srv/modules/shared/constants.ts)
  gates zod, migrationValidator and reconciliation, but `test/protocol/data/toolSurface.ts` imports it as its own
  oracle, and `methodologySeed.test.ts` pins only `seededLibrary.ts` to the CSVs. Check any hoisted code list for a
  constant-vs-`readCodeList()` test.
- **`intact = a && b && c …` reconciliation predicates read 100% branch-covered with most conjuncts dead** (2026-11-04,
  SPEC-03 `reconciliationFindings.ts` `findChainOffenders`): only conjuncts with a tamper in
  `test/integration/migration/data/reconcileTampers.ts` are protected. Map each conjunct to a tamper; DB-impossible
  states (unique/not-null `position`) need a unit call on the static finder instead. Also: the migration snapshot is
  embedded, so every §5 bad-data rejection (fricewType, orphan defect) is unreachable end-to-end without a tamper or a unit test.
- **SPEC-03 seams (2026-11-04):** MigrationService reads its source from an embedded JSON, so the 400 register
  refusals are unreachable unless a spec tampers the *store* first (e.g. rename a sprint so `_resolveSprints` misses).
  `position` is `not null` + `@assert.unique`, so BR-33a's ordering failure is untamperable under SQLite — it needs a
  pure unit test of `ReconciliationFindings`. The scenario FUTs call the service, not `scripts/migrateFinancialPlanner.ts`.

- **A `scenarios`-module review of a UI story is empty by design** (2026-11-05, SPEC-04): D-238's scenarios tier is
  for no-UI stories only, and D-266 rules SPEC-04 gets no `integration/scenarios/` spec (FUTs live in
  `test/integration/tracker/tests/nextAction*.test.ts` / `projectView*.test.ts`). The brief still lists scenarios files
  + SPEC-04 source. Check `git status test/integration/scenarios` and the story's D-nn tier ruling first; only flag a
  scenarios spec the change broke (e.g. `futHarness.ts nextStepOf` reads `stepCode` only, so the payload rename
  `storyId→story`, `label→name` was invisible there — pinned instead in `readNextAction.ts`).

- **SPEC-04 seams (2026-11-05):** the OData `ProjectView` headline is filled by `ProjectViewMapper.toNextActionFields`, a
  path separate from the verb payload — the verb-path `toEqual` and the "view equals next_action" test (verb `view.nextAction`)
  never read the flat `nextAction*` virtuals the page binds. Also: `ProjectViewService` sorts/splices queue and
  completions *after* the DB read, and every spec reads via `$expand`; the page's `macros:Table` reads the nav path paged
  (`$count`/`$top`), which no spec exercises. And `app/project-view/` shipped `.ts` with no UI5 leg (no
  `ui5-test-runner.json`, no `webapp/test/`) — check `ls app/*/webapp/test` on every UI story.

## MCP gateway reads run through srv READ handlers (structure review)

`TrackerGateway` runs CQL on `ctx.service` (`mcp/verbs/shared/runVerb.ts`), so a SELECT on a service entity fires the
srv after-READ handlers — virtuals arrive filled and rows arrive in the handler's order. A gateway-side `.sort()` on such a
read can silently undo that order, and a verb then re-sorts to recover it. Seen: `readTaskQueue` re-sorted by `QUEUE.ORDER`
over `TaskQueueItems` (handler orders by tier rank), then `projectView._sortQueueByTier` restored it. Check every gateway
sort against the entity's read handler before accepting it.

- **SPEC-05 seams (2026-11-08):** (1) `HealthEngine._buildGateSignals` picks the *latest* run via `testRuns.find`, but every
  unit fixture holds one run and integration `recordLiveRun` pins one `executedAt` — "latest of N" needs a two-run fixture
  (pass-after-fail). Generalises: any `find`/`[0]` over a sorted collection with singleton fixtures is unpinned.
  (2) Unit specs call the test-only `evaluate`, so `healthSummary` clauses (gate, stalled, singular, cap) are asserted
  only for plural defects in integration. (3) readPath's direct `/Milestones` read *executes* the health after-READ
  (coverage green) but asserts only `status` — executed-but-unasserted virtuals look 100% covered.

- **SPEC-06 seams (2026-12-08):** in the migrated world only the Backlog story has a chain, so any Task-based query's
  `initiative.status_code = active` / `workspace_ID` filter is unpinned (Complete sprints hold no stages). Seed an open
  chain on `completeSprintId` with `seedExtraStory` (the Milestone create guard does not check sprint status) to pin it.
  Also `readActivityLog` returns `target`+`payload`, but form specs assert only kind/actor — grep each new Activity
  emitter's target/payload for an assert. A new bound action's own not-found guard (`checkWorkspaceTarget` on planSprint)
  is facade-registered, so coverage cannot show it is untested — grep `UNKNOWN_TARGET_ID` per action.

- **SPEC-07 seams (2026-12-09):** (1) the page's real read is `PAGE_READ.PARAMETERS` (app `model/constants.ts`, nested
  `$select`/`$orderby`), but the integration spec reads its own `CHAIN_REGISTERS_EXPAND` and the UI5 fake `bindList`
  (`projectViewFakes.ts`) records only the path — so the page query reaches no backend in any test. Diff every new
  `bindList` parameter against what a spec sends. (2) A UI5 fake Context missing a method the controller now awaits
  (`buildFakeContext` = `{getPath}` vs `requestObject`) routes every run into the `catch` silently — grep each new
  `context.xxx()` call against the fakes. (3) Gateway reads with their own `.orderBy` make a verb-side re-sort
  deletable green unless a tie fixture exists (registerOrder.ts line 38 branch = activity tie never hit).

- **SPEC-13 / UI5-MACROS seams (2026-12-09):** logic left in an XML expression binding (gate `macros:KPITag`
  `status="{= gateFailed > 0 ? 'Error' : 'Success'}"`, `visible` on `gateExecutedAt`) is observable only by a journey —
  `ls app/project-view/webapp/test/data/journey/` for the entity's CSV first (no TestRun CSV = gate never rendered).
  The integration tier is otherwise dense ($metadata annotation reads, side effects, defaults fn); spend time on the
  UI5 controller's uncovered lines and on Postgres-routed FUTs (`ls test/e2e` — absent at SPEC-13).
  (4) `ProjectViewMapper.toPresentationFields` fills page-only virtuals (`gateCriticality` etc.); grep each
  virtual name in `srv/tracker/entities.cds` against test/ AND the journey (2026-12-09).
  Also expect story-close Jest specs that pin markdown prose (`test/script/tests/bannedControlsChain.test.ts`) and
  `require(join(...))` "file stays deleted" probes (`verbRegisterParity.ts registerComparatorsLeft`).

- **Custom-dialog refusal highlighting is a two-sided contract** (UI5-DIALOGS, 2026-12-10, all closed): srv
  `req.error({target})` → `CustomDialogFlow._readRefusal` → fragment `valueState` bound to `form>/refusalTarget`.
  Pinning each side is not enough: grep the journey for `efus` to find one that drives a *server* refusal (QUnit
  `buildServerRefusal` hand-builds the V4 shape), and grep `buildServerRefusal` per dialog spec, not per mapper.
  A single-string `refusalTarget` vs a multi-detail V4 error drops all but one field — check any single-slot refusal
  model against the server's `detailTargets`. Also check each fake's failure knob (`requestSideEffects`) before
  trusting a "write stands, re-read failed" branch. Read PLAN.md §7 OPEN items before raising a refresh-list gap.

- **UI5-CARVEOUTS (2026-12-10): read `git diff test/` for deleted `it(` blocks, not only added ones.** Retiring the
  `gateCriticality` virtual deleted headerCriticality's three gate-colour tests; the logic moved to an XML expression
  (`gateFailed > 0`) the journey drives only failing, so the clean-run `0 → Success` branch is pinned by nothing.
  Data aliases (`PLAN_WITH_LIVE_STORY_ID = STORIES_WITH_TRAILING_DUPLICATE`) also hide byte-identical sibling specs.
