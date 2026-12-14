# Test Strategy

**Document ID:** TST-001
**Version:** 1.7
**Date:** 2026-12-10
**Status:** Approved

---

## 1. Change History

| Date       | Author          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-13 | Claude          | `/refresh-docs`: Frontend row and §-frontend annotation record `UI5-DIALOGS` `6d58520` (ten unit spec files, 170 tests, 23 journeys). |
| 2026-12-10 | Claude          | `/refresh-docs`: `SPEC-14` and `SPEC-15` Status Draft → Approved; §3's frontend row: `SPEC-07` committed `ee1de25`, app rebuilt by `UI5-MACROS` `2322d10`. |
| 2026-12-10 | Claude          | **v1.7 — amended for `UI5-DIALOGS` ([SPEC-15](specs/SPEC-15-CUSTOM-DIALOGS-RESTORED.md), D-297).** §14: SPEC-15 joins with **8** FUTs (5 Browser, 2 OData, 1 Script) and 21 BRs. `SPEC-06` FUT-012 is un-retired as its Browser FUT and FUT-009 returns to OData (D-277's split), so `SPEC-06` carries 15 FUTs (13 OData, 1 Protocol, 1 Browser). The contract is **211** FUTs across **436** rules; script 74, verb 60, OData 45, protocol 4, browser 21, one-time 7 (§2, §14, §14.1, §14.2, §14.3). `SPEC-15` is Draft. |
| 2026-12-10 | Claude          | **v1.6 — amended for `UI5-CARVEOUTS` ([SPEC-14](specs/SPEC-14-BANNED-CONTROL-CARVE-OUTS.md), D-295, D-296).** §14: SPEC-14 joins with **13** FUTs, all Script, and 12 BRs. The contract is **202** FUTs across **415** rules; script **73**, now ahead of verb's 60 (§2, §14, §14.1, §14.2). `SPEC-14` is Draft. |
| 2026-12-09 | Claude          | Refresh after the UI5-MACROS build: facts trued against the tree. §7 sort-order row (registers ordered by CDS rank columns + `PresentationVariant`, D-285); §12 and §17.1 spec-file count 59 → 65; §15 UI5 leg 5 unit spec files (56 tests), 4 journey modules, 18 journeys; §17.1 linter block 24 → 25. |
| 2026-12-09 | Claude          | **v1.5 — amended for `UI5-MACROS` ([SPEC-13](specs/SPEC-13-MACROS-ONLY-PROJECT-VIEW.md), D-290), on Sandro's delegation.** §14: SPEC-13 joins with **7** FUTs (1 Script, 6 Browser) and 33 BRs. `SPEC-04` gains FUT-017 (OData) and `SPEC-07` gains FUT-019 (OData). `SPEC-06` retires FUT-012 (Browser), and its FUT-009 moves OData → Browser. The contract is **189** FUTs across **403** business rules. Totals: verb 60, script 60, OData 42, protocol 4, browser 16, one-time 7. The "one `$expand` GET per read" notes are superseded by D-284. |
| 2026-12-09 | Claude          | `/refresh-docs` after SPEC-07: spec-file count 48 → 59; `SPEC-07` added to the UI5 leg's built-by line; §7.2's sort-order row re-cited to BR-13, BR-22, BR-25, BR-26; §17's enforcement counts reconciled with §17.1 (6 `lint:*` plus `coverageThreshold` = 7). |
| 2026-11-05 | Claude          | `/refresh-docs` during SPEC-04: the UI5 leg and `app/project-view/` exist; journeys boot the `[journey]` profile; spec-file count 48; controller-shape linter committed. |
| 2026-11-04 | Sandro & Claude | **v1.4 — amended at the UI5-testing Test Strategy run (D-257 … D-263). D-195 is reversed:** UI5 is a build gate. §15 rewritten; §2, §3, §5, §11, §12, §13, §14.3, §16, §17, §18, §19, §21 amended for the UI5 unit, UI5 journey and E2E tiers. **Every gate-mechanics statement is provisional** until Sprint 2 story 1 closes UI5-pack R1. No FUT count, Jest threshold or Jest tier changes. Status → **Draft**, pending Sandro's re-approval.                                                                                          |
| 2026-11-04 | Sandro          | **Status → Approved.** UI5-testing amendment approved by Sandro; gate mechanics stay provisional until Sprint 2 story 1 closes R1.                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-11-04 | Sandro & Claude | **Gate mechanics executed** in Financial Planner by Sprint 2 story 1 (FP D-331 … D-334): UI5-pack R1 and R9 closed. §3.1, §11, §13, §15, §16.4, §17 and §19.1 restate what was measured. This module's own leg still lands with its first `app/` source. |
| 2026-11-04 | Claude          | `/refresh-docs` after SPEC-03 build: §12 and §17.1's "empty tree" claims annotated — the tree holds 42 spec files; §17.1's linter block 21 → 22 and the coverage-numbers row is Live; §12's `script/` tier names its three current specs; the Twenty-linters note marked resolved. No rule changed.                                                                                                                                                                                                                                       |
| 2026-11-02 | Sandro & Claude | **v1.3 — amended at `SPEC-02`'s build (D-244, D-246).** §14: `SPEC-02` gains BR-37, so the contract is **181** FUTs across **370** business rules — `SPEC-02` now carries 19 FUTs and 37 rules. §9: `Milestone.storyId` is unique in **Workspace**, not Initiative (D-246). Status stays **Approved**.                                                                                                                                                                                                                                    |
| 2026-11-02 | Sandro & Claude | **v1.2 — amended at `SPEC-02`'s build (D-239, D-242).** §10: the twelve code lists are seeded at `CNV-001`, not `CNV-002`, and `SPEC-02` FUT-019 joins the migration reconciliation as cover for a seed defect. §11.1: the Methodology and Code lists seed sets come from the `db/data/` CSVs, never a fixture copy. §2, §14: `SPEC-02` FUT-019 is classified **Verb (A)** (Sandro), so the contract is **181** FUTs (verb **60**) across **369** business rules — `SPEC-02` now carries 19 FUTs and 36 rules. Status stays **Approved**. |
| 2026-08-15 | Sandro & Claude | **v1.1 — amended at the Project Planning stage.** §17.2's linter candidate is **answered rather than left open**: no new linter, and the `setupFiles` lever gets an in-module guard in story `SPEC-01`'s definition of done instead (BP-001 §11, D-208). No threshold, tier, folder or count changes.                                                                                                                                                                                                                                     |
| 2026-08-15 | Sandro          | **Status → Approved.** All twelve Phase 5 coverage checks met; the approval gate at step 0 of Phase 6 was answered before the stage closed — the **third** stage running, after `DM-001` and `TS-001`.                                                                                                                                                                                                                                                                                                                                    |
| 2026-08-15 | Sandro & Claude | Initial creation from the Test Strategy stage. Settles the **4** questions the design documents defer here by name across **2** files. Records D-186 through D-197. **The harness question is EXECUTED** — `cds.test` **can** load a TypeScript service implementation, reversing the exemplar's stated belief. Classifies all **180** Functional Unit Tests onto tiers.                                                                                                                                                                  |

**The document ID is `TST-001`, not `TS-002`.** `TS-001` is this module's **Tech Stack**
([TECH_STACK.md](TECH_STACK.md)). Financial Planner numbers its Test Strategy `TS-003`; that is that
module's sequence and not this one's.

---

## 2. Summary

| Area                   | Standard                                                                                                                                                                                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Runner**             | Jest + ts-jest, declared at the repo root. One `jest.config.ts` per module                                                                                                                                                                                            |
| **Harness loading**    | **`cds.test` loads the `.ts` service impl** — one `setupFiles` entry setting `CDS_TYPESCRIPT` (D-187). Measured; the exemplar believes it cannot                                                                                                                      |
| **The failure mode**   | Omitting the lever is a **silent pass**, not an error — the handler never registers and the test asserts CAP's generic CRUD instead (D-187)                                                                                                                           |
| **Tiers**              | **4** under Jest — Unit, Integration (**two** entry points), Protocol, Script (D-188) — plus **UI5 unit** and **UI5 journey** under `ui5-test-runner` (D-257), **E2E** under Playwright at the sprint boundary (D-262), `/functional-test`, and one-time verification |
| **The write path**     | The eleven verbs test as **plain functions** over the served service. Only the **transport** needs the MCP SDK (D-189)                                                                                                                                                |
| **Assertable surface** | **4** constraints assert as contract, **6** must be exercised as logic, **1** is unassertable under the test profile (D-190)                                                                                                                                          |
| **Test profile**       | in-memory SQLite (TS-001 §10). Blind spot: `assert_integrity: 'DB'`'s `23503` and Postgres types (D-191)                                                                                                                                                              |
| **Test data**          | Inherited wholesale — factories + named constants in `data/`, never inline (D-192)                                                                                                                                                                                    |
| **File structure**     | Inherited wholesale — `{unit\|integration}/{module}/{data,support,tests}` + `test/shared/` (D-192)                                                                                                                                                                    |
| **Coverage**           | Numbers **inherited**, layers **re-mapped**: Validators 100/100, Services + verbs + scripts 90/85, Overall 85/80, Facades excluded (D-193)                                                                                                                            |
| **Utilities**          | **None** — this module encrypts nothing and schedules nothing, so the exemplar's 100/100 Utilities band has no target here (D-193)                                                                                                                                    |
| **UI5 coverage**       | **A separate gate, never merged with Jest.** Overall `app/**` 85/80; the shared-util 100/100 band has **no target here** — this module owns no `app/shared/` (D-260)                                                                                                  |
| **FUT contract**       | All **211** FUTs classified: **74** script, **60** verb, **45** OData, **21** browser, **7** one-time, **4** protocol (D-194, D-290, D-295, D-297). Each of the **21** browser FUTs also gets a journey when SQLite-observable, else an E2E spec (D-261)                                   |
| **Frontend**           | **A gated in-repo suite — D-195 reversed (D-257).** QUnit on every logic class, plus **one** contract journey on the FPM page (D-259), launched directly, never through Financial Planner's shell (D-258). Built with `SPEC-04`: `app/project-view/` (committed `3599f6d`, extended by `SPEC-05`, `SPEC-06` and `SPEC-07` — `SPEC-07` committed `ee1de25`; rebuilt by `UI5-MACROS` `2322d10`; its two custom dialogs restored by `UI5-DIALOGS` `6d58520`)                             |
| **Gate mechanics**     | **Executed** in Financial Planner (FP D-331); this module adopts them when its leg lands (landed with `SPEC-04`: `test:ui5`). Silent-pass mode: coverage not instrumented → suites **pass** at zero coverage (§15.5)                                                                                                                     |
| **Recording a run**    | Destination **and** transition. The `posttest` hook **cannot record a failing run**, so both gate sites call it explicitly (D-196)                                                                                                                                    |
| **Enforcement**        | **6** live `lint:*` scripts plus Jest's `coverageThreshold` (**7** enforced rules, §17.1). Coverage mapping, tier boundaries, the FUT contract, the lever and the whole UI5 test tree are enforced by **nothing** (§17)                                                                              |
| **Deliverable**        | The document only. **No test, no script, no config** — `test/` stays empty until Build (D-186). The v1.4 amendment adds none either: `app/` is empty (D-257)                                                                                                          |
| **Amendments caused**  | **12** — v1.0: 5 applied in-session, 1 raised. v1.4: **4** applied in-session by the host, **2** raised and owed (§18)                                                                                                                                                |
| **Risks**              | **None assigned** at v1.0 (D-197). v1.4: UI5-pack **R1** and **R9** closed by Sprint 2 story 1 (FP D-331, D-332); **R3**, **R4**, **R8** resolved by ruling, **R2** sidestepped, R5 to R7 settled or owned (§19.1)                                                                    |
| **Open items**         | **None.** All five closed at Data Model; `PSV-001` §8 carries no sixth row (§20)                                                                                                                                                                                      |

---

## 3. Test Tooling & Configuration

### 3.1 The runner

| Tool           | Where declared              | Purpose                                                                    |
| -------------- | --------------------------- | -------------------------------------------------------------------------- |
| **Jest**       | root `package.json` (`^29`) | Runner, assertions, mocking                                                |
| **ts-jest**    | root `package.json` (`^29`) | Transforms `.ts` — including files CAP `require`s at runtime (§4)          |
| **`cds.test`** | `@sap/cds` **9.8.4**        | Boots the CAP server in-process with SQLite and hands back a bound `axios` |

All three are **repo-root** declarations, not this module's — the root `CLAUDE.md` forbids a module
declaring shared tooling. A `jest.config.ts` is module-local; the runner behind it is not.

**The UI5 and E2E tooling (D-257, D-262), installed at the root by Sprint 2 story 1 (FP D-331).**

| Tool                              | Version / state, measured 2026-11-04                                                                                                      | Purpose                                                                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`ui5-test-runner`** (community) | **5.14.2**, pinned. v6 needs Node ≥ 24.11.1; repo runs **v22.19.0**, which 5.14.2 runs on                                                 | Runs QUnit and OPA5 headless, remote mode against a runner-spawned `cds-serve`                                                                   |
| **`playwright`**                  | **1.56.1**, pinned                                                                                                                        | The headless Chromium `ui5-test-runner` drives. `--no-npm-install` (UI5-pack R6) stops the runner fetching it, so story 1 installs it explicitly |
| **`ui5-tooling-transpile`**       | **3.14.0**, pinned (FP D-332: ≤3.13.1 instruments nothing under `cds-plugin-ui5`); `babel-plugin-istanbul` 6.1.1 present                | Its `coverage` option instruments the `.ts` sources — the UI5 coverage source                                                                    |
| **`nyc`**                         | **18.0.0**, pinned                                                                                                                        | Threshold check on the UI5 report: the runner's global flags plus `runUi5Gate.ts --row` per folder (FP D-331)                                    |
| **`@playwright/test`**            | **held** — installed with the first E2E spec                                                                                              | The E2E tier's runner (§15.6)                                                                                                                    |

Every runner invocation carries `--no-npm-install --coverage-report-dir coverage-ui5 --report-dir
report-ui5` (UI5-pack R5, R6), so it never deletes Jest's `coverage/` and never installs at run time.
`@ui5/middleware-code-coverage` is rejected (needs UI5 CLI v5 and UI5 1.136.25; the repo has CLI
4.0.59 and runtime 1.136.16), and Karma is rejected (archived 2025-12-12). Evidence:
`Standards (Documents)/research/` — `qunit-unit-tests.md`, `opa5-journeys.md`, `gate-integration.md`.

**`@sap/cds` 9.8.4 is load-bearing here specifically.** 9.9.x `await`s `cds.plugins` inside
`bin/serve.js`, a dynamic import Jest's CJS VM rejects without `--experimental-vm-modules`, which
red-lines **every** `cds.test` suite in the repo (D-34). **This stage does not raise the pin and
nothing here may raise it as a side effect.**

### 3.2 `jest.config.ts` — the settings, each with its reason

Written by the first test story (D-186); this table is the specification.

| Setting                      | Value                                                                                       | Why                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `preset`                     | `ts-jest`                                                                                   | Inherited                                                                                                                   |
| `testEnvironment`            | `node`                                                                                      | No DOM — ~~§15 rules out an in-repo frontend suite~~ the UI5 suite runs in a browser under its own runner (§15), never Jest |
| `roots`                      | `['<rootDir>/test']`                                                                        | Inherited                                                                                                                   |
| `testMatch`                  | `['**/*.test.ts']`                                                                          | Inherited                                                                                                                   |
| **`setupFiles`**             | **`['<rootDir>/test/setEnv.ts']`**                                                          | **The harness lever — §4. Not optional, and its absence is silent**                                                         |
| `testTimeout`                | `30000`                                                                                     | `cds.test` cold starts exceed Jest's 5s default under coverage                                                              |
| `moduleNameMapper`           | `{ '^(\\.{1,2}/.*)\\.js$': '$1' }`                                                          | **Load-bearing.** `module: Node16` makes TS source import a sibling as `./x.js`                                             |
| `coverageDirectory`          | `coverage/`                                                                                 | Inherited                                                                                                                   |
| `coveragePathIgnorePatterns` | `['/node_modules/', '/@cds-models/', '/gen/', 'Facade\\.ts$', 'mcp/server\\.ts$', '/app/']` | §13.2                                                                                                                       |
| `coverageThreshold`          | §13.1                                                                                       | Jest enforces the numbers at run time                                                                                       |

The last two rows of the middle block are the ones the exemplar's own document omits: its §3.3 table
lists neither `testTimeout` nor `moduleNameMapper`, both of which are present in
`Financial Planner/jest.config.ts` and both of which this module needs (§18).

> **Amended 2026-08-16 at `S-00`, by D-215, having run it.** Two corrections, both measured against
> the installed Jest rather than reasoned about.
>
> 1. **`coverageThreshold` lands one band at a time.** Jest classifies a threshold group only when a
>    **covered file matches it**; a group matching none is a hard error — `Jest: Coverage data for
<group> was not found.` — not a skip. So §13.1's four bands cannot all land while
>    `srv/modules/`, `mcp/verbs/` and `scripts/` are empty. `S-00` ships the **global** band; each
>    per-layer band lands with the story that creates the first file under its folder.
> 2. **`coveragePathIgnorePatterns` gains `/test/`.** Jest drops the specs but not their `data/` and
>    `support/` siblings, and a builder's timeout and error paths are not the subject of any coverage
>    claim. Measured at `S-00`: with the harness counted, global branch coverage was **66.66%**
>    against an 80% floor.

### 3.3 The `test` script — specified, not added (D-186)

```json
{
  "test": "jest --json --outputFile=coverage/test-results.json --coverage",
  "record-test-run": "tsx scripts/recordTestRun.ts"
}
```

**Neither is added by this stage**, and the reason is measured rather than assumed. The root
`npm test` is `npm run test --workspaces --if-present`, so an **absent** script is skipped while a
present one runs. Measured this session on the installed Jest:

| Invocation                    | Exit code |
| ----------------------------- | --------- |
| `jest` with no matching tests | **1**     |
| `jest --passWithNoTests`      | **0**     |

So a `test` script added today is safe **only** with `--passWithNoTests`, and what it would then buy
is a green gate over zero tests — the same meaningless green this module's
[CLAUDE.md](../CLAUDE.md) §Status already warns about for `cds build`. It is added **with the first
test**, without the flag, so an empty run is loud. The measurement is recorded here so nobody has to
rediscover it under pressure.

**There is no `posttest` script** — §16 explains why, and it is not an omission. _Annotated 2026-12-08:_ `posttest` now exists and runs only the UI5 gate (D-267); recording a run is still the explicit call below.

**The two scripts land in different stories — amended 2026-08-16 by D-213.** `test` lands at `S-00`,
with that story's one script-tier test, exactly as ruled. **`record-test-run` lands at `SPEC-09`**,
alongside the `scripts/recordTestRun.ts` it points at: declaring it earlier is a script that fails
with a module-resolution error for eight stories, and `BP-001` §10 already has the gate consuming it
"from `SPEC-09` onward". The block above stays the specification for both.

---

## 4. Harness & Implementation Loading (D-187)

[CLAUDE.md](../CLAUDE.md) §Loading a TypeScript Service Implementation states in terms that "**the
`cds.test` path is not settled: it belongs to Test Strategy (stage 11)**", and
[TS-001](TECH_STACK.md) §7.2 hands it here by name. This section is that ruling, and it **reverses
the belief the exemplar's own test suite carries in a comment**.

### 4.1 What was measured

A scratch CAP 9.8.4 project outside every module, deleted after the run: one `.cds` service, one
`.ts` implementation importing a sibling as `./types.js`, a `tsconfig.json` at `cds.root`, `module:
Node16`, and a `jest.config.js` with the `ts-jest` preset. The implementation carried an `on` handler,
a **`before CREATE` cross-field guard** — the exact shape D-171 pushed three of this module's
constraints into — and an `after READ` mutation. **Same tree, one variable: whether
`process.env.CDS_TYPESCRIPT` was set before `@sap/cds/lib/srv/factory.js` was first required.**

| Check                                               | Without the lever                           | With `setupFiles`                      |
| --------------------------------------------------- | ------------------------------------------- | -------------------------------------- |
| `GET /service/probe/ping()`                         | **501** — `Service "…" has no handler`      | **200** — `typescript-impl-loaded`     |
| CAP's own boot log                                  | the generic `app-service.js` fallback       | `impl: 'srv/probe-service.ts'`         |
| `before CREATE` cross-field guard on an invalid row | **not fired — the invalid row was written** | **409**, carrying its named key        |
| `after READ` mutation visible on the response       | **not applied**                             | applied                                |
| Jest result                                         | 3 failed, 1 passed                          | **4 passed**                           |
| `--coverage` over the `.ts` impl                    | not instrumented                            | **100% statements / branches / lines** |

**The cause is one line in the installed runtime.** `@sap/cds/lib/srv/factory.js:46`:

```js
const exts = process.env.CDS_TYPESCRIPT
  ? [".ts", ".js", ".mjs"]
  : [".js", ".mjs"];
```

It is a **module-load-time constant**, so the variable must be set before that file is first
required — which is exactly what a Jest `setupFiles` entry does and what a `beforeAll` cannot.

**No `tsx` loader is needed.** D-33 established two independent levers for a plain Node process;
under Jest the second one is already supplied, because CAP's `require` of the implementation goes
through Jest's module registry and ts-jest transforms it. The `moduleNameMapper` in §3.2 is what
resolves the `./types.js` specifier `module: Node16` produces. Both halves were exercised.

### 4.2 The ruling

| Where                   | Ruling                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **The lever's home**    | **`jest.config.ts` → `setupFiles: ['<rootDir>/test/setEnv.ts']`**, one line: `process.env.CDS_TYPESCRIPT = "true"` |
| **Not** per test file   | A per-file line works — measured, it also returns 200 — and is **forbidden**, for the reason below                 |
| **What may assume it**  | Every tier that boots `cds.test` (§5)                                                                              |
| **What sets it itself** | `mcp/server.ts` and `scripts/recordTestRun.ts`, which are not under Jest — TS-001 §7.2, unchanged                  |

### 4.3 Why the lever is a config entry and not a convention

**Because forgetting it produces a passing test.** The `ping()` case failed loudly with a 501. The
`before CREATE` case did not: the guard never registered, CAP wrote the invalid row, and the request
returned success. A suite that asserted "CAP accepts the row" would have been **green**, and a suite
asserting a business rule would have been red for a reason that looks like a bug in the rule.

That is the whole argument for §17's honesty: nothing mechanically checks this lever. A `setupFiles`
entry is one place a reviewer can look; a first line in each of N spec files is N places to forget.

### 4.4 What this changes upstream

`Financial Planner`'s integration suites carry the comment "**cds.test cannot load the TypeScript
service impl**" (`Financial Planner/test/integration/transaction/support/transaction.ts:144-145`) and
work around it by constructing and registering the production Facade by hand. **That workaround is
sound and this document does not ask that module to change it** — it is a mid-sprint runtime change in
another module. It is recorded because the belief, not the workaround, is what would have propagated
here: this module inherits the workaround **nowhere**, and its integration tier registers nothing by
hand.

---

## 5. Test Boundaries (D-188)

**Four tiers run under Jest. ~~Two destinations are not Jest at all~~ — since v1.4, two UI5 tiers run
under `ui5-test-runner`, one E2E tier under Playwright, and two destinations are not tests in the
repo at all. Saying so is the point of the table** — a FUT with no tier is a FUT nobody writes. The
UI5 and E2E rows are rulings (D-257, D-262); how the gate runs them is §15.5, measured in Financial Planner.

| Tier                    | Runner                                                                 | Boots                                                             | Database                          | May assert                                                                                                                     | May **not**                                                                                                                            |
| ----------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Unit**                | Jest                                                                   | nothing                                                           | **none — mocked**                 | One class, one method. Pure logic: resolver ordering, health banding, mapping, validation                                      | Touch a database, boot a service, or assert an OData shape                                                                             |
| **Integration**         | Jest + `cds.test`                                                      | `TrackerService` + the model                                      | SQLite `:memory:`                 | Handlers, constraints, projections — through **either** entry point in §7                                                      | Assert anything whose mechanism is Postgres (§10)                                                                                      |
| **Protocol**            | Jest + MCP SDK in-memory pair                                          | `mcp/server.ts`                                                   | SQLite `:memory:`                 | The tool list, JSON-RPC framing, the stdout guard, the `zod` input boundary                                                    | Re-assert verb behaviour the integration tier already proves                                                                           |
| **Script**              | Jest                                                                   | a Node entry point, or none                                       | varies                            | A script's observable effect: files written, exit codes, denials, rows recorded                                                | Assume a CAP server it did not start                                                                                                   |
| **UI5 unit**            | QUnit 2 via `ui5-test-runner` 5.14.2                                   | UI5 in a headless browser, no backend                             | **none** — OData mocked or absent | One logic class: a `model/{App}Service.ts` intent method against a stubbed model, an ext logic class, a custom control (§15.2) | Boot `cds-serve`; assert FE/UI5 framework behaviour; render a whole app                                                                |
| **UI5 journey**         | OPA5 — a plain OPA5 page object for the FPM page — via the same runner | `cds-serve`, `[journey]` profile, seeded from `db/data/` + the page's `test/data/journey` CSVs | SQLite `:memory:`                 | The page's annotation contract and extensions as rendered; SQLite-observable browser FUTs (§14.3)                              | FE generic behaviour; anything whose mechanism is Postgres; cross-module routing                                                       |
| **E2E**                 | Playwright (`@playwright/test`)                                        | Postgres + both modules' CAP processes + `serveOneOrigin.mjs`     | Postgres                          | Postgres-dependent and cross-module browser FUTs; the shell → this module's route                                              | Run per story; count in coverage; gate `npm test`                                                                                      |
| _Browser_               | **`/functional-test`** — a stage, not a tier in `npm test`             | the real servers behind the proxy                                 | throwaway Postgres                | ~~What is on screen (§15)~~ The story's FUTs, plus exploratory probing (§15)                                                   | Be counted in coverage, or gate `npm test`; ~~be the only browser assertion~~ be the only regression net — since D-261 it no longer is |
| _One-time verification_ | **a person, once**                                                     | —                                                                 | —                                 | That a cutover step happened (§14.3)                                                                                           | Be a re-runnable test at all                                                                                                           |

### 5.1 Boundary rules

| Rule                                                                                           | Rationale                                                                                                                            |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Never test CAP's generic CRUD, draft machinery, or `@readonly` enforcement**                 | Inherited verbatim from the shared standards. §4 makes it a live hazard rather than a slogan: without the lever that is all you test |
| Unit tests never touch a database                                                              | Inherited                                                                                                                            |
| Integration tests use SQLite, not Postgres                                                     | TS-001 §10 rules the `test` profile. The cost is §10, not a footnote                                                                 |
| **Every tier that boots `cds.test` inherits `setupFiles`; no spec file sets the lever itself** | §4.3                                                                                                                                 |
| The protocol tier asserts transport only                                                       | Its fixtures are JSON-RPC frames, not domain data. A verb rule asserted twice drifts in one of the two places                        |
| **No external API is mocked, because there is none**                                           | This module has no HTTP client, no scraper and no scheduler (TS-001 §6.1). A stated "none", not an omission                          |
| A FUT lands at the **outermost** tier that can observe it                                      | §14.1                                                                                                                                |

---

## 6. Unit Test Standards

Inherited from the shared standards, re-mapped to this module's layers. **Unit tests are driven by
business rules and the coverage targets, not by FUTs** (§14.1).

| Layer                   | What to test                                                      | What to mock                                                                   | Test file                     |
| ----------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------- |
| **Validator**           | Every rule, positive and negative. 100% (§13)                     | Nothing. `req` is a plain object with an `error()` spy                         | `{domain}Validator.test.ts`   |
| **Service**             | Business logic, orchestration, computed values, state transitions | CQL, DataService, other Services. **Validator is not mocked** — real, for free | `{domain}Service.test.ts`     |
| **DataService**         | Query construction where it is conditional                        | `cds.ql` builders                                                              | `{domain}DataService.test.ts` |
| **Mapper**              | Every shape translation, both directions                          | Nothing — static, no dependencies                                              | `{domain}Mapper.test.ts`      |
| **Verb** (`mcp/verbs/`) | Input shaping, the guard precedence order, the response envelope  | The connected service                                                          | `{verb}.test.ts`              |
| **Facade**              | **Not unit tested.** Zero logic by design, `lint:facades`         | —                                                                              | —                             |

### 6.1 The engines that carry the weight

Three enhancement objects hold this module's densest logic and are the highest-value unit tests in it:

| Object      | Logic                                                                         | Spec         |
| ----------- | ----------------------------------------------------------------------------- | ------------ |
| **ENH-001** | Chain instantiation — which steps materialise for which `shipsUi` predicate   | SPEC-02 §3.2 |
| **ENH-002** | Next-action resolution — three tiers, then Initiative then Milestone position | SPEC-04 §3.1 |
| **ENH-003** | Calculated health — severity banding and worst-child-wins roll-up             | SPEC-05 §3.1 |

**No `Utilities` row exists, and that is a ruling.** The exemplar's 100/100 Utilities band covers
encryption, date-time and currency helpers. **This module encrypts nothing and schedules nothing**
([CLAUDE.md](../CLAUDE.md) §Architecture), and has no currency. If a utility appears later it takes
the Validator band; today the band has no target and §13 says so rather than leaving the row blank.

### 6.2 Private methods

Tested directly via bracket notation — `service["_resolveNextAction"](workspace)` — under the test
file's existing ESLint overrides (`dot-notation` off in `test/**/*.test.ts`). Inherited unchanged.

---

## 7. Integration Test Standards

**One tier, two entry points.** Both boot the same harness; they differ only in how the code under
test is reached. Keeping them one tier keeps one setup pattern and one seeding story.

### 7.1 Entry point A — the service function (the verb path)

The module's **entire write path** is eleven MCP verbs, and its transport is stdio with no port
(TS-001 §4, process 2). An HTTP request cannot reach them. **Measured this session:** a verb-shaped
async function — `await cds.connect.to(name)`, then `srv.tx({ user }, tx => tx.run(…))` — reaches the
real handlers inside a suite that `cds.test` has booted, with **no transport, no port and no MCP
SDK**. Both paths were exercised: the happy path wrote, and a handler rejection returned through the
verb's own envelope carrying its named key.

That is exactly SPEC-01 BR-06 and BR-07's mechanism (`srv.tx({ user })`, the calling agent's identity
reaching `createdBy`), so the tier tests the contract the spec states rather than a proxy for it.

```typescript
const cds = require("@sap/cds");
cds.test(__dirname + "/../../..", "--in-memory");

// in a support/ helper, never in the spec:
export async function completeStageAs(actor: string, story: string, step: string) { … }
```

### 7.2 Entry point B — OData over HTTP

For the read path and the two Forms: `ProjectView`, `TaskQueueItem`, and the shared create-handler on
`Initiative` / `Milestone` / `Workspace` (TS-001 §5).

| Shape                   | Example                                                               | Covers                                             |
| ----------------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| The one-call read       | `GET /service/trackerSvcs/ProjectView('financial-planner')?$expand=…` | DM-001 §11's navigation properties, SPEC-01 BR-22a |
| Virtuals filled on read | `health`, the four `nextAction*`, the six `gate*` scalars             | DM-001 §11.1's `after READ` handler                |
| Sort order              | `$orderby` against `@lifeos.sortKey`                                  | D-164, SPEC-07 BR-13, BR-22, BR-25, BR-26 _(Annotated 2026-12-09: the registers are ordered by the CDS rank columns and each table's `PresentationVariant` `SortOrder` (D-285); `registerOrder.ts` is deleted. The chain levels by `$orderby=position`.)_ |
| Handler rejections      | `POST` an invalid Initiative, expect **409** and its key              | D-79's shared create-handler; SPEC-06              |
| Contract constraints    | `@assert.unique`, `@mandatory` — §9                                   | Documentation of what the model guarantees         |

### 7.3 Isolation and seeding

One test file per **domain**, not per CDS service — this module has one service (TS-001 §5), so
per-service would put every integration test in one file. Files share seed data through a
`support/seedXxx` builder and do not depend on execution order. Mutations either use unique
identifiers or set up and tear down around themselves.

**Every seeding query lives in a `support/` helper**, never in a spec — `lint:test-cql` enforces it.

---

## 8. The Protocol Tier

**Small, and separate, because four Functional Unit Tests cannot be reached any other way.**

`INT-001` exposes its verbs over MCP stdio. §7.1 tests what the verbs _do_; this tier tests what the
**server** does — the surface between a client and those functions.

| What it asserts                                             | Why no other tier can                                                                                  | FUT             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------- |
| The tool list is **exactly eleven**                         | The list exists only as the server's registered tools; a verb function knows nothing about it          | SPEC-01 FUT-001 |
| **stdout carries only JSON-RPC frames**                     | The failure is a log line landing inside the live frame stream, which only a real transport reproduces | SPEC-01 FUT-010 |
| An invalid FRICEW type is refused **at the boundary**       | `zod` rejects before the verb function is entered, so a direct call never exercises it                 | SPEC-01 FUT-014 |
| The amended `plan_sprint` signature carries both new inputs | It is a tool-schema assertion, not a behavioural one                                                   | SPEC-06 FUT-014 |

**Mechanism:** the MCP SDK's in-memory linked transport pair — a client and the server in one
process, no stdio pipe — driven from a Jest spec. **Amended 2026-08-16 at `SPEC-01`, having built it:
the stdout guard cannot use that pair.** A linked pair never touches a file descriptor, so the one
failure it exists to catch is invisible to it; that test spawns the server as a real child process,
drives a whole session over raw pipes and parses every line of captured stdout. The other three
tests use the pair as specified. `research/mcp-over-cap-in-process.md` §5 already ran
a real client against a real CAP service in one process and is graded `Verified`, so the shape is
proven; what this section adds is that it is a **tier with four named tests**, not a spike.

**The stdout guard is the one that earns the tier.** TS-001 §9.1 records the measurement: a single
`cds.log` line lands inside the JSON-RPC stream, the SDK's `ReadBuffer` reports a parse error **and
carries on**, so every call still completes. The corruption is invisible to any assertion that is not
reading the raw stream.

~~**The SDK is not installed yet**~~ — **installed at `SPEC-01`, 2026-08-16** (`1.30.0`), with `zod`
`4.4.3`. This tier's first tests landed in the same story.

---

## 9. The Assertable Surface (D-190)

What a test may assert **as contract** — the model guarantees it, and the test documents the
guarantee — versus what it must **exercise as logic**, because a handler does it. Derived from
[DM-001](DATA_MODEL.md) §9, whose classification was executed against PostgreSQL 17.6.

**This section exists because the shared standards were wrong about the framework twice**, and a test
written against a wrong standard passes while asserting nothing.

| Constraint                                                | Mechanism                           | Test as                | Where                  |
| --------------------------------------------------------- | ----------------------------------- | ---------------------- | ---------------------- |
| `Workspace.slug` unique                                   | `@assert.unique` — **entity level** | **Contract**           | Integration (B)        |
| `Initiative.position` unique in Workspace                 | `@assert.unique` — entity level     | **Contract**           | Integration (B)        |
| `Milestone.position` unique in Initiative                 | `@assert.unique` — entity level     | **Contract**           | Integration (B)        |
| `@mandatory` fields (`branch`, `executedAt`, `decidedAt`) | `@mandatory` → `ASSERT_MANDATORY`   | **Contract**           | Integration (B)        |
| `Initiative.mergeCommit` + `tag` when Complete            | **handler**                         | **Logic**              | Unit + Integration (B) |
| `Defect` has a Milestone **or** an Initiative             | **handler**                         | **Logic**              | Unit + Integration (A) |
| `TestRun` has a Task **or** an Initiative                 | **handler**                         | **Logic**              | Unit + Integration (A) |
| `Initiative.name` unique in Workspace                     | **handler** — 409, named key        | **Logic**              | Integration (B)        |
| `Milestone.storyId` unique in Workspace                   | **handler** — 409, named key        | **Logic**              | Integration (B)        |
| Guard precedence (SPEC-02's 14 rejections)                | **handler**                         | **Logic**              | Unit + Integration (A) |
| Code-list referential integrity                           | **`assert_integrity: 'DB'`**        | **Unassertable** — §10 | —                      |

**Four assert as contract, six are exercised as logic, one cannot be asserted at all.**

### 9.1 Two annotations a test must never assert

| Annotation                          | Status at `@sap/cds` 9.8.4                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Cross-field `@assert: (expr)`**   | **Does not exist** (D-171). Zero occurrences in the compiler; it silently fires nothing          |
| **`@assert.unique` at field level** | **Fires nothing** (D-172). Only the entity-level form works, and there is no `ASSERT_UNIQUE` key |

A test asserting either would be green over an unenforced constraint, which is the defect this
section exists to prevent. **`@assert.unique` violations surface as the driver's own unique-index
error, not a CAP key** — so the assertion is on the rejection and its status, never on a
`ASSERT_UNIQUE` code that does not exist.

**This amends a shared standard, not only this document.** The shared Test Rules — then in
`Financial Planner/CLAUDE.md`, now `Standards (Documents)/CODING_STANDARDS.md` §Test Rules — instructed every module to "DO test annotation-based constraints (`@assert.unique`,
`@mandatory`, `@assert.range`, **cross-field `@assert`**) as contract documentation". The last of
those four is a test of an annotation that does not exist. Corrected in-session (§18), on D-156's
precedent — it is a live agent instruction rather than documentation. Its CDS bullet was corrected at
the Data Model stage; **this second occurrence in the same file was missed then**, which is itself the
argument for grepping a file rather than fixing the hit you found.

---

## 10. The Test Profile's Blind Spot (D-191)

[TS-001](TECH_STACK.md) §10 rules the `test` profile onto in-memory SQLite while the dev loop runs on
Postgres, and states in terms that the cost "**is Test Strategy's to carry**". This section carries
it.

| Unassertable under SQLite                               | Because                                                  | What covers it instead                                                   |
| ------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------ |
| **`assert_integrity: 'DB'` rejecting an unseeded code** | The mechanism is a Postgres foreign key emitting `23503` | **Nothing automated.** `cds deploy` to Postgres in the migration story   |
| Postgres-specific type behaviour                        | The engines differ                                       | DM-001 §15 already avoids the divergence — `LargeString`, not `array of` |
| `DEFERRABLE INITIALLY DEFERRED` constraint timing       | A Postgres constraint mode                               | `INT-007`'s round-trip drill, SPEC-11 FUT-009 (§14.2)                    |
| A deploy refusing a narrower model, or a `not null` add | `cds deploy` against a populated Postgres schema (D-175) | `CNV-002`/`CNV-003` ordering, asserted by the migration stories          |

**One constraint has no automated cover anywhere, and saying so is the honest answer.** Code-list
referential integrity is real in the dev loop and in production and is invisible to every suite. The
alternative — running the integration tier against Postgres — was rejected because it makes every
suite depend on a running server, a role and a credential (TS-001 §8), which trades a named blind spot
for an unnamed flakiness.

**The blind spot is bounded by design.** D-166 made `Actor` a code list and DM-001's twelve code
lists are seeded at `CNV-001` (D-239); an unseeded code is therefore a **seed defect**, caught by
SPEC-02 FUT-019's full-list check and by the migration reconciliation (`CNV-004`, SPEC-03 FUT-012)
rather than by a unit of application logic. Those are the covering mechanisms.

---

## 11. Test Data Strategy (D-192)

**Inherited wholesale.** Nothing about this module's data argues for a different rule, and the three
linters that enforce it already run here.

| Rule                                             | Detail                                                                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Hybrid factories + named constants               | Factories keep data DRY; `UPPER_SNAKE_CASE` constants keep specs readable                      |
| **Nothing is constructed inline**                | Every payload and UUID is an imported constant from a `data/` folder. `lint:test-data`         |
| The only inline exception                        | A single field override when the test is _about_ that value; the base object is still imported |
| Builders live in `support/`, fixtures in `data/` | An exported object or array in `support/` is a violation. `lint:test-structure`                |
| **No CQL in a spec**                             | Every `SELECT`/`INSERT`/`UPDATE`/`DELETE` lives in a named `support/` helper. `lint:test-cql`  |
| One-line JSDoc per `it`                          | States the **why** — the rule protected — not the title restated. `lint:test-data`             |

**The UI5 and E2E tiers inherit the same rules, and nothing enforces them there yet (v1.4).** UI5
fixtures are named constants in `app/<app>/webapp/test/data/`, never inline in a `*.qunit.ts` or a
page object, and every test carries the one-line `/** why */` JSDoc. `lint:test-data` and
`lint:test-structure` scan `test/**` only, and `lint:test-data` reads only `*.test.ts`, so neither
sees `app/**/test/**` or a `*.e2e.ts`. Journeys use the same seed as the server they boot — the
`db/data/` CSVs — never a fixture copy (D-242). §17.2 lists the owed linter work.

### 11.1 The canonical test world

This module's canonical world is **the migrated Financial Planner workspace**, because the module
exists to hold it and `CNV-002`'s load is already specified row by row (SPEC-03 §3.1). Seeding it in
tests reuses a shape three Approved specs already fix, rather than inventing a parallel fiction:

| Seed set    | Contents                                                                 | Source                                                  |
| ----------- | ------------------------------------------------------------------------ | ------------------------------------------------------- |
| Hierarchy   | One Area → Engagement → Workspace `financial-planner`                    | SPEC-03 BR-01…                                          |
| Initiatives | Three — two Complete with their real git facts, one Active               | SPEC-03 §3.1                                            |
| Milestones  | Twelve, `shipsUi` set on all twelve, exactly one in Backlog with a chain | SPEC-03 FUT-002                                         |
| Methodology | Nine stages, seven subtasks                                              | `db/data/` CSVs (CNV-001), never a fixture copy (D-242) |
| Registers   | Defects, Decisions, Activity rows and one TestRun, counted by BR-30      | SPEC-03 §3.2                                            |
| Code lists  | All twelve, fully seeded (DM-001 §8)                                     | `db/data/` CSVs (CNV-001), never a fixture copy (D-242) |

**No sensitive-data rules are needed, and that is a stated "none".** This module holds sprint state.
It has no card numbers, no credentials and no encrypted fields — the exemplar's §7.3 has no analogue
here.

---

## 12. Test File Structure (D-192)

**Inherited wholesale**, and already enforced: `lint:test-structure` runs in this module's `lint`
block today and passes over the empty tree (measured this session — "Scanning 0 test file(s)", exit
0), which is D-36's missing-folder rule working as intended. _Annotated 2026-11-04:_ the tree is no
longer empty — it holds 65 spec files, and the linter still passes over them.

| Role folder | Holds                                                     | Rule                                                |
| ----------- | --------------------------------------------------------- | --------------------------------------------------- |
| `data/`     | Fixtures + factories — `UPPER_SNAKE_CASE`, plain objects  | Data lives here, nowhere else                       |
| `support/`  | Mocks, harness wiring, `seedXxx`, CQL helpers — functions | An exported fixture here is a violation             |
| `tests/`    | The `*.test.ts` specs — imports + arrange-act-assert      | A spec outside `tests/`/`scenarios/` is a violation |

**`{module}` mirrors `srv/modules/` and `mcp/verbs/`.** The destination tree:

```text
test/
  setEnv.ts                        ← the CDS_TYPESCRIPT lever (§4.2). Not a spec, not a fixture
  shared/
    data/                          Cross-cutting fixtures — the canonical world (§11.1)
    support/                       Cross-cutting builders + seeders
  unit/
    {domain}/{data,support,tests}/ Validators, Services, DataServices, Mappers
    verbs/{data,support,tests}/    The eleven verbs' own logic
  integration/
    {domain}/{data,support,tests}/ Entry point A and B (§7)
    scenarios/                     Multi-step FUT workflows
  protocol/{data,support,tests}/   §8 — the MCP transport
  script/{data,support,tests}/     §5 — recordTestRun, the hook, the linter, the exporter;
                                   today installMcpServer, serveOneOrigin and migrateFinancialPlanner
  e2e/
    {area}/{data,support,tests}/   §15.6 — *.e2e.ts, run at the sprint boundary (D-262)
app/
  {app}/webapp/test/               §15 — Test Starter layout, per app (D-263)
    unit/                          *.qunit.ts — logic classes
    integration/                   OPA5 journeys
      pages/                       Page objects, the FPM page's plain OPA5 one included
    data/                          UI5 fixtures (§11)
```

**v1.4 adds two trees, and both are linted.** `lint:test-structure` accepts a `*.e2e.ts` only under
`test/e2e/{area}/tests/`, and the `.e2e.ts` suffix keeps Jest's `**/*.test.ts` from collecting one
(D-262). Every app test tree is scanned too: `testsuite.qunit.ts` at its root, `*.qunit.ts` under
`unit/` or `integration/`, page objects under `integration/pages/`, fixtures in `data/` and builders
in `support/` (FP D-334). `lint:test-data` reaches `*.qunit.ts` and `*.e2e.ts`. **This module has no `app/shared/`
and no shell**, so it has no shared page objects: its page objects live in its own app's
`integration/pages/`.

**Two folders are new against the exemplar and neither breaks the linter's contract**, because
`lint:test-structure` keys on the `{data,support,tests}` split beneath a test-type folder, not on a
closed list of test types. `protocol/` and `script/` are test types this module has and that module
does not.

**`test/setEnv.ts` sits at the root of `test/`, not inside a role folder.** It is neither fixture, nor
builder, nor spec. ~~If `lint:test-structure` rejects it when the first test lands, the fix is the
linter's carve-out for a Jest setup file — a Standards change with a story behind it — not a worse
home for the lever.~~

**Discharged 2026-08-16 at `S-00`, by D-212.** It **did** reject it, measured rather than assumed, and
the carve-out was applied: a file directly at the root of `test/` whose basename is one of four
runner-lifecycle names (`setEnv.ts`, `globalSetup.ts`, `globalTeardown.ts`, `setupAfterEnv.ts`) is
exempt. Root only, and an allowlist rather than a blanket exemption, so the folder does not become a
drawer.

---

## 13. Coverage Targets (D-193)

**The numbers are inherited; the layer mapping is re-derived.** A target with no mapping to a folder
that exists is a number no gate can fairly enforce — and the exemplar demonstrates the failure mode.

### 13.1 Enforced thresholds

| Band                           | Line | Branch | This module's folders                                                      |
| ------------------------------ | ---- | ------ | -------------------------------------------------------------------------- |
| **Validators**                 | 100% | 100%   | `./srv/modules/**/*Validator.ts`                                           |
| **Services + verbs + scripts** | 90%  | 85%    | `./srv/modules/**/*Service.ts`, `./mcp/verbs/**/*.ts`, `./scripts/**/*.ts` |
| **Utilities**                  | 100% | 100%   | **None — this module has no utility layer** (§6.1)                         |
| **Overall**                    | 85%  | 80%    | Global                                                                     |

> **Landed 2026-08-16 at `SPEC-01`.** Three of the four bands are now live —
> `**/*Validator.ts` 100/100, `**/*Service.ts` 90/85 and `mcp/verbs/**` 90/85 — because that story
> creates the first file under each folder, which is what D-215 requires. **`./scripts/**/*.ts` is
> still absent**: `SPEC-01` puts one `.mjs` installer there and a `.ts` band over a folder with no
> covered `.ts` file is the hard error D-215 measured. It lands with `SPEC-09`. **Re-measured
> 2026-11-04 at `SPEC-03` (D-256):** `scripts/migrateFinancialPlanner.ts` is the first `.ts` there, but
> its tests spawn it as a child process, so Jest records no coverage for it and the band would still
> red the run. Its logic lives in `srv/modules/migration/` (100% lines), inside the Services band.

**Three mapping notes, each a consequence rather than a choice.**

1. **`*Service.ts` also matches `*DataService.ts`**, so DataServices carry 90/85. That is correct for
   this module — a DataService here is CQL the integration tier drives hard — and it is stated because
   it is a glob's side effect rather than a decision anyone made.
2. **`mcp/verbs/**` takes the Services band, not a new one.** The verbs are this module's largest logic
   surface and they are Services in everything but folder. Giving them their own number would be
   inventing a threshold this stage has no evidence base to set.
3. **Mappers take no dedicated band** and fall under Overall. The exemplar sets none either; a Mapper
   is pure and static and will run near 100 without a threshold demanding it.

**Integration and protocol tests count toward these numbers**, which is a change in kind rather than
degree: §4.1 measured the `.ts` implementation instrumented at 100% from OData calls alone. In the
exemplar, where the service entry point never loads, integration tests contribute far less.

#### The UI5 gate (v1.4, D-260)

**A separate gate with its own numbers, never merged with Jest's** — so UI5-pack R8's `nyc merge`
step is avoided by ruling, not solved. The overall row lives in the module's `ui5-test-runner.json`
(`coverageCheckLines`/`coverageCheckBranches`); a per-folder row is a `--row` on its `test:ui5` script
(FP D-331).

| Band                   | Line | Branch | This module's folders                                                                                           |
| ---------------------- | ---- | ------ | --------------------------------------------------------------------------------------------------------------- |
| **Shared UI5 helpers** | 100% | 100%   | **None — this module owns no `app/shared/`.** It consumes repo-root `Shared/app/` only (D-268), counted in Financial Planner's UI5 gate |
| **Overall `app/**`**   | 85%  | 80%    | `./app/{app}/webapp/**/*.ts` — the one FPM page (§15)                                                           |

QUnit and journeys both feed the number (same runner, same instrumentation). **The band lands with the
first story that creates a `.ts` under `app/`** — the page's build — never over an empty tree (§15.5), on
D-186's reasoning: a gate over zero files is a meaningless green. Rejected: a lower starting threshold
with a ratchet, and one merged repo number.

### 13.2 Excluded from coverage

| Excluded                     | Why                                                                                                                                                                                 |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `*Facade.ts`                 | Zero logic by design, `lint:facades`. Wiring is proven by the integration tier                                                                                                      |
| **`mcp/server.ts`**          | Bootstrap wiring — the same class as a Facade. §8's protocol tier proves it                                                                                                         |
| **`app/**`** — from **Jest** | ~~§15 rules out an in-repo frontend suite; a folder with no tests would drag Overall~~ Jest never loads it (`roots: ['<rootDir>/test']`); the **UI5 gate** covers it (§13.1, D-260) |

**Excluded from the UI5 gate** (D-260): thin `ext/` SAP handler modules, lifecycle
`ControllerExtension`s — wiring since D-263 — and `*.gen.d.ts`. The journey tier proves them, as the
integration tier proves Facades.
| `db/**` | CDS, not TypeScript. Declarative and compiled |
| `@cds-models/` | Generated by CAP |
| `gen/` | Build output |
| `node_modules/` | Dependencies |

### 13.3 The exemplar's coverage section is wrong about its own repo

Read on disk this session. `Financial Planner/design/TEST_STRATEGY.md` §8.3 prints a
`coverageThreshold` block that does not match `Financial Planner/jest.config.ts`:

| Documented in §8.3                | Actually in `jest.config.ts`                                  | Effect                                        |
| --------------------------------- | ------------------------------------------------------------- | --------------------------------------------- |
| `'./srv/modules/**/Validator.ts'` | `'./srv/modules/**/*Validator.ts'`                            | The documented glob matches **no file**       |
| `'./srv/util/**/*.ts'`            | Three files pinned individually under `./srv/modules/shared/` | **`srv/util/` does not exist in that repo**   |
| _(no Services entry)_             | `'./srv/modules/**/*Service.ts'` at 90/85                     | The one threshold its own §8.1 table promises |

The config is right and the document is wrong — the third design document in this module's Design
phase found wrong about its own repo, after the exemplar's Theme (D-156) and its Data Model. **Raised,
not fixed** (§18): it is another module's design document and belongs to a `/refresh-docs` sweep.

This is why question 13 of the standard asks for a **layer mapping** and not a number.

---

## 14. The FUT Coverage Contract (D-194)

The ~~twelve~~ ~~thirteen~~ ~~fourteen~~ fifteen specs carry **211 Functional Unit Tests** across **436 business rules** — per spec:
16, 19, 12, **17**, 14, **15**, **19**, 12, 13, 16, 15, 15, **7**, **13**, **8** (SPEC-15 added and SPEC-06's FUT-012 un-retired 2026-12-10 for `UI5-DIALOGS`, D-297; SPEC-14 added 2026-12-10 for `UI5-CARVEOUTS`, D-295; SPEC-04, SPEC-06, SPEC-07 and SPEC-13 re-counted
2026-12-09 for `UI5-MACROS`, D-290; measured at 181 and 370 before that) (`SPEC-02` re-counted 2026-11-02 after
D-239 … D-242 added FUT-019 and BR-34 … BR-36, and D-244 added BR-37). That set is this stage's largest
input, and until now no document has said how one of them becomes a file.

### 14.1 The rule

> **A FUT names an observable outcome, so it is written at the outermost tier that can observe it —
> once. Unit tests are driven by business rules and the coverage targets, not by FUTs.**

Three consequences, each deliberate:

- **A FUT is never written twice.** A rule proven at the integration tier is not re-asserted at the
  protocol tier, and a rendering proven in the browser is not re-asserted over OData.
- **The 436 business rules are the unit tier's input**, which is why §13's thresholds are meaningful
  at all: a 90% Service target is unreachable from 211 outcome-level tests.
- **A FUT no tier can observe is not a test**, and §14.3 names those explicitly rather than letting
  them rot as untraceable coverage.

### 14.2 All 211, classified

| Spec                              | FUTs    | Unit | Verb (A) | OData (B) | Protocol | Script | Browser | One-time |
| --------------------------------- | ------- | ---- | -------- | --------- | -------- | ------ | ------- | -------- |
| SPEC-01 — INT-001                 | 16      | —    | 13       | —         | **3**    | —      | —       | —        |
| SPEC-02 — CNV-001/ENH-001/WFL-001 | 19      | —    | 19       | —         | —        | —      | —       | —        |
| SPEC-03 — CNV-002/003/004         | 12      | —    | 12       | —         | —        | —      | —       | —        |
| SPEC-04 — ENH-002/RPT-002         | 17      | —    | 10       | 7         | —        | —      | —       | —        |
| SPEC-05 — ENH-003/RPT-001/FRM-001 | 14      | —    | —        | 13        | —        | —      | 1       | —        |
| SPEC-06 — FRM-002                 | 15      | —    | —        | 13        | **1**    | —      | 1       | —        |
| SPEC-07 — RPT-003/RPT-004         | 19      | —    | 1        | 10        | —        | —      | **8**   | —        |
| SPEC-08 — INT-002/003/005         | 12      | —    | 3        | —         | —        | **8**  | —       | 1        |
| SPEC-09 — INT-004                 | 13      | —    | —        | —         | —        | **13** | —       | —        |
| SPEC-10 — INT-006                 | 16      | —    | —        | —         | —        | **16** | —       | —        |
| SPEC-11 — INT-007                 | 15      | —    | —        | —         | —        | **15** | —       | —        |
| SPEC-12 — CNV-005                 | 15      | —    | 2        | —         | —        | **7**  | —       | **6**    |
| SPEC-13 — `UI5-MACROS`, no object | 7 | — | — | — | — | **1** | **6** | — |
| SPEC-14 — `UI5-CARVEOUTS`, no object | 13 | — | — | — | — | **13** | — | — |
| SPEC-15 — `UI5-DIALOGS`, no object | 8 | — | — | 2 | — | **1** | **5** | — |
| **Total**                         | **211** | —    | **60**   | **45**    | **4**    | **74** | **21**  | **7**    |

> **Amended 2026-08-26 at `SPEC-01`'s Functional Test stage (D-238).** The columns above classify
> where each FUT's **assertions** live, and they still do. What is new is that the FUTs are now also
> **executed as FUTs**, in `test/integration/scenarios/` — the folder §12 reserved and nothing had
> yet occupied — one spec per FUT, named by its identifier, driven through a real client over the
> advertised tools. All **16** of `SPEC-01`'s pass. **No column was added for the other eleven
> specs**: their FUT tiers do not exist yet and inventing a count for them would be fabrication.
> Whoever builds each spec adds its own row note.
>
> **This creates a deliberate exception to §14's "written at the outermost tier that can observe it,
> _once_" rule**, and it should be read as one rather than as a licence to duplicate. The tier suites
> own regression; the scenarios tier owns the Functional Test stage's evidence — the question of
> whether each _named unit_ passes, which a coverage percentage cannot answer. **The rule as written
> assumed a browser tier existed to be the outermost one.** For a story that ships no UI it does not,
> and the stage still has to produce an output. Re-read this when the first UI story reaches stage 4:
> if `/functional-test` drives the browser there, the scenarios tier may have nothing to add.

> **`SPEC-04`'s split, ruled 2026-11-05 (D-266):** FUT-001 … FUT-010 are Verb (A), through
> `next_action` and the write verbs' `nextAction`. FUT-011 … FUT-016 are OData (B), through one
> `GET ProjectView?$expand=taskQueue,recentCompletions` per read. Verb calls in FUT-013 and FUT-014
> are arrange steps.

> **`SPEC-05`'s split, ruled 2026-11-06 (D-272):** FUT-011 is the Browser FUT, an OPA5 journey under
> D-261, and its Activity-row step is also asserted at OData. The other 13 are OData (B), through one
> `GET ProjectView?$expand=initiatives($expand=milestones)` per read and D-271's bound actions. Verb
> calls are arrange steps; FUT-013 asserts through `start_stage` and `next_action`.

> **`SPEC-06`'s split, ruled 2026-12-08 (D-277):** FUT-012 is the Browser FUT, an OPA5 journey under
> D-261, and its positions are also read at OData. FUT-014 is Protocol. The other 13 are OData (B),
> writing through D-276's `planSprint` and `addStory` actions. FUT-004's notice is the
> `priorSprintOpenWork` read, and its warning is the `sap-messages` entry. FUT-009 and FUT-013 run
> `plan_sprint` in-process against the same `cds.test` server, because their verb leg is the subject
> under test. Every other verb call is an arrange step.

> **`SPEC-07`'s split, ruled 2026-12-08 (D-279):** FUT-016 is the Verb FUT. FUT-001, 002, 003, 004,
> 007, 011, 013 and 014 are Browser — what the page renders. The other nine are OData (B), through
> one `GET ProjectView?$expand=…` per read: FUT-005, 006 and 018 for RPT-003, and FUT-008, 009,
> 010, 012, 015 and 017 for RPT-004. ~~FUT-010's ID tiebreak runs over the stored UUID, since the
> migrated log ID is not stored.~~ FUT-010's ID tiebreak runs over `Defect.number` (D-280). Verb,
> FRM-001 and FRM-002 writes are arrange steps.

> **`UI5-MACROS` (`SPEC-13`), ruled 2026-12-09 (D-290; reads D-284):** the page now reads one
> `ProjectView` context and one list per table, so the "one `$expand` GET per read" in the `SPEC-04`,
> `SPEC-05` and `SPEC-07` notes above reads as **one GET of the context or of the table's navigation
> property**, with no client `$orderby` unless the FUT sets one. `SPEC-04` FUT-017 is OData. `SPEC-06`
> ~~FUT-012 is **retired** (reorder struck, D-286). FUT-009 is now the Browser FUT, because its dialog leg is
> the subject, and its service and verb legs are also asserted at OData.~~ **Superseded by D-297:** FUT-012 is
> un-retired as the Browser FUT and FUT-009 is OData again, as D-277 ruled. `SPEC-07` FUT-019 (`$metadata`)
> is OData, and FUT-007 stays Browser as the reads contract. `SPEC-13` FUT-001 is Script (the linter),
> and FUT-002 … FUT-007 are Browser. FUT-007 depends on Postgres, so it is a Playwright E2E spec (§14.3).

> **`UI5-CARVEOUTS` (`SPEC-14`), ruled 2026-12-10 (D-295, D-296):** all thirteen FUTs are Script, in
> `test/script/`, extending `bannedControlsChain.test.ts`. The subjects are a linter, a `PreToolUse` hook and its
> installer, none reachable from an OData request or a browser.

> **`UI5-DIALOGS` (`SPEC-15`), ruled 2026-12-10 (D-297):** FUT-001 … FUT-005 are Browser, OPA5 journeys under the
> SQLite journey seed — each is observable there. FUT-006 (`Workspaces.planSprint` with `stories`) and FUT-007
> (`$metadata`) are OData. FUT-008 (`lint:banned-controls`) is Script.

**Two findings the table makes unavoidable.**

**The script tier holds 74 of 211 — ahead of verb's 60 since `SPEC-14` (D-295); tied with verb after `SPEC-13` FUT-001 (D-290), after `SPEC-02` FUT-019 had put verb
one ahead — and the exemplar has no such tier at all.** `INT-004`, `INT-006`, `INT-007` and `CNV-005` are Node entry points, a `PreToolUse` hook and
a linter; none of them is reachable from an OData request. A strategy inherited unchanged would have
left a third of this module's specified behaviour with nowhere to go.

**Only 45 of 211 are OData integration tests.** The exemplar's "one test file per CDS service" shape
covers under a quarter of this module's outcome surface. It is inherited (§7.2) and it is not the
centre of gravity anyone would guess from reading it.

**`Unit` is empty by construction, not by neglect** — §14.1's rule. Unit tests exist and are numerous;
they are simply not what a FUT maps to.

### 14.3 The ~~seventeen~~ ~~twenty-three~~ twenty-eight that are not Jest tests

| Class                     | Count | What runs them                                                                                    | Examples                                                                                |
| ------------------------- | ----- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Browser**               | 21    | `/functional-test` per story, in a real browser; since v1.4 also a journey or an E2E spec (D-261) | SPEC-07 FUT-001 "renders eight Tasks and six nested Subtasks"; FUT-013's expansion      |
| **One-time verification** | 7     | A person, once, at cutover — recorded, not re-run                                                 | SPEC-12 FUT-007 "The dashboard is gone"; FUT-008 "`Financial Planner/project/` is gone" |

**Neither class is a gap.** The browser ~~ten~~ ~~sixteen~~ twenty-one are covered by a stage the build chain already runs and
`PLAN.md` §5 already lists (`/functional-test` → `functional-tester`); putting them in Jest as well
would be the double-assertion §14.1 forbids. ~~That stage is their only test.~~

**Amended v1.4 (D-261): the Browser row moves; the One-time row does not.** `/functional-test` alone
was a regression gap — it runs only the current story's FUTs and commits nothing, so a shipped
story's browser behaviour had no net. Each of the ten now also gets a committed test, by one rule:

| A browser FUT whose observation…                                           | Also gets                         | Runs                 |
| -------------------------------------------------------------------------- | --------------------------------- | -------------------- |
| does **not** depend on Postgres                                            | an OPA5 **journey** (§15.3)       | every `npm test`     |
| depends on Postgres, **or** crosses modules (shell → module via the proxy) | a Playwright **E2E** spec (§15.6) | each sprint boundary |

Neither is titled with its FUT ID — `lint:tracking-ids` bans identifiers outside a `test/**/data/`
folder. `/functional-test` still runs every FUT of the story being built and keeps its exploratory
probing. **This document does not split the ten per FUT**; the story that builds each spec's
browser FUTs (`SPEC-05` 1, `SPEC-06` 1, `SPEC-07` 8, `SPEC-13` 6, `SPEC-15` 5) applies the rule. §14.2's Browser column is
~~unchanged at **10**~~ ~~**16** since D-290~~ **21** since D-297: it records where a FUT is observed, not how many files test it. Like D-238's
scenarios tier, the journey copy is a deliberate exception to "once" (§14.1), not a licence. The one-time seven assert that a **deletion happened** —
a property that is true forever after `CNV-005` runs and that a permanent test would re-assert every
day for no information. `CNV-005`'s own procedure records them.

**Where a one-time verification has a durable equivalent, the durable one is a test.** SPEC-12 FUT-005
("nothing writes test reports") and FUT-010 ("the dead ignore rule is gone") are permanent invariants
and are classified **script** — `lintNoMarkdownState` is what re-asserts them. The seven left in the
one-time column are the ones with no such equivalent.

### 14.4 R7's drill has a tier, and still has its owner

**SPEC-11 FUT-007** — the `INT-007` CSV round-trip, export → drop → `cds deploy` → compare row counts
**and managed-field values** — is the settling test `research/README.md` §5 names for **R7**. This
stage gives it a **tier and a home** (`test/script/`), which it did not have. It does **not** take
ownership: D-121 assigns R7 and R4 to `INT-007`'s own build, because the drill needs a real Postgres,
a built exporter and loaded data, and none of the three exists. **§19 records that as a check, not a
transfer.**

---

## 15. Frontend Testing (D-257 … D-263)

**A gated in-repo suite: QUnit unit tests and OPA5 journeys inside `npm test`, plus a Playwright E2E
tier at each sprint boundary. This reverses D-195 (D-257).** _(Annotated 2026-11-05: built since — `app/project-view/` with six `*.qunit.ts` and one journey.)_ _(Annotated 2026-12-09: now five unit spec files (56 tests) plus two suite files, and one journey file of four modules and 18 journeys.)_ _(Annotated 2026-12-13, after `UI5-DIALOGS`: ten unit spec files (170 tests) plus the suite files, and one journey file of four modules and 23 journeys.)_ When written, nothing was built. `app/` was empty
(only `.gitkeep`), so this section states what the page owes.

**The gate mechanics are measured, in Financial Planner.** Sprint 2 story 1 ran the chain three times
there and showed a deliberately failing threshold fails the leg (FP D-331). §15.5 states the shape this
module adopts. Its own leg landed with `SPEC-04` (`test:ui5`, `ui5-test-runner.json`). One question stays
open for this module alone: whether its `cds-serve` resolves `/shared` (§15.3) — moot since D-268.

`R1` … `R9` in this section are the UI5 research pack's risks
(`Standards (Documents)/research/README.md` §Open risks), not this module's `research/README.md` §5
register.

### 15.1 What changed since D-195

| D-195's reason (v1.0)                                                     | What changed (2026-11-04)                                                                                                                                                                                              |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The exemplar's suite was "a learning exercise"; repeating it buys nothing | **The gate decision (inherited, not re-argued here):** UI5 testing is a gate, not a learning exercise. It covers every app in every module, with thresholds enforced (`CODING_STANDARDS.md` §Test Rules)               |
| QUnit over one FPM page would test Fiori Elements                         | Still true of FE's **generic** behaviour, and that stays forbidden. An app's **annotation contract** is the module's own declaration, and asserting it is contract, like `@assert.range` (§15.3, D-259)                |
| `/functional-test` runs the ten browser FUTs against the real servers     | It runs only the **current** story's FUTs and commits nothing. A shipped story's browser behaviour therefore had no regression net, which is the cost D-195 accepted. D-261 closes it                                  |
| No `sap.fe.test` page object exists for an FPM custom page                | It still does not (UI5-pack R3; the `TemplatePage` constructor is protected). A **plain OPA5 page object** fills the gap (D-257). Playwright for FPM was rejected: a second mechanism, and it gives no coverage number |
| _(no research existed)_                                                   | The research pack at `Standards (Documents)/research/` returns **GO WITH CAVEATS**. Its caveats are UI5-pack R1 … R9 (§19)                                                                                             |

### 15.2 UI5 unit tier: what the page owes

QUnit 2 in Test Starter layout, `*.qunit.ts`, headless through `ui5-test-runner` 5.14.2 (§3.1). The
tier tests **one logic class at a time**, with no backend:

| Owes a QUnit test                                                                 | Does not                                                                                                             |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Every intent method of the app's `model/{App}Service.ts`, against a stubbed model | The FPM page's rendering. That belongs to the journey (§15.3)                                                        |
| Every ext **logic class** a lifecycle extension or action handler delegates to    | The thin `ext/` handler module or the `ControllerExtension` itself. These are wiring, excluded from coverage (§13.2) |
| Any custom control or formatter the page adds                                     | Anything in repo-root `Shared/app/`. Financial Planner's UI5 gate tests it (D-268) |

**Extensions delegate (D-263).** A lifecycle `ControllerExtension` hook delegates to a plain logic
class, the same way a custom-action handler already delegates (`CODING_STANDARDS.md` §SAPUI5,
`lint:frontend-controller-shape`). The extension stays thin wiring, like a Facade.

If the page is built with no logic class and no `model/` method, this tier has nothing to test. The
journey (§15.3) still applies.

### 15.3 UI5 journey tier: one contract journey (D-257, D-258, D-259)

| Ruling                 | Detail                                                                                                                                                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Page object**        | A hand-written **plain OPA5 page object** for the FPM page, in `integration/pages/`. Same runner, same coverage as QUnit                                                                                                                                 |
| **Boots**              | `cds-serve` in the `[journey]` profile (`CDS_ENV=journey`): in-memory SQLite, seeded from `db/data/` + `app/project-view/webapp/test/data/journey`                                                                                                                                                            |
| **Launch**             | **The component directly** (`iStartMyUIComponent`), **never** Financial Planner's shell (D-258). This module's gate must not boot that module's CAP process or `serveOneOrigin.mjs` (D-29). A red Financial Planner would otherwise red-line this module |
| **What it owes**       | **At least one contract journey**: the page's annotation-declared columns, filters, actions and extensions render as declared (D-259). Plus one journey per SQLite-observable browser FUT (§14.3, D-261)                                                 |
| **May not**            | Assert FE's generic behaviour: sorting, paging, draft machinery, variant management. That is the framework (§5.1)                                                                                                                                        |
| **Shell → page route** | Not here. It crosses modules, so it is the E2E tier's (§15.6)                                                                                                                                                                                            |

**One dependency still unmeasured.** The page depends on Financial Planner's `app/shared/` at
`/shared` and on repo-root `Shared/app/` at `/lifeos-shared` (D-147). A direct launch under this module's own `cds-serve` must still resolve `/shared`
without booting that module's process. Financial Planner's run cannot answer it, because there
`/shared` is the module's own app. It is measured by the story that lands this module's leg. _(Settled 2026-11-06, D-268: the built page references no `/shared` at all, only `/lifeos-shared`, which the journey run resolves.)_

### 15.4 Layout (D-263)

Per app, in Test Starter layout: `app/{app}/webapp/test/{unit,integration}/`, page objects in
`integration/pages/`, fixtures in `webapp/test/data/`, builders in `webapp/test/support/` (§12, FP
D-334). The gate passes **one `url` per app testsuite** in `ui5-test-runner.json`. With one app, that is
one. A module-level suite was rejected
because cross-app serving is unproven, and a suite outside `webapp/` is not served under the app's
namespace.

### 15.5 Gate mechanics, and the silent pass

Measured in Financial Planner (FP D-331); this module copies the shape when its leg lands.

| Mechanic                     | As executed                                                                                                                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runner invocation            | `npm run test:ui5` → `Standards (Technical + Linting)/scripts/runUi5Gate.ts`, which calls the runner with `--no-npm-install` (R6) and reads `ui5-test-runner.json`. Its `start` spawns `cds-serve` on a module-own port |
| Output                       | `coverage-ui5/`, `report-ui5/`, `.nyc_output-ui5/`, so Jest's `coverage/` is untouched (R5)                                                                                                             |
| Coverage source              | A test-only `ui5-test.yaml` per app (`ui5.yaml` + transpile `coverage`), selected by `CDS_PLUGIN_UI5_MODULES` keyed by **app folder name**. `scanUi5Coverage.cjs` adds unloaded files to the denominator |
| Threshold check              | Overall row: `coverageCheckLines`/`coverageCheckBranches` in `ui5-test-runner.json`. Per-folder rows: `runUi5Gate.ts --row "<glob>:<lines>:<branches>"` (`nyc check-coverage --include`)               |
| Inside `npm test`            | `posttest`, after the Jest report. A failing Jest run skips it, so the build gate runs `test:ui5` itself                                                                                                |
| When this module's leg lands | With the story that creates the first `.ts` under `app/`. Landed with `SPEC-04` (D-186's reasoning)                                                                                                |

**The failure mode is a silent pass, and it must be named.** Suppose the transpile `coverage` option
is not switched on for the test run, or a served source tree is not instrumented (UI5-pack R9). The
QUnit and OPA5 suites still **pass**, and they report zero or partial coverage. A threshold check on
the UI5 report is the only thing that catches it. Story 1 hit three such silent passes: transpile
≤3.13.1 instrumented nothing, a package-name `CDS_PLUGIN_UI5_MODULES` key was ignored, and the runner's
default scanner dropped unloaded files. It then showed a 100% lines threshold failing the leg with exit 1
(FP D-331, D-332). Nothing checks the lever per file (§17.2).

### 15.6 The E2E tier (D-262)

| Ruling        | Detail                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Runner**    | Committed **Playwright** specs (`@playwright/test`). It is the same engine as `/functional-test`, uses DOM selectors with `RecordReplay` waiting, and costs ~3 packages. wdi5 was rejected: 460 packages / 121 MB and a second runner |
| **When**      | **At each sprint boundary** (the checkpoint). Not in every `npm test` or build gate, because it needs real Postgres, both CAP processes and the proxy                                                                                 |
| **Asserts**   | Postgres-dependent and cross-module browser FUTs (§14.3), and the shell → this module route                                                                                                                                           |
| **Where**     | `test/e2e/{area}/{data,support,tests}/`, suffix `*.e2e.ts` so Jest's `**/*.test.ts` never collects one; `lint:test-structure` enforces it                                                                                              |
| **Coverage**  | Not counted                                                                                                                                                                                                                           |
| **Installed** | `playwright` 1.56.1 is (§3.1); `@playwright/test` is held until the first E2E spec                                                                                                                                                    |

### 15.7 The v1.0 ruling, superseded

~~**None. No QUnit, no OPA5, no in-repo frontend suite — and that is a ruling with a reason, not an
omission.**~~

| ~~The exemplar~~                                                   | ~~This module~~                                                             |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| ~~23 UI apps, 14 of them freestyle with hand-written controllers~~ | ~~**One** page, Fiori Elements FPM, **drafts OFF** (IA-001 §4, DS-001 §4)~~ |
| ~~Frontend tests explicitly "a learning exercise", no thresholds~~ | ~~The learning was done there; repeating it here buys nothing~~             |
| ~~Written before `/functional-test` and `/ux-test` existed~~       | ~~Both run per story in the build chain (`PLAN.md` §5, stages 4 and 5)~~    |

~~Near-zero hand-written controller logic means a QUnit suite would test Fiori Elements —
the framework — which §5.1 forbids by name. And the ten browser-tier FUTs (§14.3) already have a stage
that runs them in a real browser against the real servers, which is a stronger assertion than OPA5
against mocks.~~ ~~**What this costs, stated:** there is no regression net on the UI between stories
other than a human running the chain. Accepted, because the surface is one page and D-22 rules against
specifying what nothing tests.~~ ~~`app/**` is therefore **excluded from coverage** (§13.2) rather than
counted at zero.~~ Superseded by D-257. §15.1 records why.

---

## 16. Recording a Test Run (D-196)

This document describes **both the destination and the transition**, because during Build they
coexist — a document describing only the end state leaves the whole build period unspecified.

### 16.1 The destination

`record_test_run` writes a **`TestRun` row** (SPEC-09, `INT-004`; DM-001 §4). No markdown artifact
exists. `RPT-001`'s gate tile reads the most recent row (SPEC-05 BR-24, DM-001 §11.1).

### 16.2 The transition

| Stage                    | What records a run                                                         |
| ------------------------ | -------------------------------------------------------------------------- |
| Now → `INT-004` is built | `Standards (Technical + Linting)/scripts/generateTestReport.ts` — markdown |
| `INT-004` → cutover      | `Project Tracker/scripts/recordTestRun.ts` — a `TestRun` row               |
| After `CNV-005`          | The markdown path is deleted and `lintNoMarkdownState` forbids it          |

The script **moves into this module** (D-103): it `process.chdir`s to the module root before requiring
`@sap/cds`, which hardcodes a module name, and the root `CLAUDE.md` forbids that in the shared linter
folder. This module has no `scripts/` folder until then ([CLAUDE.md](../CLAUDE.md) §Carve-outs).

### 16.3 The `posttest` hook cannot record a failing run

**Measured at the SPEC-09 workshop on npm 10.9.3 (D-107): npm skips a `post` script when the main
script exits non-zero.** So a `posttest` hook records only passing runs, and `TestRun.failed > 0` —
which `SPEC-05` BR-10 depends on — is unreachable on the ongoing path.

**Consequence, and it is why §3.3 declares no `posttest`** (_Annotated 2026-12-08:_ one now runs the UI5 gate only, D-267)**:** both gate call sites invoke
`npm run record-test-run` **explicitly**, after the test command, whatever its exit code. Safety comes
from **idempotence** (SPEC-09 FUT-013 — recording twice writes one row), not from a conditional.

**The exemplar's §12 is retired, not adapted.** Its rolling five markdown files under
`project/test-reports/` are among the artifacts `CNV-005` deletes, and SPEC-12 FUT-009 records that
those five are **untracked and gitignored**, so their deletion is the one irreversible part of the
decommission.

### 16.4 The UI5 and E2E legs (v1.4)

| Leg | Result                                                 | Who reads it                                                                                      |
| --- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| UI5 | Console output; `report-ui5/report.html` and `job.js` | `gate-runner` reads the result box and nyc's threshold lines. 5.14.2 writes no `report.json`      |
| E2E | Playwright's report                                    | Recorded at the sprint checkpoint the same way this section records a checkpoint run (§16.1–16.2) |

**A red UI5 leg is not recorded in the rolling test report** (measured in Financial Planner). The leg
runs in `posttest` after the Jest recorder, and §16.3's lesson holds: npm skips `posttest` when Jest
exits non-zero, so the build gate runs `test:ui5` itself in that case.

---

## 17. Enforcement

**Three linters really run. Everything else in this document is enforced by nothing, and saying which
is which is this section's whole job.** _Annotated 2026-12-08:_ §17.1 now lists six live `lint:*` rows plus Jest's `coverageThreshold`.

### 17.1 Enforced

| Rule                                                            | Script                           | Status                                                                                                         |
| --------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| The `{data,support,tests}` contract (§12)                       | `lint:test-structure`            | **Live** — runs in this module's 25-linter block                                                               |
| Imports + AAA, no inline payloads, one-line JSDoc (§11)         | `lint:test-data`                 | **Live**                                                                                                       |
| No CQL in a spec (§11)                                          | `lint:test-cql`                  | **Live**                                                                                                       |
| The coverage **numbers** (§13.1)                                | `jest` `coverageThreshold`       | **Live** — `test` script and `coverageThreshold` since `S-00`                                                  |
| Facades hold zero logic (§6, §13.2)                             | `lint:facades`                   | **Live**                                                                                                       |
| No FUT ID in a journey or E2E title (§14.3, D-261)              | `lint:tracking-ids`              | **Live** — scans `app/` and `test/`; only a `/test/…/data/` path is exempt                                     |
| A lifecycle extension delegates to a logic class (§15.2, D-263) | `lint:frontend-controller-shape` | **Extended in-session by the host** (committed `947c200`). `app/project-view/` is what it checks |

All six `lint:*` scripts are already wired; three were verified running against this module's empty `test/` tree this
session, which is D-36's rule holding. _Annotated 2026-11-04:_ `test/` is no longer empty (65 spec files).
_v1.4:_ two rows added, `lint:tracking-ids` and `lint:frontend-controller-shape`. Since Sprint 2
story 1, `lint:test-structure`, `lint:test-data` and an ESLint `app/**/test/**` block also reach every
app test tree and `test/e2e/` (FP D-334); they now scan `app/project-view/` in this
module.

### 17.2 Enforced by nothing

| Rule                                                       | Consequence if broken                                                                                                                                                  |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The `setupFiles` lever (§4)**                            | **A silent pass** — the sharpest unenforced rule in this document                                                                                                      |
| Every coverage target maps to a folder that exists (§13)   | The exemplar's own §8.3, unnoticed for six months                                                                                                                      |
| Tier boundaries (§5) — a test written at the wrong tier    | Duplication, or an assertion about the framework                                                                                                                       |
| The FUT contract (§14) — a FUT with no test                | Specified behaviour nobody built                                                                                                                                       |
| The assertable surface (§9) — asserting a dead annotation  | A green test over an unenforced constraint                                                                                                                             |
| **The UI5 coverage lever (§15.5)**                         | **A silent pass** — suites green at zero coverage. The threshold check catches it, and story 1 showed a deliberately failing threshold fails the leg (FP D-331); nothing checks the lever per file |
| `ui5-test.yaml` stays `ui5.yaml` + the coverage block     | A drifted copy serves the test run differently from the app                                                                                                            |
| The FE contract journey exists (§15.3, D-259)              | An FE app ships with no journey                                                                                                                                        |

**No linter is proposed here.** A shared linter asserting the lever would be a Standards change with
no story owning it, which is the thing D-22 rules against one level up. It is named as a candidate for
whoever writes the Build Plan, not specified as work.

**Answered 2026-08-15 by [BP-001](BUILD_PLAN.md) §11 (D-208): still no linter, and the lever gets an
in-module guard instead.** Story `SPEC-01`'s definition of done carries one assertion, in
`test/integration/`, that `CDS_TYPESCRIPT` is set at test time. `SPEC-01` is the earliest story that
can carry it, because it is the first with a `.ts` service implementation for the harness to load.
The other four rules in this table stay enforced by nothing and are re-listed as such in `BP-001` §15.2.

---

## 18. Amendments

**v1.0: six. Five applied in-session; one raised and owed.**

| #   | Target                                                                 | Change                                                                                                                                                                                                                                                                                                              | Status                |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 1   | **`Financial Planner/CLAUDE.md`** §Test Rules                          | "cross-field `@assert`" struck from the list of annotation constraints a test should assert — the annotation does not exist at the pinned runtime (D-171). A **live agent instruction**, fixed on D-156's precedent. Its CDS bullet was corrected at Data Model; this second occurrence in the same file was missed | **Applied**           |
| 2   | [CLAUDE.md](../CLAUDE.md) §Loading a TypeScript Service Implementation | "The `cds.test` path is **not** settled" is superseded — it is settled here, and the answer reverses the assumption behind the sentence (D-187)                                                                                                                                                                     | **Applied**           |
| 3   | [CLAUDE.md](../CLAUDE.md) §Status                                      | The `test`-script line gains the measured mechanism: `jest` exits 1 with no tests and 0 with `--passWithNoTests`, so the hazard has a name and a workaround (D-186)                                                                                                                                                 | **Applied**           |
| 4   | [CLAUDE.md](../CLAUDE.md) §Folder Structure                            | `test/ (empty) ← Test Strategy stage` corrected — the structure is ruled here (§12); the folder is filled at Build (D-186), the same distinction D-160 drew for `db/`                                                                                                                                               | **Applied**           |
| 5   | [research/README.md](../research/README.md) §7                         | Gains a **Test Strategy row**, which it has never had. **Fifth occurrence** of the defect D-135 named — §7 is written when a document is created and not maintained when a consumer is added — and the second time the consuming stage fixed its own row                                                            | **Applied**           |
| 6   | **`Financial Planner/design/TEST_STRATEGY.md`** §8.3 and §3.3          | Three coverage-config discrepancies against its own `jest.config.ts` (§13.3), plus two settings its §3.3 omits. Another module's design document, D-12 markdown, belonging to a `/refresh-docs` sweep — the same class as the two Theme-stage items still owed                                                      | **Raised — Sandro's** |

**v1.4 adds six (D-257 … D-263). Four were applied in-session by the host; two are raised and owed.**

| #   | Target                                                              | Change                                                                                                                                                                                                                         | Status                         |
| --- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| 7   | `Standards (Documents)/CODING_STANDARDS.md` §Test Rules             | The Framework line names the runner and Playwright. It gains UI5 bullets for the gate, unit tier, journey tier, layout, browser FUTs and UI5 coverage. These are shared rulings, the same in Financial Planner's decisions log | **Applied — host, in-session** |
| 8   | `Standards (Documents)/CODING_STANDARDS.md` §SAPUI5                 | A lifecycle `ControllerExtension` is wiring and delegates to a logic class (D-263), naming `lint:frontend-controller-shape`                                                                                                    | **Applied — host, in-session** |
| 9   | `lint:frontend-controller-shape` (`lintFrontendControllerShape.ts`) | Extended to enforce row 8                                                                                                                                                                                                      | **Applied — host, in-session** |
| 10  | `Standards (Documents)/research/` — `playwright-in-repo.md`, README | "`@playwright/test` already installed" refuted. Measured 2026-11-04: it is absent from the root `node_modules` and `package.json`                                                                                              | **Applied — host, in-session** |
| 11  | [BP-001](BUILD_PLAN.md) §8.3 and D-204                              | The browser ten are "done when `/functional-test` passes them". Under D-261 each also owes a journey (by its story) or an E2E spec (at the sprint boundary)                                                                    | **Raised — Sandro's**          |
| 12  | `.claude/commands/build.md` and `.claude/workflows/build.js`        | `build.md`'s "there is no in-repo UI5 suite" and `build.js`'s comment citing Financial Planner D-80 and D-195 go stale when the gate lands. The `ui5` author hook plugs in at `hasJestLayer`                                   | **Applied — Sprint 2 story 1** (keyed on `hasUi5Leg`; the post-render journey leg is still owed) |

~~**One thing deliberately not amended, and flagged rather than fixed.** [CLAUDE.md](../CLAUDE.md):31~~
~~says "Twenty linters run" while the module wires **21**. It is already on the open `/refresh-docs`~~
~~list; this document cites the measured 21 (§17.1) rather than the stale twenty, and the one-word fix~~
~~is left to that sweep rather than taken here.~~ **Resolved 2026-11-04:** CLAUDE.md now says
Twenty-two, and the module wires 22 (Twenty-three / 23 since `lint:cds-layout`, 2026-11-05).

---

## 19. Risks Assigned to This Stage

**v1.0: none — and that is a check, not an assumption.** v1.4's assignments are in §19.1. `research/README.md` §5's live rows were read this
session, and §7's routing table was read and found to have **no Test Strategy row at all** (§18,
amendment 5).

| Risk    | Disposition                                                                                                                                                                          |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **R4**  | Not this stage's — `INT-007`'s build (D-121). Not re-owned                                                                                                                           |
| **R7**  | Not this stage's — `INT-007`'s build (D-121). **This stage gives its drill a tier and a home** (§14.4, SPEC-11 FUT-007) and changes no owner                                         |
| **R10** | Not this stage's — `CNV-005` (D-119)                                                                                                                                                 |
| **R11** | Not this stage's — whoever next raises the `@sap/cds` pin (D-185). **Named here because it touches the harness:** a suite that shells out to `cds` inherits an unpinned global 9.7.2 |

**No risk is created here.** The harness measurement (§4) was an execution of an open _question_, not
of a registered risk — the question was handed down by D-180 and
[CLAUDE.md](../CLAUDE.md) §Loading a TypeScript Service Implementation, and no
`R-nn` row ever carried it. That it turned out to reverse an inherited belief is the argument for
executing questions the register never graded, not evidence that a row was missed.

**R11 is not settled here and must not be.** Adding `@sap/cds-dk` as a pinned root devDependency
collides with D-34 and is its own change, run with the suite green either side.

### 19.1 v1.4: the UI5 research pack's risks

The v1.4 amendment is assigned the UI5 research pack's register
(`Standards (Documents)/research/README.md` §Open risks). Its `R1` … `R9` are **not** the rows
above. Each one is executed, re-owned, or resolved by a ruling:

| Risk                | What it is                                                                                             | Disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UI5-pack R1**     | The gate chain is unexecuted: runner, `cds-serve`, transpile coverage and thresholds in one `npm test` | **Closed** by Sprint 2 story 1 in Financial Planner (FP D-331): three runs green, a deliberate threshold failure red. This module's own leg landed with `SPEC-04` |
| **UI5-pack R2**     | `sap.fe.test.Shell` assumes FLP                                                                        | **Sidestepped (D-258).** This module never launches through the shell. Financial Planner's custom Shell page object is that module's                                                                                                                                                                                                                                                                                                                                                                                                    |
| **UI5-pack R3**     | No `sap.fe.test` page object exists for an FPM custom page, and this module's only page is FPM         | **Resolved by ruling (D-257):** a plain OPA5 page object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **UI5-pack R4**     | Unit-testing a `ControllerExtension` in isolation is undocumented                                      | **Resolved by ruling (D-263):** the delegation standard plus `lint:frontend-controller-shape`. No fake-`base` spike is needed                                                                                                                                                                                                                                                                                                                                                                                                           |
| **UI5-pack R5, R6** | The runner recreates `coverage/`; it runs `npm install -g` at runtime                                  | **Executed:** `coverage-ui5/`, `report-ui5/` in `ui5-test-runner.json`; `--no-npm-install` from `runUi5Gate.ts` (§15.5) |
| **UI5-pack R7**     | The runner has a single maintainer                                                                     | Pinned at 5.14.2. **Owner:** whoever raises the Node pin. Revisit when Node moves to 24                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **UI5-pack R8**     | A merged UI5 + Jest threshold                                                                          | **Avoided by ruling (D-260):** a separate gate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **UI5-pack R9**     | Whether `/shared/` is instrumented                                                                     | **Closed** (FP D-332): instrumented at `ui5-tooling-transpile` 3.14.0. For this module, Financial Planner's `app/shared/**` and repo-root `Shared/app/**` are both counted in Financial Planner's UI5 gate (§13.1) |

---

## 20. Open Items Resolved

**None — and that is measured, not assumed.** All five open items were closed before this stage
opened: OI-01 (D-31), OI-02 (D-29, D-30), OI-03 (D-35), OI-04 (D-70) and OI-05 (D-161), the last, at
Data Model. `PSV-001` §8 is the register and it carries no sixth row. **This stage opens none.**
**v1.4 opens none either.** Its one unmeasured dependency, `/shared` under a direct launch (§15.3), is
measured by the story that lands this module's UI5 leg. It is not a new open item.

---

## 21. Decisions Reference

| ID            | Title                                                                    | Summary                                                                                                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **D-186**     | The Test Strategy stage ships the document and nothing else              | No test, no `test` script, no `jest.config.ts`. D-160's reasoning one level on: a script added now is a green gate over zero tests. The exact script text and the measured `--passWithNoTests` escape are recorded so the first test story needs no discovery                      |
| **D-187**     | `cds.test` **can** load a TypeScript service implementation              | Measured: without the lever, 501 on an action **and a cross-field guard that silently accepted an invalid row**; with a `setupFiles` entry setting `CDS_TYPESCRIPT`, 4/4 green, 409 with its key, and the impl instrumented at 100%. No `tsx` needed under Jest                    |
| **D-188**     | Four Jest tiers, plus two destinations that are not Jest                 | Unit, Integration (two entry points), Protocol, Script — plus the browser and one-time cutover verification. The exemplar's three-tier pyramid has no tier for 59 of this module's 180 FUTs                                                                                        |
| **D-189**     | The eleven verbs test as functions; only the transport needs the SDK     | Measured: `cds.connect.to` + `srv.tx({user})` reaches the real handlers under `cds.test` with no transport and no port — SPEC-01 BR-06/BR-07's own mechanism. Four FUTs need a real MCP client and get a thin protocol tier                                                        |
| **D-190**     | Four constraints assert as contract, six as logic, one not at all        | Derived from DM-001 §9, executed against Postgres 17.6. Two annotations a test must never assert: cross-field `@assert` (D-171) and field-level `@assert.unique` (D-172), and there is no `ASSERT_UNIQUE` key                                                                      |
| **D-191**     | The SQLite test profile's blind spot, and what covers each item          | `assert_integrity: 'DB'`'s `23503` has **no automated cover anywhere** — it is a seed defect caught by `CNV-004`'s reconciliation. Running the tier on Postgres was rejected: it trades a named blind spot for unnamed flakiness                                                   |
| **D-192**     | Test data and file structure inherited wholesale; two new test types     | Nothing about this module's data argues for a different rule, and three linters already enforce it here. `protocol/` and `script/` join `unit/` and `integration/`; the linter keys on the role split, not a closed type list                                                      |
| **D-193**     | Coverage numbers inherited, layers re-mapped                             | Validators 100/100, Services + verbs + scripts 90/85, Overall 85/80, Facades and `mcp/server.ts` and `app/**` excluded. **No Utilities target** — this module has no utility layer. The exemplar's §8.3 was found wrong about its own repo in three ways                           |
| **D-194**     | A FUT is written at the outermost tier that can observe it, once         | Unit tests come from the 366 business rules, not from the 180 FUTs. All 180 classified: 59 script, 59 verb, 41 OData, 10 browser, 7 one-time, 4 protocol. The largest destination is a tier the exemplar does not have                                                             |
| ~~**D-195**~~ | ~~No in-repo frontend suite~~ — **superseded by D-257**                  | ~~One FPM page with drafts OFF and near-zero controller logic; QUnit would test Fiori Elements, which the shared standards forbid. `/functional-test` and `/ux-test` run per story against the real servers. Cost stated: no UI regression net between stories~~                   |
| **D-196**     | Run recording describes the destination **and** the transition           | They coexist through Build. The `posttest` hook cannot record a failing run (D-107, npm 10.9.3), so both gate sites call `npm run record-test-run` explicitly and safety comes from idempotence. No `posttest` script is declared                                                  |
| **D-197**     | No risk is assigned to this stage; R7's drill gains a tier, not an owner | §5's live rows and §7's routing table were read rather than assumed — §7 has no Test Strategy row at all, the fifth occurrence of D-135. SPEC-11 FUT-007 is R7's settling drill and is classified `script`; D-121's owner is unchanged                                             |
| **D-257**     | The frontend is a gated in-repo suite — D-195 reversed                   | UI5 unit (QUnit 2) and UI5 journey (OPA5) tiers under `ui5-test-runner` 5.14.2, against `cds-serve` `[development]` SQLite. The FPM page gets a plain OPA5 page object. **Gate mechanics provisional** until Sprint 2 story 1 closes UI5-pack R1; the silent pass is named (§15.5). Executed in Financial Planner (FP D-331) |
| **D-258**     | This module launches its FPM component directly, never the shell         | `iStartMyUIComponent`, so the gate never boots Financial Planner's CAP process or the proxy (D-29). The shell → page route is the E2E tier's                                                                                                                                       |
| **D-259**     | The page owes one contract journey, plus QUnit on every logic class      | The journey asserts the annotation contract as rendered: contract, never FE's generic behaviour. QUnit covers every logic class and `model/` service method                                                                                                                        |
| **D-260**     | UI5 coverage is a separate gate                                          | Overall `app/**` 85/80. The shared-helper 100/100 band has no target here, because this module owns no `app/shared/`. Thin ext handlers, `ControllerExtension`s and `*.gen.d.ts` are excluded. Never merged with Jest (UI5-pack R8 avoided)                                        |
| **D-261**     | A browser FUT also gets a journey, or an E2E spec                        | SQLite-observable → OPA5 journey in `npm test`; Postgres-dependent or cross-module → E2E. No FUT ID in a title. `/functional-test` still runs the story's FUTs                                                                                                                     |
| **D-262**     | The E2E tier: committed Playwright specs at the sprint boundary          | `test/e2e/{area}/{data,support,tests}/*.e2e.ts`, against Postgres, both CAP processes and the proxy. Not in `npm test`, not counted in coverage. wdi5 was rejected                                                                                                                 |
| **D-263**     | Two shared rulings adopted: extension delegation and per-app layout      | A `ControllerExtension` delegates to a logic class (`CODING_STANDARDS.md` §SAPUI5, `lint:frontend-controller-shape`). Tests sit per app in `webapp/test/{unit,integration}/`. These match Financial Planner's decisions log                                                        |

---

_This document is the testing contract for Project Tracker — what a test may assert, which tier
asserts it, where it lives, what runs it, and what a coverage number means once you say it. It settles
the **4** questions the design documents defer to this stage by name across **2** files, and rules
nothing that [DM-001](DATA_MODEL.md), [TS-001](TECH_STACK.md), [DS-001](DESIGN_SYSTEM.md) or
[IA-001](INFORMATION_ARCHITECTURE.md) already settled. Decisions are logged in the
[Decisions Log](DECISIONS_LOG.md) at D-186 … D-197, and the v1.4 frontend gate at D-257 … D-263 on the
evidence in `Standards (Documents)/research/`. **The harness question was executed, not
inherited**, and it reversed the belief this module would otherwise have carried. No test and no
script is written here; that is the first build story's (§3.3, §12)._
