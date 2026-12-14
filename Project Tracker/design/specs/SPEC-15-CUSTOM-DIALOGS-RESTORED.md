# SPEC-15 — Custom Dialogs Restored

**Spec ID:** SPEC-15
**Story:** `UI5-DIALOGS` — this spec is its build input; the story ID is not the spec's (as `UI5-MACROS` / `SPEC-13`, D-290).
**FRICEW Objects:** **None.** A delta over SPEC-05 (FRM-001), SPEC-06 (FRM-002) and SPEC-13. It restores two custom dialogs and the service contract behind them. Each object stays owned by its own spec.
**Wave:** 2 — sprint `PT-W2`, after `UI5-CARVEOUTS` (it depends on SPEC-14 BR-01: nothing inside an `sap.m.Dialog` is a banned control) and before the `PT-W2` boundary checkpoint
**CDS Service:** `TrackerService` (`srv/tracker-service.cds`)
**Status:** Approved

---

## Change History

| Date       | Author | Description                                                                                                                                                                                                                                        |
| ---------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-10 | Claude | Initial creation from the `UI5-DIALOGS` workshop record (Sandro's rulings of 2026-12-10). Records **D-297 … D-300**. Restores SPEC-06 in place and amends SPEC-05, SPEC-13, DS-001, IA-001, DM-001, TST-001, BP-001 and `PLAN.md`. 21 BRs, 8 FUTs. |

---

## 1. Overview

`UI5-MACROS` read D-282 as banning hand-built dialogs. It replaced the Sprint Planning and Complete Initiative dialogs with FE-generated action dialogs, and that dropped specified behaviour (D-286, D-287), which Sandro accepted as built (D-291). On 2026-12-10 he ruled that the ban never covered dialogs (D-295) and chose to restore both dialogs **exactly as committed** at `ee1de25` (D-297). This spec is that restore: the two dialogs, the `Workspaces.planSprint` contract (D-298), the on-open notice (D-299), and the DS-001 rows the committed code never met (D-300). Everything else `UI5-MACROS` built stays.

---

## 2. Data Model References

**No db entity and no db column changes.** Every change is at the service level and is recorded as DM-001 v1.8.

| Element                                                    | Change                                                                                                                                            | Rule         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `SprintStoryRow` (`srv/tracker/types.cds`)                 | **Returns:** `storyId` String(30), `fricewType` String(30), `description` LargeString, `shipsUi` Boolean, with its four `SprintStoryRow.*` labels | BR-01        |
| `PlanSprintDefaults` type, `planSprintDefaults()` function | **Removed**                                                                                                                                       | BR-03        |
| `ProjectView.priorSprintOpenWorkText`                      | **Removed**                                                                                                                                       | BR-07        |
| `ProjectView.priorSprintOpenWork`                          | Unchanged. The Sprint Planning dialog reads it when it opens                                                                                      | BR-07        |
| `ProjectView.currentInitiativeIncompleteStories`           | Unchanged. The Complete Initiative dialog reads it                                                                                                | BR-08        |
| `ProjectView.initiatives` → `milestones`                   | Unchanged. The Sprint Planning dialog reads it when it opens, for its targets and the live duplicate check                                        | BR-14, BR-15 |

**Action signatures**

| Action              | Today (tree)                                                                                              | After this story                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `planSprint`        | `ProjectView.planSprint(name, goal, branch, storyId, fricewType, description, shipsUi)`, six `@mandatory` | **`Workspaces.planSprint(name: String(60), goal: LargeString, branch: String(60), stories: many SprintStoryRow) returns Initiatives`** (D-298)                |
| `addStory`          | `Initiatives.addStory(…)`, four `@mandatory`, `fricewType` a ValueList                                    | **`Initiatives.addStory(storyId: String(30), fricewType: String(30), description: LargeString, shipsUi: Boolean) returns Milestones`**, no annotation (D-298) |
| `complete`          | `Initiatives.complete(mergeCommit, tag) returns many String(61)`                                          | Unchanged                                                                                                                                                     |
| `saveFocus`         | Bound to `ProjectView`, FE-generated dialog                                                               | Unchanged (D-287)                                                                                                                                             |
| `addNarrativeEntry` | Bound to `ProjectView`, FE-generated dialog                                                               | Unchanged (D-287)                                                                                                                                             |

---

## 3. Functional Description

The story has no FRICEW type. Section 3 follows the Form shape (fields, layout, actions), because its subject is two dialogs. SPEC-06 §3.1 (restored) owns FRM-002's field list, modes and validation. SPEC-05 §3.3 owns FRM-001's. Neither is restated here.

### 3.1 What changes from the current tree

Measured 2026-12-10 against the working tree, with `ee1de25` as the restore source (`git show HEAD:<path>`; app, srv and test code at HEAD equal `ee1de25`).

| Item                                                                 | Today                                                                                                                                                                                                                                                                                                                                                                                                                                       | After this story                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `view/SprintPlanningDialog.fragment.xml`                             | Deleted (HEAD: 232 lines)                                                                                                                                                                                                                                                                                                                                                                                                                   | Restored, built to §3.2 (BR-10 … BR-16)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `view/CompleteInitiativeDialog.fragment.xml`                         | Deleted (HEAD: 60 lines)                                                                                                                                                                                                                                                                                                                                                                                                                    | Restored, built to §3.3 (BR-08 … BR-11)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `model/SprintPlanningForm.ts`                                        | Deleted (HEAD: 219 lines)                                                                                                                                                                                                                                                                                                                                                                                                                   | Restored. Holds the dialog's rules, including `buildPlanSprintDefaults` (BR-17)                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `model/ProjectViewService.ts`                                        | 117 lines, no write method                                                                                                                                                                                                                                                                                                                                                                                                                  | Gains `readPlanningSource`, `submitSprintPlan`, `addStory` and `submitInitiativeCompletion` from HEAD, plus the warnings taken off the message model (BR-06, BR-09)                                                                                                                                                                                                                                                                                                                                                          |
| `controller/ProjectView.controller.ts`                               | Plan Sprint, Add Story and Complete call `invokeAction`                                                                                                                                                                                                                                                                                                                                                                                     | They open the custom dialogs. Edit Focus and Add Narrative Entry keep `invokeAction` (BR-05)                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `model/constants.ts`                                                 | `INITIATIVE_SIDE_EFFECTS.COMPLETE` and `.ADD_STORY`; `PAGE_ACTION.PLAN_SPRINT` / `ADD_STORY` / `COMPLETE`                                                                                                                                                                                                                                                                                                                                   | §3.4's three lists. The dialog constants return from HEAD's `HEADER_ACTION`, `HEADER_FORM`, `PLANNING_ACTION` and `SPRINT_PLANNING`, trimmed to what the dialogs use (BR-18)                                                                                                                                                                                                                                                                                                                                                 |
| `model/types.ts`                                                     | `StoryRow` is the chain row `{ID, story}`                                                                                                                                                                                                                                                                                                                                                                                                   | Unchanged. The planning row returns as **`PlanningStoryRow`** (BR-19)                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `view/ProjectView.view.xml`                                          | Page `MessageStrip` `idPriorSprintOpenWorkTextMessageStrip`                                                                                                                                                                                                                                                                                                                                                                                 | Removed (BR-07)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `srv/tracker/actions.cds`, `types.cds`, `entities.cds`               | §2's "Today" column                                                                                                                                                                                                                                                                                                                                                                                                                         | §2's "After" column (BR-01, BR-03, BR-04, BR-07)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `app/project-view/annotations/pageActions.cds`                       | `planSprint` SideEffects, DefaultValuesFunction and labels; `Initiatives` labels for `complete` and `addStory`                                                                                                                                                                                                                                                                                                                              | Only the `ProjectView` blocks for `saveFocus` and `addNarrativeEntry` remain (BR-03, BR-04)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `srv/modules/tracker/sprintPlanning*.ts`, `types.ts`, `constants.ts` | `buildSprintDefaults`, `toSprintDefaults`, `toSuccessorName`, `PLAN_SPRINT_DEFAULTS`, `FIRST_STORY_POSITION`, `SprintPlanInput extends SprintStoryInput`                                                                                                                                                                                                                                                                                    | Removed. `planSprint` reads `stories` and checks BR-12 again (BR-02, BR-03)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `srv/modules/tracker/projectViewMapper.ts`                           | Fills `priorSprintOpenWorkText`                                                                                                                                                                                                                                                                                                                                                                                                             | Fill removed (BR-07)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `srv/_i18n/messages.properties`                                      | No `frm.sprint.noStories`                                                                                                                                                                                                                                                                                                                                                                                                                   | `frm.sprint.noStories=A sprint needs at least one story.` returns (BR-02)                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `srv/_i18n/i18n.properties`                                          | `PlanSprintDefaults.*`, `ProjectView.priorSprintOpenWorkText`, `PageAction.planSprint`, `.sprintName`, `.complete`, `.addStory`                                                                                                                                                                                                                                                                                                             | Those keys removed; `SprintStoryRow.storyId`, `.fricewType`, `.description`, `.shipsUi` return                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `app/project-view/webapp/i18n/i18n.properties`                       | Dialog keys deleted                                                                                                                                                                                                                                                                                                                                                                                                                         | Returned as the restored code reads them: `sprintName`, `sprintGoal`, `sprintBranch`, `addStoryTarget`, `storyRows`, `addStoryRow`, `removeStoryRow`, `storyId`, `storyType`, `storyDescription`, `storyShipsUi`, `storyIdTaken`, `priorSprintOpenWorkNotice`, `sprintPlanWarned`, `planningFieldsMissing`, `planningSprintMissing`, `planningRowMissing`, `mergeCommit`, `tag`, `incompleteWorkWarning`, `dialogSubmit`, `dialogCancel`, `headerWriteSaved`, `headerWriteRefused`. `lint:i18n-unused` decides which survive |
| UI5 unit tests                                                       | HEAD's `SprintPlanning.qunit.ts`, `ProjectViewPlanning.qunit.ts`, `planningTests.qunit.ts`, the completion part of `ProjectViewHeaderWrites.qunit.ts`, the `submitSprintPlan` / `addStory` / `submitInitiativeCompletion` modules of `ProjectViewService.qunit.ts`, and their fakes and data (`sprintPlanningFakes.ts`, `planningControllerFakes.ts`, `headerWriteFakes.ts`, `operationFakes.ts`, `data/planningController.ts`) are deleted | Restored or rebuilt from HEAD against the tree's fakes                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Jest tests                                                           | `sprintPlanning.test.ts`, `sprintPlanningSharedCheck.test.ts`, `sprintPlanningValidator.test.ts`, `test/shared/data/sprintPlanning.ts` lost their multi-row cases; `pageActions.test.ts`, `support/pageActionDialogs.ts` and `support/sprintPlanningActions.ts` pin the single-story contract                                                                                                                                               | Multi-row cases restored from HEAD; the single-story pins rewritten to `Workspaces.planSprint` with `stories`                                                                                                                                                                                                                                                                                                                                                                                                                |
| OPA5 journeys                                                        | "action dialogs" and "writes" modules drive the FE-generated Plan Sprint, Add Story and Complete dialogs                                                                                                                                                                                                                                                                                                                                    | Rewritten against the custom dialogs; HEAD's "header dialogs" completion journey and "sprint planning" reorder journey (SPEC-06 FUT-012) return. Page-object actions in `test/integration/pages/ProjectView.ts` follow. The seed's Initiative is now `W1-S1` (was `Sprint One`), so pre-fills read `W1-S2`                                                                                                                                                                                                                   |

### 3.2 FRM-002 — the Sprint Planning dialog

One `sap.m.Dialog` fragment, `SprintPlanningDialog.fragment.xml`, opened by the page controller through the shared `DialogManager`. It serves both modes; SPEC-06 §3.1 owns the fields.

| Element                   | Control                                                                                                                         | Rule                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Opened by                 | Two header buttons. **Plan Sprint** opens it in plan mode; **Add Story** opens it in story mode                                 | BR-16                       |
| Mode switch               | `sap.m.SegmentedButton` — Plan Sprint / Add Story                                                                               | BR-16; SPEC-06 BR-01        |
| On-open notice            | `sap.m.MessageStrip` plus a `sap.m.List` of each open story and its sprint, read fresh from `priorSprintOpenWork` on every open; plan mode only | BR-07; SPEC-06 BR-31        |
| Sprint name, goal, branch | `sap.m.Input`, `sap.m.TextArea`, `sap.m.Input`; plan mode only. Name and branch pre-filled once on open                         | BR-17; SPEC-06 BR-28        |
| Target                    | `sap.m.Select` over the Workspace's Active Initiatives, defaulting to the current one, else empty with Save refused; story mode only | BR-16; SPEC-06 BR-27        |
| Story rows                | `sap.m.Table` with an **Add Row** button and `sap.ui.core.dnd.DragDropInfo` reorder. Story mode shows one row, with no Add Row and no row removal | BR-16; SPEC-06 BR-16, BR-29 |
| Row: Story ID             | `sap.m.Input` with a live duplicate check                                                                                       | BR-15; SPEC-06 BR-30        |
| Row: Type                 | `sap.m.Select` over `/FricewType`                                                                                               | SPEC-06 BR-15               |
| Row: Description          | `sap.m.TextArea`                                                                                                                | SPEC-06 BR-14               |
| Row: Ships UI             | Tri-state `sap.m.CheckBox`                                                                                                      | BR-13; SPEC-06 BR-14, BR-28 |
| Row: Remove               | `sap.m.Button`                                                                                                                  | —                           |
| Save · Cancel             | `sap.m.Button`s in the dialog footer                                                                                            | BR-10 … BR-12               |

The story-rows table is an entry grid of unsaved rows. DS-001 §8.7's table standards assume a `macros:Table`, so they do not govern it (§6).

### 3.3 FRM-001 — the Complete Initiative dialog

`CompleteInitiativeDialog.fragment.xml`, opened by the **Complete Sprint** header button through `DialogManager`.

| Element           | Control                                                                                                                                                                               | Rule                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Open-work warning | `sap.m.MessageStrip` type `Warning`, text `formatter.formatIncompleteWorkText` over the page context's `currentInitiativeIncompleteStories`, visible only when that list is non-empty | BR-08; SPEC-05 BR-35 |
| Merge commit, tag | `sap.m.Input` each, with a `required` `Label`                                                                                                                                         | SPEC-05 BR-27        |
| Confirm · Cancel  | `sap.m.Button`s. Nothing is written before Confirm                                                                                                                                    | BR-08 … BR-11        |

### 3.4 The refresh lists

`requestSideEffects` on the page's `ProjectView` context, after the write succeeds (BR-06). Each list lives in `INITIATIVE_SIDE_EFFECTS` (`model/constants.ts`).

| Write        | `$PropertyPath`s                                                                                                                                                                                                                                                                                                                                                                                                                              | `$NavigationPropertyPath`s           |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `planSprint` | 21: `currentInitiativeID`, `currentInitiativeName`, `currentInitiativeStatus`, `currentInitiativeStatusCriticality`, `currentInitiativeIncompleteStories`, `priorSprintOpenWork`, `nextActionStory`, `nextActionStepCode`, `nextActionLabel`, `nextActionDescription`, `nextActionKind`, `nextActionKindCriticality`, `nextActionDriver`, `nextActionStatus`, `nextActionStatusText`, `nextActionStatusCriticality`, `nextActionTier`, `health`, `healthCriticality`, `healthSummary`, `healthReasonsText` | `stories`, `taskQueue`, `activities` |
| `addStory`   | 13: `currentInitiativeIncompleteStories`, `priorSprintOpenWork`, `nextActionStory`, `nextActionStepCode`, `nextActionLabel`, `nextActionDescription`, `nextActionKind`, `nextActionKindCriticality`, `nextActionDriver`, `nextActionStatus`, `nextActionStatusText`, `nextActionStatusCriticality`, `nextActionTier` — the tree's `INITIATIVE_SIDE_EFFECTS.ADD_STORY` plus the two open-work paths (§7 item 63)                                                                                                                           | `stories`, `taskQueue`, `activities` |
| `complete`   | 21: the `planSprint` 21                                                                                                                                                                                                                                                                                                                                                  | `stories`, `taskQueue`, `activities` |

The `planSprint` list is the one the removed `pageActions.cds` SideEffects annotation named (lines 17–43 in the tree), less `priorSprintOpenWorkText`, which BR-07 removes, plus the two open-work paths. Every write here can change the current Initiative's incomplete stories, so every list re-reads them; otherwise the Complete Sprint warning names the old sprint's work until a reload, against BR-08 (Sandro, 2026-12-13, PLAN.md §7 item 63).

### 3.5 What is not restored

| HEAD artefact                                                                                      | Why it stays gone                                                                       |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Chain `Select` / `Link` code: `_renderChain`, `onSelectChainStoryChange`, `onLinkDefectScopePress` | The Stories `macros:Table` replaced the selector; the links were dropped (D-288, D-289) |
| Every `formatter` function except `formatIncompleteWorkText`                                       | The macros page renders from annotations (SPEC-13 BR-31)                                |
| The page `$expand` reader (`PAGE_READ` with register and chain `$expand`)                          | One context read, one list read per table (D-284)                                       |
| `NarrativeEntryDialog.fragment.xml`                                                                | Add Narrative Entry stays FE-generated (D-287)                                          |
| `Workspaces`-bound `saveFocus` and `addNarrativeEntry`                                             | They stay bound to `ProjectView` (D-287)                                                |
| `_runOperation`'s `requestSideEffects([{ $NavigationPropertyPath: "" }])`                          | Unproven against `macros:Table`'s own list requests (D-284); §3.4 replaces it           |

---

## 4. Business Rules

SPEC-06's and SPEC-05's own rules apply as restored in those specs (D-297). These are the delta rules that live nowhere else.

**Service contract (D-298)**

- **BR-01** `planSprint` is bound to `Workspaces` with the signature in §2. Its parameters carry no `@mandatory`, `@UI.MultiLineText` or ValueList annotation. `SprintStoryRow` returns to `srv/tracker/types.cds` with no `@mandatory`, so the shared create-handler judges every row for both callers (SPEC-06 BR-18).
- **BR-02** `planSprint` rejects an empty or absent `stories` with 400 `frm.sprint.noStories` before any write (SPEC-06 BR-12). It inserts the Initiative, then one Milestone per row at positions 10, 20, 30 … in array order (SPEC-06 BR-16), in one transaction (SPEC-06 BR-22).
- **BR-03** These are removed: the `planSprintDefaults` function, the `PlanSprintDefaults` type and its labels, `@Common.DefaultValuesFunction`, the `planSprint` SideEffects and label blocks in `pageActions.cds`, `SprintPlanningService.buildSprintDefaults`, `SprintPlanningMapper.toSprintDefaults` and `toSuccessorName`, the `PLAN_SPRINT_DEFAULTS` and `FIRST_STORY_POSITION` constants, and `SprintPlanInput extends SprintStoryInput`.
- **BR-04** `Initiatives.addStory` takes four plain parameters with no annotation, as in §2, and is validated as at `ee1de25`. The `Initiatives` label block in `pageActions.cds` (`complete`, `addStory`) goes, since no FE-generated dialog reads it. `Initiatives.complete` is unchanged.
- **BR-05** `saveFocus` and `addNarrativeEntry` stay bound to `ProjectView`, keep their `@Common.SideEffects`, and stay FE-generated dialogs invoked through `invokeAction` (D-287).

**Refresh (D-298)**

- **BR-06** After `planSprint`, `addStory` or `complete` succeeds, `ProjectViewService` calls `requestSideEffects` on the page context with §3.4's list for that write. `[{ $NavigationPropertyPath: "" }]` is never sent. The page is never reloaded.

**Prior-sprint notice (D-299)**

- **BR-07** The prior-sprint notice shows in the Sprint Planning dialog when it opens in plan mode, read fresh from `priorSprintOpenWork` (SPEC-06 BR-31). Story mode hides it: adding a story closes no sprint (Sandro, 2026-12-13, item 64). The page `MessageStrip` `idPriorSprintOpenWorkTextMessageStrip` is removed. So is `priorSprintOpenWorkText`: the projection field in `srv/tracker/entities.cds`, its fill in `projectViewMapper.ts`, its `@UI.MultiLineText` in `projectView.cds` and its i18n label. `priorSprintOpenWork` stays.

**Complete Initiative (D-297)**

- **BR-08** Complete Sprint opens the custom dialog in §3.3. Its Warning strip names each incomplete story of the current Initiative **before** anything is written, and it is hidden when there is none. Cancel writes nothing.
- **BR-09** On a successful Confirm, the dialog closes, BR-06's refresh runs and a success toast shows. The `frm.initiative.incompleteWork` warning the write returns (SPEC-05 BR-35) is removed from the UI5 message model and is not shown again, by this action or by any later one.

**Dialog conduct, both dialogs (D-300; DS-001 §8.6)**

- **BR-10** A refusal shows inline and the dialog stays open. A refusal with a `target` sets that control's `valueState` to `Error`, with `valueStateText` naming the field. One without a `target` shows a `MessageStrip` type `Error` at the dialog's top. No `MessageBox` opens for a refusal.
- **BR-11** Save and Confirm are `busy` from the request until the response (DS-001 §12 "Long write").
- **BR-12** A Plan Sprint or Add Story save with no warning closes the dialog and shows a toast naming the sprint. A save whose response carries a `sap-messages` warning (SPEC-06 BR-26) closes the dialog and shows a **Warning** message box naming the consequence.
- **BR-13** Ships UI is a tri-state `CheckBox`. Unset is `null`, never `false` by default. Choosing Type Form or Report ticks it, and the user may clear it (SPEC-06 BR-28, D-47). Its column header `Label` is `required`. An unset box carries `valueState` `Warning` and a tooltip naming the choice, so the cue is never colour alone.
- **BR-14** Save first checks the sprint's fields (plan mode) and each written row for missing values. If any is missing, nothing is sent, the dialog stays open, and each missing field is named inline by sprint or row number.
- **BR-15** A Story ID already used in the Workspace, or by an earlier row, shows `valueState` `Error` with the `storyIdTaken` text as it is entered, before Save (SPEC-06 BR-30). The server's 409 stays the authority (SPEC-06 BR-19).

**Modes and pre-fill (D-297)**

- **BR-16** The page keeps two header buttons, Plan Sprint and Add Story, and each opens the one dialog in its mode. Story mode shows the target `Select` of the Workspace's Active Initiatives, defaulting to the current one, and writes only the first row (SPEC-06 BR-27, BR-28). When the current Initiative is not among the targets, the `Select` stays empty and Save is refused locally until one is picked; no target is guessed (item 66). Story mode shows no row removal, so its one row cannot be removed (item 67). (Sandro, 2026-12-13.) No FE-generated `addStory` dialog and no page wiring for one remains.
- **BR-17** `SprintPlanningForm.buildPlanSprintDefaults` is the only source of the default name and branch. It increments the last number in the current Initiative's name, and the branch is `sprint/{name}`. With no Active sprint the name is empty and the branch is `sprint/` (D-293). It runs once when the dialog opens; editing the name does not re-derive the branch.

**Code layer**

- **BR-18** §3.5's artefacts are not restored. The controller holds wiring only (SPEC-13 BR-31). Dialog rules live in `SprintPlanningForm.ts`, and every OData call in `model/ProjectViewService.ts`. Dialogs open through `DialogManager` and messages go through `Messaging`.
- **BR-19** The restored planning-row type in `model/types.ts` is named `PlanningStoryRow`. `StoryRow` stays the chain row `{ID, story}`.

**Acceptance**

- **BR-20** `npm run lint` is green. `lint:banned-controls` reports 0 findings with both fragments present, and no `design/BANNED_CONTROL_APPROVALS.json` exists (SPEC-14 BR-01, BR-12). `npm test` is green, including the UI5 gate thresholds.
- **BR-21** No FE-generated dialog remains for `planSprint`, `addStory` or `complete`. No `invokeAction` call names them, and `$metadata` carries none of BR-03's removed surface.

---

## 5. Error Handling

**No key is minted.** One server key returns; the dialog keys are restored from `ee1de25`.

| Condition                                      | Response                                                                              | i18n key                                                                            | Rule         |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------ |
| `planSprint` with an empty or absent `stories` | Reject 400 before any write                                                           | `frm.sprint.noStories` (returns)                                                    | BR-02        |
| A sprint or row field missing at Save          | Nothing sent; each field named inline; dialog stays open                              | `planningFieldsMissing`, `planningSprintMissing`, `planningRowMissing`              | BR-14        |
| A Story ID already used, as entered            | Row `valueState` `Error`                                                              | `storyIdTaken`                                                                      | BR-15        |
| The service refuses a write                    | Inline per BR-10; dialog stays open; no `MessageBox`                                  | The owning spec's key, via `headerWriteRefused`                                     | BR-10        |
| Plan Sprint saved with BR-26's warning         | Dialog closes; Warning message box                                                    | `frm.sprint.priorInitiativeOpen`, via `sprintPlanWarned`                            | BR-12        |
| Complete saved with open work                  | Dialog closes; success toast; the warning is cleared off the message model, not shown | `frm.initiative.incompleteWork` (shown before the write as `incompleteWorkWarning`) | BR-08, BR-09 |
| The page re-read fails after a write           | Error message; the write stands                                                       | `pageRefreshFailed` (tree)                                                          | BR-06        |

---

## 6. Open Items

**SPEC-15 resolves no open item.** **Alerts:** none. **Risks:** none assigned. No CDS naming risk remains for `stories`: `planSprint` returns to `Workspaces` (BR-01), so the `ProjectView.stories` navigation no longer shares a name with a parameter of an action bound beside it.

**Cross-spec notes** (logged, not designed here)

| Note                                                                                                                                                                                              | Goes to                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| The story depends on `UI5-CARVEOUTS` (SPEC-14) being built first                                                                                                                                  | BP-001 §6 — applied                                                       |
| `PLAN.md` §7: items 24, 26, 28 and 29 close with this story; item 25 closes as not a defect (D-295, D-300); items 23, 27, 30, 31, 32 and 50 reopen or stay open; item 49 is moot once BR-08 ships | `PLAN.md` §7 — status logged, not designed here                           |
| DS-001 §8.7's table standards assume `macros:Table`. The story-rows entry grid inside the dialog falls outside them                                                                               | DS-001 — noted, not designed                                              |
| SPEC-06 restored to its `ee1de25` text; SPEC-05 §3.3 restated for Complete; SPEC-13's opposing rows marked superseded                                                                             | SPEC-05, SPEC-06, SPEC-13 — applied                                       |
| DS-001 §4, §8.2, §8.6; IA-001 §2, §3, §6.4; DM-001 v1.8                                                                                                                                           | Applied                                                                   |
| SPEC-06 FUT-012 un-retired; SPEC-15's eight FUTs; totals and tiers                                                                                                                                | TST-001 §2, §14 and BP-001 §2, §3, §6, §8.3, §9 — applied                 |
| The cross-module plan                                                                                                                                                                             | `Standards (Documents)/UI5_MACROS_REWORK_PLAN.md`, maintained by the host |

---

## 7. Functional Unit Tests

Tiers: FUT-001 … FUT-005 **Browser** (OPA5 journeys under the SQLite journey seed, D-261); FUT-006 and FUT-007 **OData**; FUT-008 **Script**. **Covers** names the owning objects each FUT exercises: `UI5-DIALOGS` owns none (BP-001 §3). The journey seed holds Workspace `journey-board` with one Active Initiative, `W1-S1`, whose `STORY-2` has an In Progress Task.

### FUT-001: Plan a sprint with three stories in one dialog

**Covers:** FRM-002 — BR-06, BR-12, BR-13, BR-16, BR-17; SPEC-06 BR-02, BR-16, BR-23

**Preconditions:**

- The journey seed, unchanged.

**Steps:**

1. Press **Plan Sprint**.
2. Read the dialog's mode, sprint name and branch.
3. Press **Add Row** twice.
4. Fill three rows: `STORY-4` / Form, whose Ships UI then ticks itself; `STORY-5` / Enhancement with Ships UI set unticked explicitly; `STORY-6` / Interface with Ships UI set unticked explicitly. Each with a description.
5. Press **Save**.

**Expected Result:**

- Step 2: plan mode, name **`W1-S2`**, branch **`sprint/W1-S2`** (BR-17).
- Step 4: the Form row's Ships UI is ticked without a click (BR-13).
- Step 5: the dialog closes. `W1-S1` holds open work, so the save carries SPEC-06 BR-26's warning, and a **Warning** message box names `W1-S1`, `journey-board/STORY-2` and that the header now shows `W1-S2` (BR-12).
- Without a page reload, the header shows **`W1-S2`** as the current sprint, and the Stories `macros:Table` lists `STORY-4`, `STORY-5` and `STORY-6` in row order (BR-06).
- The Activities table holds exactly **one** new `sprintPlanned` row (SPEC-06 BR-23).

### FUT-002: A refused plan keeps the dialog open and says why inline

**Covers:** FRM-002 — BR-10, BR-14, BR-15

**Preconditions:**

- The journey seed, unchanged.

**Steps:**

1. Press **Plan Sprint**.
2. Enter Story ID `STORY-1` on the first row.
3. Clear the Story ID, leave the row's Description empty, and press **Save**.

**Expected Result:**

- Step 2: the row's Story ID shows `valueState` `Error` with the taken text, before any Save (BR-15).
- Step 3: no request is sent. The dialog stays open and names the missing row fields inline. No message box opens (BR-10, BR-14).

### FUT-003: Add Story targets a chosen Active sprint

**Covers:** FRM-002 — BR-06, BR-12, BR-16, BR-21; SPEC-06 BR-16, BR-23, BR-27

**Preconditions:**

- The journey seed, unchanged.

**Steps:**

1. Press **Add Story**.
2. Read the mode, the target and the rows.
3. Fill the row: `STORY-7` / Report / a description, Ships UI as it ticks itself.
4. Press **Save**.

**Expected Result:**

- Step 2: story mode, one row, and the target `Select` set to **`W1-S1`** (BR-16).
- Step 4: the dialog closes and a success toast names `W1-S1` (BR-12). No FE-generated parameter dialog appeared at any step (BR-21).
- Without a reload, the Stories table lists `STORY-7` under `W1-S1`, at the sprint's highest position + 10, after `STORY-3` (SPEC-06 BR-16; BR-06).
- The Activities table holds exactly **one** new `storyAdded` row (SPEC-06 BR-23).

### FUT-004: The prior-sprint notice is in the dialog, not on the page

**Covers:** FRM-002 — BR-07; SPEC-06 BR-31

**Preconditions:**

- The journey seed, unchanged: `W1-S1` holds open work.

**Steps:**

1. Load the page.
2. Press **Plan Sprint**.

**Expected Result:**

- Step 1: the page shows no open-work `MessageStrip` (BR-07).
- Step 2: the dialog shows the notice, listing `journey-board/STORY-2` on `W1-S1` (BR-07; SPEC-06 BR-31).

### FUT-005: Complete Initiative warns before the write

**Covers:** FRM-001 — BR-06, BR-08, BR-09; SPEC-05 BR-27, BR-35

**Preconditions:**

- The journey seed, unchanged: the current sprint `W1-S1` holds `STORY-2` with open work.

**Steps:**

1. Press **Complete Sprint**.
2. Press **Cancel**.
3. Press **Complete Sprint** again, enter a merge commit and a tag, and press **Confirm**.
4. Press **Plan Sprint**, enter a sprint name (none is pre-filled with no Active sprint, BR-17), fill one complete row, and press **Save**.

**Expected Result:**

- Step 1: the dialog shows a Warning strip naming `journey-board/STORY-2` before any write (BR-08).
- Step 2: the header still shows `W1-S1` as current and Active (BR-08).
- Step 3: the dialog closes and a success toast shows. Without a reload, the header no longer shows `W1-S1` as the current sprint (BR-06, BR-09). No warning box about incomplete work appears (BR-09).
- Step 4: the `frm.initiative.incompleteWork` message from step 3 is not shown with this save's result (BR-09). A `frm.sprint.priorInitiativeOpen` warning, if this save returns one, is its own (SPEC-06 BR-26) and is not what this step asserts.

### FUT-006: `Workspaces.planSprint` with `stories` is atomic and positioned

**Covers:** FRM-002 — BR-01, BR-02; SPEC-06 BR-12, BR-16, BR-22, BR-23

**Preconditions:**

- A `cds.test` server with a Workspace and no Initiative holding the story IDs used.

**Steps:**

1. Call `Workspaces(<id>)/planSprint` with a name, a branch and three valid `stories` rows.
2. Call it with a new name and `stories: []`.
3. Call it with a new name and three rows, the third duplicating a Story ID from step 1.

**Expected Result:**

- Step 1: one Initiative; three Milestones at positions **10, 20, 30** in row order; exactly one `sprintPlanned` Activity (BR-02).
- Step 2: rejected **400** `frm.sprint.noStories`; nothing written (BR-02).
- Step 3: rejected **409** `verb.story.duplicate`; no Initiative, Milestone, Task or Activity row written (SPEC-06 BR-22).

### FUT-007: The retired surface is gone

**Covers:** FRM-001, FRM-002 — BR-01, BR-03, BR-05, BR-07, BR-21

**Preconditions:**

- A `cds.test` server.

**Steps:**

1. Read `$metadata`.

**Expected Result:**

- No `planSprintDefaults` function and no `PlanSprintDefaults` type (BR-03).
- `planSprint` is bound to `Workspaces` and carries `stories` of `SprintStoryRow`; no `planSprint` is bound to `ProjectView` (BR-01).
- `ProjectView` has no `priorSprintOpenWorkText` (BR-07).
- `saveFocus` and `addNarrativeEntry` are still bound to `ProjectView` (BR-05).

### FUT-008: The lint chain accepts the dialogs

**Covers:** FRM-001, FRM-002 — BR-20

**Preconditions:**

- The `UI5-DIALOGS` build is complete.

**Steps:**

1. Run `npm run lint:banned-controls` from `Project Tracker/`.

**Expected Result:**

- 0 findings with `SprintPlanningDialog.fragment.xml` and `CompleteInitiativeDialog.fragment.xml` present, and no `design/BANNED_CONTROL_APPROVALS.json` exists (BR-20).

---

_SPEC-15 is the build spec of story `UI5-DIALOGS` ([BP-001](../BUILD_PLAN.md) §3). It governs the restored Sprint Planning and Complete Initiative custom dialogs on `project-view`, over [SPEC-05](SPEC-05-WORKSPACE-HEADER-AND-HEALTH.md), [SPEC-06](SPEC-06-SPRINT-PLANNING.md) and [SPEC-13](SPEC-13-MACROS-ONLY-PROJECT-VIEW.md), under [D-295](../DECISIONS_LOG.md). It records D-297 … D-300. **SPEC-15 resolves no OI.**_
