# SPEC-13 — Macros-Only Project View

**Spec ID:** SPEC-13
**Story:** `UI5-MACROS` — the story keeps its ID; this spec is its build input (D-290).
**FRICEW Objects:** **None.** A delta over SPEC-04 … SPEC-07. It changes how RPT-001 … RPT-004, FRM-001 and FRM-002 are built, and amends those specs where the build changes behaviour. Every object stays owned by its own spec.
**Wave:** 2
**CDS Service:** `TrackerService` (`srv/tracker-service.cds`)
**Status:** Approved — rulings D-283 … D-290, made on Sandro's standing delegation of 2026-12-09 and flagged for his review at Human Review (§6). **§6's ten flagged changes were accepted by Sandro on 2026-12-09 (D-291).**

---

## Change History

| Date       | Author | Description                                                                                                                                                                                                                                                                                                                           |
| ---------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-09 | Claude | Initial creation from the `UI5-MACROS` design study and the spike run on the live page (SQLite journey profile, SAPUI5 CDN 1.136.16, `@sap/cds` 9.8.4). Rulings by the orchestrator on Sandro's delegation. Records **D-283 … D-290**. Amends SPEC-04, SPEC-05, SPEC-06, SPEC-07, DS-001, IA-001, TST-001 and BP-001. 33 BRs, 7 FUTs. |
| 2026-12-09 | Claude | Refresh after the UI5-MACROS build: facts trued against the tree. §3.1 table 3's non-sortable list matches `app/project-view/annotations/milestones.cds`; §3.6's Plan Sprint row names all six `@mandatory` parameters (`srv/tracker/actions.cds`); FUT-006 step 5 completes W1-S4, the sprint step 3 planned, and its expected result follows. No rule or FUT count changed. |
| 2026-12-09 | Claude | **Sandro's rulings at `UI5-MACROS`'s review (D-291, D-292, D-294).** §6's ten flagged changes are accepted as built, and the Status line says so (D-291). BR-24 stands, and FUT-007's Playwright E2E spec is deferred to the sprint checkpoint after its manual Postgres run passed (D-292). BR-10 and §3.1's table 2: Recently completed always holds the five newest completions, and a user sort orders those five (D-294). No rule or FUT count changed. Status stays **Approved**. |
| 2026-12-10 | Claude | **Amended for `UI5-DIALOGS` ([SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md)), on Sandro's ruling of 2026-12-10 (D-297 … D-299).** Where this spec rules the opposite of the restored Sprint Planning and Complete Initiative custom dialogs, the text is struck and marked superseded: §2's `planSprint` row and default-values sentence, §3.2's Complete row, §3.6's four rows, §3.7's deleted row, BR-27 … BR-31 as they bear on those dialogs, §5's `planSprint` row and the `frm.sprint.noStories` withdrawal, §6 accepted changes 1–4 and 10, FUT-005 step 3 and FUT-006 steps 3 and 5. The rulings for Edit Focus and Add Narrative Entry stand. No rule or FUT count changed (33 BRs, 7 FUTs). Status stays **Approved**. |
| 2026-12-10 | Claude | `/refresh-docs`: §6's BR-02 sentences marked applied (`UI5-MACROS`, `2322d10`); Financial Planner's banned-control count 36 → 20 (23 before `UI5-CARVEOUTS`). |
| 2026-12-13 | Claude | `/refresh-docs`: §6 Financial Planner banned-controls row marked applied (FP D-345). |

---

## 1. Overview

D-282 rules that nothing on the project view is hand-built where a `sap.fe.macros` building block renders it from annotations. This spec is how `project-view` gets there. It corrects D-282's two false premises: `macros:Status` does not exist at the pinned runtime (D-283), and a `macros:Table` always issues its own read (D-284). It also redesigns the two surfaces no macro can render as they stand: FRM-002's multi-row story entry (D-286) and FRM-001's hand-built dialogs (D-287). What each surface **shows** stays with SPEC-04 … SPEC-07. This spec owns **how it is built** and the read, sort and action contract that follows from that.

---

## 2. Data Model References

**No db entity and no db column is added (D-205).** Every addition is on a `TrackerService` projection, a service-level type, or an action signature. All of them are owed to DM-001 as its next amendment.

| Projection                         | Addition                                                                                                              | Source                                                    | Feeds                                                    |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| `Tasks`                            | `statusCriticality`, `kindCriticality`                                                                                | CDS `case` over `status.code`, `kind.code`                | Tasks table                                              |
| `Subtasks`                         | `statusCriticality`                                                                                                   | CDS `case`                                                | Subtasks table                                           |
| `TaskQueueItems`                   | `statusCriticality`, `kindCriticality`                                                                                | CDS `case` over `statusCode`, `kindCode`                  | Queue                                                    |
| `Defects`                          | `statusCriticality`, `severityCriticality`, `statusRank`, `severityRank`                                              | CDS `case`; ranks `@UI.Hidden`                            | Defect table, its default order, the `project_view` verb |
| `Defects`                          | `scope`, `numberText`                                                                                                 | handler-filled `virtual`                                  | Defect table                                             |
| `Decisions`                        | `targetText`, `rationaleText`                                                                                         | handler-filled `virtual`                                  | Decision table                                           |
| `Activities`                       | `actorCriticality`                                                                                                    | CDS `case` over `actor.kind`                              | Activity table                                           |
| `Initiatives`                      | `statusCriticality`                                                                                                   | CDS `case`                                                | Wherever an Initiative status renders                    |
| `Milestones`                       | `taskCount` (Integer), `statusCriticality` (Integer)                                                                  | handler-filled `virtual` — `status` is already one        | Chain header, Stories table                              |
| `Milestones` or the `stories` view | `story` (`{workspace-slug}/{story-id}`), `sprintPosition`, `sprintName`                                               | calculated, as `TaskQueueItem.story` is                   | Stories table                                            |
| `ProjectView`                      | `stories` — navigation to every Milestone of the Workspace                                                            | BR-17                                                     | Stories table                                            |
| `ProjectView`                      | `healthCriticality`, `currentInitiativeStatusCriticality`, `nextActionStatusCriticality`, `nextActionKindCriticality` | handler-filled `virtual … : Integer`                      | Header, next action                                      |
| `ProjectView`                      | `healthReasonsText`                                                                                                   | handler-filled `virtual` LargeString, `@UI.MultiLineText` | Header §3                                                |
| new read-only projection           | `ActivityKind` filtered to `statusUpdate`, `checkpoint`, `lesson`                                                     | service projection, not an entity (D-205)                 | `addNarrativeEntry.kind` value list                      |

`healthReasons` stays on `ProjectView` for the `project_view` verb. The page does not render it.

**Action signatures**

| Action              | Was                                                                       | Is                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `planSprint`        | `Workspaces.planSprint(name, goal, branch, stories: many SprintStoryRow)` | ~~**`ProjectView.planSprint(name, goal, branch, storyId, fricewType, description, shipsUi)`**. `SprintStoryRow` leaves the OData service (D-286)~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297, D-298):** unchanged, `Workspaces.planSprint` with `stories` |
| `saveFocus`         | bound to `Workspaces`                                                     | bound to **`ProjectView`** (D-287)                                                                                                             |
| `addNarrativeEntry` | bound to `Workspaces`                                                     | bound to **`ProjectView`** (D-287)                                                                                                             |
| `addStory`          | `Initiatives.addStory(storyId, fricewType, description, shipsUi)`         | **Unchanged**, invoked on the current Initiative's context                                                                                     |
| `complete`          | `Initiatives.complete(mergeCommit, tag)`                                  | **Unchanged**, invoked on the current Initiative's context                                                                                     |

~~A function bound to `ProjectView` returns `{name, branch}` for `planSprint`'s `@Common.DefaultValuesFunction` (BR-30).~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297, D-298):** no such function; the client pre-fills.

---

## 3. Functional Description

### 3.1 Cross-cutting — reads, statuses, tables

#### Reads (D-284)

| Read                           | Carries                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| One `ProjectView` context read | Header, health, gate, next action, `priorSprintOpenWork`. **No register or chain `$expand`** |
| One list read per table, below | Its own navigation property, ordered by the server unless the user sorts                     |
| None                           | No `next_action` call, from any part of the page                                             |

#### Criticality (D-283)

DS-001 §9's semantic states as OData criticality values: Error **1**, Warning **2**, Success **3**, Information **5**, None **0**. A None value renders no icon.

| Domain            | Value → criticality                                                  | Source column                                            |
| ----------------- | -------------------------------------------------------------------- | -------------------------------------------------------- |
| Health band       | `Healthy` 3 · `NeedsAttention` 2 · `Struggling` 1                    | `ProjectView.healthCriticality`                          |
| Task status       | `complete` 3 · `inProgress` 5 · `notStarted` 0                       | `Tasks`, `TaskQueueItems`; `nextActionStatusCriticality` |
| Subtask status    | `complete` 3 · `notStarted` 0                                        | `Subtasks`                                               |
| Step kind         | `Recommended` 5 · `Required` 0 · `Conditional` 0                     | `Tasks`, `TaskQueueItems`; `nextActionKindCriticality`   |
| Defect severity   | `Critical`, `High` 1 · `Medium`, `Low` 2                             | `Defects`                                                |
| Defect status     | `Open` 5 · `Closed` 0                                                | `Defects`                                                |
| Initiative status | `Active` 5 · `Complete` 3                                            | `Initiatives`; `currentInitiativeStatusCriticality`      |
| Actor kind        | `human` 5 · `agent` 0 · `system` 0                                   | `Activities.actorCriticality`                            |
| Milestone status  | `done` 3 · `inProgress` 5 · `backlog` 0 — **new role, flagged** (§6) | `Milestones.statusCriticality`                           |

#### Tables (D-285)

| #   | Table              | Surface | Reads                                                     | Columns (owning rule)                                                                                         | Default order                                                                                                    | Non-sortable, non-filterable  |
| --- | ------------------ | ------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| 1   | Open task queue    | RPT-002 | `ProjectView.taskQueue`                                   | `story`, `stepName`, `kindCode`, `statusCode`, `driver`, `blockerStepCode` (SPEC-04 BR-23, BR-25)             | Handler: tier, then Initiative, Milestone and step position (SPEC-04 BR-07), when the client sends no `$orderby` | `tier`, `blockerStepCode`     |
| 2   | Recently completed | RPT-002 | `ProjectView.recentCompletions`                           | `story`, `stepName`, `completedAt`, `completedBy` (SPEC-04 BR-26, BR-27)                                      | `completedAt` desc. The five-row cap stays a handler rule, applied before any user sort (BR-10, D-294)                                                        | `completedBy`                 |
| 3   | Stories            | RPT-003 | `ProjectView.stories`                                     | `story`, `description`, `fricewType`, `sprintName`, `status`                                                  | `sprintPosition` asc, `position` asc                                                                             | `status`, `statusText`, `statusCriticality`, `taskCount`, `health` |
| 4   | Tasks              | RPT-003 | the selected Milestone's `tasks`                          | `position`, step name, step description, `kind`, `status`, `startedAt`, `completedAt`, driver (SPEC-07 BR-06) | `position` asc                                                                                                   | —                             |
| 5   | Subtasks           | RPT-003 | the selected Milestone's `sprint-build` Task's `subtasks` | `position`, step name, step description, `status` (SPEC-07 BR-09)                                             | `position` asc                                                                                                   | —                             |
| 6   | Defects            | RPT-004 | `ProjectView.defects`                                     | `numberText`, `severity`, `status`, `scope`, `title`, `resolution`, `description` (SPEC-07 BR-20)             | `statusRank` asc, `severityRank` asc, `number` asc (SPEC-07 BR-22)                                               | `numberText`, `scope`         |
| 7   | Decisions          | RPT-004 | `ProjectView.decisions`                                   | `decision`, `rationaleText`, `targetText`, `decidedAt` (SPEC-07 BR-23, BR-24)                                 | `decidedAt` desc, then `ID` (SPEC-07 BR-25)                                                                      | `rationaleText`, `targetText` |
| 8   | Activities         | RPT-004 | `ProjectView.activities`                                  | `occurredAt`, `kind`, `actor`, actor kind, `target`, `payload` (SPEC-07 BR-28 … BR-31)                        | `occurredAt` desc (SPEC-07 BR-26, BR-27)                                                                         | —                             |

Every table keeps FE's sort, filter and column personalization, and offers no Create or Delete (BR-12, BR-13). Columns not in the last column are sortable and filterable.

### 3.2 RPT-001 and FRM-001 — the page header

| Element             | Renders as                                                                                                                                                                                                                                                                                          | Rule                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| §1 Status           | Title heading = `currentInitiativeName`; status a `macros:Field` over `DataPoint` {`currentInitiativeStatus`, `currentInitiativeStatusCriticality`}                                                                                                                                                 | SPEC-05 BR-20; BR-04         |
| §2 Current Focus    | Read-only `macros:Field` on `currentFocus` (`@UI.MultiLineText`) and on `currentFocusChangedAt`. An **Edit focus** `Button` invokes `saveFocus`                                                                                                                                                     | SPEC-05 BR-21; D-287         |
| §3 Health           | `macros:Field` over `DataPoint` {`health`, `healthCriticality`}; the reasons a read-only `macros:Field` on `healthReasonsText`. **Plain text, no link**                                                                                                                                             | SPEC-05 BR-23; BR-25         |
| §4 Gate             | `macros:KPITag`: `number` = `gateFailed`, `status` Error when `gateFailed` > 0, else Success. A `macros:Form` over a `FieldGroup`: `gatePassed`, `gateTotal`, `gateLinesPct`, `gateBranchesPct`, `gateInitiativeName`, `gateExecutedAt`. With no TestRun, both are hidden and the empty state shows | SPEC-05 BR-24 … BR-26; BR-26 |
| Add Narrative Entry | `Button` → `addNarrativeEntry` dialog: `kind` a fixed-value dropdown over the three narrative kinds, `text` multi-line and mandatory                                                                                                                                                                | SPEC-05 BR-33; D-287         |
| Complete Initiative | ~~`Button` → `complete` on the current Initiative's context. `mergeCommit` and `tag` are **not** `@mandatory`: SPEC-05 BR-27 rejects them with named keys, which an annotation would pre-empt. The BR-35 warning arrives through FE's message handling after the write~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `Button` → the custom `CompleteInitiativeDialog.fragment.xml`, whose Warning strip names each incomplete story before the write | SPEC-05 BR-27, BR-35; ~~D-287~~ D-297 |

### 3.3 RPT-002 — next action and queue

The next action keeps DS-001 §8.3's `sap.f.Card` shell. Its values are a `macros:Form` over a `ProjectView` `FieldGroup`: story, `nextActionStepCode`, `nextActionLabel`, `nextActionDescription`, `nextActionDriver`, `nextActionRequiresHuman`, and `nextActionStatus` and `nextActionKind` as DataFields carrying their criticality with `CriticalityRepresentation: #WithIcon`. Tables 1 and 2 are §3.1's. A queue or recently-completed row press selects that story in RPT-003 (IA-001 §6.2); `rowPress` gives `bindingContext`.

### 3.4 RPT-003 — the chain

| Element                    | Renders as                                                                                                                                                     | Rule                        |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Story selection            | Table 3. A row press selects the story and writes the `story` route parameter. SPEC-07 BR-05 and BR-05a choose the default                                     | BR-17 … BR-19               |
| Chain header               | `macros:Form` over a `Milestones` `FieldGroup`: `story`, `fricewType`, `description`, `shipsUi`, `taskCount`. No derived status                                | SPEC-07 BR-11, BR-17; BR-20 |
| Never-recorded empty state | `MessageStrip`, visible when the selected Milestone's `taskCount` is 0                                                                                         | SPEC-07 BR-14; BR-23        |
| Tasks                      | Table 4: `macros:Table contextPath="/Milestones" metaPath="tasks/@UI.PresentationVariant#…"` in a container the **controller** binds to the selected Milestone | BR-21                       |
| Subtasks                   | Table 5, its own `macros:Table` beneath the Tasks table, bound the same way to that Milestone's `sprint-build` Task                                            | SPEC-07 BR-08; BR-22        |

**Why the bind comes first.** Until it is bound, a chain container inherits the page context and requests `ProjectView(id)/tasks`. That 404s and poisons the whole `$batch`, which blanks every sibling table. A static `binding="…"` attribute does not help, because FE preprocessing drops it. So the controller binds the container before the view's context arrives (BR-21, FUT-004).

### 3.5 RPT-004 — the registers

Tables 6, 7 and 8 are §3.1's. `description` and `payload` are `@UI.MultiLineText` columns. Each renders about three lines inline with a **Show More** link, and that link is the expansion SPEC-07 BR-20 and BR-29 name (BR-16). `scope` and `targetText` compose exactly as `formatDefectScope` does today: `{workspace-slug}/{story-id}` when the Milestone link is present, otherwise the Initiative's name; for a Decision with neither link, the Workspace. `rationaleText` is the rationale, or the localized "not recorded" text (BR-24). `numberText` is D-280's display form, `D-` plus three zero-padded digits; `number` stays the sort key. The actor kind column is `actor.kind` with its code-list text, `Human`, `Agent` or `System`, carrying `actorCriticality`. The machine half is `Agent` and `System` (SPEC-07 BR-30).

### 3.6 FRM-002 — sprint planning

| Element              | Renders as                                                                                                                                                                                                                                                        | Rule                                      |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Plan Sprint          | ~~`Button` → `planSprint` dialog: `name` and `branch` pre-filled when it opens; `goal` multi-line and optional; `name`, `branch`, `storyId`, `fricewType` (fixed-value dropdown over `FricewType`), `description` (multi-line) and `shipsUi` (empty required Yes/No) — all six `@mandatory` (SPEC-06 BR-12, BR-14)~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `Button` → the custom `SprintPlanningDialog.fragment.xml` in plan mode: multi-row, reorderable, name and branch pre-filled by the client | SPEC-06 BR-02, BR-12, BR-14, BR-28; D-286 |
| Add Story            | ~~`Button` → `addStory` on the current Initiative's context, with the same four story parameters treated the same way. Unavailable when there is no current Initiative~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `Button` → the same dialog in story mode, target `Select` defaulting to the current Initiative | SPEC-06 BR-03, BR-27; D-286               |
| Prior-sprint notice  | ~~A page `MessageStrip`, visible when `priorSprintOpenWork` is non-empty~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** In the dialog, on open (D-299); the page `MessageStrip` is removed | SPEC-06 BR-31                             |
| Prior-sprint warning | ~~The `sap-messages` entry from `planSprint`, through FE's message handling~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** The `sap-messages` entry from `planSprint`, shown by the dialog as a Warning message box | SPEC-06 BR-26                             |

### 3.7 What stays in `app/` (D-290)

| File                                                                                                                                       | Keeps                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `ProjectView.controller.ts`                                                                                                                | Wiring only: button handlers calling `invokeAction`, row-press selection, the chain container binds, route handling |
| `formatter.ts`, `ProjectViewService.ts`, `ChainStorySelector.ts`, `constants.ts`                                                           | Only what no annotation expresses. A class left with nothing is **deleted**, not kept empty                         |
| `SprintPlanningForm.ts`, `SprintPlanningDialog.fragment.xml`, `NarrativeEntryDialog.fragment.xml`, `CompleteInitiativeDialog.fragment.xml` | ~~**Deleted**~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `SprintPlanningForm.ts`, `SprintPlanningDialog.fragment.xml` and `CompleteInitiativeDialog.fragment.xml` are restored; `NarrativeEntryDialog.fragment.xml` stays deleted |

---

## 4. Business Rules

**Building blocks**

- **BR-01** Nothing on the project view is hand-built where a `sap.fe.macros` building block renders it from annotations (D-282). Layout containers, `Button`, `MessageStrip`, `Title`, `Text`, toolbars and DS-001 §8.3's `sap.f.Card` shell stay.
- **BR-02** `lint:banned-controls` (`lintBannedControls.ts`) reports **0** for the module and runs in its `lint` chain. In the same change the story corrects: the sentences in the root `CLAUDE.md`, `Project Tracker/CLAUDE.md` and `CODING_STANDARDS.md` that say the linter is not yet chained or "not yet enforced" for Project Tracker; the linter's `ObjectStatus` remedy message; and `CODING_STANDARDS.md`'s "statuses `macros:Status`", which becomes "a Criticality DataField/DataPoint (`macros:Status` from 1.143)".
- **BR-03** The SAPUI5 runtime pin (1.136.16) is not raised, and `sap/fe/macros/Status` is not used. It 404s at 1.136.16, while `@sapui5/types` 1.150.0 declares it, so `tsc` cannot catch a use (D-283, R14).

**Statuses**

- **BR-04** Every status renders with criticality from annotations, in one of three forms. A header value is a read-only `macros:Field` over a `@UI.DataPoint` {`Value`, `Criticality`}. A form value is a `FieldGroup` DataField with `Criticality` and `CriticalityRepresentation: #WithIcon`. A table value is a `LineItem` DataField with `Criticality`. `@UI.DataFieldDefault` on a plain `macros:Field` is not used, because it does not colour.
- **BR-05** Criticality values are §3.1's table. A None (0) value renders no icon, and no value carries a custom icon.
- **BR-06** A persisted code's criticality is a CDS `case` column in the service projection. A virtual source's is a handler-filled `virtual … : Integer` sibling. A code's display text is `@Common.Text` over its code list.

**Reads**

- **BR-07** The page reads its header and next action from **one** `ProjectView` context read carrying **no** register or chain `$expand`, and issues no `next_action` call.
- **BR-08** Each table is a `macros:Table` issuing its own list read of the navigation property §3.1 names.
- **BR-09** A table's default order is the server's. It is an `@UI.PresentationVariant` `SortOrder` over persisted or CDS-calculated columns, with the table's `metaPath` pointing at the PresentationVariant. The task queue's default is the read handler's tier-then-position order (SPEC-04 BR-07), applied only when every `orderBy` entry the handler receives is `implicit`, meaning the client sent no `$orderby`.
- **BR-10** A user sort replaces the default for that table. The queue still fills `tier` and `blockerStepCode` on every row. **Amended (D-294):** Recently completed always holds the five newest completions by `completedAt` (SPEC-04 BR-26). A user sort orders those five; with no sort they read newest first. A sort never brings in an older completion.
- **BR-11** The `project_view` MCP verb keeps SPEC-01's single call. It orders its registers by the same CDS rank columns the page sorts by, and the hand-written register comparators are removed.

**Tables**

- **BR-12** Every table keeps FE's sort, filter and column personalization. None carries variant management, a search field or a FilterBar.
- **BR-13** No table offers Create or Delete. Both are hidden by annotation on every entity a table reads.
- **BR-14** Every virtual column is declared in `@Capabilities.SortRestrictions.NonSortableProperties` and `@Capabilities.FilterRestrictions.NonFilterableProperties`. A builder may replace a handler-filled virtual with a CDS-calculated column proven equivalent on SQLite and Postgres, and that column may then be sortable.
- **BR-15** Rank and criticality columns are `@UI.Hidden`.
- **BR-16** Defect `description` and Activity `payload` are `@UI.MultiLineText` columns. Their inline **Show More** is the expansion SPEC-07 BR-20 and BR-29 name.

**Chain — RPT-003**

- **BR-17** `ProjectView` gains a read-only `stories` navigation listing every Milestone of its Workspace. The builder tries (1) an association to `Milestones` through `initiative.workspace`, then (2) a read-only flattened view following `TaskQueueItem`, and takes the first that compiles and reads on both SQLite and Postgres. Neither stores anything, so D-205 holds.
- **BR-18** The Stories table shows `story` (`{workspace-slug}/{story-id}`), `description`, FRICEW type, sprint name and `status` with criticality. It orders by `sprintPosition` (the Initiative's position, a calculated column), then `position`, both ascending: the order `ChainStorySelector.listStories` gives today. The handler fills `status` on this read too.
- **BR-19** Pressing a Stories row selects that story. The `story` route parameter and SPEC-07 BR-05 / BR-05a's default are unchanged.
- **BR-20** The chain header is a `macros:Form` over a `Milestones` `FieldGroup`: `story`, `fricewType`, `description`, `shipsUi` and `taskCount`. It renders no derived status (SPEC-07 BR-17).
- **BR-21** The Tasks table sits in a container the controller binds to the selected Milestone **before** the page's view context arrives. No static `binding` attribute is used. An unbound chain container never requests `ProjectView(…)/tasks`.
- **BR-22** Subtasks render in their own `macros:Table` beneath the Tasks table. It is bound by BR-21's rule to the selected Milestone's `sprint-build` Task. A Milestone with no `sprint-build` Task renders no Subtask table.
- **BR-23** SPEC-07 BR-14's never-recorded empty state is a `MessageStrip`, visible when the selected Milestone's `taskCount` is 0.

**Header and registers**

- **BR-24** Each cell the page used to compute client-side is a handler-filled virtual: Defect `scope` and `numberText`, Decision `targetText` and `rationaleText`, and Milestone `taskCount`. `rationaleText` takes "not recorded" from `srv/_i18n/messages.properties` through the module's messaging utility, never from a literal in CDS. Confirmed 2026-12-09: `scope` and `targetText` do not become calculated columns (D-292).
- **BR-25** Health reasons render as `healthReasonsText`, a handler-filled `@UI.MultiLineText` virtual. A reason is not a link, and neither is a Defect `Scope` cell (IA-001 §6.2 amended).
- **BR-26** The gate is a `macros:KPITag` plus a `macros:Form` over a `FieldGroup`. The KPITag's `number` is the failed count and its `status` is Error when that count is above 0, else Success. The form holds passed, total, both coverage figures, the Initiative and `executedAt` (SPEC-05 BR-24, BR-25). With no TestRun both are hidden and SPEC-05 BR-26's empty state shows.

**Actions**

- **BR-27** ~~Every page write is a bound action invoked from a `sap.m.Button` through `getExtensionAPI().getEditFlow().invokeAction(…)`, in a dialog FE generates. No dialog fragment is hand-built. `planSprint`, `saveFocus` and `addNarrativeEntry` are bound to `ProjectView`. `addStory` and `complete` are bound to `Initiatives` and invoked on the current Initiative's context.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297, D-298):** `saveFocus` and `addNarrativeEntry` are bound to `ProjectView` and invoked through `invokeAction` in a dialog FE generates. `planSprint` (bound to `Workspaces`), `addStory` and `complete` run from the custom dialogs.
- **BR-28** Each action bound to `ProjectView` declares `@Common.SideEffects` naming the properties (`in/…`) and navigation tables it changes, so nothing is refreshed by hand. ~~`complete` is followed by a page refresh of the properties it affects.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297, D-298):** `planSprint`, `addStory` and `complete` are followed by an explicit `requestSideEffects` list (SPEC-15 §3.4).
- **BR-29** Parameter treatments. A `LargeString` is `@UI.MultiLineText`. A required parameter whose absence has no named key of its own is `@mandatory`, which blocks OK, and a required Boolean then renders an empty Yes/No with no default. A code-list parameter is a fixed-value dropdown. A subset of a code list is a dedicated read-only filtered service projection. `complete`'s `mergeCommit` and `tag` are not `@mandatory`. **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** for `planSprint` and `addStory`, which no longer use a generated dialog; it still binds `saveFocus` and `addNarrativeEntry`.
- **BR-30** `saveFocus` pre-fills from `@UI.ParameterDefaultValue: in.currentFocus`. ~~`planSprint`'s `name` and `branch` pre-fill from `@Common.DefaultValuesFunction`, computed once when the dialog opens.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** they pre-fill from `SprintPlanningForm.buildPlanSprintDefaults` (SPEC-15 BR-17).

**Model layer and acceptance**

- **BR-31** `formatter.ts`, `ProjectViewService.ts`, `ChainStorySelector.ts` and `constants.ts` keep only what no annotation expresses, and a class left empty is deleted. ~~The three dialog fragments and `SprintPlanningForm.ts` are deleted.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `NarrativeEntryDialog.fragment.xml` stays deleted; the other two fragments and `SprintPlanningForm.ts` are restored. The controller holds wiring only. The hand-written `sap-messages` handling and operation runner are removed wherever `invokeAction` covers them.
- **BR-32** Every SPEC-04 … SPEC-07 FUT not amended under D-283 … D-290 is unchanged contract.
- **BR-33** FE's own sort, filter, personalization and paging are framework and are never asserted. The contract is the `$metadata` declarations (SPEC-07 FUT-019) and each table rendering as an FE table with its declared columns (FUT-002).

---

## 5. Error Handling

**This spec mints no key.**

| Condition                                                            | Response                                                          | i18n key                   |
| -------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------- |
| OK pressed in a generated dialog with a `@mandatory` parameter empty | FE blocks it client-side ("Enter a value for …"). Nothing is sent | — (FE)                     |
| The service rejects an action                                        | FE's message handling shows the owning spec's key                 | The owning spec's          |
| A table's list read fails                                            | FE's table message handling, for that table only                  | — (FE)                     |
| ~~`planSprint` reaches the service with a first-story field missing~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `planSprint` with no `stories` | Reject 400 | `frm.sprint.noStories` (SPEC-06 BR-12) |

**Two keys are withdrawn**, because `@mandatory` pre-empts them. ~~`frm.sprint.noStories` goes from SPEC-06 §5 (D-286), and~~ `frm.activity.textRequired` goes from SPEC-05 §5 (D-287). **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** `frm.sprint.noStories` returns.

---

## 6. Open Items

| OI    | Status in this spec    |
| ----- | ---------------------- |
| OI-05 | **Not resolved here.** |

**SPEC-13 resolves no open item.** **Alerts:** none. It adds no write and no emission point.

**Risks:** **R14**, new in `research/README.md` §5. `@sapui5/types` resolves 1.150.0 against a 1.136.16 runtime, so `tsc` passes code that 404s. Pinning it is root-level shared tooling and its own change (D-283). The `case` columns are proven on SQLite only; **FUT-007** runs them on Postgres — manually on 2026-12-09, passing; its Playwright E2E spec is deferred to the sprint checkpoint (D-292).

~~**Flagged for Sandro — ruled under delegation, reversible at Human Review**~~ **Accepted by Sandro, 2026-12-09 (D-291): all ten, as built**

| #   | What the page no longer does, or does differently                                                                                                 | Ruling | Still available           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------- |
| 1   | ~~Multi-story atomic planning — a sprint is born with one story, and each further story is its own write~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** reversed | D-286  | `plan_sprint` verb        |
| 2   | ~~Story reorder before save — order is entry order~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** reversed | D-286  | `plan_sprint` array order |
| 3   | ~~`shipsUi` pre-ticked from the FRICEW type — it is now an explicit Yes/No with no default~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** reversed | D-286  | —                         |
| 4   | ~~The live duplicate-story-ID check while typing — the server's 409 stays~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** reversed | D-286  | —                         |
| 5   | Health reason items are plain text, so a Milestone reason no longer navigates to RPT-003                                                          | D-289  | Stories table             |
| 6   | A Defect `Scope` cell is text only, so a story scope no longer navigates                                                                          | D-289  | Stories table             |
| 7   | Milestone status is now rendered, in the Stories table, with a criticality role DS-001 §9.1 previously denied it; the mapping follows Task status | D-288  | —                         |
| 8   | The Activity label reads the actor kind's code-list text (`Human` / `Agent` / `System`), not "human" / "machine"                                  | D-283  | —                         |
| 9   | `payload` and `description` show about three verbatim lines before **Show More**, rather than nothing                                             | D-289  | —                         |
| 10  | ~~Complete Initiative's open-work warning arrives after the write, not inside the dialog before OK~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** reversed | D-287  | —                         |

**Cross-spec notes**

| Note                                                                                                                   | Goes to                   |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| §2's projection additions, `stories` and the three action rebinds                                                      | DM-001 — owed             |
| §6.2's two links struck, the selector row re-pointed, and §6.4's disclosures re-stated                                 | IA-001 — applied          |
| §2, §3, §8, §9.1, §10 and §12                                                                                          | DS-001 — applied          |
| §14 tiers and totals; the SPEC-13 row                                                                                  | TST-001 — applied         |
| §2 and §3: `UI5-MACROS` is specified by SPEC-13                                                                        | BP-001 — applied          |
| BR-02's sentences in the root `CLAUDE.md`, `Project Tracker/CLAUDE.md`, `CODING_STANDARDS.md` and the linter's message | `UI5-MACROS` build — applied (`2322d10`) |
| Financial Planner's 20 banned controls (23 before `UI5-CARVEOUTS`) — applied (FP D-345)                                 | A planner story (D-282)   |

---

## 7. Functional Unit Tests

Tiers: FUT-001 Script; FUT-002 … FUT-007 Browser (D-290).

### FUT-001: The banned-controls linter is green and chained

**Covers:** RPT-001, RPT-002, RPT-003, RPT-004, FRM-001, FRM-002
**Preconditions:** The `UI5-MACROS` build is complete.
**Steps:**

1. Run `npm run lint:banned-controls` from `Project Tracker/`.
2. Read the module's `lint` script.
3. Run `npm run lint:doc-claims`.

**Expected Result:**

- Step 1 reports **0** violations (BR-02).
- `lint` runs `lint:banned-controls` (BR-02).
- Step 3 passes. No root `CLAUDE.md`, `Project Tracker/CLAUDE.md` or `CODING_STANDARDS.md` sentence still says the linter is unchained or "not yet enforced" for Project Tracker, and none names `macros:Status` as the status remedy (BR-02, BR-03).

### FUT-002: Every table is an FE table with its declared columns and no Create or Delete

**Covers:** RPT-002, RPT-003, RPT-004
**Preconditions:** CNV-001 … CNV-004 have run. The page is open with `story=financial-planner/CNV-001`.
**Steps:**

1. For each of §3.1's eight tables, read its column headers and its toolbar.

**Expected Result:**

- Eight `macros:Table`s, each showing exactly §3.1's columns for it (BR-08, BR-33).
- Every toolbar offers sort, filter and column personalization (BR-12).
- **No toolbar offers Create or Delete** (BR-13).
- No table carries variant management, a search field or a filter bar (BR-12).
- No rank or criticality column is visible (BR-15).

### FUT-003: Statuses render with criticality in the header, a form and a column

**Covers:** RPT-001, RPT-002, RPT-003, RPT-004
**Preconditions:** CNV-001 … CNV-004 have run, and `start_stage("financial-planner/CNV-001", "sprint-build")` has been called.
**Steps:**

1. Read the header's health and the current Initiative's status.
2. Read the next action's status and kind.
3. Select `financial-planner/CNV-001` and read the Tasks table's status and kind cells.
4. Read the Defect table's severity and status cells, and the Activity table's actor-kind cells.

**Expected Result:**

- Step 1: health **NeedsAttention**, Warning with its icon; `Active`, Information (BR-04, BR-05).
- Step 2: `In Progress`, Information with an icon; `Required`, neutral, **no icon** (BR-05).
- Step 3: `sprint-build` In Progress, Information; every Not Started row neutral with no icon; `documentation` Recommended, Information; Required rows neutral (BR-05; SPEC-07 BR-12).
- Step 4: Critical and High rows Error, Medium and Low Warning; `Open` Information, `Closed` neutral; `System` rows neutral, and the `Agent` row the `start_stage` call wrote neutral (BR-05).
- No status is rendered by `sap.m.ObjectStatus` or `macros:Status` (BR-03).

### FUT-004: An unbound chain container never blanks its sibling tables

**Covers:** RPT-002, RPT-003, RPT-004
**Preconditions:** CNV-001 … CNV-004 have run.
**Steps:**

1. Open the page cold with no `story` parameter, recording every `$batch`.
2. Open it cold with `story=financial-planner/ENH-001`, a chainless Milestone.

**Expected Result:**

- No request in either run addresses `ProjectView(…)/tasks` or `ProjectView(…)/subtasks`, and no `$batch` part answers 404 (BR-21).
- In both runs the queue, recently completed, Stories, Defect, Decision and Activity tables all render their rows (BR-08, BR-21).
- Step 1 selects `financial-planner/CNV-001` (SPEC-07 BR-05). Step 2 renders the never-recorded `MessageStrip`, zero Task rows and no Subtask table (BR-22, BR-23).

### FUT-005: The generated action dialogs pre-fill and restrict their inputs, and block a missing one

**Covers:** FRM-001, FRM-002
**Preconditions:** CNV-001 … CNV-004 have run. `saveFocus` has stored the focus `Ship W1-S3`.
**Steps:**

1. Press **Edit focus**.
2. Press **Add Narrative Entry**, open the kind list, then press OK with the text empty.
3. ~~Press **Plan Sprint**, read `name` and `branch`, open the type list, then press OK with every story field empty.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** no step; SPEC-15 FUT-001 and FUT-002 cover the custom dialog.

**Expected Result:**

- Step 1's dialog opens on a multi-line field holding `Ship W1-S3` (BR-30).
- Step 2's list holds **exactly** `Status Update`, `Checkpoint` and `Lesson` (BR-29; SPEC-05 BR-33). OK is blocked with "Enter a value for" the text, and no Activity row is written (BR-29).
- ~~Step 3 shows `name` **`W1-S4`** and `branch` **`sprint/W1-S4`** (BR-30; SPEC-06 BR-28). The type list holds D-60's six values. OK is blocked for story ID, type, description and Ships UI, and no Initiative is created (BR-29).~~ Superseded with step 3.
- ~~Ships UI's explicit Yes/No is SPEC-06 FUT-009's assertion and is not repeated here.~~ Superseded with step 3 (D-297).

### FUT-006: Each action refreshes what it changes, with no reload

**Covers:** FRM-001, FRM-002, RPT-001, RPT-002, RPT-003, RPT-004
**Preconditions:** CNV-001 … CNV-004 have run. W1-S3 is Active and holds `financial-planner/CNV-001` with open Tasks.
**Steps:**

1. Save focus `Ship W1-S3`.
2. Add a `statusUpdate` narrative entry.
3. ~~Plan `W1-S4` with first story `ENH-004` / Enhancement / a description / Ships UI **No**.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** plan `W1-S4` with story `ENH-004` in the custom dialog (SPEC-15 FUT-001).
4. Add Story `RPT-005` / Report / a description / Ships UI **Yes**.
5. ~~Complete the sprint step 3 planned (W1-S4, the current Initiative) with a merge commit and a tag.~~ **Superseded by [SPEC-15](SPEC-15-CUSTOM-DIALOGS-RESTORED.md) (D-297):** complete it in the custom dialog (SPEC-15 FUT-005).

**Expected Result:**

- After step 1, Current Focus and its change date show the new value, and the Activity table gains a `focusChange` row (BR-28).
- After step 2, the Activity table gains a `statusUpdate` row (BR-28).
- After step 3, the header shows **W1-S4**, the Stories table and the queue show `financial-planner/ENH-004`~~, and the prior-sprint `MessageStrip` names W1-S3~~ (BR-28; ~~SPEC-06 BR-31~~). The page strip is removed (D-299).
- After step 4, the Stories table and the queue show `financial-planner/RPT-005` (BR-28).
- After step 5, the header returns to W1-S3 (the newest Active sprint)~~ and the prior-sprint `MessageStrip` no longer names W1-S4~~ (BR-28; D-299).
- **No step reloads the page or needs a manual refresh** (BR-28).

### FUT-007: The rank and criticality columns read the same on Postgres

**Deferred (D-292):** its Playwright E2E spec (TST-001 §15.6) is written at the sprint checkpoint, with `@playwright/test` at the root and a throwaway-database launch script. The manual run on Postgres passed in `UI5-MACROS`'s functional test, 2026-12-09.

**Covers:** RPT-002, RPT-003, RPT-004
**Preconditions:** The module runs from `npm start` against the migrated `project_tracker` Postgres database, behind `serveOneOrigin.mjs`. CNV-001 … CNV-004 have run.
**Steps:**

1. Open the page and read the Defect table's order with no user sort.
2. Read the Defect, queue and Tasks status and kind criticality.
3. Read the server log.

**Expected Result:**

- Every Open defect (D-021 … D-027) sorts above every Closed one. Within each block, severity descends, and equal severities order by `number`: D-001 above D-003 above D-002 (BR-09; SPEC-07 BR-22, FUT-010).
- Criticality renders as FUT-003's on SQLite (BR-06).
- The log holds no SQL error from a `case` column (BR-06).

---

_SPEC-13 is the build spec of story `UI5-MACROS` ([BP-001](../BUILD_PLAN.md) §3). It governs how `project-view` renders [SPEC-04](SPEC-04-NEXT-ACTION.md), [SPEC-05](SPEC-05-WORKSPACE-HEADER-AND-HEALTH.md), [SPEC-06](SPEC-06-SPRINT-PLANNING.md) and [SPEC-07](SPEC-07-CHAIN-AND-REGISTERS.md) from `sap.fe.macros` and annotations, under [D-282](../DECISIONS_LOG.md) as corrected by D-283 and D-284. **SPEC-13 resolves no OI.**_
