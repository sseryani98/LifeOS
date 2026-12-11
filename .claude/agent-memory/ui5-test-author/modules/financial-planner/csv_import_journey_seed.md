---
name: csv-import-journey-seed
description: The FP [journey] profile has no card rows outside Sandro's gitignored db/seed, so a journey needing cards creates them through AdminService; recipe and the Amex/Scotia CSV shapes that parse
metadata:
  type: reference
---

Measured 2026-12-11, FP FRM-003 contract journey (`app/csv-import-wizard/webapp/test/support/journeyCards.ts`).

- **No card exists in a worktree or fresh clone:** `[journey]` loads `db/data`, `db/seed`, `test/journey/data`, and
  `db/seed` (MarketCard, CardInstance…) is gitignored — Sandro's tree has his 15 cards, `lifeos-fp` has none, so the
  step-1 card table is empty. `test/journey/data/` is outside this agent's write scope. Create cards in the first
  test instead: a page-object action whose `waitFor({ check })` lazily starts `fetch` POSTs to
  `/service/adminSvcs/MarketCards` (deep `offers`, needs `status`, offer `isCurrent`) then `/CardInstances`
  (`offer_ID` mandatory; `parentCardInstance_ID` for a supplementary). Not draft-enabled; a rerun's duplicate POST
  is ignored. Ids `00000000-7e5d-…` sort first in the card table (sorted by `marketCard_ID`), ahead of real cards.
- **CSV shapes that parse** (`db/data` CsvFormatConfig): Scotia `Date,Description,Amount,Status` + `posted`, one
  header row; Amex 11 preamble lines then `Date,Description,Cardmember,Amount` on line 12 (`headerRowsSkip` 12
  counts the header), dates `03 Nov. 2026`, positive = charge. Cardmember text matching a `cardholderName` attributes
  the row; `showCardColumn` is true for a card with a supplementary card + Amex format.
- **A journey must not save**: `save` writes Transactions the transactions journey reads (spec FUT-022 note). Prove the
  save path by its refusal (no cleared row → "There are no cleared rows to import").
