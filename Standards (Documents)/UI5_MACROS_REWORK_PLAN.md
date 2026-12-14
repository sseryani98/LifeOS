# UI5 Macros Rework — Build Index

Five stories bring both modules in line with the banned-controls rule as Sandro ruled it on
2026-12-10. This file is an index only. Each story's rules and tests live in its spec; a
difference between this file and a spec is settled by the spec.

## The rule

- **Pages:** nothing is hand-built that a `sap.fe.macros` block renders from annotations.
- **Dialogs:** anything inside an `sap.m.Dialog` is allowed, tables included.
- **Custom columns:** `Switch`, `ComboBox`, `Select`, `Input` and `CheckBox` are allowed inside a
  `macros:Table` custom column. Display controls there stay banned.
- **Approvals register:** a per-module file a human edits to approve one control in one file. A
  hook stops an agent writing to it. Neither module has the file: the linter reads a missing
  `design/BANNED_CONTROL_APPROVALS.json` as an empty register, so nothing is approved.

Nothing in this rework is approved "as built". Sandro, 2026-12-10: "nothing is approved or in
prod, this is a pet project. we should always strive for the correct technical approach."

## Build order

Run one at a time, in this order. Each later story needs the earlier ones built.

| #   | Command                                | Spec                                     | What it does                                                                                                  |
| --- | -------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | `/build UI5-CARVEOUTS` (Project Tracker) | Project Tracker SPEC-14                  | Teaches the linter the dialog and custom-column carve-outs; adds the approvals register and its hook          |
| 2   | `/build UI5-DIALOGS` (Project Tracker) | Project Tracker SPEC-15                  | Restores the Sprint Planning and Complete Initiative custom dialogs as committed at `ee1de25`                 |
| 3   | `/build FRM-010` (Financial Planner) | Financial Planner SPEC-01 (D-338)        | Connection sync status becomes a code list with criticality, rendered by annotation                           |
| 4   | `/build FRM-001` (Financial Planner) | Financial Planner SPEC-02 (D-339)        | My Share % is stored as 0–100 and rendered by annotation with a `%` unit; needs the local database recreated  |
| 5   | `/build FRM-003` (Financial Planner) | Financial Planner SPEC-01 (D-340 onward) | CSV Import Wizard rebuilt on server-side staging rows; last step chains `lint:banned-controls` in the planner |

Financial Planner's `CNV-001` builds after story 5, because it calls the parser story 5 keeps.

## State of the tree

`UI5-MACROS` is committed (`2322d10`). Story 1, `UI5-CARVEOUTS`, is committed (`27b728e`), and
story 2, `UI5-DIALOGS`, is committed (`6d58520`). Stories 3–5 (`FRM-010`, `FRM-001`, `FRM-003`)
are through the chain, uncommitted and awaiting Sandro's review; with them the planner's
banned-controls count is 0 and `lint:banned-controls` ends its `lint` chain (D-345). Nothing is
committed until he asks.
