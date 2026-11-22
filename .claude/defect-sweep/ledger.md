# Defect Sweep Ledger

One row per sweep run. Known lists per story below — every tester brief carries its story's list.

| Date       | Story                   | Rounds | Raised | Fixed | Left open | Stop reason                                                                                                     | Commits |
| ---------- | ----------------------- | ------ | ------ | ----- | --------- | --------------------------------------------------------------------------------------------------------------- | ------- |
| 2026-11-05 | Project Tracker/SPEC-04 | 0      | 0      | 0     | 0         | §2 pre-check: dirty tree (64 entries, SPEC-04 build uncommitted); story not Done; module names no defect record | —       |

### Project Tracker/SPEC-04

Seeded from the `/ux-test` run of 2026-11-05 (not yet logged to a defect record):

- **Fixed 2026-11-05 (UX run 2 confirmed):** queue Kind cell icon; card "Driver:" label and "Stage: name (code)" line.
- **Deferred:** `?story=` route parameter → SPEC-07 (RPT-003); Blocked By stage name needs a DM-001 §11.1 virtual.
- **Open (Medium, needs Sandro):** Recently Completed shows no "(0)" — mdc Table hides a zero count; task-queue `PresentationVariant` has no `SortOrder`; column widths do not total 100% with the 3 custom columns.
- **Open (Low, run 2 suggestions):** card status/kind unlabelled; card line spacing; stock empty-state text on Recently Completed.
- **Open (Low):** error strip hidden when the ObjectPage header snaps; Blocked By shows a raw code; heading binds the workspace name, not the Initiative's.
- **Needs Sandro (Design System gaps):** Human-only badge role; blocker cell role; tier label rule; "Nothing left to do" control and no-Active-Initiative heading; `SortOrder` vs BR-23 computed tier sort; custom columns in the 100% width rule; error strip under a snapping header; standalone boot outside the shell.
