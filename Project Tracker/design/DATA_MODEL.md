# Data Model

**Document ID:** DM-001
**Version:** 1.8
**Date:** 2026-12-10
**Status:** Approved

---

## 1. Change History

| Date       | Author          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-10 | Claude          | **v1.8: service-level amendment for `UI5-DIALOGS` ([SPEC-15](specs/SPEC-15-CUSTOM-DIALOGS-RESTORED.md); D-298, D-299).** No db entity or column changes. `SprintStoryRow` (`storyId`, `fricewType`, `description`, `shipsUi`) returns as `planSprint`'s `stories` row type, and `planSprint` is bound to `Workspaces` again. The `PlanSprintDefaults` type and the `planSprintDefaults` function are removed. `ProjectView.priorSprintOpenWorkText` is removed (it never had a row here; SPEC-13's projection additions are still owed). §11.1's `priorSprintOpenWork` row returns to its v1.6 wording: it feeds FRM-002's on-open notice in the dialog. Status stays **Approved**. |
| 2026-12-09 | Claude          | Refresh after the UI5-MACROS build: facts trued against the tree. §11's `defects`/`decisions`/`activities` row: the registers are ordered by each table's `PresentationVariant` over the CDS rank columns, not the deleted after-READ `RegisterOrder` (D-285). `priorSprintOpenWork` feeds a page `MessageStrip` (D-286). |
| 2026-12-09 | Sandro & Claude | **v1.7: `Defect` gains `number` (D-280).** §7.1: the per-workspace defect sequence, an Integer `not null`, unique per workspace (`@assert.unique.number: [workspace, number]`), `@assert.range` ≥ 1, assigned by the create-handler as the workspace's highest + 1 when a create omits it, and set from the planner log ID by `CNV-003` (`D-021` → 21). Displayed as `D-` + three digits by a formatter, never stored. §7.1's ordering note and §11's register row: SPEC-07 BR-22's ID tiebreak is `number`, no longer the stored UUID. §9 gains three rows. Decisions keep the UUID tiebreak — the checkpoint carries no decision ID. Status stays **Approved**. |
| 2026-12-09 | Claude          | `/refresh-docs` after SPEC-07: §11's `defects`/`decisions`/`activities` row names the after-READ `RegisterOrder` and its stored-`ID` tiebreak; the Defect ordering note says the ID is the stored UUID (D-279). |
| 2026-12-08 | Claude          | **v1.6: amended before `SPEC-06`'s build (D-275, D-276).** §11.1: `ProjectView` gains `priorSprintOpenWork`, a `many PriorSprintOpenItem` (`initiativeName`, `storyRef`) virtual, which carries FRM-002's on-open notice. §12 lists it. §9: `Milestone.fricewType` code-list membership is checked by the shared create-handler first (400 `verb.value.notInCodeList`), with DB integrity as the backstop. No persisted entity or column is added. `SprintStoryRow` is an action parameter type, not a model change. The `Version` header, which still read 1.3 through v1.4 and v1.5, now reads 1.6. Status stays **Approved**. |
| 2026-11-06 | Claude          | **v1.5: amended before `SPEC-05`'s build (D-270).** §11.1: `TrackerService.Initiatives` and `Milestones` gain a virtual `health`. `ProjectView` gains `healthReasons` (a `many HealthReasonItem` collection-valued complex type), `healthSummary`, `currentInitiativeID`/`Name`/`Status`, `currentFocusChangedAt`, `gateInitiativeName` and `currentInitiativeIncompleteStories`, all filled by the ENH-003 engine. No persisted entity or column added. Status stays **Approved**. |
| 2026-11-05 | Claude          | `/refresh-docs`: §1 read-projection count 2 → 3 (`CompletedTaskItem`, D-265). |
| 2026-11-05 | Claude          | **v1.4: amended before `SPEC-04`'s build (D-265).** §11.1: `ProjectView` carries SPEC-04 BR-11 in full, as flat virtuals. `nextActionStoryId` becomes `nextActionStory`, now qualified. `TaskQueueItem` gains `story`, `kindCode` and `requiresHuman`, plus handler-filled `tier` and `blockerStepCode`, and the queue order moves from `PresentationVariant` to the handler. A second read-only view over `Task`, **`CompletedTaskItem`**, backs a new `recentCompletions` navigation, with a handler-filled `completedBy` and a cap of 5. No persisted entity or column added. Status stays **Approved**. |
| 2026-11-03 | Sandro & Claude | **v1.3 — amended at `SPEC-02`'s functional test (PLAN.md §7 defect 8).** §4.6 and §4.7: `Task` and `Subtask` each gain **`kind`** (Association to `StepKind`), **`position`** (Integer) and **`requiresHuman`** (Boolean), all mandatory, copied from the step at instantiation and never refreshed. Kind was read live from `MethodologyStep`, so making `documentation` Required turned a Done story back to In Progress — the refresh `SPEC-02` BR-13 forbids — and FUT-007's "kinds identical" check could not fail. The guards (blocking order, human-only, subtask predecessor), `next_action`'s ordering, the `TaskQueueItem` view and the `Milestone.status` derivation read the stored values; a library reorder or a lifted human-only flag no longer moves an existing chain's guards (Sandro, 2026-11-03). `conditional` is not copied (the predicate is evaluated once, at instantiation, and no row exists for a failed one), and `driver` stays live because `SPEC-02` FUT-008 requires remediation to carry a changed driver. Persisted entity count unchanged; six columns added. Status stays **Approved**. |
| 2026-11-02 | Sandro & Claude | **v1.2 — amended at `SPEC-02`'s build (D-244, D-246).** §4.5: creation status is carried by **`createdDone`**, a create-only virtual element on `TrackerService.Milestones` (SPEC-02 BR-37), and §12 lists it as not stored. §4.5 and §9: `Milestone.storyId` is unique within its **Workspace**, not its Initiative — the per-Initiative scope was a drift from SPEC-06 BR-17; D-232's `[initiative, storyId]` annotation stays as a narrower backstop and the handler is the authority. No persisted entity or column changes. Status stays **Approved**. |
| 2026-11-02 | Sandro & Claude | **v1.1 — amended at `SPEC-02`'s build (D-240).** §9's `MethodologyStep.conditional` row no longer says `SPEC-02` §3.1 rejects the load: CNV-001 is a hand-written CSV seed that cannot refuse a row, so a violating seed is caught by `SPEC-02` FUT-001 and FUT-003. No entity or attribute changes. Status stays **Approved**. |
| 2026-08-15 | Sandro          | **Status → Approved.** All ten Phase 5 coverage checks met; the approval gate D-169 moved to step 0 of Phase 6 was answered before the stage closed.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-08-15 | Sandro & Claude | Initial creation from the Data Model stage. **25 persisted entities** — 13 domain entities and 12 code lists — consolidated from the Data Model section of all **12** specs, of which **10** place requirements and **2** ([SPEC-10](specs/SPEC-10-CUTOVER-GUARDS.md), [SPEC-12](specs/SPEC-12-DECOMMISSION.md)) state they place none. **OI-05 resolved** — the last open item in the module. Records D-160 through D-175. **R1 executed and closed** — 20/20 checks against PostgreSQL 17.6, the first CDS model any Life OS module has deployed to Postgres, which changed four constraint mechanisms in §9. |

---

## 2. Summary

| Aspect                     | Decision                                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Deliverable**            | **The document only.** `db/` stays empty; the CDS files are written by the first build story (D-160)                                                                                                  |
| **Namespace**              | `com.lifeos.projecttracker` (D-03)                                                                                                                                                                    |
| **Database**               | Its own Postgres database, `project_tracker` (D-29). Nothing reads across modules                                                                                                                     |
| **Domain entities**        | **13** — 7 hierarchy, 2 methodology, 4 registers                                                                                                                                                      |
| **Code lists**             | **12**. No `String enum` anywhere — the shared standards rule code lists for a finite vocabulary                                                                                                      |
| **Persisted entities**     | **25** (13 + 12)                                                                                                                                                                                      |
| **Read-only projections**  | **3** — `ProjectView` (the browser read path, D-145), `TaskQueueItem` (the queue filter behind it) and `CompletedTaskItem` (D-265)                                                                                                 |
| **Drafts**                 | **OFF on every entity.** Inherited from [DS-001](DESIGN_SYSTEM.md) §4.3 (D-144); not re-decided here                                                                                                  |
| **Methodology genericity** | **Structurally generic, functionally singular** — `Methodology` composes `MethodologyStep`, and nothing anywhere selects between methodologies (**OI-05**, D-161)                                     |
| **Sort keys**              | A `@lifeos.sortKey` **annotation** on every persisted entity, read from the CSN by `INT-007` (D-164)                                                                                                  |
| **Register scope**         | `Defect`, `Decision`, `Activity` and `TestRun` each gain a **mandatory `workspace` association**. This is what makes D-145's navigation properties reachable (D-163)                                  |
| **Risk R1**                | **EXECUTED and CLOSED** — 20/20 checks on PostgreSQL 17.6 via `@cap-js/postgres`. Grade `Inferred` → **`Verified`** (D-170). Eleven specs are no longer provisional on it                             |
| **Amendments caused**      | **9**, all applied in-session — 6 spec amendments across 5 specs, plus **the shared standards in `Financial Planner/CLAUDE.md`**, `research/README.md`, `PSV-001` and this module's `CLAUDE.md` (§14) |

### 2.1 Entity Index

| #   | Entity           | Group       | Key decisions / requiring specs                             |
| --- | ---------------- | ----------- | ----------------------------------------------------------- |
| 1   | Area             | Hierarchy   | SPEC-03                                                     |
| 2   | Engagement       | Hierarchy   | SPEC-03                                                     |
| 3   | Workspace        | Hierarchy   | SPEC-01, SPEC-03, SPEC-05 (D-75), SPEC-06, SPEC-09          |
| 4   | Initiative       | Hierarchy   | SPEC-01, SPEC-03 (D-62), SPEC-04 (D-67), SPEC-05, SPEC-06   |
| 5   | Milestone        | Hierarchy   | SPEC-01, SPEC-02, SPEC-03 (D-64), SPEC-04, SPEC-06, SPEC-07 |
| 6   | Task             | Hierarchy   | SPEC-01, SPEC-02 (D-57), SPEC-04, SPEC-05, SPEC-07          |
| 7   | Subtask          | Hierarchy   | SPEC-01, SPEC-02, SPEC-07 (D-68)                            |
| 8   | Methodology      | Methodology | SPEC-02, **D-161**                                          |
| 9   | MethodologyStep  | Methodology | SPEC-01 (D-47), SPEC-02, SPEC-04, SPEC-05, SPEC-07          |
| 10  | Defect           | Register    | SPEC-01, SPEC-03 (D-61), SPEC-05, SPEC-07, SPEC-08          |
| 11  | Decision         | Register    | SPEC-01, SPEC-03 (D-65), SPEC-07 (D-92)                     |
| 12  | Activity         | Register    | SPEC-01 (D-83), SPEC-03, SPEC-05, SPEC-06, SPEC-07          |
| 13  | TestRun          | Register    | SPEC-01, SPEC-03 (D-72), SPEC-05 (D-105), SPEC-09           |
| 14  | ActivityKind     | Code list   | SPEC-07 §2 am. 1 — 16 values                                |
| 15  | Actor            | Code list   | SPEC-02 §2 am. 6, SPEC-08 am. 3, SPEC-09 am. 4, **D-166**   |
| 16  | ActorKind        | Code list   | **D-166**                                                   |
| 17  | DefectSeverity   | Code list   | SPEC-01 BR-18                                               |
| 18  | DefectStatus     | Code list   | SPEC-01 BR-18                                               |
| 19  | FricewType       | Code list   | D-09, D-60; SPEC-03 §2 am. 11                               |
| 20  | HealthState      | Code list   | SPEC-05 §2 am. 2 (D-70)                                     |
| 21  | InitiativeStatus | Code list   | SPEC-03 §2 am. 2 (D-62)                                     |
| 22  | MilestoneStatus  | Code list   | SPEC-02 BR-17, **D-162**                                    |
| 23  | StepKind         | Code list   | SPEC-02 §3.1                                                |
| 24  | SubtaskStatus    | Code list   | SPEC-02 §2                                                  |
| 25  | TaskStatus       | Code list   | SPEC-02 §2                                                  |

Rows 1–13 are the 13 domain entities; rows 14–25 are the 12 code lists. `ProjectView` and
`TaskQueueItem` are **not** in this index — they persist nothing (§11).

---

## 3. Deliverable Boundary (D-160)

**This stage ships the document and no CDS file.** `db/` stays empty until the first build story.

| Fact                                                                                 | Source                                                                                |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Every prior stage in this module produced a document and nothing else                | `PLAN.md` §3                                                                          |
| The module has **no** Test Strategy (stage 11) and **no** Build Plan (stage 12) yet  | `PLAN.md` §3                                                                          |
| The module has **no `test` script**, deliberately                                    | [CLAUDE.md](../CLAUDE.md) §Carve-outs                                                 |
| The exemplar's own model was a document at this stage; its `db/` filled during Build | `Financial Planner/design/DATA_MODEL.md` dated 2026-02-13 against a Build-phase `db/` |

A `db/schema.cds` written here would be the module's first code, produced with no test able to run
against it, no gate covering it, and no story owning it — which is what D-22 refuses one level up.
The document is the contract; declaring it is `CNV-001`'s and `INT-001`'s work in the Build Plan's
order.

**One claim on the record is corrected by this ruling**, not left to contradict it:
[CLAUDE.md](../CLAUDE.md) §Folder Structure read `db/ (empty) ← Data Model stage`. That was an
expectation written at Scaffold, not a decision; it now names the Build stage. Applied in-session
(§14).

---

## 4. Hierarchy Entities

Seven entities, one chain: **Area → Engagement → Workspace → Initiative → Milestone → Task →
Subtask** (D-08). Every entity carries CAP's `cuid` and `managed` aspects unless the Notes say
otherwise, so `ID`, `createdAt`, `createdBy`, `modifiedAt` and `modifiedBy` are not repeated per
table. **Fields are camelCase, entities PascalCase singular, and every foreign key is CAP-generated**
— the shared standards, referenced rather than restated.

### 4.1 Area

| Attribute | Type       | Required | Requiring spec | Notes          |
| --------- | ---------- | -------- | -------------- | -------------- |
| `name`    | String(60) | yes      | SPEC-03 §2     | Hierarchy root |

No parent. One row in slice 1.

### 4.2 Engagement

| Attribute | Type                | Required | Requiring spec | Notes |
| --------- | ------------------- | -------- | -------------- | ----- |
| `name`    | String(60)          | yes      | SPEC-03 §2     |       |
| `area`    | Association to Area | yes      | SPEC-03 §2     |       |

### 4.3 Workspace

| Attribute      | Type                      | Required | Requiring spec         | Notes                                                         |
| -------------- | ------------------------- | -------- | ---------------------- | ------------------------------------------------------------- |
| `slug`         | String(30)                | yes      | SPEC-01 §2, SPEC-09 §2 | Unique, URL-safe. The `{workspace}` half of a story reference |
| `name`         | String(60)                | yes      | SPEC-01 §2             |                                                               |
| `currentFocus` | LargeString               | no       | SPEC-03 §2 am. 4       | `FRM-001` writes it; no markdown holds it today               |
| `engagement`   | Association to Engagement | yes      | SPEC-03 §2             |                                                               |

**No `status` attribute** (D-75, [SPEC-05](specs/SPEC-05-WORKSPACE-HEADER-AND-HEALTH.md) §2). **No
`health` attribute** — health is computed on read and stored nowhere (SPEC-05 §2 am. 4, BR-02). Both
are stated because "no column" is an instruction, not an omission.

### 4.4 Initiative

| Attribute     | Type                            | Required | Requiring spec                      | Notes                                                           |
| ------------- | ------------------------------- | -------- | ----------------------------------- | --------------------------------------------------------------- |
| `name`        | String(60)                      | yes      | SPEC-01 §2                          | Unique within its Workspace — **handler**, not annotation (§9)  |
| `goal`        | LargeString                     | no       | SPEC-03 §2 am. 3                    | Nullable: W1-S1's is unrecoverable, no checkpoint file exists   |
| `branch`      | String(60)                      | yes      | SPEC-06 §2 am. 3                    | `@mandatory`. **No format assertion** (SPEC-06 BR-11)           |
| `status`      | Association to InitiativeStatus | yes      | SPEC-03 §2 am. 2 (D-62)             | **Written, not derived.** `FRM-001` transitions it in Wave 2    |
| `mergeCommit` | String(60)                      | no       | SPEC-03 §2 am. 1                    | Mandatory when `status` is Complete (§9). W1-S3 carries neither |
| `tag`         | String(30)                      | no       | SPEC-03 §2 am. 1                    | Mandatory when `status` is Complete (§9)                        |
| `position`    | Integer                         | yes      | SPEC-03 §2 am. 12, SPEC-04 §2 am. 1 | Gapped by 10, unique within its Workspace (`@assert.unique`)    |
| `workspace`   | Association to Workspace        | yes      | SPEC-03 §2                          |                                                                 |

**No `syncPoint` attribute** (SPEC-06 §2 am. 4). The live board header carries one and nothing in
slice 1 reads it — no Report renders it, no verb writes it, no rule turns on it. D-22.

### 4.5 Milestone

| Attribute     | Type                      | Required | Requiring spec                      | Notes                                                           |
| ------------- | ------------------------- | -------- | ----------------------------------- | --------------------------------------------------------------- |
| `storyId`     | String(30)                | yes      | SPEC-01 §2                          | Unique within its **Workspace** — **handler** (§9, D-246) |
| `fricewType`  | Association to FricewType | yes      | SPEC-01 §2, SPEC-03 §2 am. 11       | Values singular — `Interface`, not `Interfaces` (D-60)          |
| `description` | LargeString               | yes      | SPEC-01 §2, SPEC-07 BR-11           |                                                                 |
| `shipsUi`     | Boolean                   | yes      | SPEC-02 §2 am. 3 (D-47)             | The **only** Conditional predicate in slice 1                   |
| `position`    | Integer                   | yes      | SPEC-03 §2 am. 12, SPEC-04 §2 am. 2 | Gapped by 10, unique within its Initiative (`@assert.unique`)   |
| `initiative`  | Association to Initiative | yes      | SPEC-03 §2                          |                                                                 |

**`status` is derived and is not a column** — SPEC-02 BR-17, [SPEC-01](specs/SPEC-01-MCP-INTENT-VERB-LAYER.md)
§2 am. 2. It surfaces as a `virtual` element on `ProjectView` (§11) and nowhere else. Its empty-Task-set
value is settled at **§5**.

**Creation status is a transient input to the create operation, not an attribute** (D-64) — supplied
by the caller, read by `ENH-001`, never persisted. It is carried by **`createdDone`** (Boolean), a
create-only `virtual` element on `TrackerService.Milestones`, `@UI.Hidden`: absent or false →
Backlog, true → Done. Only `CNV-002` sets it true (SPEC-02 BR-37, D-244).

### 4.6 Task

| Attribute     | Type                           | Required | Requiring spec         | Notes                                                          |
| ------------- | ------------------------------ | -------- | ---------------------- | -------------------------------------------------------------- |
| `step`        | Association to MethodologyStep | yes      | SPEC-01 §2, SPEC-02 §2 | FK column is **`step_code`** — the `stepCode` every spec names |
| `kind`        | Association to StepKind        | yes      | SPEC-02 BR-13, BR-15   | **Copied from `step.kind` at instantiation, never refreshed.** The guards and the status derivation read this, not the library |
| `position`      | Integer                        | yes      | SPEC-02 BR-13          | **Copied from `step.position` at instantiation, never refreshed.** The blocking order, `next_action` and the queue read this |
| `requiresHuman` | Boolean                        | yes      | SPEC-02 BR-13, BR-23   | **Copied from `step.requiresHuman` at instantiation, never refreshed.** The human-only guard reads this |
| `status`      | Association to TaskStatus      | yes      | SPEC-02 §2             | Not Started · In Progress · Complete                           |
| `startedAt`   | DateTime                       | no       | SPEC-01 §2, SPEC-05 §2 | The stalled signal reads it                                    |
| `completedAt` | DateTime                       | no       | SPEC-01 §2             | **Must be clearable** — a legal reopen nulls it (D-57)         |
| `notes`       | LargeString                    | no       | SPEC-01 §2             |                                                                |
| `milestone`   | Association to Milestone       | yes      | SPEC-02 §3.2           |                                                                |

**`kind`, `position` and `requiresHuman` are frozen onto the row** (v1.3) — every library attribute a
guard or the status derivation reads. Only `name` and `driver` are still read through `step` —
`driver` deliberately, because SPEC-02 FUT-008 requires remediation to carry a changed driver. `conditional` is not copied: it is evaluated once, at instantiation, and a failed
predicate leaves no row to carry it.

**No "was recently completed" attribute** (SPEC-04 §2 am. 3). A reopen clearing `completedAt` is what
removes a stage from `RPT-002`'s recently-completed section; nothing else records it.

### 4.7 Subtask

| Attribute     | Type                           | Required | Requiring spec         | Notes                                       |
| ------------- | ------------------------------ | -------- | ---------------------- | ------------------------------------------- |
| `step`        | Association to MethodologyStep | yes      | SPEC-01 §2, SPEC-02 §2 | FK column is **`step_code`**                |
| `kind`        | Association to StepKind        | yes      | SPEC-02 BR-13, BR-15   | Frozen at instantiation, as on `Task`       |
| `position`      | Integer                        | yes      | SPEC-02 BR-13          | Frozen at instantiation, as on `Task`; the subtask predecessor guard reads it |
| `requiresHuman` | Boolean                        | yes      | SPEC-02 BR-13          | Frozen at instantiation, as on `Task`. No subtask guard reads it in slice 1 |
| `status`      | Association to SubtaskStatus   | yes      | SPEC-02 §2             | Not Started · Complete — **no third value** |
| `completedAt` | DateTime                       | no       | SPEC-01 §2             |                                             |
| `task`        | Association to Task            | yes      | SPEC-02 §3.2           | Subtasks hang off the `sprint-build` Task   |

`SubtaskStatus` is a **separate code list from `TaskStatus`**, not the same list with a rule against
one value. Two lists make "a Subtask cannot be In Progress" referential integrity; one list plus a
guard makes it a handler nobody would think to write. Annotations over custom code.

---

## 5. `Milestone.status` Over an Empty Task Set (D-162)

**Ruling: an empty Task set derives `Done`.** [SPEC-02](specs/SPEC-02-METHODOLOGY-AND-STAGE-ENFORCEMENT.md)
BR-17 gains an explicit empty-set clause; the amendment is applied in §14.

This is settled here because it is a **contradiction between two Approved positions**, live on eleven
of twelve Milestones, that D-88 raised to this stage rather than settling.

| Reading                  | Result over an empty Task set                                                 | Source                 |
| ------------------------ | ----------------------------------------------------------------------------- | ---------------------- |
| BR-17's clauses in order | **Backlog** — "no Task has started" is the first clause and is vacuously true | SPEC-02 BR-17 (`:299`) |
| D-64's reasoning         | **Done** — "every blocking Task is Complete" is vacuously true                | D-64                   |

Both clauses fire. The rule as written is not a total function, and neither prior decision made it
one.

**Why `Done` is right, and by construction rather than by luck.** In slice 1 a Milestone is chainless
**if and only if** it was created Done:

- `ENH-001` fires on Milestone creation **with status Backlog, and at no other time**; a Milestone
  created Done receives no chain (SPEC-02 BR-09, BR-10, §3.2).
- A Milestone created Backlog therefore holds its chain from the same transaction. Seven of the nine
  stage steps are `Required` and one is `Recommended`, so a Backlog Milestone always materialises at
  least **eight** Tasks — `ux-test` is the only Conditional one (SPEC-02 §3.1).
- No verb deletes a Task or a Subtask (D-50), so a chain cannot be lost afterwards.

So `chainless ⟺ created Done`, and returning `Done` is correct for every row the model can hold —
including the eleven migrated Milestones, which really are Done (SPEC-03 BR-15).

**What this does not change.** `RPT-003` still renders no derived status (D-88); `ENH-002` still does
not read it (SPEC-04 BR-03); health still does not read it (SPEC-05 BR-06); `RPT-003`'s chain header
still does not read it (SPEC-07 BR-17); and `INT-007` still does not export it (SPEC-11 §2). **Four
Approved specs decline to read this value and none reads it** — which is why settling the
contradiction costs nothing on screen and is still worth doing: the value exists on `ProjectView` as
a virtual element (§11), and a derivation with two answers is not a derivation.

---

## 6. Methodology Entities — OI-05 Resolved (D-161)

**Ruling: structurally generic, functionally singular.** `Methodology` composes `MethodologyStep`; a
second methodology is a **data insert, not a schema change**; and **nothing anywhere selects between
methodologies**.

`OI-05` (`PROBLEM_STATEMENT_AND_VISION.md` §8) asked how generic these must be in v1. D-22 already
cut the four features that configure variation — a Type system, Templates, methodology combination
with shared-step merge, and refresh of an instantiated chain — and left the model question open with
one instruction: **the data model must not preclude genericity, but slice 1 does not build it.**

The fork was narrower than it looked, because two Approved specs had already foreclosed the
hardcoded direction: SPEC-02 §2 requires `Methodology` as an entity with `code` and `name`, and
SPEC-11 §2 lists `Methodology` and `MethodologyStep` among the persisted entities the exporter reads
in full. So the real question was whether the steps hang off the methodology, and whether anything
chooses one.

| What exists                                                  | What does not                                                          |
| ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `Methodology` keyed by `code`, composing its steps           | **No `Milestone.methodology`** — nothing selects a chain               |
| `MethodologyStep.methodology`, mandatory                     | No Type system, no Templates, no merge, no chain refresh (D-22)        |
| A second methodology is one `Methodology` row plus its steps | No second methodology in slice 1, and no code path that would read one |

**The cost, stated.** `MethodologyStep.code` is the sole primary key (SPEC-01 §2 am. 1) and `Task`
and `Subtask` address a step by `code` alone — so **step codes are globally unique across
methodologies, not unique within one**. A second methodology must prefix or otherwise disambiguate
its codes. That is cheap and it is the price of keeping `stepCode` addressable by the verbs exactly
as eleven of the twelve specs assume.

**What a later slice adds to reach P2:** one association (`Milestone.methodology`) and a selector in
`ENH-001`. Not a re-model.

Both entities carry CAP's `managed` aspect and **not** `cuid` — `code` is the key. `managed` is kept
so `INT-007`'s round-trip has `createdAt` / `createdBy` to compare on all thirteen domain entities
rather than eleven (SPEC-11 BR-20).

### 6.1 Methodology

| Attribute | Type       | Required | Requiring spec | Notes                                                      |
| --------- | ---------- | -------- | -------------- | ---------------------------------------------------------- |
| `code`    | String(30) | **key**  | SPEC-02 §2     | `sprint-build` in slice 1. No `cuid` — the code is the key |
| `name`    | String(60) | yes      | SPEC-02 §2     | "Sprint Build"                                             |

One row, seeded by `CNV-001`. Its `code` equals stage 1's step code and that is harmless — separate
entities, and no verb addresses a Methodology by code (SPEC-02 §3.1).

### 6.2 MethodologyStep

| Attribute       | Type                           | Required | Requiring spec          | Notes                                                                                     |
| --------------- | ------------------------------ | -------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| `code`          | String(30)                     | **key**  | SPEC-01 §2 am. 1        | The slug — `sprint-build`, `code-quality`, `red`, `handoff`. Kebab-case (§8)              |
| `name`          | String(60)                     | yes      | SPEC-01 §2 am. 1        | The label — "Sprint Build"                                                                |
| `description`   | String(200)                    | yes      | SPEC-02 §2 am. 2        | One line, non-empty on every step (D-56)                                                  |
| `kind`          | Association to StepKind        | yes      | SPEC-02 §3.1            | Required · Conditional · Recommended                                                      |
| `position`      | Integer                        | yes      | SPEC-02 §2 am. 4        | **Gapped by 10 within each parent** — a convention, not a constraint (§9)                 |
| `conditional`   | String(30)                     | no       | SPEC-01 §2 am. 3 (D-47) | A **predicate name** (`shipsUi`), not a boolean. Null on a non-Conditional step           |
| `requiresHuman` | Boolean                        | yes      | SPEC-02 §2 am. 2        | D-35's rule as data. Exactly one step carries `true` (`human-review`)                     |
| `driver`        | String(30)                     | yes      | SPEC-02 §2 am. 2        | The slash command. Remediation text is generated from it (SPEC-02 BR-31)                  |
| `parent`        | Association to MethodologyStep | no       | SPEC-02 §2 am. 5        | **Self-reference.** Subtask steps hang off a stage step; only `sprint-build` has children |
| `methodology`   | Association to Methodology     | yes      | **D-161**               | The composition parent. Slice 1 has one value on all 16 rows                              |

Sixteen rows seeded by `CNV-001` — nine stage steps and seven subtask steps under `sprint-build`
(SPEC-02 §3.1).

---

## 7. Register Entities

Four registers, **all workspace-scoped** — [SPEC-07](specs/SPEC-07-CHAIN-AND-REGISTERS.md) BR-18
states it for `RPT-004` and SPEC-05 BR-20 for health. §11's `workspace` association (D-163) is what
makes that scope a navigable path rather than a query the model cannot express.

### 7.1 Defect

| Attribute     | Type                          | Required | Requiring spec                  | Notes                                                                     |
| ------------- | ----------------------------- | -------- | ------------------------------- | ------------------------------------------------------------------------- |
| `number`      | Integer                       | yes      | SPEC-07 BR-20, BR-22, **D-280** | The per-workspace defect sequence, ≥ 1, unique per workspace. Assigned on create (highest + 1); the migrated rows carry their log ID's number. Rendered `D-001` by a formatter |
| `severity`    | Association to DefectSeverity | yes      | SPEC-01 BR-18                   | Critical · High · Medium · Low                                            |
| `status`      | Association to DefectStatus   | yes      | SPEC-01 BR-18                   | Open · Closed                                                             |
| `title`       | String(200)                   | yes      | SPEC-01 §2                      |                                                                           |
| `description` | LargeString                   | yes      | SPEC-01 §2, SPEC-07 BR-20       | Rendered on expansion; SPEC-03 BR-23 folds the Open Defect's content here |
| `references`  | LargeString                   | no       | SPEC-01 §2                      | Free text — the `file:line` list a caller supplies                        |
| `resolution`  | LargeString                   | no       | SPEC-01 §2                      | Nulled on an Open Defect in **both directions** (SPEC-03 BR-23)           |
| `milestone`   | Association to Milestone      | no       | SPEC-03 §2 am. 6                | **At least one of `milestone` / `initiative`** (§9)                       |
| `initiative`  | Association to Initiative     | no       | SPEC-03 §2 am. 6, SPEC-08 am. 2 | Every seeded Defect links here with a null story (SPEC-03 BR-21)         |
| `workspace`   | Association to Workspace      | yes      | **D-163**                       | The scope root                                                            |

**No date attribute, and that is a ruling.** `RPT-004` orders Defects **Open before Closed, then
severity descending, then by ID** (SPEC-07 BR-22; the ID is `number`, D-280 — ~~the stored UUID, D-279~~) — no rule anywhere orders or renders a Defect by
date. Adding a `loggedAt` on D-72's precedent would be an attribute nothing tests (D-22). Its sort
key uses `createdAt` (§10), which is a **load fact** on the four migrated rows and is not claimed to
be anything else.

### 7.2 Decision

| Attribute    | Type                      | Required | Requiring spec          | Notes                                                                        |
| ------------ | ------------------------- | -------- | ----------------------- | ---------------------------------------------------------------------------- |
| `decision`   | LargeString               | yes      | SPEC-01 §2              |                                                                              |
| `rationale`  | LargeString               | no       | SPEC-03 §2 am. 8 (D-65) | Nullable — one seeded decision records none. Renders explicit "not recorded" |
| `context`    | LargeString               | no       | SPEC-01 §2, SPEC-03 §2  | Not rendered by `RPT-004` (SPEC-07 BR-23)                                    |
| `options`    | LargeString               | no       | SPEC-01 §2, SPEC-03 §2  | Not rendered by `RPT-004`                                                    |
| `decidedAt`  | DateTime                  | yes      | SPEC-07 §2 am. 2 (D-92) | `@cds.on.insert: $now`. `CNV-003` seeds 2026-07-10 on all five               |
| `initiative` | Association to Initiative | no       | SPEC-01 §2              | Target when set                                                              |
| `milestone`  | Association to Milestone  | no       | SPEC-01 §2              | Target when set                                                              |
| `workspace`  | Association to Workspace  | yes      | **D-163**               | The scope root — **and the target when both links are null**                 |

SPEC-01 §2 types `target` as **Workspace | Initiative | Milestone**. That trichotomy is modelled as
**two nullable links plus the mandatory scope**, on `Financial Planner` D-44's precedent (explicit
nullable FKs over a polymorphic column): a null-null Decision targets its Workspace. Two columns, not
three, and the scope association earns its keep twice.

### 7.3 Activity

| Attribute    | Type                        | Required | Requiring spec            | Notes                                                                                 |
| ------------ | --------------------------- | -------- | ------------------------- | ------------------------------------------------------------------------------------- |
| `kind`       | Association to ActivityKind | yes      | SPEC-07 §2 am. 1          | **16 values** (§8)                                                                    |
| `actor`      | Association to Actor        | yes      | SPEC-02 §2 am. 6, D-166   | The caller's declared identity, carrying its own `kind` (§8.2)                        |
| `target`     | String(120)                 | yes      | SPEC-01 §2, SPEC-07 BR-28 | A reference **string**, not a foreign key — see below                                 |
| `payload`    | LargeString                 | no       | SPEC-01 §2                | JSON-encoded. Renders only on expansion; **no summary is derived from it** (BR-29)    |
| `occurredAt` | **Timestamp**               | yes      | SPEC-01 §2                | The domain clock. `RPT-004` orders by it and **never** by `createdAt` (SPEC-07 BR-26). **Timestamp, not DateTime — amended at `SPEC-01` (D-221):** both drivers render a `DateTime` to whole seconds on read, so two events written inside one second come back tied on the column this register is ordered by |
| `workspace`  | Association to Workspace    | yes      | **D-163**                 | The scope root                                                                        |

**`target` is a String, and that is deliberate.** Sixteen kinds point at eight different entity types
(Workspace, Initiative, Milestone, Task, Subtask, Defect, Decision, TestRun). Explicit nullable FKs —
Financial Planner D-44's answer for six targets on one entity — would add eight columns of which
seven are null on every row, and would put referential integrity on rows that must survive as
written: an Activity is an append-only historical record, so a cascade or a blocked delete is the
wrong behaviour, not a safety net. The value is the qualified reference the verbs already use
(`{workspace-slug}/{storyId}`, `{workspace-slug}/{storyId}#{stepCode}`), which SPEC-07 BR-20 relies on
for the Defect `Scope` column too.

**Cost, stated:** `Activity.target` has no referential integrity and nothing prevents a dangling
reference. Nothing deletes a Milestone, an Initiative or a Workspace in slice 1, so no fixture can
produce one — which is why this is acceptable now and is the first thing to revisit when deletion
arrives.

### 7.4 TestRun

| Attribute     | Type                      | Required | Requiring spec           | Notes                                                                        |
| ------------- | ------------------------- | -------- | ------------------------ | ---------------------------------------------------------------------------- |
| `total`       | Integer                   | yes      | SPEC-01 §2               |                                                                              |
| `passed`      | Integer                   | yes      | SPEC-01 §2               |                                                                              |
| `failed`      | Integer                   | yes      | SPEC-01 §2               |                                                                              |
| `pending`     | Integer                   | no       | SPEC-03 §2 am. 7         |                                                                              |
| `durationMs`  | Integer                   | no       | SPEC-03 §2 am. 7         | Elapsed ms from `startTime` (SPEC-09 BR-07)                                  |
| `linesPct`    | Decimal(5,2)              | no       | SPEC-09 §2 am. 2         | Jest's coverage summary is optional — a run without `--coverage` has neither |
| `branchesPct` | Decimal(5,2)              | no       | SPEC-09 §2 am. 2         |                                                                              |
| `failures`    | LargeString               | no       | SPEC-09 BR-07            | JSON array of `{suite, title, message}` — **three fields, not four** (D-106) |
| `executedAt`  | DateTime                  | yes      | SPEC-01 §2 am. 4 (D-105) | Not null. A missing value surfaces as `ASSERT_NOT_NULL` verbatim (D-46)      |
| `task`        | Association to Task       | no       | SPEC-03 §2 am. 7         | **At least one of `task` / `initiative`** (§9)                               |
| `initiative`  | Association to Initiative | no       | SPEC-03 §2 am. 7         | Workspace mode's link target (D-104)                                         |
| `workspace`   | Association to Workspace  | yes      | **D-163**                | The scope root                                                               |

`failures` and `payload` are **JSON-encoded `LargeString`, not CDS `array of`**. A `LargeString` is
byte-stable across a CSV export and reload, which `INT-007`'s round-trip depends on (SPEC-11 BR-19),
and it maps identically on Postgres and SQLite — which matters while R1 is unexecuted (§13).

---

## 8. Code Lists

Twelve code lists. **No `String enum` anywhere** — the shared standards rule a CodeList entity for
any finite vocabulary needing dropdown UX, and the exemplar's §9 Enum Values table predates that
rule. Every code list is `{ key code : String; name : String; }` with `@Common: { Text: name,
TextArrangement: #TextOnly }` and `ValueListWithFixedValues` where a Form binds it.

**The aspect behind that shape is this module's own, not `sap.common.CodeList` (D-219, `SPEC-01`).**
CAP's built-in declares `name` and `descr` as `localized`, which emits a `_texts` table per entity
plus `sap.common.Languages` — **12 tables and 12 views beyond the 25 this document counts**, and
`INT-007` exports tables. The shape above is taken literally instead.

| Code list          | `code` values                                                                                                                                                                                                                                                                        | Rows | `name`                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | -------------------------------------------- |
| `ActivityKind`     | `migration` · `checkpoint` · `statusUpdate` · `focusChange` · `initiativeStatus` · `lesson` · `sprintPlanned` · `storyAdded` · `stageStarted` · `stageCompleted` · `subtaskCompleted` · `stageReopened` · `defectLogged` · `defectResolved` · `decisionRecorded` · `testRunRecorded` | 16   | Title Case — "Stage Started"                 |
| `Actor`            | `sandro` · `implementer` · `test-author` · `gate-runner` · `build-briefer` · `pm-update` · `test-report` · `migration`                                                                                                                                                               | 8    | Title Case — "Test Author"                   |
| `ActorKind`        | `human` · `agent` · `system`                                                                                                                                                                                                                                                         | 3    | Title Case                                   |
| `DefectSeverity`   | `Critical` · `High` · `Medium` · `Low`                                                                                                                                                                                                                                               | 4    | Same as the code                             |
| `DefectStatus`     | `Open` · `Closed`                                                                                                                                                                                                                                                                    | 2    | Same as the code                             |
| `FricewType`       | `Interface` · `Conversion` · `Enhancement` · `Form` · `Report` · `Workflow`                                                                                                                                                                                                          | 6    | Same as the code                             |
| `HealthState`      | `Healthy` · `NeedsAttention` · `Struggling`                                                                                                                                                                                                                                          | 3    | "Healthy" · "Needs Attention" · "Struggling" |
| `InitiativeStatus` | `Active` · `Complete`                                                                                                                                                                                                                                                                | 2    | Same as the code                             |
| `MilestoneStatus`  | `backlog` · `inProgress` · `done`                                                                                                                                                                                                                                                    | 3    | "Backlog" · "In Progress" · "Done"           |
| `StepKind`         | `Required` · `Conditional` · `Recommended`                                                                                                                                                                                                                                           | 3    | Same as the code                             |
| `SubtaskStatus`    | `notStarted` · `complete`                                                                                                                                                                                                                                                            | 2    | "Not Started" · "Complete"                   |
| `TaskStatus`       | `notStarted` · `inProgress` · `complete`                                                                                                                                                                                                                                             | 3    | "Not Started" · "In Progress" · "Complete"   |

**Two code lists have rows and no stored foreign key**, and that is correct rather than an oversight:
`HealthState` and `MilestoneStatus` back **virtual** elements on `ProjectView` (§11), because both
values are computed on read and persisted nowhere (SPEC-05 §2 am. 4; §5 here). `INT-007` still
exports both — a code list is a table with rows (SPEC-11 §2).

### 8.1 Casing (D-165) — discharging SPEC-05 §2 amendment 6

SPEC-05 §2 amendment 6 flagged "two code-list casing conventions" for this stage to settle once.
**Measured, the flagged divergence does not exist.** It described `Activity.kind`'s `checkpoint` and
`migration` as lowercase against camelCase for the rest — but a one-word camelCase identifier **is**
lowercase. All sixteen `ActivityKind` codes are camelCase; two of them happen to be single words.

The **cross-list** divergence is real. The ruling is one rule with one exception, not a normalisation:

> **A `code` is the literal an Approved spec already froze. Where no spec froze an identifier, the
> `code` is camelCase and the `name` carries the phrase.**

| Shape                 | Code lists                                                                                            | What froze it                                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **PascalCase**        | `DefectSeverity`, `DefectStatus`, `FricewType`, `HealthState`, `InitiativeStatus`, `StepKind` — **6** | SPEC-01 FUT-014 (`Interface`), SPEC-01 BR-18 and SPEC-03 BR-20 (`High/Closed`), SPEC-02 §3.1's table, D-62, D-70 |
| **camelCase**         | `ActivityKind`, `ActorKind` — **2**                                                                   | SPEC-07 §2 am. 1's sixteen; `ActorKind` is minted here                                                           |
| **Mixed camel/kebab** | `Actor` — **1**                                                                                       | Agent codes mirror the `.claude/` folder name; `sandro` and `migration` are single words                         |
| **camelCase (new)**   | `MilestoneStatus`, `SubtaskStatus`, `TaskStatus` — **3**                                              | **Nothing.** See below                                                                                           |

Six plus two plus one plus three is twelve.

**The three status lists are the exception, and the reason is measurable.** SPEC-02 §2 and §3 write
their vocabularies as `Not Started`, `In Progress`, `Backlog` — **display phrases containing a
space**, not identifiers. They are the only three of the twelve where no spec ever froze an
identifier-shaped literal, and a key with a space is a poor primary key, a poor CSV column value and
a poor URL segment. So these three take a camelCase `code` and carry the spec's phrase in `name`.
Nothing a person sees changes.

**No other value is renamed.** Renaming `Interface`, the severity words or the step kinds for
cosmetic consistency would amend five Approved specs and their FUTs to change nothing a user sees.
`MethodologyStep.code` is kebab-case for the same reason and is not a code list — its slugs are
frozen by SPEC-02 FUT-002's contract with SPEC-01's own FUTs.

The rule governs the **next** code list; the existing ones are recorded as they stand, with what
froze each.

### 8.2 `Actor` is a code list with a kind (D-166)

SPEC-02 §2 amendment 6 asked for "a kind" on the actor identity and stated slice 1's form as
"identities are enumerated and `sandro` is the only human; anything else is an agent."

**That rule is already false against an Approved spec.** SPEC-09 §2 amendment 4 adds `test-report`
and says in terms that it is **not an agent** — "which is new; every prior value names an agent or
`sandro`". An open-set rule of the form _not-sandro ⟹ agent_ therefore misclassifies a value the
module already carries, and cannot distinguish it from a typo.

So `Actor` is a code list of eight identities, each with a mandatory `kind` → `ActorKind`:

| `code`          | `kind`   | Introduced by     |
| --------------- | -------- | ----------------- |
| `sandro`        | `human`  | SPEC-02 §2 am. 6  |
| `implementer`   | `agent`  | SPEC-01 §3.1      |
| `test-author`   | `agent`  | SPEC-01 §3.1      |
| `gate-runner`   | `agent`  | SPEC-01 §3.1      |
| `build-briefer` | `agent`  | SPEC-08 §2 am. 3  |
| `pm-update`     | `agent`  | SPEC-08 §2 am. 3  |
| `test-report`   | `system` | SPEC-09 §2 am. 4  |
| `migration`     | `system` | SPEC-03 §2 am. 10 |

SPEC-02 BR-23 (`complete_stage` on a `requiresHuman` step is rejected for an agent caller) becomes
`actor.kind.code != 'human'` — referential integrity plus one lookup, not a string comparison against
an open set. SPEC-07 BR-30's machine/human split is the same test read the other way, and is
unaffected: `system` falls in the machine half exactly as `agent` does.

**Cost, stated — and it depends on a flag.** An unseeded actor is rejected at insert **only because
`cds.features.assert_integrity` is set to `'DB'` (§9, D-173)**. At CAP's default of `false` an
unrecognised actor is written silently and this ruling buys nothing — measured while running R1.
Adding an agent to `.claude/` therefore requires one seed row before it may write. That is the intended behaviour — D-05 removed the CRUD escape
hatch so that nothing writes into the state of record unaccountably, and an unrecognised writer is
the same class of thing.

---

## 9. Constraints — Annotation or Handler

The shared standards say reach for a CAP built-in before writing a handler. Every constraint is
classified, **with the reason**, so a build persona does not simplify a deliberate handler back into
an annotation.

**Every row below was executed against PostgreSQL 17.6 while running R1 (§15), and four of them
changed as a result.** The annotations this table originally assumed are not all the annotations CAP
9.8.4 has.

| Constraint                                                            | Mechanism                                         | Why                                                                                                                                                                                                            |
| --------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Workspace.slug` unique                                               | `@assert.unique.slug: [slug]` — entity level      | **Measured (D-172):** the field-level form `slug : String(30) @assert.unique` fires nothing. Two Workspaces with slug `financial-planner` were written before it was caught                                    |
| `Initiative.position` unique within Workspace                         | `@assert.unique.position: [workspace, position]`  | SPEC-04 §2 am. 1. Entity level, per the row above                                                                                                                                                              |
| `Milestone.position` unique within Initiative                         | `@assert.unique.position: [initiative, position]` | SPEC-04 §2 am. 2. Entity level, per the row above                                                                                                                                                              |
| `Defect.number` unique within Workspace                               | `@assert.unique.number: [workspace, number]`      | D-280. Entity level, per the rows above. A clash surfaces as the driver's unique violation                                                                                                                      |
| `Defect.number` ≥ 1                                                   | `@assert.range: [1, _]` on `TrackerService.Defects` | D-280. Emits `ASSERT_RANGE`; the sequence starts where the planner's log did                                                                                                                                  |
| **`Defect.number` present**                                           | **`not null` + the create-handler**               | D-280. **Not `@mandatory`**: CAP runs its input check before any custom `before` handler, so an unnumbered create would be refused before the handler could number it. The column stays `not null`        |
| `Initiative.branch` present                                           | `@mandatory`                                      | SPEC-06 §2 am. 3. **Measured (D-172): surfaces as `ASSERT_MANDATORY`, not `ASSERT_NOT_NULL`** — SPEC-06's own wording is corrected (§14)                                                                       |
| `TestRun.executedAt` present                                          | `@mandatory`                                      | D-46 / D-105 — the mechanism decides the message verbatim, and the message is `ASSERT_MANDATORY`. A bare `not null` column is a **different** declaration, and one CAP cannot add to a populated table (§15.2) |
| `Decision.decidedAt` present                                          | `@mandatory` + `@cds.on.insert: $now`             | SPEC-07 §2 am. 2. No verb signature changes; `CNV-003`'s seed is the only override                                                                                                                             |
| Every association to a code list resolves to a seeded row             | **`cds.features.assert_integrity: 'DB'`**         | **Measured (D-173):** the default is `false`, so an unseeded code is accepted silently. With `'DB'` Postgres rejects it (`23503`). The literal `true` is invalid — CAP requires `DB` or `RT`                   |
| **`Milestone.fricewType` is in the `FricewType` code list**          | **handler** first — the shared create-handler; DB integrity is the backstop | **D-275 (SPEC-06 BR-18).** The row above alone would surface Postgres `23503` as a raw driver error, and that path is unmeasured under SQLite. The handler rejects 400 `verb.value.notInCodeList`, naming the six values. On the verb path, zod's enum check sits in front |
| **`Initiative.mergeCommit` and `tag` present when `status` Complete** | **handler** — the shared create/update handler    | **Measured (D-171): cross-field `@assert: (expr)` is not a CAP 9.8.4 feature and fires nothing.** An Initiative was set Complete with both fields null and no error was raised                                 |
| **`Defect` has at least one of `milestone` / `initiative`**           | **handler**                                       | Same measurement. An orphan Defect was written and accepted (SPEC-03 §2 am. 6, SPEC-08 §2 am. 2)                                                                                                               |
| **`TestRun` has at least one of `task` / `initiative`**               | **handler**                                       | Same measurement (SPEC-03 §2 am. 7)                                                                                                                                                                            |
| **`Initiative.name` unique within Workspace**                         | **handler** — the shared create-handler           | SPEC-06 §2 am. 2 rules this out of `@assert.unique` by name: it must reject 409 with a named key. **Measured: the handler path works on Postgres** — the equivalent `storyId` guard returned 409               |
| **`Milestone.storyId` unique within Workspace**                       | **handler** — the shared create-handler           | SPEC-06 BR-17, BR-19, same reason. D-79 gives both entities one shared create-handler. **Measured: returns 409 with the named key on Postgres.** **Scope corrected by D-246**: the handler counts across the Workspace; D-232's `@assert.unique.storyId: [initiative, storyId]` stays as a narrower store backstop, since `@assert.unique` cannot key through `initiative` to the Workspace                                                                       |
| **No format assertion on `Initiative.branch`**                        | **neither**                                       | SPEC-06 BR-11 rules it out; recorded so its absence reads as a decision                                                                                                                                        |
| `MethodologyStep.conditional` names only `shipsUi`                    | **neither** — `CNV-001` seed check                | A CSV seed cannot refuse a row (D-240); a violating seed is caught by SPEC-02 FUT-001 and FUT-003. A model constraint over one legal value would be a second enforcement of a seed-time check                  |
| `MethodologyStep.position` gapped by 10                               | **convention**                                    | SPEC-02 §2 am. 4. Nothing enforces the gap; it exists so a step can be inserted between two                                                                                                                    |

### 9.1 What CAP 9.8.4 actually supports (D-171)

Measured in the installed compiler rather than inferred from the shared standards:

| Annotation                          | Occurrences in `@sap/cds-compiler` + `@sap/cds` | Verdict                              |
| ----------------------------------- | ----------------------------------------------- | ------------------------------------ |
| `@assert.integrity`                 | 11                                              | Supported — `DB` or `RT`, not `true` |
| `@assert.range`                     | 10                                              | Supported — emits `ASSERT_RANGE`     |
| `@assert.unique`                    | 7                                               | Supported — **entity level only**    |
| `@assert.format`                    | 6                                               | Supported — emits `ASSERT_FORMAT`    |
| `@assert.enum`                      | 2                                               | Supported — emits `ASSERT_ENUM`      |
| **`@assert.constraint`**            | **0**                                           | **Does not exist**                   |
| **A boolean-expression `@assert:`** | **0**                                           | **Does not exist**                   |

The emitted keys are `ASSERT_MANDATORY`, `ASSERT_RANGE`, `ASSERT_NOT_NULL`, `ASSERT_DATA_TYPE`,
`ASSERT_FORMAT`, `ASSERT_ENUM` and `ASSERT_ARRAY`. **There is no `ASSERT_UNIQUE`** — `@assert.unique`
compiles to a database unique index, so a violation surfaces as the driver's own error. That is still
D-46's verbatim pass-through, but the message is Postgres's rather than CAP's.

**This corrects a shared standard, not only this document.** `Financial Planner/CLAUDE.md` lists
"`@assert: (case when … then …)` for cross-field" among the annotations to reach for before writing a
handler. At the pinned runtime that annotation does nothing at all, so a build persona following it
would ship a constraint that silently never fires. Corrected in-session (§14), because it is a live
agent instruction rather than documentation.

## 10. Sort Keys (D-164)

[SPEC-11](specs/SPEC-11-PROJECT-STATE-EXPORTER.md) BR-07 places a **standing requirement** on this
stage: every persisted entity declares a stable sort key with its own key column as the final
tiebreak, and append-growing entities lead with a temporal column (D-125).

**Mechanism: a CDS annotation, `@lifeos.sortKey`, read from the CSN by `INT-007`.**

| Option                            | Rejected because                                                                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A new attribute per entity        | SPEC-11 §2 declares **no new attribute**, and BR-07 says the key is a property the model must have, not a column                                                       |
| A hardcoded table in the exporter | It drifts silently the moment an entity is added, and no linter exists that would catch it — the exporter would export a new table in UUID order and nobody would know |
| A convention documented here only | Same drift, one indirection further away                                                                                                                               |

The annotation wins on a fact already true of the exporter: SPEC-11 BR-06 **already reads the CSN**
to enumerate entities and filter draft shadows, so reading one more annotation off each entity costs
nothing and keeps the declaration next to the thing it describes. It is also the shared standards'
own preference — annotations over custom code.

| Entity            | `@lifeos.sortKey`                                     | Note                                                    |
| ----------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| `Area`            | `name`, `ID`                                          |                                                         |
| `Engagement`      | `area_ID`, `name`, `ID`                               |                                                         |
| `Workspace`       | `slug`, `ID`                                          |                                                         |
| `Initiative`      | `workspace_ID`, `position`, `ID`                      |                                                         |
| `Milestone`       | `initiative_ID`, `position`, `ID`                     |                                                         |
| `Task`            | `milestone_ID`, `step_code`, `ID`                     | Groups a chain contiguously                             |
| `Subtask`         | `task_ID`, `step_code`, `ID`                          |                                                         |
| `Methodology`     | `code`                                                | `code` is the key; already total                        |
| `MethodologyStep` | `methodology_code`, `parent_code`, `position`, `code` | Chain order, and still total                            |
| `Defect`          | `createdAt`, `ID`                                     | Append-growing; `createdAt` is its only clock (§7.1)    |
| `Decision`        | `decidedAt`, `ID`                                     | Append-growing. All five seeded rows tie at 2026-07-10  |
| `Activity`        | `occurredAt`, `ID`                                    | **D-125** — temporal first, so growth appends           |
| `TestRun`         | `executedAt`, `ID`                                    | **D-125** — one row per `npm test`, several times a day |
| Every code list   | `code`                                                | The key; already total                                  |

`ID` last is what makes each key total on the **eleven** `cuid`-keyed domain entities; `Methodology`
and `MethodologyStep` are keyed by `code` instead, which is already total on its own. The temporal
column first on the **four** append-growing entities — the four registers — is what makes growth a
diff of appended lines rather than a scatter (D-125).

---

## 11. The Read Projection (D-163)

[DS-001](DESIGN_SYSTEM.md) §5.3 places the largest single requirement this stage inherits: the
`project_view` payload must be expressible as a **read-only entity whose collections are navigation
properties**, because `sap.fe.macros` binds collections rather than arbitrary JSON (D-145, SPEC-01
BR-22a). D-145 named the requirement and not the CAP construct; this section names it.

**`ProjectView` is a read-only projection on `Workspace`** — not a CDS `select from` view, not a
function import, and not a second stored entity.

**The writable entity carries `@cds.redirection.target` (D-174), and that is not optional.** Measured
while running R1: a service exposing both `Workspace` and a projection of `Workspace` **fails to
compile** — CAP cannot decide which one `Defect:workspace` and `Initiative:workspace` should
redirect to, and raises four errors naming both candidates. The **writable** entity is the target,
because D-79's shared create-handler writes there and both Forms bind it.

**Corrected at `SPEC-01` (D-220): the annotation goes on the _service_ entity, not the database one.**
Measured while building: on `com.lifeos.projecttracker.Workspace` it does not resolve the tie, because
annotations propagate into every projection and both candidates then carry it. It sits on
`TrackerService.Workspaces`. **A second occurrence no document predicted was found at the same time** —
`TrackerService.Tasks` against the `TaskQueueItem` view built over `Task` — and takes the same
annotation.

| Rejected construct         | Why                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| A CDS `select from` view   | A view flattens into rows. The registers would arrive as columns of a join, not as bindable collections |
| A function / action        | An opaque result — exactly what D-145 rules out                                                         |
| A separate composed entity | It would duplicate persisted data and need writing, which contradicts read-only                         |

### 11.1 Shape

| Element                                                                                      | Kind                         | Source                                                                                                                                                          |
| -------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`, `name`, `currentFocus`                                                               | direct                       | `Workspace` (§4.3)                                                                                                                                              |
| `health`                                                                                     | **virtual** → `HealthState`  | `ENH-003`, computed in an `after READ` handler (SPEC-05 BR-02)                                                                                                  |
| `healthReasons`, `healthSummary`                                                             | **virtual** — `many HealthReasonItem` (`depth`, `signal`, `band`, `targetKind`, `target`, `detail`) and String(200) | `ENH-003`'s reason chain, walk-ordered (SPEC-05 BR-04, BR-15, BR-29; D-253, D-270). The one collection-valued complex type on the projection: the chain is a plain `sap.m.List` binding, not an FE macro |
| `currentInitiativeID`, `currentInitiativeName`, `currentInitiativeStatus`, `currentFocusChangedAt`, `gateInitiativeName`, `currentInitiativeIncompleteStories` | **virtual** | RPT-001 §1, §2 and §4 (SPEC-05 BR-20, BR-21, BR-25) and the D-73 warning source (BR-35; D-270) |
| `priorSprintOpenWork` | **virtual** — `many PriorSprintOpenItem` (`initiativeName`, `storyRef`) | FRM-002's on-open notice (SPEC-06 BR-31; D-276). It lists every Active Initiative's Milestones that hold incomplete Tasks, using the incompleteness rule of `currentInitiativeIncompleteStories`, across all Active Initiatives. The same service method computes `planSprint`'s save-time warning |
| `initiatives.health`, `initiatives.milestones.health`                                        | **virtual** on `TrackerService.Initiatives` / `Milestones` | Per-node `HealthState` (SPEC-05 BR-01; D-270)                                                                                                  |
| `nextActionStory`, `nextActionStepCode`, `nextActionLabel`, `nextActionDescription`, `nextActionKind`, `nextActionDriver`, `nextActionRequiresHuman`, `nextActionStatus`, `nextActionTier` | **virtual** | `ENH-002` (SPEC-04 BR-11; D-265). `nextActionStory` is qualified `{slug}/{storyId}` (BR-30). Flat, because DS-001 §5.2 requires navigation only for the **collections** |
| `gateTotal`, `gatePassed`, `gateFailed`, `gateLinesPct`, `gateBranchesPct`, `gateExecutedAt` | **virtual**                  | The most recent `TestRun` (SPEC-05 BR-24). "Most recent" is not expressible in an `on` condition, so it is a handler-filled scalar set rather than a navigation |
| `initiatives` → `milestones` → `tasks` → `subtasks`                                          | navigation                   | Each Milestone's chain (SPEC-07 BR-04, BR-05)                                                                                                                   |
| `taskQueue`                                                                                  | navigation → `TaskQueueItem` | The queue (SPEC-04, `RPT-002`)                                                                                                                                  |
| `recentCompletions`                                                                          | navigation → `CompletedTaskItem` | Recently completed, capped at 5 (SPEC-04 BR-26; D-265)                                                                                                      |
| `defects`, `decisions`, `activities`                                                         | navigation                   | The three registers (SPEC-07 `RPT-004`), ordered by each table's `@UI.PresentationVariant` `SortOrder` (SPEC-07 BR-22, BR-25, BR-26; D-285) — Defects by the CDS rank columns `statusRank` then `severityRank` (`srv/tracker/calculations.cds`), then `number` (D-280); Decisions by `decidedAt` descending, then `ID`; Activities by `occurredAt` descending |

`TestRun` has **no collection** on the projection — it is written-only in slice 1 and surfaces as
`RPT-001`'s gate tile (D-19, SPEC-07 §3.2).

`TaskQueueItem` is a **read-only CDS view over `Task`** filtered to incomplete rows, carrying a
flattened `workspace` element so the association from `ProjectView` is one hop. The filter lives in
the view. ~~ENH-002's ordering lives in `@UI.PresentationVariant`.~~ **Corrected by D-265:** BR-07's
tier is computed, not a column, so no `SortOrder` can express it. `TrackerService.TaskQueueItems`
returns its rows in ENH-002 order from an `after READ` handler. That handler also fills the virtual
`tier` and `blockerStepCode` (SPEC-04 BR-25, the same computation as SPEC-02 BR-19). Its
`PresentationVariant` carries `Visualizations` only, which is a stated carve-out from the shared
annotation rule. The view itself gains `story` (`slug || '/' || storyId`), `kindCode` and
`requiresHuman`, read from the values stored on `Task` (v1.3).

`CompletedTaskItem` (D-265) is the second read-only CDS view over `Task`, filtered to
`completedAt is not null`. It carries `story`, `stepCode`, `stepName`, `completedAt` and a flattened
`workspaceId`. `TrackerService.CompletedTaskItems` adds a virtual `completedBy`, the `Actor` code that
the handler reads from the Task's most recent completion `Activity` (SPEC-04 BR-27). Its `SortOrder`
is `completedAt` descending and the handler caps it at 5 (BR-26). A reopen clears `completedAt`, so the
row leaves the view (BR-28). Neither view persists anything.

### 11.2 The `workspace` association, and why the four registers gain one

`Defect`, `Decision`, `Activity` and `TestRun` each gain a **mandatory `workspace` association**.
This is an addition beyond what any spec's §2 listed, and it is an amendment (§14) rather than an
invention, because the requirement it satisfies is already in three Approved specs:

- All three registers are **workspace-scoped** — SPEC-07 BR-18 rules it, with the deciding argument
  that an Initiative-scoped Defect table would let `RPT-001`'s header read `NeedsAttention` on a
  Defect the register on the same page does not show.
- Health reads open Defects **workspace-wide**, because **D-71**'s roll-up terminates at the
  Workspace — the fact SPEC-07 BR-18 reasons from.
- `record_test_run` and `log_defect` both carry a workspace mode (D-96, D-104), so a workspace is
  always determinable at write time.

Without it there is no navigable path. A `Defect` links to a Milestone **or** an Initiative, so
"every Defect in this Workspace" is a union of two paths, which one association `on` condition cannot
express; and a `Decision` may target the Workspace itself, in which case no path exists at all. The
alternative — an `on` condition traversing `milestone.initiative.workspace` — is undefined for
exactly the rows the registers must show.

---

## 12. Computed at Runtime — Not Stored

Values that look like columns and are not. Each is a stated "no column".

| Value                     | Computed from                                            | Computed by | Ruling                     |
| ------------------------- | -------------------------------------------------------- | ----------- | -------------------------- |
| **Workspace health**      | Open Defects, stalled Tasks, the most recent TestRun     | `ENH-003`   | SPEC-05 §2 am. 4, BR-02    |
| **`Milestone.status`**    | The Milestone's Tasks and their blocking kinds           | Derivation  | SPEC-02 BR-17; **§5** here |
| **`Milestone.createdDone`** | Supplied on create by the caller — `CNV-002` only | Read by `ENH-001`'s create-handler | SPEC-02 BR-37, D-244; §4.5 |
| **The next action**       | Initiative and Milestone `position`, then chain position | `ENH-002`   | SPEC-04                    |
| **The task queue**        | Incomplete Tasks in the Workspace, in resolution order   | `ENH-002`   | SPEC-04; §11.1             |
| **Queue tier and blocker** | The row's Milestone's Tasks                             | `ENH-002`   | SPEC-04 BR-05, BR-25; D-265 |
| **Completed by**          | The Task's most recent completion `Activity`             | `RPT-002`   | SPEC-04 BR-27; D-265       |
| **Prior-sprint open work** | Active Initiatives' Milestones with incomplete Tasks    | The `ProjectView` handler | SPEC-06 BR-26, BR-31; D-276; §11.1 |
| **Defect `Scope`**        | Whichever of `milestone` / `initiative` is present       | `RPT-004`   | SPEC-07 BR-20              |
| **Machine / human label** | `actor.kind`                                             | `RPT-004`   | SPEC-07 BR-30; **§8.2**    |

`INT-007` exports **none** of these — nothing derived is persisted, and the exporter reads persisted
columns only (SPEC-11 §2).

---

## 13. Draft Enablement

**No entity in this module is draft-enabled.** This is inherited from [DS-001](DESIGN_SYSTEM.md) §4.3
(D-144) and is not re-decided here. It closes what SPEC-11 BR-06 left open, and BR-06's filter text
stays unchanged — it is unconditional by design, excluding whatever the CSN marks as a draft shadow
and asserting nothing about whether that set is non-empty.

Consequence for this document: no entity carries `@odata.draft.enabled`, and no table below has a
draft shadow. `INT-007` will find none to filter, which is the correct outcome rather than a sign the
filter is wrong.

---

## 14. Amendments

Nine, **all applied in-session**. Six touch a spec — **all six on Approved specs**, across five
distinct specs, because `SPEC-02` is amended twice. The ninth reaches outside this module, into the
shared standards.

| #   | Target                                                                                                 | Change                                                                                                                                                                                                                                                                                                                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | [SPEC-02](specs/SPEC-02-METHODOLOGY-AND-STAGE-ENFORCEMENT.md) BR-17 (Approved)                         | Gains an explicit empty-Task-set clause: **Done**, because chainless ⟺ created Done (D-162, §5). The rule as written was not a total function                                                                                                                                                                                                                                                       |
| 2   | [SPEC-01](specs/SPEC-01-MCP-INTENT-VERB-LAYER.md) §2 (Approved)                                        | `Activity`, `Defect`, `Decision` and `TestRun` gain a mandatory `workspace` association (D-163, §11.2). **No verb signature changes** — every write verb already resolves a workspace                                                                                                                                                                                                               |
| 3   | [SPEC-03](specs/SPEC-03-FINANCIAL-PLANNER-MIGRATION-LOAD.md) §2 (Approved)                             | Same association on the four registers `CNV-003` seeds; the load sets it from the Workspace it is loading into                                                                                                                                                                                                                                                                                      |
| 4   | [SPEC-05](specs/SPEC-05-WORKSPACE-HEADER-AND-HEALTH.md) §2 am. 6 (Approved)                            | **Discharged.** The flagged divergence does not exist as described. The cross-list rule is settled: **eight** of the twelve code lists keep the literal a spec froze, `ActorKind` is minted here, and the **three** status lists — the only ones whose spec text is a display phrase with a space — take a camelCase `code` with the phrase in `name`, changing nothing a person sees (D-165, §8.1) |
| 5   | [SPEC-02](specs/SPEC-02-METHODOLOGY-AND-STAGE-ENFORCEMENT.md) §2 am. 6 (Approved)                      | Superseded. "Anything else is an agent" is already false against SPEC-09 §2 am. 4's `test-report`; the identity becomes a code list with a `kind` (D-166, §8.2)                                                                                                                                                                                                                                     |
| 6   | `research/README.md` §5 R1, and D-39                                                                   | The account of **why** the binding fails is corrected — `pg` rejects the empty password client-side before any handshake; the server is never reached (D-168, §15)                                                                                                                                                                                                                                  |
| 8   | [SPEC-06](specs/SPEC-06-SPRINT-PLANNING.md) §2 am. 3 (Approved)                                        | `Initiative.branch`'s `@mandatory` violation surfaces as **`ASSERT_MANDATORY`**, not `ASSERT_NOT_NULL`. Measured against the pinned runtime while running R1 (D-172, §9.1). The ruling is unchanged — only the key it names                                                                                                                                                                         |
| 9   | **`Financial Planner/CLAUDE.md`** — the shared standards                                               | The CDS bullet lists "`@assert: (case when … then …)` for cross-field" among the annotations to reach for. **That annotation does not exist at `@sap/cds` 9.8.4** and fires nothing (D-171, §9.1). Corrected in place because it is a live agent instruction that would produce a silently-inert constraint                                                                                         |
| 10  | [SPEC-04](specs/SPEC-04-NEXT-ACTION.md) §2 (Approved), v1.4                                             | RPT-002's read surface: BR-11 flat on `ProjectView`, queue rows carry kind, `requiresHuman`, tier and blocker, and a `CompletedTaskItem` view backs `recentCompletions` (D-265, §11.1). Added before the build, not in-session. No rule or FUT changes |
| 7   | [PSV-001](PROBLEM_STATEMENT_AND_VISION.md) §8 `OI-05`, and [CLAUDE.md](../CLAUDE.md) §Folder Structure | `OI-05` marked closed by D-161 — **the last open item**. `db/`'s filling stage corrected from Data Model to Build (D-160, §3)                                                                                                                                                                                                                                                                       |

---

## 15. Risks Assigned to This Stage

**One — R1 — and it is the risk that had waited longest. It is now EXECUTED and CLOSED.**
`research/README.md` §7 routes **Data Model → RSH-002**, and D-39 assigns **R1** here by name.
Checked rather than assumed: no other row in `research/README.md` §5 names this stage. **R4 and R7
belong to `INT-007`'s own build** (D-121) and **R10 to `CNV-005`** (D-119); R9 is executed and closed
(D-140) and is not re-opened.

### 15.1 R1 — executed, and the verdict is Viable (D-170)

**Grade: `Inferred` → `Verified`.** The register's settling test — repeat the D-05 spike's `run.js`
against `@cap-js/postgres` — was run, in a scratch project outside this module's source tree, and the
scratch project was deleted afterwards.

**What ran.** A model mirroring DM-001's actual shapes — a `CodeList`, `cuid` + `managed` entities, an
association chain, compositions, a read-only projection, and a service with `before` / `on` / `after`
handlers — was deployed with `cds deploy` to a real `project_tracker` database on **PostgreSQL 17.6**
via `@cap-js/postgres`, then driven by a 20-check suite. **This is the first CDS model either Life OS
module has ever deployed to Postgres.**

**Result: 20 of 20 checks pass.** The load-bearing ones:

| Check                                                                       | Result                                                       |
| --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Service dispatches with `cds.app === undefined` — no HTTP server, no socket | **Pass** — the D-05 property holds on Postgres               |
| `managed` stamps `createdAt` / `createdBy`; `cuid` generates a UUID         | **Pass**                                                     |
| `before` / `on` / `after` handlers fire                                     | **Pass** — all three                                         |
| A handler rejection surfaces as **409 with its named key** (SPEC-06 BR-19)  | **Pass** — the shared create-handler pattern works           |
| `@mandatory` violation rejected                                             | **Pass** — as `ASSERT_MANDATORY` (§9.1)                      |
| `@assert.range` violation rejected                                          | **Pass** — as `ASSERT_RANGE`                                 |
| Transaction rollback discards the insert                                    | **Pass** — no ghost row                                      |
| **D-163's collections traverse as navigation properties**                   | **Pass** — `Workspace → initiatives → milestones`, `defects` |
| Read-only projection readable, with its `on('READ')` handler firing         | **Pass**                                                     |
| **D-164's sort key `ORDER BY` accepted**                                    | **Pass**                                                     |
| Referential integrity on a code-list association                            | **Pass — only with `assert_integrity: 'DB'`** (§9)           |

**The verdict R1 could have moved, it did not move.** RSH-001's "Viable with caveats" stands, and the
application-service handler layer behaves on Postgres as the SQLite spike said it would. **Eleven
specs — SPEC-01 … SPEC-09, SPEC-11 and SPEC-12 — are no longer provisional on R1.**

**Four findings changed this document rather than merely confirming it**, and all four are the same
class: an annotation this stage had assumed, which the pinned runtime does not have. They are
recorded at §9, §9.1 and D-171 … D-173 rather than here, because they are model rulings, not risk
outcomes.

**One credential note.** The binding works with the `postgres` superuser password. It is **not**
committed: `Financial Planner/package.json:82-88` and `Project Tracker/package.json` still declare
`"password": ""`, and the working credential was supplied at run time through the environment. Where
it should live — a gitignored `.env`, a dedicated non-superuser role, or a `pg_service.conf` — is the
**Tech Stack** stage's to rule, together with the connection configuration it already owns. This
stage measured that the binding is possible; it does not decide where the secret lives.

### 15.2 R4's mechanism was observed in passing — handed on, not owned (D-175)

R4 belongs to `INT-007`'s build (D-121) and is **not re-owned here**. But running R1 reproduced its
mechanism twice, which is worth recording where the migration story will look:

- **A second `cds.deploy` from a narrower model tried to `DROP` `cds.outbox.Messages`** and aborted
  with `migration-unsupported-table-drop`. That is exactly R4's "each deploy reads the other's model
  as prior and emits DROPs", reproduced **within one project** rather than across two — the
  `cds_model` snapshot is per database and the delta is computed against it.
- **`cds deploy` cannot add a `not null` column to a populated table.** Postgres rejects it with
  `column … contains null values` and the deployment fails. This binds `CNV-002`'s and `CNV-003`'s
  ordering directly: a column added after the load needs a default or a backfill, not a redeploy.

Both are `Verified` observations of R4's code path. **R4's own settling test — two projects deploying
into one schema — was not run**, because D-29 gives each module its own database and D-121 gives the
drill to `INT-007`.

## 16. Open Items Resolved

| Item      | Ruling                                                                                                                                                                                                                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **OI-05** | **Resolved (D-161, §6).** Methodology is structurally generic and functionally singular: `Methodology` composes `MethodologyStep`, and nothing selects between methodologies. **This was the last open item in the module** — OI-01 (D-31), OI-02 (D-29, D-30), OI-03 (D-35) and OI-04 (D-70) were already closed |

---

## 17. Decisions Reference

| ID        | Title                                                                                                         | Summary                                                                                                                                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **D-160** | The Data Model stage ships the document and no CDS file                                                       | `db/` stays empty until Build. No Test Strategy, no Build Plan and no `test` script exist yet, so a schema written here is code no gate covers. `CLAUDE.md`'s folder-structure claim is corrected rather than left contradicting the ruling                             |
| **D-161** | OI-05 — structurally generic, functionally singular                                                           | `Methodology` composes `MethodologyStep`; nothing selects between methodologies. Two Approved specs had already foreclosed the hardcoded direction. Cost stated: step codes are globally unique, not per-methodology                                                    |
| **D-162** | An empty Task set derives `Done`                                                                              | BR-17's ordered clauses return Backlog and D-64 returns Done; both are vacuously true. `chainless ⟺ created Done` by ENH-001 BR-09/BR-10 and D-50, so Done is correct by construction. Amends an Approved spec                                                          |
| **D-163** | The read path is a read-only projection on `Workspace`, and the four registers gain a `workspace` association | A view flattens, a function is opaque. Without the association there is no navigable path: a Defect's scope is a union of two paths and a Workspace-targeted Decision has none                                                                                          |
| **D-164** | The sort key is a CDS annotation, not an attribute or a convention                                            | SPEC-11 declares no new attribute, and the exporter already reads the CSN. A hardcoded table in the exporter drifts silently with no linter to catch it                                                                                                                 |
| **D-165** | A `code` is the literal a spec froze; three status lists are the exception                                    | The divergence SPEC-05 flagged does not exist — a one-word camelCase code **is** lowercase. Eight lists keep a frozen literal, `ActorKind` is minted here, and three carry a display phrase with a space, so those take a camelCase code and keep the phrase in `name`  |
| **D-166** | `Actor` is a code list carrying a kind                                                                        | SPEC-02's "anything not `sandro` is an agent" is already false against SPEC-09's `test-report`. Eight identities, three kinds; BR-23 becomes referential integrity plus a lookup                                                                                        |
| **D-167** | `Activity.target` is a reference string; every other target is an explicit nullable FK                        | Sixteen kinds across eight entity types would need eight columns, seven null per row, on an append-only record. Decision's trichotomy is two nullable links plus the mandatory scope                                                                                    |
| **D-168** | R1 is measured, blocked on a credential, and re-owned to Tech Stack                                           | The register's cause is wrong: `pg` rejects the empty password client-side and the server is never reached. Only `postgres`/`postgres` produces a real `28P01`. Grade stays `Inferred`                                                                                  |
| **D-170** | R1 executed and closed — Postgres is proven                                                                   | 20/20 checks on PostgreSQL 17.6 via `@cap-js/postgres`: handlers, managed fields, cuid, rollback, a 409 named key, D-163's navigation and D-164's ORDER BY. The first CDS model any Life OS module has deployed to Postgres. Eleven specs lose their provisional status |
| **D-171** | Cross-field `@assert: (expr)` does not exist; three constraints become handlers                               | `@assert.constraint` has **zero** occurrences in cds-compiler 9.8.4 and a boolean `@assert:` fires nothing — an Initiative went Complete with null `mergeCommit` and `tag`, and an orphan Defect was accepted. Corrects the shared standards, not only this document    |
| **D-172** | `@mandatory` emits `ASSERT_MANDATORY`; `@assert.unique` is entity-level and emits no CAP key                  | Two Workspaces with the same `slug` were written before the field-level form was caught. There is **no `ASSERT_UNIQUE`** — the annotation compiles to a DB unique index, so D-46's verbatim message is Postgres's                                                       |
| **D-173** | `assert_integrity` is set to `'DB'`, and the default would have made D-166 vacuous                            | CAP defaults it to `false`, and the literal `true` is rejected — `DB` or `RT` only. With `DB`, Postgres rejects an unseeded code list FK with `23503`; without it, an unrecognised actor is written silently                                                            |
| **D-174** | `Workspace` carries `@cds.redirection.target: true`                                                           | A service exposing both `Workspace` and a projection of it **fails to compile** — CAP cannot choose a redirection target for `Defect:workspace` and `Initiative:workspace`. The writable entity wins, because D-79's create-handler writes there                        |
| **D-175** | R4's mechanism observed in passing, and handed on rather than owned                                           | A second `cds.deploy` from a narrower model tried to DROP `cds.outbox.Messages`; and `cds deploy` cannot add a `not null` column to a populated table. Both bind CNV-002/CNV-003 ordering. R4's own drill stays with `INT-007` (D-121)                                  |
| **D-169** | D-159's approval gate failed a third time, and the fix is structural                                          | `TH-001` opened this stage unapproved after `IA-001` and `DS-001` did the same. The gate was step 6 of 8 in a numbered list; in `/generate-data-model` it is step **0** of Phase 6                                                                                      |

---

_This document is the entity contract for Project Tracker — 13 domain entities, 12 code lists, two
read-only projections, and the constraints, sort keys and rulings behind them. Every attribute traces
to the spec that required it; the twelve specs' Data Model sections are the input, not the reference
([D-43](DECISIONS_LOG.md)). It resolves **OI-05**, the module's last open item, and re-owns **R1**
with what was measured. Decisions are logged in the [Decisions Log](DECISIONS_LOG.md) at
D-160 … D-175. No CDS file is written here — that is the first build story's (§3), but the model was
**executed** against PostgreSQL 17.6 to close R1, and four of §9's constraint mechanisms changed
because of what that execution measured (§15.1)._
