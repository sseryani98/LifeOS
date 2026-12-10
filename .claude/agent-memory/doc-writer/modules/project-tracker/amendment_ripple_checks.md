---
name: amendment-ripple-checks
description: Where an amendment to an Approved Project Tracker spec leaks into other docs - FUT/BR totals, load-rejection claims, CNV ownership
metadata:
  type: project
---

Adding a FUT or BR to an Approved Project Tracker spec drifts frozen totals elsewhere, and the
workshop record will not list them. Grep before handing back.

- **FUT/BR totals:** `design/TEST_STRATEGY.md` §14 (§14.2 per-spec tier table, "All 180", "366
  business rules"), `design/BUILD_PLAN.md` §3.1 prose, the story table (~line 288) and its totals
  (~line 299-303), and `PLAN.md` (~lines 30, 49, 858-948). A new FUT also needs a **tier** in §14.2 —
  that is a ruling, not a count, so return it to the host rather than guessing (SPEC-02 FUT-019,
  2026-11-02: returned, Sandro ruled Verb (A) in a follow-up — the right call).
- **Rewrite vs annotate (applied 2026-11-02, host accepted the brief):** current-state contract text
  (TST-001 §2/§14, BP-001 §2-§9) gets the new number; dated `PLAN.md` §8 entries keep the measured
  number plus a "— N since YYYY-MM-DD" annotation; Decisions Reference rows (TST-001 ~836/842, BP-001
  ~546/552) and `DECISIONS_LOG.md` stay as decided. Re-check derived *claims* too: +1 verb made
  TST-001 §14.2's "largest destination is the script tier" false (verb 60 > script 59).
- **Removing an error key drifts derived counts:** `PLAN.md` ~174/~2025 say "nine `wfl.*` keys" and
  "14 rejections"; `TST-001` §8 (~375) says "SPEC-02's 14 rejections" (§5 actually had 15 — the 14's
  basis is unstated, so flag rather than re-count).
- **A BR that borrows another object's constraint as its mechanism: check the scope agrees.** SPEC-02
  BR-13 (D-245 draft) leaned on `verb.story.duplicate` "in the Workspace" (SPEC-06 BR-17), but DM-001
  §4.5/§9 row 519, TST-001 ~374, D-232's `@assert.unique.storyId: [initiative, storyId]` and
  `srv/modules/tracker/trackerService.ts` `checkMilestoneWrite` are all per-**Initiative**. Returned a gap;
  Sandro ruled workspace-wide (D-246) and the code became a named build defect in SPEC-02 §2 am. 9.
  Grep the constraint across DM-001 §9, the schema and the handler before writing the BR.
- **A ruling that rejects a mechanism can orphan a BR that relies on it.** SPEC-06 am. (D-276,
  2026-12-08) rejected deep-insert POST for the page, but BR-18 says "Plan Sprint arrives as one deep
  insert" and hangs BR-12 (no stories) and BR-22 (atomicity) on it. Also `Initiative.milestones` is an
  `Association to many`, not a Composition, so CAP deep insert never could fire, and `plan_sprint`
  inserts rows one by one. Returned a gap. **How to apply:** grep the spec for every mechanism the
  record rejects (`deep insert`, `PATCH`, `POST`), and check the schema (`Composition` vs `Association`)
  before you trust a deep-insert claim.
- **Spec behaviour cited by DM-001:** `design/DATA_MODEL.md` §9's constraints table quotes specs'
  mechanisms (e.g. "SPEC-02 §3.1 rejects the *load*"). Changing a spec's mechanism breaks that row.

- **Logging new D-nn trips `lint:design-counts` on `PLAN.md:10`.** It matches only `D-01 … D-nn`
  (regex `D-0[1]\s*(…|...|through)\s*D-(\d+)`) above PLAN's first `## `; other D-ranges on that line
  are ignored. Bump that literal when the brief lets you edit PLAN.md, else report the drift.
- **PLAN.md §7 moot closure (2026-12-09, set by this run):** heading `OPEN` → `CLOSED 2026-12-09`,
  body kept, then `**Moot 2026-12-09 — removed by UI5-MACROS (D-282):** <what replaced it>`; kept
  items get `**Rechecked 2026-12-09 (`UI5-MACROS`):** …`. Before mooting a UI item, check the server
  side still can't produce it.
- **Retiring a FUT vs `lint:design-counts`:** it counts `^#{2,4}\s+FUT-\d+` headings, so
  `### ~~FUT-012: …~~` drops out of the count, while a struck BR kept as `- **BR-29** ~~…~~` still
  counts. A `FUT IDs` cell's first `FUT-a … FUT-b` range must end at the count, so a gapped spec is
  written `FUT-001 to FUT-015 bar FUT-012` (no range match). A story row is checked only if cell 0
  names a `SPEC-nn`: write `` `UI5-MACROS` (`SPEC-13`) `` (2026-12-09).
- **A new spec ripples to TST-001 §2/§14/§14.3 and BP-001 §2/§3/§8.3/§9** (totals, tier columns,
  "the browser ten", "script one behind verb" claims). Prose totals within 10% are linted; derived
  claims are not, so grep `the ten\|of 181` by hand. A no-FRICEW story spec also
  touches BP-001's Version/Date header, §3's "exceptions" prose (story ID ≠ spec ID),
  "N of M ship UI", §6's sprint row+count, and PLAN.md §1 build position + line-10 range + §8 entry.
- **Two `R-nn` registers collide:** this module's `research/README.md` §5 (R4, R7, R10, R11) and the
  UI5 pack at `Standards (Documents)/research/README.md` (R1–R9). Prefix the pack's as "UI5-pack Rn".
- **PLAN.md house style (2026-12-09 fact-truing pass):** §8 is newest-first (insert above the top
  `### date` entry); §7 Defects batches open with a `Found by <story>'s /functional-test … and /ux-test`
  paragraph that assigns item ranges, then bold globally numbered items ending `**Severity: x.**`.
  Changelog order differs per doc: DM-001 newest-first, DS-001/TST-001/BP-001/specs oldest-first.
- **Field/parameter counts in IA/DS rows:** count from `srv/tracker/actions.cds`, not the sibling
  doc — DS-001 §3 said FRM-002 has 8 fields while `planSprint` declares 7 (`addStory`'s are a subset).
- **Browser-FUT ruling ripples to BP-001 §8.3 and D-204** ("done when `/functional-test` passes").

**Why:** DoD criterion 7 (no broken cross-references) fails silently on these; the record only names
the docs the host thought of.

**How to apply:** after editing, `grep -rn "SPEC-nn" design/ PLAN.md | grep -i "FUT\|BR\|count"` and
grep DATA_MODEL §9 for the spec's section number. See also [[doc-editing-mechanics]].
