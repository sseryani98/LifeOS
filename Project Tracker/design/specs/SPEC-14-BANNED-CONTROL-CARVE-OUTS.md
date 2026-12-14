# SPEC-14 — Banned-Control Carve-Outs and Approvals Register

**Spec ID:** SPEC-14
**Story:** `UI5-CARVEOUTS` — this spec is its build input; the story ID is not the spec's (as `UI5-MACROS` / `SPEC-13`, D-290).
**FRICEW Objects:** **None.** The story changes shared tooling under `Standards (Technical + Linting)/scripts/` and the standards text; it owns no object and amends no object's spec.
**Wave:** 2 — sprint `PT-W2`, after `UI5-MACROS` and before the `PT-W2` boundary checkpoint
**CDS Service:** **None.** The story ships no `srv/`, `db/` or `app/` code in the module. Its tests sit in the Script tier, `Project Tracker/test/script/{data,support,tests}`, across `bannedControlsChain.test.ts`, `bannedControlsRegister.test.ts`, `guardApprovalsRegisterHook.test.ts` and `installHooks.test.ts`, with `support/bannedControlsHarness.ts` and `support/hookHarness.ts`. `bannedControlsChain.test.ts` was never committed before this build and ships with it. The precedent for a Project Tracker story editing the shared linter is SPEC-13 BR-02.
**Status:** Approved

---

## Change History

| Date       | Author | Description                                                                                                                                                              |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-10 | Claude | Initial creation from the `UI5-CARVEOUTS` workshop record (Sandro's rulings of 2026-12-10). Records **D-295** and **D-296**. Amends BP-001 and TST-001. 12 BRs, 13 FUTs. |
| 2026-12-10 | Claude | Amended per D-301: matcher `Write\|Edit\|Bash\|PowerShell`; guard inspects PowerShell commands; register name compared case-insensitively. No BR or FUT count change. |
| 2026-12-13 | Claude | Status amendment: Financial Planner now chains `lint:banned-controls` (FP D-345), so both modules run it. No BR or FUT change. |
| 2026-12-13 | Claude | `/refresh-docs`: D-345 cited as FP D-345 (Financial Planner's log); §6 Financial Planner findings row marked applied. |

---

## 1. Overview

D-282 banned every hand-built UI5 control a `sap.fe.macros` building block can render, and read that to include input dialogs. Sandro corrected it on 2026-12-10: the ban is for pages, so a custom dialog may hand-build anything, and a `macros:Table` custom column may hold five input controls (D-295). He also asked for a way to break the rule with his approval, for banned controls only. This spec adds it as a per-module register that a hook guards (D-296). The register ships **empty in every module**, because the project's standing principle is the correct technical approach, not the approved exception.

---

## 2. Data Model References

**None.** The story adds no entity, projection, column or action. DM-001 is untouched. The one new data shape, the approvals register, is a JSON file read by a linter, and §3.3 defines it.

---

## 3. Functional Description

The story has no FRICEW type. Section 3 follows the Enhancement shape (inputs, outputs, logic), since the subject is a linter, a hook and an installer.

### 3.1 What changes from the current tree

Measured 2026-12-10.

| Item                                                                      | Today                                                                                                                                                                 | After this story                                                                                                         |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `lintBannedControls.ts` dialog handling                                   | A partial carve-out: `DIALOG_EXEMPT` holds only the field and form remedies, so `readDialogLines` lets fields and forms through and still reports a table in a dialog | Every `BANNED` entry passes inside an `sap.m.Dialog` (BR-01)                                                             |
| `lintBannedControls.ts` custom columns                                    | No carve-out                                                                                                                                                          | Five input controls pass inside a `sap.fe.macros.table` `Column` (BR-02)                                                 |
| `lintBannedControls.ts` register                                          | None                                                                                                                                                                  | Reads, validates and applies `design/BANNED_CONTROL_APPROVALS.json` (BR-04 … BR-08)                                      |
| `guardApprovalsRegisterHook.mjs`                                          | Does not exist                                                                                                                                                        | New `PreToolUse` hook (BR-09)                                                                                            |
| `installHooks.mjs`                                                        | Registers one `PostToolUse` entry (`lintOnEditHook.mjs`) in `.claude/settings.json`                                                                                   | Also registers the guard under `PreToolUse`, and takes an optional settings-path argument (BR-10)                        |
| `bannedControlsChain.test.ts`                                             | Three cases; the third, "lets a dialog hand-build an input but still bans a table inside it", asserts a dialog's table **is** reported (on disk, never committed)     | The first two cases stay. The third is replaced by FUT-001 and FUT-002; FUT-003 … FUT-013 are added across it, `bannedControlsRegister.test.ts`, `guardApprovalsRegisterHook.test.ts` and `installHooks.test.ts` |
| `CODING_STANDARDS.md` §SAPUI5 "Macros and annotations only"               | Says "a table inside a dialog is still banned" and "Financial Planner is red on 23 controls"                                                                          | Rewritten per BR-11                                                                                                      |
| Root `CLAUDE.md` §Conventions, `installHooks.mjs` sentence                | Names only the per-edit linter hook                                                                                                                                   | Also names the approvals-register guard (BR-11)                                                                          |
| `npm run lint:banned-controls`, Project Tracker                           | 0 findings                                                                                                                                                            | 0 findings, no register, no summary line (BR-12)                                                                         |
| `lintBannedControls.ts` run from `Financial Planner/` (not chained there) | 23 findings                                                                                                                                                           | 20. The two `sap.m.Switch` and one `sap.m.ComboBox` in `ConnectionManager.view.xml`'s `mtable:Column`s clear under BR-02 |

### 3.2 The linter's carve-outs

The linter stays module-neutral: it roots at `process.cwd()`, names no module and no path outside cwd, and skips a missing folder or file.

| Carve-out     | Scope                                                                                                             | Controls not reported                                                                                                         | Still reported there                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Dialog        | A tag inside an `sap.m.Dialog` element, with the prefix resolved per file as the linter resolves namespaces today | Every `BANNED` entry: fields, forms, tables (`sap.m.Table`, `sap.m.List`, `sap.ui.table.Table`, `TreeTable`), statuses, tiles | Nothing                                                                                                             |
| Custom column | A tag inside a `Column` element of the `sap.fe.macros.table` namespace (a `macros:Table` custom column)           | `sap.m.Switch`, `sap.m.ComboBox`, `sap.m.Select`, `sap.m.Input`, `sap.m.CheckBox`                                             | Every other banned control, for example `ObjectStatus`, `ObjectNumber`, `ObjectAttribute`, `TextArea`, `DatePicker` |

Both carve-outs apply to XML only. TypeScript scanning is unchanged (BR-03).

### 3.3 The approvals register

**Path:** `design/BANNED_CONTROL_APPROVALS.json`, relative to cwd. **Top level:** `{ "approvals": [ … ] }`.

| Field        | Type               | Rule                                                                                                    |
| ------------ | ------------------ | ------------------------------------------------------------------------------------------------------- |
| `file`       | string             | Cwd-relative path with forward slashes to an XML or TS file under `app/`; exists; unique across entries |
| `controls`   | non-empty string[] | Qualified control names as the linter prints them, e.g. `"sap.m.Table"`                                 |
| `reason`     | non-empty string   | Why the correct design cannot serve this case                                                           |
| `approvedOn` | string             | ISO date `YYYY-MM-DD`                                                                                   |
| `decision`   | string             | Decision ID matching `D-<digits>`                                                                       |

**Processing order:** collect findings → apply BR-01 and BR-02 → validate the register (BR-06) → drop each finding whose file and control an entry names (BR-04) → fail every entry control left with no occurrence (BR-07) → print the summary line if anything was approved (BR-08).

**Path matching.** The linter prints paths through `path.relative`, which uses backslashes on Windows (`app\connection-manager\…` in today's Financial Planner output). The comparison with `file` normalises separators to `/`.

An entry whose `file` lies outside `app/`, or is not XML or TS, can match no finding, so BR-07 fails it as stale.

### 3.4 The guard hook

`Standards (Technical + Linting)/scripts/guardApprovalsRegisterHook.mjs`, a Claude Code `PreToolUse` command hook. It reads the hook JSON on stdin.

| Input                                                                                                         | stdout                                                                                                                                                                                                   | Exit |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `tool_name` `Write` or `Edit`, and the base name of `tool_input.file_path`, split on `/` and `\` and compared case-insensitively, is `BANNED_CONTROL_APPROVALS.json` | Exactly one JSON object: `{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"ask","permissionDecisionReason":"<text saying a banned-control approval needs Sandro's approval>"}}` | 0    |
| `tool_name` `Bash` or `PowerShell`, and `tool_input.command` contains `BANNED_CONTROL_APPROVALS.json` in any casing                     | The same object                                                                                                                                                                                          | 0    |
| Any other tool or path                                                                                        | Nothing                                                                                                                                                                                                  | 0    |
| Empty or malformed stdin                                                                                      | Nothing. A broken guard must not block unrelated edits                                                                                                                                                   | 0    |

### 3.5 The installer

`installHooks.mjs` registers the guard under `PreToolUse` with matcher `Write|Edit|Bash|PowerShell`, beside its existing `PostToolUse` entry. It keeps today's idempotency: it replaces only its own entries, so two runs leave one of each and any unrelated entry survives. It gains **one optional argument**, a settings-file path that replaces the default `.claude/settings.json`. Tests use it so they never write the real file. With no argument it behaves as today.

### 3.6 Documented limits

These are stated, not tested:

- The Claude Code docs say `permissionDecision: "ask"` prompts the user in the default and auto modes. A call that needs approval is denied in a headless run with nobody to answer.
- The docs do not cover behaviour under `bypassPermissions` or inside subagents. The tests therefore pin the hook's output only (FUT-011).
- The hook guards agent edits made through Write, Edit, Bash and PowerShell (Sandro, 2026-12-10: the machine's primary shell is a PowerShell tool). It is not a file-system lock.

---

## 4. Business Rules

The linter is `Standards (Technical + Linting)/scripts/lintBannedControls.ts`. It stays module-neutral (§3.2).

**Carve-outs (D-295)**

- **BR-01** No banned control is reported when its tag sits inside an `sap.m.Dialog` element, with the prefix resolved per file. This covers every entry in the linter's `BANNED` list: fields, forms, tables (`sap.m.Table`, `sap.m.List`, `sap.ui.table.Table`, `TreeTable`), statuses and tiles.
- **BR-02** Inside a `Column` element of the `sap.fe.macros.table` namespace, exactly five `sap.m` controls are not reported: `Switch`, `ComboBox`, `Select`, `Input` and `CheckBox`. Every other banned control inside such a column is reported as before.
- **BR-03** The carve-outs apply to XML only. A non-type-only TypeScript import of a banned control module is reported exactly as today. Type-only imports and `test/` trees stay exempt.

**Approvals register (D-296)**

- **BR-04** A module may hold `design/BANNED_CONTROL_APPROVALS.json` in §3.3's shape. A finding whose file and control match an entry is not reported. An approval covers every occurrence of that control in that file.
- **BR-05** A module with no register file behaves exactly as one with an empty `approvals` array. The missing file is not an error.
- **BR-06** A bad register fails the run with a non-zero exit and one line per problem. These are the problems: invalid JSON; a top level that is not `{approvals: [...]}`; an entry with `file`, `controls`, `reason`, `approvedOn` or `decision` missing or empty; `approvedOn` not `YYYY-MM-DD`; `decision` not `D-<digits>`; a `file` that does not exist; two entries naming the same `file`.
- **BR-07** A stale approval fails the run. An approval is stale when an entry lists a control the linter finds no occurrence of in that file, counted after BR-01 and BR-02 are applied. A control a carve-out already allows needs no approval, so approving it is stale.
- **BR-08** When at least one finding was approved, the linter prints one summary line with the number of approved findings and the number of register entries. It prints the line on success and on failure, so an approval is never silent.

**Human approval (D-296)**

- **BR-09** `guardApprovalsRegisterHook.mjs` behaves exactly as §3.4's table.
- **BR-10** `installHooks.mjs` registers the guard as §3.5 states. It stays idempotent, and its one optional argument is a settings-file path.

**Standards and rollout**

- **BR-11** `Standards (Documents)/CODING_STANDARDS.md`'s §SAPUI5 "Macros and annotations only" bullet is rewritten to state:
  - the ban applies to a page (view, object page, custom section);
  - a banned control may appear in three ways only: inside an `sap.m.Dialog` (BR-01), as one of the five input controls in a `macros:Table` custom column (BR-02), or through an entry in the module's approvals register (BR-04);
  - an agent never adds or edits a register entry on its own initiative; it stops and asks Sandro;
  - `lint:banned-controls` enforces it at the end of every module's `lint` chain (Financial Planner joined once FRM-003 cleared its last findings, FP D-345).

  **The rewritten bullet must pass `lint:doc-claims` in both modules.** That linter runs per module against the shared file, and fails a line that says "enforced by" and names a `lint:*` script the module lacks. Measured 2026-12-10: today's bullet fails it in Financial Planner, which has no `lint:banned-controls` script yet. Until Financial Planner chains the linter, the bullet names the linter file (`lintBannedControls.ts`) and says which module's `lint` chain runs it; it uses no enforcement phrase with the script name. Financial Planner has chained `lint:banned-controls` since FP D-345, so this interim wording no longer applies.

  The stale "23 controls" is replaced by the count measured at build time (expected 20). The root `CLAUDE.md` §Conventions sentence about `installHooks.mjs` is extended to say it also registers the approvals-register guard. No rule about the codebase goes into an agent file.

- **BR-12** Project Tracker holds no register file, and `npm run lint:banned-controls` there still reports 0 findings. The story creates no register in any module.

---

## 5. Error Handling

**No i18n key.** Every response is linter or hook console output.

| Condition                                                                                | Response                                                                      | Rule          |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------- |
| A banned control outside every carve-out, with no approval                               | One finding line (file, line, control, remedy) as today; non-zero exit        | BR-01 … BR-04 |
| Register is invalid JSON, or its top level is not `{approvals: [...]}`                   | One line naming the problem; non-zero exit                                    | BR-06         |
| An entry breaks a field rule, names a missing file, or duplicates another entry's `file` | One line per problem naming the problem and the entry's `file`; non-zero exit | BR-06         |
| An entry lists a control with no remaining occurrence in its file                        | One line naming the entry as stale; non-zero exit                             | BR-07         |
| At least one finding was approved                                                        | One summary line: approved findings and register entries                      | BR-08         |
| The guard's stdin is empty or malformed                                                  | No output; exit 0                                                             | BR-09         |

FUT-009 asserts only that the line names the problem. The wording, and how the line identifies an entry whose `file` is missing or empty, are the builder's choice.

---

## 6. Open Items

**SPEC-14 resolves no open item.** The workshop raised none. **Alerts:** none. **Risks:** none assigned to this story. The hook's limits are §3.6's documented limits, not risks with a settling test.

**Cross-spec notes** (logged, not designed here)

| Note                                                                                                                                                                                                  | Goes to                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `UI5-DIALOGS` restores Project Tracker's Plan Sprint and Complete Initiative custom dialogs, and depends on BR-01. It may reverse the dialog rulings of D-286 and D-287 and their acceptance in D-291 | `UI5-DIALOGS` (SPEC-15), its own decisions                                |
| Financial Planner's remaining 20 findings: sync status as a code list, My Share % stored as a percent, the CSV import wizard rebuilt on staging rows; then `lint:banned-controls` is chained there — applied (FP D-345)    | Financial Planner stories                                                 |
| The cross-module plan                                                                                                                                                                                 | `Standards (Documents)/UI5_MACROS_REWORK_PLAN.md`, maintained by the host |
| §3.1's story registration: story table, `PT-W2`, test obligations and totals                                                                                                                          | BP-001 §2, §3, §6, §8.3, §9 — applied                                     |
| 13 Script FUTs; totals and tier counts                                                                                                                                                                | TST-001 §2, §14 — applied                                                 |

---

## 7. Functional Unit Tests

Tier: all thirteen are **Script**, in `Project Tracker/test/script/{data,support,tests}`. They are spread across `bannedControlsChain.test.ts`, `bannedControlsRegister.test.ts`, `guardApprovalsRegisterHook.test.ts` and `installHooks.test.ts`, with `support/bannedControlsHarness.ts` and `support/hookHarness.ts`, and build throwaway trees under the OS temp dir as the existing cases do. **Covers** reads "none" on every FUT: `UI5-CARVEOUTS` owns no FRICEW object (BP-001 §3), so each FUT names the rules it covers.

### FUT-001: A dialog's contents pass

**Covers:** none — no FRICEW object; BR-01

**Preconditions:**

- A throwaway tree with one fragment whose `sap.m.Dialog` holds an `Input`, a `SimpleForm`, a `Table` and an `ObjectStatus`.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Exit 0 and no finding (BR-01).

### FUT-002: The same controls on a page fail

**Covers:** none — no FRICEW object; BR-01

**Preconditions:**

- A throwaway tree with a view holding the same four controls as FUT-001, with no Dialog.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Non-zero exit and four findings, one per control. BR-01 does not leak outside a Dialog.

### FUT-003: Custom-column inputs pass, display controls fail

**Covers:** none — no FRICEW object; BR-02

**Preconditions:**

- A throwaway tree with a view holding a `macros:Table` whose `sap.fe.macros.table` `Column` holds a `Switch`, a `ComboBox`, a `Select`, an `Input`, a `CheckBox` and an `ObjectStatus`.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Non-zero exit and exactly one finding, `sap.m.ObjectStatus` (BR-02).

### FUT-004: The five inputs outside a custom column fail

**Covers:** none — no FRICEW object; BR-02

**Preconditions:**

- A throwaway tree with a view holding a `Switch` directly on the page and an `Input` inside a hand-built `sap.m.Table` row.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Findings for `sap.m.Switch`, `sap.m.Input` and `sap.m.Table`. BR-02 applies only inside the custom column.

### FUT-005: A TypeScript value import is still reported

**Covers:** none — no FRICEW object; BR-03

**Preconditions:**

- A throwaway tree with a non-test `.ts` file under `app/` that imports `sap/m/Table` as a value.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- One finding (BR-03).

### FUT-006: An approved finding passes and is announced

**Covers:** none — no FRICEW object; BR-04, BR-08

**Preconditions:**

- A throwaway tree with a view holding one `sap.m.Table` on the page.
- A valid register at `design/BANNED_CONTROL_APPROVALS.json` with one entry naming that file and `sap.m.Table`.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Exit 0 and no finding line (BR-04).
- The summary line, naming **1** approved finding and **1** entry (BR-08).

### FUT-007: An approval covers only what it names

**Covers:** none — no FRICEW object; BR-04

**Preconditions:**

- As FUT-006, plus an `ObjectStatus` in the same view that the entry does not list.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Non-zero exit and one finding, for `sap.m.ObjectStatus`. No finding for the table (BR-04).

### FUT-008: No register is not an error

**Covers:** none — no FRICEW object; BR-05

**Preconditions:**

- A throwaway tree with a clean view and no register file.

**Steps:**

1. Run the linter rooted at the tree.

**Expected Result:**

- Exit 0 and no summary line (BR-05).

### FUT-009: Each malformed register fails

**Covers:** none — no FRICEW object; BR-06

**Preconditions:**

- A throwaway tree with a clean view, and a register holding exactly one of these defects per run: invalid JSON; a wrong top level; each of `file`, `controls`, `reason`, `approvedOn` and `decision` missing; each of them empty; a bad `approvedOn` date; a bad `decision` ID; a `file` that does not exist; two entries naming the same `file`.

**Steps:**

1. Run the linter rooted at the tree, once per defect.

**Expected Result:**

- Every run exits non-zero and prints a line naming the problem (BR-06).

### FUT-010: A stale approval fails

**Covers:** none — no FRICEW object; BR-07

**Preconditions:**

- Case A: a register entry lists a control its file does not contain.
- Case B: a register entry approves an `sap.m.Input` that sits inside an `sap.m.Dialog`, which BR-01 already allows.

**Steps:**

1. Run the linter rooted at each case's tree.

**Expected Result:**

- Each case exits non-zero and prints a line naming the entry as stale (BR-07).

### FUT-011: The guard asks on the register and is silent otherwise

**Covers:** none — no FRICEW object; BR-09

**Preconditions:**

- None. The hook reads stdin only.

**Steps:**

1. Run `guardApprovalsRegisterHook.mjs` once for each stdin:
   - a. Write to `…/design/BANNED_CONTROL_APPROVALS.json`
   - b. Edit to the same path
   - c. Bash, and PowerShell, whose command names the file
   - d. Write to another file
   - e. Bash whose command does not name it
   - f. empty stdin

**Expected Result:**

- a, b and c each print BR-09's JSON and exit 0. Parsed, it has `hookEventName` `PreToolUse`, `permissionDecision` `ask` and a non-empty `permissionDecisionReason`.
- d, e and f each print nothing and exit 0.

### FUT-012: The installer registers both hooks idempotently

**Covers:** none — no FRICEW object; BR-10

**Preconditions:**

- A temp settings file that already holds one unrelated hook entry.

**Steps:**

1. Run `installHooks.mjs <temp settings path>`.
2. Run it again with the same path.

**Expected Result:**

- The file holds exactly one `PreToolUse` entry, with matcher `Write|Edit|Bash|PowerShell`, running the guard.
- It holds exactly one `PostToolUse` entry running the per-edit linter hook.
- The unrelated entry survives (BR-10).

### FUT-013: Project Tracker's chain is unchanged

**Covers:** none — no FRICEW object; BR-11, BR-12

**Preconditions:**

- The `UI5-CARVEOUTS` build is complete.

**Steps:**

1. Run `npm run lint:banned-controls` from `Project Tracker/`.
2. Run `bannedControlsChain.test.ts`.
3. Run `npm run lint:doc-claims` from `Project Tracker/` and from `Financial Planner/`.

**Expected Result:**

- Step 1 reports 0 findings and prints no summary line. No `design/BANNED_CONTROL_APPROVALS.json` exists (BR-12).
- Step 2: the existing chain-wiring and ObjectStatus-remedy cases still pass. The old third case is gone, replaced by FUT-001 and FUT-002.
- Step 3: both runs report no phantom claim on the rewritten `CODING_STANDARDS.md` bullet (BR-11).

---

_SPEC-14 is the build spec of story `UI5-CARVEOUTS` ([BP-001](../BUILD_PLAN.md) §3). It governs where `lintBannedControls.ts` allows a banned control, and how Sandro approves one. It amends [D-282](../DECISIONS_LOG.md) through D-295 and adds D-296, amended by D-301. **SPEC-14 resolves no OI.**_
