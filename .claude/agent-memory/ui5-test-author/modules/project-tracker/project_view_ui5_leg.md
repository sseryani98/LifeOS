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
- **Bound actions sit on `Workspaces` / `Initiatives`, never `ProjectView`** (no write path), so `ProjectViewService`
  write methods address them by absolute path from the page row's IDs. Fake: `test/support/operationFakes.ts`.
- **The `[journey]` seed's Workspace `currentFocus` is now empty** (emptied 2026-11-06 for the Current Focus journey,
  which saves over it as the run's last test). The in-memory store is shared by every journey in a run and by every run
  on one scratch server: a journey that writes goes last, and a red proof that writes needs a fresh server.
- **Section 2's empty-state text is keyed on `currentFocusChangedAt`, not `currentFocus`** (`ProjectView.view.xml`
  `idNoFocusSetYetText`); a seed with a focus but no `focusChange` Activity shows the text *and* "No focus set yet".
- **`test/data/constants.ts` already holds two loose top-level arrays** (`QUEUE_COLUMNS`, `COMPLETIONS_COLUMNS`), so
  any third loose const fails `lint:grouped-constants` — add new fixtures as `as const` objects (2026-12-08).
- **Controller planning handlers were the coverage hole (2026-12-08, 45% -> 100%).** Stub
  `DialogManager.prototype.readModel` to return a JSONModel and layer on `buildWriteHarness`
  (`support/planningControllerFakes.ts`).
