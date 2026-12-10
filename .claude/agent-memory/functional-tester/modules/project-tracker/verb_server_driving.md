---
name: verb-server-driving
description: How to boot, seed and probe Project Tracker's MCP verb server on a scratch Postgres database from a functional test run
metadata:
  type: reference
---

## Database and roles

- Project Tracker's `.env` (`CDS_REQUIRES_DB_CREDENTIALS_PASSWORD`) is the `project_tracker` role's
  password; the same variable in the process env (from `~/.claude/settings.json`) is the `postgres`
  superuser's. Source the module `.env` (`set -a; . ./.env; set +a`) before connecting as the module role.
- `project_tracker` was granted `CREATEDB` on 2026-11-03 so scratch `ft_*` databases need no superuser.
- Tables are `com_lifeos_projecttracker_task` etc.; Subtask has no `startedat` column (only Task).

## Booting and connecting

- Fixed 2026-11-03: shipped `node --import tsx mcp/server.ts` (cwd = module, env `PROJECT_TRACKER_ACTOR`,
  `CDS_REQUIRES_DB_CREDENTIALS_DATABASE`) now boots on Postgres; no launcher workaround needed. (Before that
  fix every verb was 500 `verb.internal.failure`.) Boot takes ~8s.
- Use `StdioClientTransport({command:"node",args:["--import","tsx","mcp/server.ts"],cwd,env,stderr:"pipe"})`,
  one client per actor.
- Unknown actor still allowed on read verbs; `connect("")` -> `verb.identity.missing`.

## Seeding

- With in-process cds: a tsx script importing `file:///.../mcp/server.ts` and calling `TrackerMcpServer.startRuntime(cds)`
  gives an in-process cds on the scratch DB; insert Area/Engagement/Workspace/Initiative via `INSERT.into
  ("com.lifeos.projecttracker.X")` and the Milestone via `TrackerService.Milestones` (materialises the chain).
  Stage states are then set by plain SQL UPDATE on `..._task`.
- Without in-process cds (works 2026-11-03): SQL-insert Area/Engagement/Workspace only (managed cols createdat/createdby/
  modifiedat/modifiedby required), then `plan_sprint` makes Initiative+Milestones+Tasks (8 tasks/story if shipsUi false, 9 if true).
- Workspace/Area/Engagement are not seeded and no verb creates them; create via in-process
  `srv.run(INSERT.into("TrackerService.Workspaces"))` (needs `cds.model` set). `createdDone` is a virtual
  on `TrackerService.Milestones` only - reachable only through the service, not any verb.
- Two workspaces seeded => `project_view()` with no arg is 400 `verb.workspace.ambiguous`; pass `workspace`.

## Envelopes and refusals

- Failure envelopes carry `code` (`verb.stage.blocked`) and `rule` (`wfl.stage.predecessorOpen`); `wfl.stage.humanOnly`
  is in `code`, no `rule`. Milestone status: `project_view` -> `view.initiatives[].milestones[].status`.
- Zod-schema refusals (empty `stories`, negative counts, bad enum severity/FRICEW type, bad `executedAt`) never reach a verb:
  result is `isError:true` with non-JSON text `MCP error -32602: Input validation error...`, so no `status`/`code` and no
  `verb.value.notInCodeList` key (§5 row says 400 + that key; spec/impl gap). Parse defensively.
- Task story mode TestRun has `initiative_id` null by design (BR-20a).

## Migration (SPEC-03) driving

- No verb/OData surface: drive `npm run migrate-financial-planner` (env `CDS_REQUIRES_DB_CREDENTIALS_DATABASE`=scratch,
  exit 0/1, failure printed as `Migration failed: <i18n key>`). For per-step fixtures write a tsx driver that boots
  `cds.load("*")`/`serve("all")` like the script and calls `new MigrationService(tracker).<loadHierarchy|seedRegisters|reconcile>()`.
- Columns: task/subtask `step_code` (not stepcode); defect has no story column; `references` needs quoting in SQL.
- `seedRegisters` has no already-seeded guard: a 2nd call duplicated 34 rows (27+5+1+1).
- Milestone `position` unique per initiative is a DB index (SQL dup probe is refused by Postgres).

## Probing

- Task/Subtask timestamps are second-precision, Activity.occurredAt is ms: sleep >1s between steps when testing
  "startedAt = reopen time".
- Library edits (driver/kind) are SQL on `..._methodologystep`; do last and restore. Frozen-chain probes work as raw
  SQL UPDATE on `..._methodologystep` (kind_code/position/requireshuman) then a verb call; restore from a pre-edit snapshot.

## SPEC-04 run facts (2026-11-05)

- Fastest full fixture: scratch DB + `npx cds deploy` + `npm run migrate-financial-planner` (env DB override) gives CNV-001 (8 tasks) and ENH-001 (0 tasks) exactly as the FUT preconditions; `plan_sprint` adds W1-S4 (stories id/type(Report|Enhancement|Workflow..)/description/shipsUi). Task status codes are `notStarted|inProgress|complete` (OData/verbs return codes, not labels).
- HTTP server for OData/UI: `PORT=.. npx cds serve --port 4177` (log line shows scratch DB), anonymous; app at `/project-view/webapp/index.html`; ProjectView via `ProjectView?$expand=taskQueue,recentCompletions`. Queue table pages 10 at a time: DOM `.click()` on the grow trigger does nothing, use `registry` Table `_oGrowingDelegate.requestNewPage()`.
- Sprint-build subtasks are 7 (incl. Conditional `smoke`); `handoff` is blocked until `smoke` is completed.
- Probes that caught defects: `TaskQueueItems/$count` -> 500 (after-READ handler reads `.tier` of undefined); UI formatters (`formatStatusText/KindText/TierText`) throw `source.getModel is not a function` so Status/Kind cells render empty.

## SPEC-05 run facts (2026-11-06)

- Health `now` seam is NOT reachable over HTTP (`WorkspaceHealthService` passes `new Date()`). To drive a clock advance without back-dating: start a second read-only server on the same scratch DB with `NODE_OPTIONS="--require <abs>/clock.cjs"` (a `Date` subclass adding 8d to no-arg `new Date()`/`Date.now()`); diff max(modifiedat)/activity count before/after to prove no write. Worked (stall line "8 days, over the 7-day threshold").
- Fixture (b) "CNV-002 run, CNV-003 not": tsx driver booting `cds.load("*")`+`serve("all")` then `new MigrationService(tracker).loadHierarchy()` only; `seedRegisters()+reconcile()` later in the same DB reaches the day-one state. Gate tile empty state = all `gate*` fields null.
- Actions: `POST /service/trackerSvcs/Workspaces(ID)/TrackerService.saveFocus|addNarrativeEntry`, `Initiatives(ID)/TrackerService.complete`; warning is in the `sap-messages` response header (curl -i). Unknown Workspace/Initiative ID -> 500 raw FK / `tracker.handler.failed` (no 404).
- Defect IDs are UUIDs; verbs: actor `claude` is unknown (use `implementer`), a failing step does not stop verb.mjs's list. Keep FUT-011/012/013/014 on a separate DB from the CNV-001-consuming health FUTs (both need CNV-001 untouched).
- Browser behind proxy: FP server `env -u CDS_REQUIRES_DB_CREDENTIALS_PASSWORD -u ..._DATABASE cds-tsx serve` (dev profile = in-memory SQLite, never touches live FP DB); proxy `ONE_ORIGIN_PORT/PREFIX_PORT/DEFAULT_PORT`; page ids `...ProjectView--idCurrentFocusTextArea-inner`, `idSaveFocusButton`. Playwright MCP `filename` args land in the module root - avoid them.
- Round 2 (2026-11-09) harness that worked in ~60 calls: 6 scratch DBs (day-one / hierarchy-only / one per CNV-001-consuming FUT family), `drive.mjs` loop (start_stage -> complete_subtask over `step_code` of `subtasks[]` -> complete_stage; CNV-001 has 6 sprint-build subtasks and a Required `commit` task that also blocks Done). Health is exposed per node as `Initiatives/Milestones?$select=health`, reasons only on `ProjectView.healthReasons` (non-workspace nodes' empty reason lists are not observable over any surface).
- TRAP: `. env.sh` that `cd`s into the module makes later `echo > x.json` land in the module tree - always write scratch files by absolute `$S/` path (stray drive.mjs/c*.json had to be moved out). A verb 500 on first call = shell still exports the postgres password; source module `.env` in the same shell.
- Findings that recur as real behaviour: UI gate tile prints executedAt in browser-local TZ (2026-07-10T00:00Z shows "Jul 9" in America/Toronto); entity PATCH/POST on Workspaces/Initiatives/Activities bypasses FRM-001's Activity emission and BR-33 (no auth, entities writable); Complete Sprint dialog with both fields empty shows "Multiple errors occurred, see details below" with no details.

## SPEC-06 run facts (2026-12-08)

- OData actions need no auth: `POST /service/trackerSvcs/Workspaces(ID)/TrackerService.planSprint` and `Initiatives(ID)/TrackerService.addStory`; warning is in the `sap-messages` header. Each FUT that plans W1-S4 consumes the fixture: deploy+migrate once, stop the server, `create database X template <pristine>` clones (the scratch name must be clone-safe: no live connections on the template). Verb `plan_sprint` returns `warnings:[]` even with an open prior sprint (only the Form warns).
- Migration seeds full sprint names (`W1-S3 — Transaction Processing`), so FUT-015's "name W1-S3" is NOT a duplicate and the plan succeeds - probe with the full name.
- Form dialog: no drag/press_key MCP tools; reorder with synthetic `DragEvent`s (dragstart/dragenter/dragover/drop) on `getItems()[i].getDomRef()` with one `DataTransfer` - works. Type `Select` via click on `.sapMSlt` then `li[id^="__item"][role="option"]`. A `fireChange` shortcut leaves a stale live-duplicate ValueState; use `browser_type` (real input). Dialog ids `idNameInput`, `idBranchInput`, `idTargetsSelect`, `idRowsTable-N-cellK`, `idSaveSprintPlanningButton`; a Warning MessageBox blocks all clicks until `.sapMMessageDialog` OK.

## SPEC-07 run facts (2026-12-08)

- Stale shell password: `set -a; . ./.env; set +a` before every pg/server/verb command (fixed 500 timeouts). One pristine scratch DB (`cds deploy` + migrate) then `create database X template pristine` clones (suffix digits keep the `^ft_spec_07_\d+$` guard) = one DB per fixture-consuming FUT; clones need no live connections on the template.
- Page driving without the shared MCP browser: own `chromium.launch()` via `createRequire(module/package.json)("playwright")`, then `sap.ui.require("sap/ui/core/Element").registry` -> `idStoriesChainSelect`, `idTasksChainTable`, `idDefectsTable`, `idDecisionsList`, `idActivitiesList`; deep link `index.html#/?story=ws/ID` (goto about:blank first). Expandable Panel content of a collapsed row is in the DOM but hidden (innerText excludes it); `setExpanded(true)` + 800ms to read it.
- `srv.sh start|stop <suffix>` pattern: kill by `netstat -ano | grep :4005` PID + `taskkill //PID n //F //T`, restart `npx cds serve --port 4005` with `CDS_REQUIRES_DB_CREDENTIALS_DATABASE` set; log line `database: '<name>'` proves the scratch DB.
- Verb `project_view` shape: `view.initiatives[].milestones[].chain[]` (step_code, stepPosition, subtasks[]); subtasks there DO carry `driver`. Verb `plan_sprint` always returns `nextAction:null`. record_test_run needs the stage started first (409 wfl.testrun.stageNotStarted).

## SPEC-13 / macros-only page run facts (2026-12-09)

- Page actions are now bound to `ProjectView(ID)` (`.../TrackerService.saveFocus|addNarrativeEntry|planSprint`, defaults `ProjectView(ID)/TrackerService.planSprintDefaults()`); `complete`/`addStory` on `Initiatives(ID)`. `startServer.mjs serve --port N` + DB env works for the UI; pristine `cds deploy`+migrate then `create database X template pristine` clones (stop servers first).
- Drive generated FE dialogs: open via `registry.filter(id endsWith "idPlanSprintButton")[0].firePress()` and RETURN 0 from evaluate (returning the control hangs Playwright). Fields `[id$='APD_::<param>-inner-inner']`: `fill(v)`+Tab works for fixed-value dropdowns/Yes-No; popup items cannot be clicked by text (blocklayer + stale clones). OK `[id$='TrackerService.<action>::Action::Ok']`. Dropdown list: click `-inner-vhi` then read `.sapMPopup-CTX li`.
- `complete` shows its open-work warning as a message dialog and the page refresh happens only AFTER the dialog is dismissed. Table row reads: `getRowBinding().requestContexts(0,60)` loads from server (can mask a stale DOM) - cross-check with header text "Open Task Queue (n)".
