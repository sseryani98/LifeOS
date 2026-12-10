# Doc Writer Memory

## Project Tracker

- [Amendment ripple checks](modules/project-tracker/amendment_ripple_checks.md) — new FUT/BR drifts TST-001 §14.2, BP-001, PLAN.md totals; DM-001 §9 quotes spec mechanisms; new D-nn trips lint:design-counts on PLAN.md; retired-FUT/range lint tricks; two R-nn registers; a rejected mechanism orphans BRs; PLAN.md §7/§8 house style + moot closures; count fields from actions.cds

## Record fidelity

- [Record vs repo drift](record_vs_repo_drift.md) — spot-check record counts vs file (TH-001 CSS was stale); report, never substitute; lint names + §Heading cites drift too; upstream D-nn; UI-rebuild records miss client-computed cells and page-level inputs; unreachable states; FUT outcomes vs journey seed; HEAD-restore vs record's own rulings

## Editing mechanics

- [Doc editing mechanics](doc_editing_mechanics.md) — CRLF vs LF per doc, prettier-check before write, heredoc JSON fails; use scratchpad + Python

## CAP

- [CAP migration checks](cap_migration_checks.md) — Postgres deploy runs schema evolution by default; lossy scale change refused; ALTER TYPE blocked by views; delta-simulate before rendering; draft PATCH asserts are only draft messages

## Financial Planner

- [FP amendment conventions](modules/financial-planner/amendment_conventions.md) — no Draft marker; D-036/D-051 are defect IDs; FPM precedent; code lists not DM-001 entities; board reopen rows; §6 rework prompt numbering; deploy needs --profile production; bundled-prompt scope; prettier CRLF false warn
