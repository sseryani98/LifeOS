# Quality Reviewer Memory

## Test review — every module

- [Test review gotchas](test_review_gotchas.md) — key-insensitive mocks, real-export fixture leaks, chained integration specs, OR-clause fixtures, unasserted mappers, dead data-map keys, twin TABLE maps, unasserted refusal keys, either/or quadrants, PG decimal-string coercion, empty-seed append blind spot, script coverage blind spot, UI5 stale selection field + stubbed-service wiring, mid-review churn, async pending-state races, page-read-path vs $expand, toContain tie dodge, two-row move swap, ruled-but-unwritten journey, linter scope-stack sibling-after-close + dropped line numbers, hook command path, hook matcher misses PowerShell tool, code-list CSV vs enum twin, two-conjunct filter fixtures, SQLite pool-of-1 vacuous lock spec, early-return guard fixture, exact-float rounding blind spot
- [Review gotchas](reference_review_gotchas.md) — **forked `code-review` that returns only "Skill execution completed" → return `[]`, never reconstruct**; cat -n offsets, Facade coverage blind spot, srv/mcp twin keys, spec-mandated twins, red-phase loader leftovers, cuid fill probe, after-READ sort over a paged read

## CAP

- [CAP annotation probes](cap_annotation_probes.md) — 9.8.4: bound action on missing key is not 404'd (existence guards Justified); @flow needs enum `code`; projection `order by` ignored on $expand; after-READ virtual → calculated column; EDMX param-mandatory parity; open-bound range on action param fires; type-level range reaches params; @assert.target fires on draft activate; excluded not-null col → POST 500, Insertable:false 405; probe harness recipe

## Financial Planner

- [Functional coverage gotchas](modules/financial-planner/functional_coverage_gotchas.md) — FRM logic in app/ controllers, vacuous default-equal mocks, uncovered DataService filters, cds9 req.params, edited-suggestion branch, no txn seed CSVs, whichever-layer fixtures starving @assert.range
- [Integration review checks](modules/financial-planner/integration_review_checks.md) — facade registration under cds.test, req.params shape, _enc exposure, order dependency, enum+CodeList assoc is house pattern

## Project Tracker

- [PT test gaps](modules/project-tracker/test_gaps.md) — facade registrations, sortKey not a gap, no *Mocks.ts, TaskQueueItem filter, guard-order pairs, unseeded actor, red-phase require loaders, SPEC-03 migration seams, SPEC-04 OData-vs-verb + paged-read seams + verb/OData twin sorts + parity-tie, scenarios-on-UI-story is empty (D-266), gateway re-sorts undoing srv READ-handler order, SPEC-05 latest-run singleton + unasserted health virtuals, SPEC-06 unpinned Active filter + unasserted Activity target, SPEC-07 client $expand constant untested, UI5-DIALOGS unasserted refusalTarget + always-resolving requestSideEffects fake
- [PT verb review notes](modules/project-tracker/verb_review_notes.md) — read verbs run tx-less (health via cds.db is fine), next_action/project_view twin CandidateChain assembly, PLAN.md gap register holds known spec defects
