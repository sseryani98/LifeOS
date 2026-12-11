# ui5-test-author memory

## Harness

- [Worktree base lag](worktree_base_lag.md) — worktree may start at main, behind the sprint branch; ff-merge before declaring a brief path missing

## UI5

- [UI5 test lint gotchas](ui5_test_lint_gotchas.md) — QUnit 2.3.2 has no assert.rejects; app/**/test ESLint block; linted layout; qunit types reference; how to run test:ui5; tracking-ids bans D-nnn/§; controller harness recipe; FE PageController onInit chain; no SPEC/BR ids in test JSDoc; verb-first fake names; no assert.true; MessageBox stub via sap.ui.require; CRLF-safe mutations; gate hang after finish (read report-ui5/ not the pipe); parallel gate runs collide on 4104 (isolated-run recipe); red test prints no diff; edit scripts via Write, not heredoc; red for a not-yet-existing class (per-test sap.ui.require); controller rebuilt with its view = no red; mutant args `|` not `=>`; red-phase proof via tsx shim or page.route scratch impl (Babel-transpiled TS); one-line mutant anchors; record side-effect paths apart; hash-locked testFiles: leave implementer-trimmed specs untouched; message-model fakes report on landing; Python writes CRLF
- [OPA5 journey recipe](opa_journey_recipe.md) — prove reds via Playwright page.route mutation (no tree edits); OPA lint/type dodges; shell iframe launch; shared port 4104 collisions; writing journeys dirty the store; DateTime save-date check; dialog open/closed, Select pick, store read-back; dialog-table rows via BindingPath, Drag/Drop actions, batched mutant script; QUnit filter + fresh-server driver for writing mutants; MessageBox.warning state None (use title), toast/no-request checks; searchOpenDialogs scopes to dialogs only; in-frame debug dump on first fail
- [FE macros journey](fe_macros_journey.md) — macro→mdc→`_content` rows (template trap), FE action-dialog ids `fe::APD_::`, value lists, mandatory block, macro `threshold` dropped at 1.136 (count via getLength), page-object verbs; object-page FieldGroup field ids, side effects fire on leaving the field group; PV API `CustomColumn::<key>`, keep GroupBy/SortOrder; probe FE runtime contract live (Single→None, `selectedContext`, FPM onInit model); narrow frame hides popin cells (width 2400); log PATCH $batch

## Financial Planner

- [Shared formatDate time-zone shift](modules/financial-planner/shared_formatter_timezone.md) — date-only ISO renders a day early on this host; test with a local timestamp
- [CSV import journey seed](modules/financial-planner/csv_import_journey_seed.md) — no cards outside gitignored db/seed: POST them via AdminService in the journey; Amex/Scotia CSV shapes; never save

## Project Tracker

- [Project View UI5 leg](modules/project-tracker/project_view_ui5_leg.md) — gate on 4105, clean exit; formatter contract is DESIGN_SYSTEM §9/§10; dialog writes are service methods again, focus/narrative FE invokeAction (UI5-DIALOGS); binding-timeline controller harness; journey seed focus emptied; focus empty state keyed on changedAt; data/constants is unit-only (dead exports cut); status formatter shared with chain; actor label from Actor.kind_code; journey seed is extendable (TestRun added); e2e harness absent; QUnit `filter=` for read-only journey mutants; dialog-FUT ordering over one shared store; hand-back journey flake, ~10 min per failing journey mutant
