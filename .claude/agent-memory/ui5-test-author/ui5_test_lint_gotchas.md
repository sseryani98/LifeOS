---
name: ui5-test-lint-gotchas
description: Which shared linters, tsconfig settings and runtime limits bite UI5 test files under app/**/test/, and the cheap legitimate dodges
metadata:
  type: reference
---

Measured 2026-11-04 on Financial Planner `app/transactions/webapp/test/` (the first UI5 test tree in the repo);
updated the same day when Sprint 2 story 1 landed the `app/**/test/**` ESLint block and the gate.

- **QUnit runtime is 2.3.2** (UI5 1.136.16, `qunit: { version: 2 }`; `"edge"` also maps to 2). **No `assert.rejects`**
  (added in 2.5), yet `tsc` accepts it, because `@sapui5/types` resolves to 1.150 with `@types/qunit` 2.5.4. Three
  smoke-run tests type-checked and then failed in the browser. Assert a rejection as
  `const outcome = await promise.then(() => "resolved", () => "rejected"); assert.strictEqual(outcome, "rejected");`
  Same trap for **`assert.true`/`assert.false`** (added in 2.11): use `assert.strictEqual(x, true)`.
- **`assert.true`/`assert.false` do not exist either** (added in QUnit 2.11); `tsc` accepts them. Use `assert.ok`/`strictEqual`.
- **`lint:ui-helpers` (was `lint:messaging`) scans test trees too for banned imports** — its dialog/shim patterns are source-only, and its import regex matches `import type` as well. To stub MessageToast or
  MessageBox, take the loaded module with a sync probe: `sap.ui.require("sap/m/MessageBox") as MessageBoxShape` (shape in
  `support/types.ts`). It is loaded because `Messaging` imports it. Example: `Shared/app/test/support/sharedFakes.ts`.
- **Navigation stubs:** patch `History.getInstance().getPreviousHash` and `window.history.go` as own properties, and
  restore with `Reflect.deleteProperty`. A real `history.go(-1)` would navigate the test page away.
- **Mutating source for a red with `perl -pi`:** the sources are CRLF, so a pattern ending in `\n` silently misses.
  Use `\r?\n`, and check `git diff` shows the mutation before the run.
  **Git Bash `sed -i` rewrites a CRLF file as LF even when nothing matches** (FP `connection-manager/.../data/constants.ts`,
  2026-12-10; `file` went from "CRLF" to plain ASCII). Edit with Edit or a Python `newline=''` script, then check `file`.
  **The reverse bites too: Python `open(p,'w')` on Windows writes CRLF** into an LF file (PT `project-view` test
  `data/constants.ts`, `ProjectView.qunit.ts`, 2026-12-10). Never compare against `git show HEAD:<path>`: under autocrlf
  blobs are LF and checkouts CRLF (FP worktree `lifeos-fp`). Compare against an untouched sibling's `file -b`, and confirm `git diff --stat` is small.
  Fix an LF'd file in place: `python -c` reading bytes, `.replace(b'\r\n',b'\n').replace(b'\n',b'\r\n')`.
  **`npx prettier --write <test folder>` rewrites EOL on every untouched file and reformats `*.qunit.html`** (FP
  `connection-manager/webapp/test`, 2026-12-10: five files of pure churn). Pass only the files you edited.
- **`lint:frontend-constants` flags any SCREAMING_SNAKE object/array const inside a `*.qunit.ts`**, even a fake. Move
  data to `data/constants.ts`. Name a local fake object in camelCase.
- **ESLint `app/**/test/**` block** (FP D-334): class-only, `no-magic-numbers`, `jsdoc/require-jsdoc` and
  `max-lines-per-function` are off; the `function` keyword ban stays. Top-level `QUnit.module`/`test` and module consts are fine.
- **Layout is linted** (`lint:test-structure`): `testsuite.qunit.ts` at the tree root only; `*.qunit.ts` under `unit/` or
  `integration/`; every other `.ts` under `data/`, `support/` or `integration/pages/`. A stray helper at the root fails.
- **`lint:test-data` scans every `*.qunit.ts`** (not `testsuite.qunit.ts`): each `QUnit.test`/`opaTest` needs a leading
  `/** why */`, and no raw UUID or weight-≥5 literal outside an assertion (`deepEqual`/`strictEqual`/`propEqual` count as assertions).
- **`lint:frontend-controller-shape` scans every `.ts` directly in any `ext/` folder** — a test mirror at
  `test/unit/ext/X.qunit.ts` fails it. Put unit tests flat in `test/unit/`.
- **`lint:frontend-constants` scans `app/**/test/`** — SCREAMING_SNAKE maps must sit in `test/data/constants.ts`, even inside `test/data/` (a `PARSED_FILE_RESULT` map in `data/rows.ts` failed). A fixture
  built from factories cannot move there without an import cycle — make it a `buildXxx()` function in the factory file.
- **Async controller handlers (`void this._x()`)**: settle with `setTimeout(0)`; a `FileReader` load lands later than one
  tick — poll (`waitUntil`). Row-press events: `{ getSource: () => ({ getBindingContext: () => uiModel.createBindingContext("/rows/0") }) }`
  gives a real Context synchronously (FP `csv-import-wizard/.../support/wizardFakes.ts`). Native drop: `new DataTransfer()` +
  `items.add(new File(...))` + `new DragEvent("drop", { dataTransfer, cancelable: true })` works in the headless runner.
- **`lint:domain-types` scans `app/**/test/`** — fake-shape interfaces go in `test/support/types.ts`.
- **`@typescript-eslint/naming-convention`** flags `{ beforeEach: …, afterEach: … }` hook objects (method-name verb
  list). Use nested modules: `QUnit.module("X", hooks => { hooks.beforeEach(…); QUnit.test(…) })`.
  The same rule rejects fake API names that are not verb-first (`invoke` on a V4 operation fake, `settleX`): build the
  literal without it and assign `operation.invoke = () => …` afterwards (FP `transactions/.../support/odataModelFakes.ts`).
  `requestObject`, `execute` and `suggest…` fail it too. **Check a host-fixed source method name against the verb
  regex** (`Standards (Technical + Linting)/eslint.config.mjs`, `methodVerbRegex`) before writing tests to it — D-028's
  `suggestRecurringSplit` failed and was renamed `findRecurringSplitSuggestion` mid-task; the rule is rename, not extend.
  `discard` is not a verb either (FP FRM-003 brief `discardImport` → `deleteImport`). `complete` is not a listed verb either: a service method wrapping bound action `complete` is `submitInitiativeCompletion`
  (PT project-view, 2026-11-06). Name the method in the red, not after the implementer trips on it.
- **Never `prettier --write` the test tree, not even your own edited files** — the committed specs are not
  guaranteed Prettier-clean, so a write reformats lines you did not author.
  `npm run lint` does not run Prettier; leave formatting by hand.
- **QUnit globals:** `/// <reference types="qunit" />` atop each `*.qunit.ts` (ruled per file, FP D-334 — the app
  `tsconfig.json` keeps `types: ["@sapui5/types"]` so production source cannot see them).
- **No `@types/sinon`**, and `sap/ui/thirdparty/sinon` is untyped. Stub by patching the collaborator's `prototype`
  and restoring in `afterEach` — works because plain classes keep methods on the prototype.
- **Running it:** `npm run test:ui5` from the module (spawns its own `cds-serve` on port 4104; ~15 s). Manual run:
  serve with `PORT=<free> npx cds-serve` and open
  `/<mountPath>/test/Test.qunit.html?testsuite=test-resources/<ns/path>/testsuite.qunit&test=unit/unitTests`.
  A manual run is reported as manual. A port-4004 server may already be Sandro's — never kill it.
  **The gate can hang after it finishes** (FP 2026-11-04, test-quality run with parallel authors): runner logs
  `Terminating start command` / `ERROR: The process "NNNN" not found`, `cds-serve` stays on 4104, npm never exits;
  `taskkill` is refused by the permission classifier. Never pipe it through `tail` (you see nothing until exit) —
  read `report-ui5/output.txt` (summary table) and `report-ui5/job.js` (per-test `result`) instead. `report-ui5/` is
  shared: check the run timestamp in `output.txt` before claiming it is yours.
- **Parallel authors collide on the gate** (test-quality run, 2026-11-04): every `npm run test:ui5` binds 4104 and writes
  `report-ui5/`, so a concurrent run fails `EADDRINUSE` or `BROWSER FAILED ... stderr.txt ENOENT` — not your tests. Never
  kill the other run. Isolated run: background `PORT=<free> CDS_PLUGIN_UI5_MODULES='{"<app>":{"configFile":"ui5-test.yaml"},"shared":{...}}' node ../node_modules/@sap/cds/bin/serve.js`
  from the module, then a scratch-dir `ui5-test-runner.json` (`url`, `browser: "$/playwright.js"`, `ci`, `reportDir`)
  and `node <root>/node_modules/ui5-test-runner/index.js --no-npm-install` with that dir as cwd. Report it as manual.
  **Parallel authors (test-quality workflow) share port 4104 and the tree**: your run gets `EADDRINUSE`, then tests the
  other run's server, and its exit code reflects their in-flight reds — read the per-suite table, not the exit. Never
  mutate tree source then; prove reds by running scratch copies of the class (type imports stripped) under `tsx` with the fakes' logic.
- **Red for a class that does not exist yet** (PT SPEC-06, 2026-12-08): a static import of a missing module kills the
  whole `unit/unitTests` entry (it imports every spec), so existing tests vanish too. Load the new class per test with
  async `sap.ui.require([mod], ok, err)` behind a cached promise in `support/` (`import type` for the class; Babel
  strips it) — each test then fails by name with "X did not load". PT `project-view/.../support/sprintPlanningFakes.ts`.
  `naming-convention` rejects `const Form = await load()`; write `new (await load())(args)`. **Delete the loader and
  import statically once the class exists**: after green the controller imports it, so the isolation is gone and the
  loader's re-declared types drift.
- **Prove a red-phase spec is satisfiable and discriminating without touching the tree**: shim `globalThis.QUnit`
  (module/test collectors) and `sap.ui.require` in a scratch `run.ts`, map the app namespace to a scratch copy via a
  scratch `tsconfig.json` `paths`, and run the *real* `*.qunit.ts` under `tsx --tsconfig` against a scratch correct
  implementation, then one env-switched mutant per rule. Works when the spec's imports are pure TS (data, support,
  type-only); a spec importing `sap/*` or a controller needs a trimmed copy.
  **Simpler for any spec (PT SPEC-07, 2026-12-08): page.route on a scratch server** — `route.fulfill` a hand-written
  `sap.ui.define` module for the missing class, and splice new formatter methods into the served transpiled
  `formatter.js` at `return __exports;` (`Object.assign(__exports, {...})`; constants are in scope). Correct impl →
  suite 104/104, then one mutant per rule. Write output to a file, ≤7 mutants per run: one 15-mutant run piped
  through `tail` was killed at 600 s with nothing printed. Recipe: `opa_journey_recipe.md` first bullet.
  **For a whole controller/service, write the scratch impl in TS and transpile it** (PT UI5-MACROS, 2026-12-09):
  `@babel/core` `transformSync` with root `babel-preset-transform-ui5` + `@babel/preset-typescript` gives the same AMD
  the server emits, comments kept, so `// MUTANT_X` markers are text-replace anchors. Match routes with a predicate
  (`url => url.pathname.endsWith("/" + file)`); a `new RegExp` in a heredoc lost its escapes.
- **Mutant runner args: never split from/to on `=>`** (FP FRM-003, 2026-12-11) — arrow functions in the anchor split
  wrong, the served module failed to parse, and QUnit never completed (looked like a hang, 120 s). Use
  `label|file|from|to` lines, a 30 s wait, and log `pageerror` so a load failure is never read as a kill.
- **A controller rebuilt with its view has no QUnit red** (FP FRM-003 FPM rework): `lint:control-ids` derives ids
  from the view's text, so a pre-view spec would dictate ids the linter may reject. Red the `model/` classes, delete the
  obsolete controller spec and its fakes (a locked fake typed on deleted model types breaks `tsc`), report it owed.
- **The returned `testFiles` are hash-locked against the implementer.** When a story deletes or annotation-replaces
  logic, leave untouched the spec whose survivors are the implementer's call (PT `formatter.qunit.ts`), and put new
  fakes in new support files rather than in one that spec imports. Delete tests of classes the brief names as deleted.
  **An annotations-plus-deletions story has no QUnit red** (FP FRM-010, 2026-12-10): the red phase is the test-side
  deletion only (spec, its entry import, its fakes/data), and the orphaned source just reads 0% while the overall
  row stays green (`formatter.ts` 0%, all files 98.56/96.96) — so report `confirmedFailing: false`, never a red.
- **Prove a backfill red** by mutating a copy kept in the scratchpad, never `/tmp` (Git Bash `/tmp` ≠ the scratchpad
  path); restore and re-run green before returning.
- **`lint:tracking-ids` bans decision/defect ids (`D-014`), `§` and SPEC/BR/FUT ids in every `app/**/test` file, JSDoc
  included** — state the rule in prose ("Deep-link restore: …") and put the ID traces in the report.
- **`lint:grouped-constants` counts `data/constants.ts` too** — ≥3 loose scalar consts fail; group them in one `as const` object.
- **Controller unit harness** (FP shell `App.qunit.ts`, 2026-11-04): `new App(undefined as unknown as string)` (a string
  name triggers the legacy registry lookup; an FE `PageController` subclass constructs the same way), then `Object.assign` `getView`/`getOwnerComponent`; assign `byId` by member
  assignment (`naming-convention` rejects a `byId` object-literal key, inside `Object.assign(view, { byId })` too —
  write `(view as Record<string, unknown>).byId = …`). Stub static `HashChanger.getInstance` to capture
  listeners. A never-rendered `ComponentContainer` never loads its app — drive it with `container.fireComponentCreated({component})`.
  `Component.create({ name, manifest: true })` boots a whole UIComponent fine under the Test Starter. `.call()` is banned
  (`no-restricted-syntax`); call `Proto.prototype.method()` when the method ignores `this`.
- **FE `PageController` subclass `onInit`** (FP `connection-manager/.../support/connectionFakes.ts`): the *instance's*
  `onInit` is chained with FE controller-extension hooks (`InternalRouting.onInit` → `getAppComponent` → "reading 'isA'"
  on a fake view). Stub `PageController.prototype.onInit` (what `super.onInit()` reaches), then
  `Object.assign(controller, { onInit: MyCtrl.prototype.onInit }); controller.onInit()`. Other handlers run fine as-is.
- **`this`-bound formatter without `.call()`:** `Object.assign(fakeControl, { fmt: formatter.fmt }).fmt(value)`.
- **A red QUnit test shows no diff in the gate** (FP shell, 2026-11-04): `test:ui5` prints the failing test name then
  `undefined`, and `report-ui5/` keeps no assertion detail. To quote actual vs expected for a sourceBug, open the
  Test Starter page by hand (a manual run) or reason it from the source; do not hunt the report folder.
- **Bound-operation fake that cannot hang** (PT `project-view/.../support/operationFakes.ts`): settle one shared promise,
  so `resolveInvoke()` called before the service reaches `invoke()` still applies. ~~Count `requestSideEffects`,
  `refresh` and `model.refresh` as one counter~~ — **wrong once the page names its paths** (PT test-quality review
  2026-12-09, F8): the shared counter let an emptied or swapped side-effects list pass. Record `requestSideEffects`'
  argument apart (`sideEffectCalls`), keep the counter for hand refreshes, and deepEqual the paths against a literal
  copy in `data/` — an oracle imported from the source constant moves with the mutant.
- **Message-model fakes must report on landing** (PT UI5-DIALOGS, 2026-12-10): add the write's warnings to
  `sap/ui/core/Messaging` inside the fake `invoke()`'s resolution, not at `resolveInvoke()` — else a service that clears
  warnings *before* the write passes. A "shown inline" assertion with no pinned model path: collect every string in the
  dialog model's data and look for the refusal text (`collectTexts`, PT `support/planningControllerFakes.ts`).
  Whole-suite proof recipe (scratch server without `ui5-test.yaml`, anchors still one line (below); one mutant per page
  load, ~3 s each): one `run.cjs` that `page.route`-fulfils every Babel-transpiled scratch module (service, controller,
  new class, formatter) and takes `file:from=>to` mutant args; a bash loop over a `label|spec` file killed 22/22.
- **page.route mutant anchors: one line only, instrumented or not** (PT 2026-12-09, re-measured 2026-12-10): a
  multi-line anchor matched the curl'd copy but missed in the browser ("pattern not found") — on a plain scratch
  server with no `ui5-test.yaml` too (`} catch {\n  this.messaging.showError(...)` in `CustomDialogFlow.js`). Rewrite
  as one line (`} catch {` → `} catch (e) { throw e;` removes a catch). Have the runner print misses: no silent green.
- **Multi-line edit scripts: Write a `.py` to the scratchpad, never a Bash heredoc** (2026-11-08): a heredoc'd Python
  with long TS/template-literal text died `unexpected EOF while looking for matching '`, and `"\n"` in one came out
  as a real newline inside a TS string literal (tsc TS1002). Preserve each file's CRLF/LF when replacing.
  **`node -e "…"` is no safer** (2026-12-09): escaped backticks with `${…}` inside it ran as bash command
  substitution, blanking two template-literal messages in the page object (ESLint "Argument expression expected").
