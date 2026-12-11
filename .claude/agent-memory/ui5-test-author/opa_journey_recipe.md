---
name: opa-journey-recipe
description: How to write a plain-OPA5 journey that passes the shared lint/tsc, launches through the shell, and how to prove it red without touching the tree (Playwright page.route mutation)
metadata:
  type: reference
---

Measured 2026-11-04 on FP `connection-manager/webapp/test/integration/` (first OPA5 journey in the repo).

- **Prove a red without editing source:** a scratchpad Node script using root `node_modules/playwright` (1.56.1)
  `page.route("**/<served path>")` → `route.fetch()` → `body.split(from).join(to)` → `route.fulfill`, then open the
  Test Starter page and wait for `#qunit-testresult .failed`. Works for transpiled+instrumented `.js`
  (`_selectedConnection = context;` survives istanbul), view `.xml`, and `/service/<svc>/$metadata*` (drop a LineItem).
  Print "pattern not found" so a silent miss is visible. **A journey that writes dirties the scratch server's in-memory
  store:** order reds so ones failing *before* the write run first (a failed waitFor aborts the rest of the test), and
  restart the server for the next. `powershell Stop-Process -Id <pid from netstat :port LISTEN>` on your own scratch
  server is allowed (PT 2026-11-06); never on 4004/4005 or another run's gate.
- **A DateTime "date of this save" assertion:** take `floor(Date.now()/1000)*1000` in the opaTest body (it runs before
  the queued press) and match the bound raw ISO `>=` it — DateTime is second-precision, same host clock.
- **Lint vs OPA idioms:** `Given/When/Then` params fail `naming-convention` → `given/when/then` (`_when` if unused;
  `_When` trims to `When` and still fails). Page-object methods need a verb (`iPressX`, `pressX` fail; `runX`, `checkX`
  pass). A `success:` key in a waitFor literal is an objectLiteralMethod → build the selector, then assign
  `wait.success = fn` (helper in `support/opaWaitFor.ts`).
- **Types:** `PageObjectDefinition` has no `arrangements` → launch with `given.iStartMyAppInAFrame({source, autoWait,
  timeout})` and tear down with `then.iTeardownMyAppFrame()`. `new Ancestor(x)` needs `as unknown as Matcher`.
- **Shell launch:** source `/index.html#/<NAV_CONFIG hash>` deep-links through the shell. Iframe coverage IS collected
  (CM `Component.ts` went to 100% from the journey).
- **FPM ids are FE-generated** (`<app>::<target>--idConnectionsTable-content::CustomAction::addConnection`): find by
  `viewName` + `controlType` + text/header matcher + `Ancestor(table)`. Pass `enabled: false` for a `requiresSelection`
  action. `visible="false"` on an mdc Column still leaves it in `getColumns()` — a header/LineItem mutation is the real red.
- **Dialog fragments a controller loads** (PT project-view 2026-11-08): find by fragment `id` + the page's `viewName`
  (view-prefixed). A closed `sap.m.Dialog` keeps its instance: assert closed with `visible: false` + a matcher
  `isOpen() === false`. Pick a `Select` item: Press the Select, then in its success waitFor `controlType:
  "sap.ui.core.Item"`, `searchOpenDialogs: true`, matchers `[Ancestor(select), Properties({key})]` (both need
  `as unknown as Matcher`). A write no section renders: in a waitFor matcher, latch one
  `control.getModel().bindList(path, undefined, undefined, [Filter]).requestContexts()` into a closure and poll it.
  All three proven red by fragment/constant page.route mutations.
- **Rows of a dialog table bound to a JSON model** (PT planning dialog 2026-12-08): find a cell by `controlType` +
  `searchOpenDialogs: true` + `new BindingPath({ modelName, path: "/rows/<i>" })` + an id-`includes(templateId)` fn
  matcher (clones carry the template id). **`sap/ui/test/actions/Drag` then `Drop` on two `ColumnListItem`s fires a
  `DragDropInfo` `drop`** (UI5 1.136) — proven red by deleting the fragment's `drop=` via page.route. A MessageBox:
  `sap.m.Dialog` with `getType() === "Message"`, then Press a `sap.m.Button` with `Ancestor(dialog)`. Page-object
  verbs: `acknowledgeX` fails `naming-convention`, `closeX` passes.
- **Batch every mutant in one Playwright script** (one context per mutant, `[name, glob, from, to, suite]` table, print
  `#qunit-testresult` + failing `li.fail strong`): 10 unit+journey reds in ~2 min on one scratch server; put the
  writing journey's mutant last. Instrumented `.js` keeps `else { cov_x().b[n][1]++; }` — append to it to inject an else.
- **`MessageBox.warning` reads `getState() === "None"` at 1.136.16** (PT UI5-DIALOGS 2026-12-10, probed): find the box
  via `sap/m/InstanceManager.getOpenDialogs()` + `getType() === "Message"`, tell Warning by `getTitle()` ("Warning").
  A `MessageToast` is no control: read `document.querySelectorAll(".sapMMessageToast")` text in a `check`. "Nothing
  was sent": count `performance.getEntriesByType("resource")` names containing `$batch` before Save, compare after.
- **A QUnit substring filter drops the component-start test** (`&filter=dialogs` → every dialog test times out at 60 s
  with no app). Only `!writes`-style negation keeps the start test. Killing `node run.mjs` inside a bash `for` loop
  leaves the loop running the next mutant — kill the loop's shell, or both runs share one output file.
- **Writing mutants need one fresh server each; filter the rest** (PT UI5-MACROS 2026-12-09): QUnit `&filter=!writes`
  (negation) runs every read-only mutant on one server. A regex filter `/a|b/` ran all 17 tests here, so run writing
  mutants unfiltered: a bash driver starts `serve.js` on a spare port, waits for "server listening" in its log, runs one
  mutant, `Stop-Process`es it, loops (~2 min each). **Wait for `/[1-9]\d* tests completed/` in `#qunit-testresult`,
  not for `.failed`** — a slow start shows "0 tests completed" first and the run reports nothing, "pattern not found".
  Mutate `$metadata` (route predicate `pathname.endsWith("$metadata")`, LF, no CR) to drop a SideEffects `<String>in/x`,
  a `ParameterDefaultValue`, a `DefaultValuesFunction` or a param's `FieldControl` Mandatory; `$batch` responses too.
- **Macros-only FE pages — reading what FE builds** (PT project-view 2026-12-09, UI5 1.136.16): see
  [fe_macros_journey.md](fe_macros_journey.md) — macro → mdc table → `_content` rows, action-dialog ids, value lists,
  mandatory block, row counts past the growing threshold.
- **`searchOpenDialogs: true` searches open dialogs only** — a page button behind it times out ("cannot be pressed");
  keep `runPageButton`/`runDialogButton` apart. An invisible control inside an open dialog is not found even with
  `visible: false`: read it off the found dialog (`findAggregatedObjects`). An object-literal `success:`/`matchers:`
  arrow trips `naming-convention` — wrap a lone matcher in `[...]`, attach `success` in a helper.
- **Debug a red journey inside its frame** (FP 2026-12-11): the scratch runner polls `#qunit-tests > li` every 3 s,
  prints each finished test, stops on the first fail (`FAILFAST`), then `page.frames().find(f => f.url().includes(
  "index.html")).evaluate(script)` dumps open dialogs, popin state, bindings. Found an error dialog blocking the page.
- **Port 4104 is shared by parallel authors:** a concurrent `test:ui5` hits EADDRINUSE and the runner reuses the
  other run's server, so another tree's in-progress spec can red your run. Read the per-suite table, not the exit code.
