---
name: project-view-ui5-leg
description: Project Tracker's UI5 gate facts (port, run time, clean exit) and where its app's rendering contract lives for formatter tests
metadata:
  type: reference
---

Measured 2026-11-06 (SPEC-05 UI5 red, `app/project-view/`).

- **Gate port is 4105, not FP's 4104** (`ui5-test-runner.json`, `CDS_ENV=journey`). `npm run test:ui5` took ~30 s and
  exited cleanly (`Terminating start command` → `SUCCESS ... terminated`), no hang. Redirect to a scratchpad file and
  read the box table (`unit/unitTests 🧪 🐞 18/40`) — it is the per-suite pass count.
- **The rendering contract for formatters is `design/DESIGN_SYSTEM.md` §9 (semantic roles) and §10 (state + icon per
  value)** — health band, Initiative status, gate tile, defect severity, activity actor. Formatter tests trace to it as
  the app's declared contract; do not invent a colour the table does not name. §12 holds the empty-state rulings
  (e.g. "no status value is invented" for no Active Initiative).
- **From UI5-MACROS (2026-12-09) writes are FE `invokeAction`, not service methods:** `planSprint`, `saveFocus`,
  `addNarrativeEntry` bound to `ProjectView`; `addStory`, `complete` on `/Initiatives(<currentInitiativeID>)`. The
  service only reads (`readWorkspace`, `readStories`, `readSprintBuildTaskId`). `operationFakes.ts` is deleted.
- **The `[journey]` seed's Workspace `currentFocus` is now empty** (emptied 2026-11-06 for the Current Focus journey,
  which saves over it as the run's last test). The in-memory store is shared by every journey in a run and by every run
  on one scratch server: a journey that writes goes last, and a red proof that writes needs a fresh server.
- **Section 2's empty-state text is keyed on `currentFocusChangedAt`, not `currentFocus`** (`ProjectView.view.xml`
  `idNoFocusSetYetText`); a seed with a focus but no `focusChange` Activity shows the text *and* "No focus set yet".
- **`test/data/constants.ts` holds the unit tier's inputs only** (2026-12-09: the freeze lifted, the 20 dead
  `JOURNEY_*`/old-journey exports and both loose arrays deleted). Journey expectations go in `data/page/constants.ts`.
  Still add fixtures as `as const` objects (`lint:grouped-constants`).
- **The journey seed carries one TestRun** (Initiative-linked, no Task: a Task-less run feeds no health signal, so the
  header stays Healthy). The gate KPITag's inner control is `sap.m.GenericTag` — `getStatus()`,
  `getValue().getNumber()`. `test/e2e/` has no harness: `@playwright/test` is held until the first E2E spec
  (TEST_STRATEGY §15.6), so an E2E finding is a dependency decision, not a test file.
- **`formatStatus*` is shared by the queue, the card and (SPEC-07) the chain**, so a fallback test pinning
  `complete` → Not Started blocks the chain's Complete row; pin the fallback on `DISPLAY_CODE.UNKNOWN` instead.
  The machine/human label's input is `Actor.kind_code` (`human`/`agent`/`system`, `db/data/*Actor.csv`), never
  `Activity.kind` (2026-12-08).
- **Journey seed after UI5-MACROS (2026-12-09):** sprint named `W1-S1` (so `planSprintDefaults` proposes `W1-S2`;
  "Sprint One" gave "Sprint"), two workspace-only Defects (Open Critical, Closed Low — no milestone/initiative link,
  so health stays Healthy) and one Decision. A zero-Task story's
  status is **Done** by D-64 (not a bug). The queue grows past 10 rows after Plan Sprint + Add Story.
- **The journey seed is the page's own fixture** (`webapp/test/data/journey/*.csv`, loaded only by `[journey]`; no
  Jest test reads it), so a journey needing rows a spec's FUT fixture names (migrated CNV-001, 8 Tasks) adds
  *analogous* rows there instead (2026-12-09: chainless `STORY-3`, a `Subtask.csv` under STORY-2's build seeded
  out of position order). Check first that the add moves no asserted count: Subtasks reach no queue/health/next
  action; a zero-Task Milestone is not an "incomplete story".
- **A journey that runs only read-only tests on a reused scratch server:** append
  `&filter=/binds the page|chain/` (QUnit regex filter) to the Test Starter URL — keeps the component-start test,
  skips every writing test, so one server serves many journey mutants without a restart.
- **Controller harness is `support/pageControllerFakes.ts`** (UI5-MACROS; `chainControllerFakes`/`planningControllerFakes`
  deleted): `byId` hands out a Proxy that records `bindElement`/`setBindingContext` into a timeline beside the view's
  context arrival, so "chain bound before page context" is asserted without pinning control IDs. The `editFlow`
  fake's shared deferred gives "refresh once after landing". `formatter.qunit.ts` was left unlocked on purpose: the
  implementer trims it under the "keep only what no annotation expresses" rule.
