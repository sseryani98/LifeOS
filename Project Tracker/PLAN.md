# Project Tracker — Plan

**Status:** **Plan + Design phase COMPLETE — all twelve stages run.** Ideate, Scope, Research,
Scaffold, Workshops, Information Architecture, Design System, Theme, Data Model, Tech Stack, Test
Strategy **and Project Planning** (grouping settled, `SPEC-01` … `SPEC-12`; **12 of 12 written and all
twelve Approved**; `IA-001`, `DS-001`, `TH-001`, `DM-001`, `TS-001` and `TST-001` **Approved**;
`BP-001` **Approved**). **All five open items are closed; R1 is executed and R9's proxy
residual is executed.** **Build is under way: `S-00 Module Bootstrap` and `SPEC-01 MCP Intent-Verb
Layer` are both DONE (2026-08-16) — the module has a model, a service and eleven verbs — `SPEC-02`
is committed (`c7d29bb`), and `SPEC-03` is committed (`354dfd8`), closing `PT-W1`. The `PT-W1` boundary checkpoint passed 2026-11-05 against the real store (§8). `PT-W2` is under way: `SPEC-04` is committed (`3599f6d`, 2026-11-06) and `SPEC-05` is committed (`5470dcb`, 2026-11-22), with the page mounted in the shared shell (`e5b215b`). `SPEC-06` is committed (`d903532`, 2026-12-08), with three test findings fixed in `b76f483`. `SPEC-07` is committed (`ee1de25`). `UI5-MACROS` (`SPEC-13`, Approved, D-283 … D-290; review rulings D-291 … D-294) is committed (`2322d10`). `UI5-CARVEOUTS` (`SPEC-14`, Approved, D-295, D-296, D-301) is committed (`27b728e`). `UI5-DIALOGS` (`SPEC-15`, Approved, D-297 … D-300) is committed (`6d58520`, 2026-12-11) after Sandro's review. The `PT-W2` boundary checkpoint passed 2026-12-13 (§8), after his rulings on §7 items 63, 64, 66 and 67 (D-302 … D-305). Next is harness Wave A (`Standards (Documents)/HARNESS_BACKLOG.md`, sequence agreed 2026-12-08), then `PT-W3`.** Decisions run **D-01 … D-306**.
**Last updated:** 2026-12-11
**Purpose:** The continuity document. Anyone (or any fresh chat) picking up Project Tracker
starts here. Read this, then `design/PROBLEM_STATEMENT_AND_VISION.md` (PSV-001),
`design/BUSINESS_ARCHITECTURE.md` (BA-001) and `design/DECISIONS_LOG.md` for the full
decision rationale.

---

## 1. Where we are right now

Financial Planner is mid-sprint **W1-S3 — Transaction Processing**, with one story left in
Backlog (`CNV-001` Historical backfill, blocked on cutover). Three stories reopened 2026-12-10 for
the macros-only rework — `FRM-010` (FP D-338), `FRM-001` with `ENH-009` (FP D-339), `FRM-003` (FP D-340 …
D-345) — passed human review and are committed (`6cc61c4`, 2026-12-13; FP `SPRINT_BOARD.md`).

**Build position (2026-12-11):** `PT-W1` is closed and its checkpoint passed. In `PT-W2`, `SPEC-04`
… `SPEC-07` are committed, `UI5-MACROS` (`SPEC-13`, D-282) is committed (`2322d10`) and `UI5-CARVEOUTS`
(`SPEC-14`, D-295, D-296, D-301) is committed (`27b728e`). `UI5-DIALOGS` (`SPEC-15`, D-297 … D-300) passed Sandro's review and is committed (`6d58520`). The `PT-W2` boundary checkpoint passed 2026-12-13 (§8). Next: harness Wave A (`Standards (Documents)/HARNESS_BACKLOG.md`, sequence agreed 2026-12-08), then `PT-W3`.

**Project Planning is complete, and with it the whole Plan + Design phase.**
`design/BUILD_PLAN.md` (BP-001, **Approved**) settles the **4** distinct questions the design documents
defer to this stage by name across **4** files — and, more usefully, resolves the **8 things three
documents assigned to "the first build story"**, a story that did not exist. **A story is a spec**
(D-198): **13 stories**, `S-00 Module Bootstrap` plus `SPEC-01` … `SPEC-12` (**14** since D-282 added `UI5-MACROS`, BP-001 v1.3; **15** since `UI5-CARVEOUTS`, BP-001 v1.5; **16** since `UI5-DIALOGS`, BP-001 v1.6), because `TST-001` §14.2
attributes all 181 FUTs (**189** since `SPEC-13`, D-290; **202** since `SPEC-14`, D-295; **211** since `SPEC-15`, D-297) per spec and four specs carry FUTs spanning their objects. **Three sprints,
one per wave, with no branch, merge or tag of their own** — D-13 puts cutover before Financial
Planner's `CNV-001`, so all three run inside its open `sprint/W1-S3` (D-202). Decisions run
**D-01 … D-209**.

**Two findings carried the stage.** `S-00` **must carry a test**: `TST-001` §3.3 measured `jest`
exiting **1** with no tests and D-186 forbids `--passWithNoTests`, so a bootstrap story that added the
runner and no test would hand `SPEC-01` a red gate on day one — it ships one script-tier test over
`serveOneOrigin.mjs`, which makes it the first build story and the first test story at once (D-199).
And **no repo-wide dependency change can land at any point during this build**: the deferred docket's
first four items — R11's `@sap/cds-dk` pin, Financial Planner's `"start": "cds-serve"`, `@sapui5/types`
resolving 1.150.0, and that module's namespace rename — all unblock on Financial Planner's W1-S3
closing, which D-13 puts **downstream of `PT-W3`** (D-206).

**Test Strategy is complete.** `design/TEST_STRATEGY.md` (TST-001, **Approved**) settles the **4** questions
the design documents defer to this stage by name across **2** files, in **21** sections. It **executes the
harness question** D-180 handed it and **reverses the exemplar's belief**: `cds.test` **can** load a
TypeScript service implementation, given one `setupFiles` entry setting `CDS_TYPESCRIPT` — and the
failure mode when the lever is missing is a **silent pass**, not an error (D-187). It classified all
**180** Functional Unit Tests onto tiers and found the largest destination to be a **script tier the
exemplar does not have** (D-194); since `SPEC-02`'s 2026-11-02 amendment the count is **181** and
verb leads script 60 to 59. Decisions run **D-01 … D-197**.

**Tech Stack is complete.** `design/TECH_STACK.md` (TS-001, **Approved**) settles the **5** questions
the design documents defer to this stage by name across **14** files, in **18** sections. It **executes
D-141's reverse proxy** — the last unexecuted thing any stage had assigned to a named owner — and
the `$batch` POST plus an OData **write** are green in a real browser under `NODE_ENV=production`,
with zero CORS headers. It also found that **`npm start` cannot load a TypeScript service
implementation in either module** (D-180), corrected D-173's file placement (D-182), and minted
**R11**. Decisions run **D-01 … D-185**.

**Data Model is complete, and with it the last open item in the module.**
`design/DATA_MODEL.md` (DM-001, **Approved**) consolidates the Data Model section of all **12** specs —
**10** place requirements and **2** state they place none — into **25 persisted entities**: 13 domain
entities and 12 code lists, plus two read-only projections. It resolves **OI-05** (D-161), settles the
`Milestone.status` contradiction D-88 raised to it (D-162), names the CAP construct behind D-145's
read path (D-163), and **executes R1 — the risk that had waited longest** (D-170). Decisions run
**D-01 … D-175**.

**R1 is EXECUTED and CLOSED, and Postgres is proven.** A model mirroring `DM-001`'s shapes deployed
with `cds deploy` to a real `project_tracker` database on **PostgreSQL 17.6** via `@cap-js/postgres`
and passed **20 of 20** checks — the first CDS model any Life OS module has ever deployed to
Postgres. **`SPEC-01` … `SPEC-09`, `SPEC-11` and `SPEC-12` are no longer provisional on it.** The
verdict did not move; **four constraint mechanisms did** (D-171 … D-174).

**The three UI stages D-21 rules must run in full are done.**
`design/THEME.md` (TH-001, **Approved** at the Data Model stage's opening) rules the module **inherits Financial Planner's theme
wholesale and writes no CSS** (D-153) — the question DS-001 §13.1 handed it by name — and resolves
DS-001 §9's 17 role mappings onto **5** Horizon custom properties measured against the pinned
runtime (D-154). **Design System is complete** — `design/DESIGN_SYSTEM.md` (DS-001, **Approved** at
this stage's opening) rules **Fiori Elements FPM for all six UI-bearing objects with draft
enablement OFF** (D-144), the answer the Data Model stage was waiting for, and names the **browser
read path** nobody had ever specified (D-145). `IA-001` is **Approved**.

Project Tracker has a PRD, `design/PROBLEM_STATEMENT_AND_VISION.md` (PSV-001, **Approved** 2026-11-06),
`design/BUSINESS_ARCHITECTURE.md` (BA-001 v1.15, **Approved** — 22 objects in 3 waves, grouped into
12 specs), a `research/` pack of seven documents, a decisions log, a wired module folder,
**twelve written specs — `SPEC-01` … `SPEC-12`, all twelve Approved** (`SPEC-01` flipped from Draft at
the `SPEC-12` workshop, discharging D-93 — D-136) — and the
Plan-phase skills installed in `.claude/`. Ideate, Scope and Research ran
2026-07-26; Scaffold, the Workshops grouping, `SPEC-01` and `SPEC-02` ran 2026-07-27; `SPEC-03` and
`SPEC-04` ran 2026-07-28; `SPEC-05` … `SPEC-09` ran 2026-07-30; `SPEC-10`, `SPEC-11` and `SPEC-12` ran
2026-08-04. **OI-01, OI-02, OI-03 and OI-04 are closed**; **OI-05 closed at Data Model (D-161).**

### The one-paragraph version

Project Tracker becomes a real CAP module that **owns project state**. The markdown files that
currently hold that state (`SPRINT_BOARD.md`, `DEFECT_LOG.md`, sprint checkpoints, test
reports) are retired, and the existing build skills are rewired to write to the module through
an MCP server instead. This lands _before_ Financial Planner's last story, so `CNV-001`
becomes the first real test of the new system.

---

## 2. Decisions already made

Full rationale in `design/DECISIONS_LOG.md` (D-01 … **D-301**; D-19 … D-27 were added at Scope,
D-28 … D-32 at Research, D-33 … D-36 at Scaffold, D-37 … D-39 at the Workshops grouping,
D-40 … D-46 at the `SPEC-01` workshop, D-47 … D-57 at the `SPEC-02` workshop, D-58 … D-65 at the
`SPEC-03` workshop, D-66 … D-69 at the `SPEC-04` workshop, D-70 … D-75 at the `SPEC-05` workshop and
D-76 … D-82 at the `SPEC-06` workshop, D-83 … D-92 at `SPEC-07`, D-93 … D-102 at `SPEC-08` and
D-103 … D-108 at `SPEC-09`, D-109 … D-119 at `SPEC-10`, D-120 … D-128 at `SPEC-11` and
D-129 … D-136 at `SPEC-12`, **D-137 … D-143 at Information Architecture, D-144 … D-152 at Design
System and D-153 … D-159 at Theme**). The founding twelve,
summarized — note that **D-28 amends item 4's wording**: a bare `cds.connect.to()` throws, so the
mechanism needs a construction step.

| #   | Decision                                                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Project Tracker owns project state.** Not a read-only mirror, not a PM overlay.                                                         |
| 2   | **A real CAP module, now** — not the v1 HTML generator, not a JSON-seed intermediate.                                                     |
| 3   | **Namespace `com.lifeos.projecttracker`.** The `CLAUDE.md` "undecided" item is closed.                                                    |
| 4   | **Access via a bespoke MCP server over CAP, in-process** (`cds.connect.to()`), exposing **intent-level verbs**, not CRUD and not raw SQL. |
| 5   | **Hierarchy:** sprint = Initiative, story = Milestone, methodology stage = Task, workflow step = Subtask.                                 |
| 6   | **v1 serves Financial Planner only.** Non-software projects and personal systems are a later slice.                                       |
| 7   | **Migration scope is project state only.** `design/*.md` stays markdown.                                                                  |
| 8   | **Cutover before `CNV-001`**, while the board is clean (D-13 — corrected from FRM-001, which is Done).                                    |
| 9   | **Full Plan + Design methodology**, narrowly scoped to the slice-1 surface.                                                               |
| 10  | **`/generate-*` skills authored as their stage arrives.**                                                                                 |
| 11  | **The v1 dashboard is deleted**, not evolved.                                                                                             |
| 12  | **FP's namespace rename is deferred** until after W1-S3.                                                                                  |

---

## 3. The sequence

### Stage status

| #   | Stage              | Skill                                               | Skill status | Stage status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --- | ------------------ | --------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Ideate             | `/generate-problem-statement-vision`                | Authored     | **Done** — 2026-07-26                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2   | Scope              | `/generate-business-architecture`                   | Authored     | **Done** — 2026-07-26                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 3   | Research           | `/gather-research`                                  | Authored     | **Done** — 2026-07-26                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 4   | Scaffold           | `/scaffold-module` → `doc-writer`                   | Authored     | **Done** — 2026-07-27                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 5   | Workshops          | `/workshop` → `doc-writer`                          | Exists       | **Done** — 2026-08-04. D-37 grouping; `SPEC-01` … `SPEC-12` all **Approved** (12/12 written; D-136)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 6   | Information Arch.  | `/generate-information-architecture` → `doc-writer` | Authored     | **Done** — 2026-08-06. `IA-001` **Approved**; 6 objects → 1 route + 1 `story` param; **R9 executed** (D-137 … D-143)                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 7   | Design System      | `/generate-design-system` → `doc-writer`            | Authored     | **Done** — 2026-08-06. `DS-001` **Approved**; **FE FPM, drafts OFF**; the browser read path named (D-144 … D-152)                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 8   | Theme              | `/generate-theme` → `doc-writer`                    | Authored     | **Done** — 2026-08-06. `TH-001` **Approved** 2026-08-15, re-approved 2026-11-04 after the refresh (`7ab93eb`); **theme inherited wholesale, no CSS written** (D-153 … D-159)                                                                                                                                                                                                                                                                                                                                                                                         |
| 9   | Data Model         | `/generate-data-model` → `doc-writer`               | Authored     | **Done** — 2026-08-15. `DM-001` **Approved**; **25 entities, document only, no CDS**; **OI-05 closed**, **R1 executed and closed** (D-160 … D-175)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 10  | Tech Stack         | `/generate-tech-stack` → `doc-writer`               | Authored     | **Done** — 2026-08-15. `TS-001` **Approved**; **the proxy executed**, the loader ruled, the credential homed, **R11 minted** (D-176 … D-185)                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 11  | Test Strategy      | `/generate-test-strategy` → `doc-writer`            | Authored     | **Done** — 2026-08-15. `TST-001` **Approved**; **the harness question executed and the exemplar's belief reversed**; 181 FUTs classified (D-186 … D-197)                                                                                                                                                                                                                                                                                                                                                                                                             |
| 12  | Project Planning   | `/generate-build-plan` → `doc-writer`               | Authored     | **Done** — 2026-08-15. `BP-001` **Approved**; **13 stories, 3 sprints** (**14** with `UI5-MACROS`, D-282; **16** with `UI5-CARVEOUTS` and `UI5-DIALOGS`); story zero resolves the eight "first build story" items (D-198 … D-209)                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 13  | Build              | `/build` + chain                                    | Exists       | **In progress** — `S-00` **Done** 2026-08-16, commit `2c9d476` (D-210 … D-217); `SPEC-01` **Done** 2026-08-16 (D-218 … D-230), with **§5's chain run retroactively 2026-08-25 → 26** — stages 2, 3 and 4 closed, 5 skipped, **6 Human Review now closed** (D-232 … D-238); `SPEC-02` committed `c7d29bb`; `SPEC-03` committed `354dfd8` (D-249 … D-256), closing `PT-W1` — boundary checkpoint passed 2026-11-05; `SPEC-04` committed `3599f6d` 2026-11-06 (D-257 … D-269); `SPEC-05` committed `5470dcb` 2026-11-22 (D-270 … D-273); `SPEC-06` amended 2026-12-08 before its build (D-274 … D-278), committed `d903532` 2026-12-08, findings 18–20 fixed `b76f483`; `SPEC-07` built 2026-12-08 (D-279 … D-281), chain stages 2–5 run, **Human Review (stage 6) closed 2026-12-09 (D-282)**, committed `ee1de25`, in sprint `PT-W2` (BP-001 §3, §6); **`UI5-MACROS`** (D-282, `SPEC-13`) rebuilt `project-view` macros-only — **committed `2322d10`**; **`UI5-CARVEOUTS`** (`SPEC-14`, D-295, D-296, D-301) **committed `27b728e`**; **`UI5-DIALOGS`** (`SPEC-15`, D-297 … D-300) **committed `6d58520`** 2026-12-11; `PT-W2` boundary checkpoint passed 2026-12-13 (D-302 … D-306) — next, harness Wave A, then `PT-W3` |
| 14  | **Rewire tooling** | `lintNoMarkdownState` + PreToolUse hook             | Not authored | Not started                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 15  | Cutover            | —                                                   | —            | Not started                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 16  | Back to FP         | —                                                   | —            | Blocked on cutover                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

Stages 6–8 (IA, Design System, Theme) **run in full** — settled by D-21. Slice 1 carries four
Reports and two Forms, which is a real UI rather than a thin shell. **All three are now done**, and
D-21 was vindicated at each: IA executed R9 and reversed its premise, Design System found a read path
no spec had named, and Theme found the exemplar's own theme document wrong about its load mechanism
and six of its stated defaults.

### Immediate next action

**The current next action is §1's.** What follows is the 2026-07/08 workshop sequencing, kept as history.

**The spec grouping is settled — D-37, twelve specs, the table is `BUSINESS_ARCHITECTURE.md` §11.**
`/workshop` reads that table; it does not re-derive a grouping per session. Spec number is build
order, so the sequence is simply `SPEC-01` → `SPEC-12`.

**`SPEC-01` … `SPEC-06` are written**, all six Approved; R1 was executed and closed at Data Model (D-170), so none is provisional on it. ~~and `SPEC-04` … `SPEC-06` additionally on R9~~ — **R9 was executed and discharged at Information Architecture, 2026-08-06 (D-140)**, so no spec is provisional on it any more. `SPEC-01`
(`design/specs/SPEC-01-MCP-INTENT-VERB-LAYER.md`, **Approved** at the `SPEC-12` workshop, D-136) is eleven verbs, 29 business rules, 16
FUTs, D-40 … D-46. `SPEC-02` (`design/specs/SPEC-02-METHODOLOGY-AND-STAGE-ENFORCEMENT.md`,
**Approved** 2026-07-27) is 37 business
rules, 19 FUTs, D-47 … D-57 (amended by D-162, D-166, D-239 … D-246) — and it discharged all three things `SPEC-01` deferred to it: the guard
table (14 rejections, nine new `wfl.*` keys — eight since D-245 withdrew `wfl.chain.alreadyInstantiated`), the twelfth-verb question (**not needed** — D-50), and
the slug codes (16, with FUT-002 testing the contract rather than asserting it). `SPEC-03`
(`design/specs/SPEC-03-FINANCIAL-PLANNER-MIGRATION-LOAD.md`, **Approved** 2026-07-28) is 34 business
rules, 12 FUTs, eleven Data Model amendments, D-58 … D-65 — amended in-session at the `SPEC-04`
workshop to carry `Initiative.position` and `Milestone.position` (BR-14a, BR-33a; D-67), which is the
first amendment made to an **Approved** spec. `SPEC-04`
(`design/specs/SPEC-04-NEXT-ACTION.md`, **Approved** 2026-07-28) is 34 business rules, 16 FUTs, two
Data Model amendments, D-66 … D-69 — and it answers the question `SPEC-02` §6 handed it.

**`SPEC-01`'s amendments are all applied — eight of them now, not six.** Four on 2026-07-28, the fifth
(FUT-014's accepted value `Interfaces` → **`Interface`**, D-60) the same day, the sixth on 2026-07-30
(`next_action` names **both** modes and the null result; **BR-16 states the `nextAction` is
story-scoped to the verb's target story and null when that story has no incomplete Task**, with no
fallback to workspace scope — D-68), and **a seventh and eighth at the `SPEC-06` workshop, both
applied in the same session** — `stories[]` gains **`shipsUi`** (D-76) and the verb gains an explicit
**`workspace`** input (D-77). `SPEC-02` §6's four rows, `SPEC-03` §6's one and `SPEC-04` §6's two are
struck through. **`SPEC-01` still owes nothing** — the claim held when it was made, was then falsified
by two gaps found at the `SPEC-06` workshop, and holds again because both were applied rather than
recorded as owed. It is now **Approved** (at the `SPEC-12` workshop, D-136).

**`SPEC-05` (`design/specs/SPEC-05-WORKSPACE-HEADER-AND-HEALTH.md`, **Approved** 2026-07-30) is 37
business rules, 14 FUTs, one new attribute and one new code list, D-70 … D-75 — and **OI-04 is
resolved**, the module's biggest genuinely-open item. It also discharged both questions handed to it:
Initiative-status gating (**no gate** — D-73, so `SPEC-04` BR-04 is unchanged and owes no amendment)
and the checkpoint-narrative split (FRM-001 may still write the `checkpoint` kind for entries after
cutover; SPEC-03 §6's "ongoing only" excluded the migrated entry, not the kind).

**`SPEC-06` (`design/specs/SPEC-06-SPRINT-PLANNING.md`, **Approved** 2026-07-30) is 31 business rules, 15
FUTs, four Data Model amendments and **no new attribute**, D-76 … D-82.** FRM-002 turned out **not to be
create-only** — it carries an **Add Story** mode, because none of D-40's eleven verbs creates a Milestone
on an existing Initiative (D-78) — and BA-001 §7's "validation is shared rather than duplicated" is
given a mechanism: a **CAP create-handler** on `Initiative` and `Milestone`, on D-58's precedent (D-79).
It resolves **no** OI. `SPEC-04` §6's row addressed to it is struck through as applied (BR-16).

**`SPEC-07` (`design/specs/SPEC-07-CHAIN-AND-REGISTERS.md`, **Approved** 2026-07-30) is 36 business rules,
18 FUTs, two Data Model amendments and D-83 … D-92.** It resolves **no** OI, and it discharged **all five**
cross-spec notes handed to it — the two enforcement-blind-spot rows, SPEC-03's sprint-scoped Defect and
null-rationale Decision, SPEC-04's Subtask distinction, and the six Activity kinds. Its spine is that
**no verb-emitted `Activity.kind` value existed anywhere** (D-83): SPEC-01 BR-03 required every write verb
to emit one and no spec named a single value, leaving `SPEC-05` BR-33 and `SPEC-06` BR-25 forbidding a Form
from writing "a kind a verb emits" — a rule over an empty set. Naming the nine collided immediately, since
`plan_sprint` and FRM-002 both produce `sprintPlanned`, so **RPT-004's machine/human split now reads
`actor`, not `kind`** (D-84) and both specs' §6 claim to the contrary is corrected.

**`SPEC-01`'s status is now a decision rather than a habit (D-93).** It owes nothing — its **ninth**
amendment was applied in-session here — and it **stays Draft until `SPEC-12` is written**. Six workshops
out of six have amended it, five specs remain unwritten, and every remaining Report and Interface reads or
writes through the verb layer, so a tenth amendment is likelier than not. Draft is what keeps the cheap
in-session edit path cheap; approving it now would make each further amendment a re-approval ceremony.

**`SPEC-08` (`design/specs/SPEC-08-CONSUMER-REWIRING.md`, **Approved** 2026-07-30, D-103) is 29 business rules, 12 FUTs, three Data Model amendments and D-94 … D-102** — the
**first Wave 3 spec** and the first whose
deliverable is edited agent instructions rather than a service, a screen or a load. It resolves **no**
OI, and it is the **first spec to rule R9 out** rather than inherit it (D-101). Two findings carried the
session: `build.js` and `test-quality.js` have **no filesystem and no Node API**, so all sixteen `.claude/`
references are prose inside agent prompts and no consumer ever needed a non-agent path to the verbs
(D-94); and the rewiring, measured as retired-path references, **opened no chain** — the board recorded a
story and never a stage, so converting only the references would have left `complete_subtask('handoff')`
refused by two SPEC-02 guards on its first call (D-102).

**`SPEC-09` (`design/specs/SPEC-09-TEST-REPORT-TO-TESTRUN.md`, **Approved** 2026-08-04, D-109) is 23 business rules, 13 FUTs, four Data Model amendments and D-103 … D-108** — the
second Wave 3 spec, the second standalone one, and the **only object whose consumer is not an agent**.
It resolves **no** OI and mints **no** error key. **SPEC-08 was approved in the same session (D-103)** —
it owed nothing, and unlike SPEC-01 no decision held it in Draft.

Three findings carried it. **The `posttest` hook cannot record a failing run (D-107)** — npm skips a
`post` script when the main script exits non-zero, verified on npm 10.9.3, so `TestRun.failed > 0` was
unreachable on the ongoing path and `SPEC-05` BR-10 was a rule over an empty set in an **Approved**
spec. Both gate call sites now invoke `npm run record-test-run` explicitly, made safe by idempotence
rather than a conditional. **`record_test_run` needed a second scope (D-104)** — the same shape D-96
gave `log_defect`, seventh occurrence of D-40's analysis, and cheap because `SPEC-03` BR-26 already
permitted the null-Task link. And **the script leaves the shared linter folder (D-103)**: `process.chdir`
before requiring `@sap/cds` hardcodes a module name, which the root `CLAUDE.md` forbids there.

**`SPEC-10` (`design/specs/SPEC-10-CUTOVER-GUARDS.md`, **Approved** 2026-08-04) is 29 business
rules, 16 FUTs, **no Data Model requirement at all** and D-109 … D-119** — the third Wave 3 spec, the
third standalone one, and the **first spec that is not provisional on R1** (D-119). **SPEC-09 was
approved in the same session (D-109)**, on D-103's precedent. It resolves **no** OI and mints **no**
error key — the first spec where minting none is structural rather than a disposition, since a hook has
no i18n surface and its deny reason must name a verb.

Three measured findings carried it. **`lintDocClaims.ts:15` already answered the rooting question
D-103 opened (D-110)** — it locates the shared ESLint config from `import.meta.dirname` precisely so
"renaming or moving the Standards folder cannot silently defeat the check", which honours the cwd
rule's _purpose_ where a `process.chdir` to a named module could not. **ripgrep and git disagree about
`.claude/**/*.md` (D-116)**: `rg --files .claude/` walks 4 of 37 files while `git ls-files` reports
them tracked, so the obvious implementation of the linter would hide all five `.md` consumers and
report green. And **SPEC-08 BR-02's four literal strings are provably incomplete** against the ten
files they are scoped to (D-117) — `Financial Planner/CLAUDE.md:77` reads `sprints/` bare and
`generateTestReport.ts:6` splits its path across two literals — which is why the two guards now share
**one tracked list** rather than two hand-maintained ones (D-111).

**`SPEC-11` (`design/specs/SPEC-11-PROJECT-STATE-EXPORTER.md`, **Approved** 2026-08-04, on the day it
was written) is 21 business rules, 15 FUTs, **no new entity and no new attribute** and D-120 … D-128**
— the fourth Wave 3 spec and the **fifth** standalone one (not the fourth; SPEC-11 §6 corrects the running count against BA-001 §11). It **reads every persisted entity and every
persisted column**, so §2 places one _standing_ requirement on the Data Model — a deterministic sort key
per entity (BR-07) — rather than an amendment. It resolves **no** OI (D-31 already resolved OI-01; this
object implements it) and mints **no** error key, the seventh running and the second where none is
structurally possible. It is **provisional on R1 again (D-121)**, reversing `SPEC-10`'s rule-out, and it
**takes ownership of R7** — whose drill is its own FUT-007, and **which settles R4 in the same execution**.

Three findings carried it. **The rooting question had a third answer (D-103 vs D-110)** — the exporter
must `chdir` to this module's root before importing `@sap/cds`, which names a module, so D-103's ruling
applies and the script lands in `Project Tracker/scripts/`; _inside_ the module D-110's
`import.meta.dirname` still derives the output path, so the two rulings compose rather than conflict.
**An export that logged itself could never be idempotent (D-124)** — `SPEC-01` BR-03 binds write verbs
and the exporter is not one, so emitting no Activity is not merely permitted but required, and it is what
makes byte-identical consecutive exports reachable at all. And **the two round-trip hazards fail
differently (D-128)**: omitting keys aborts the deploy at `COMMIT` on `DEFERRABLE INITIALLY DEFERRED`
constraints, while omitting managed fields loads every row, matches every count and rewrites the audit
history — which is why the managed-field comparison is mandatory rather than advisory.

**`SPEC-12` (`design/specs/SPEC-12-DECOMMISSION.md`, **Approved** 2026-08-04) is 18 business rules, 15
FUTs, **no Data Model requirement at all** and D-129 … D-136** — the fifth Wave 3 spec, the **sixth**
standalone one, and the last. It resolves **no** OI and mints **no** error key — the eighth running and
the third structurally. It is **provisional on R1** (D-133), **owns R10 and discharges it** via BR-14's
proof run, **checks R7** rather than inheriting it, does not re-own R4, and rules R9 out. Its spine is
that a precondition checklist needs something that checks it: `lintNoMarkdownState` is **run before it
is wired in**, and zero violations across its six roots is the mechanical discharge of BA-001 §10's
six-object fan-in (D-129). Three findings carried it — `generate.mjs` is **733 lines, not 734**;
`project/test-reports/` is **gitignored**, so its five files are untracked and their deletion is
irreversible while the other four artifacts have git as their archive (D-130); and `project/sprints/`
holds a **tracked `.gitkeep`** that would outlive its contents. `SPEC-10` BR-28's "single act" became an
**ordered sequence with a proof step** (D-131), because a `PreToolUse` deny beats `bypassPermissions`
and no hook has ever fired in this repo.

**Workshops is complete.** Twelve specs, twelve Approved. **Information Architecture is complete too** — `design/INFORMATION_ARCHITECTURE.md` (IA-001, **Approved** 2026-08-06), D-137 … D-143, with **R9 executed and closed**. **Design System is complete** — `design/DESIGN_SYSTEM.md` (DS-001, **Approved**), D-144 … D-152: **FE FPM for all six objects, drafts OFF**, one `ObjectPageLayout`, 17 semantic-role mappings, no charts, and the browser read path named as a **SPEC-01 amendment**. **Theme is complete** — `design/THEME.md` (TH-001, **Approved** 2026-08-15), D-153 … D-159: the module **inherits Financial Planner's theme wholesale and writes no CSS**, and DS-001 §9's 17 roles resolve onto **5** Horizon custom properties measured against the pinned runtime. Stage 9, Data Model, followed and is **Done** (2026-08-15) — it closed **OI-05** (D-161) and **R1** (D-170), and carried D-145's read-path requirement.

**Still open:** none — OI-05 closed by D-161 at Data Model. **OI-03 is closed by D-35 and
OI-04 by D-70.** Research risks: R2 is closed
by D-33 and R3/R8 dissolved with D-29; **R9 is executed and closed** (D-140, 2026-08-06) and
**R4 and R7 remain unexecuted** (R1 executed and closed, D-170) — see
`research/README.md` §5. **All now have an owner rather than only a description** — R7's and R4's
were assigned at the `SPEC-11` workshop (D-121): both belong to **`INT-007`'s own build**, because the
drill needs a real Postgres, a built exporter and loaded data, and dropping and recreating a schema to
re-deploy into it _is_ R4's test. `research/README.md` §5 has no Owner column, so it is recorded in prose
and in SPEC-11 §6, on `SPEC-10`'s precedent for R10. The other two:

- ~~**R1 goes to Data Model (D-39), and it is worse than the research thought.**~~ **EXECUTED AND
  CLOSED 2026-08-15 (D-170) — 20/20 on PostgreSQL 17.6.** The paragraph below was true until the
  credential arrived, and its account of the failure was itself wrong: the empty password never
  reached the server, because `pg` treats a falsy password as absent and throws before the SCRAM
  handshake. Kept struck rather than deleted, because both modules still declare `"password": ""`
  and **where the working secret lives is Tech Stack's ruling**.
- ~~**R1 goes to Data Model (D-39), and it is worse than the research thought.**~~ The finding is not
  that Postgres is unproven for this module — it is that `Financial Planner/package.json:82-88`
  declares `"password": ""`, which SCRAM rejects, so **neither module has ever connected to
  Postgres**; all six planner integration suites run on in-memory SQLite. Standing the binding up is
  a prerequisite of Data Model, not a detail inside it. **`SPEC-01` ships provisional on R1.**
- **R9 is EXECUTED and CLOSED — the Information Architecture stage did what D-69 assigned it, on
  2026-08-06 (D-140).** It was owned rather than merely noted precisely because D-39's lesson was that
  a risk with no owner goes unexecuted, and the owner ran it: two CAP servers on 4004 and 4005,
  in-memory SQLite, one component composed into the other's host page, driven in a real browser and
  repeated under `NODE_ENV=production`. **The premise everyone had been carrying was wrong.** R9 said
  composition "would probably work under `cds watch`" and break in production. It **breaks in dev too**
  — CAP's CORS middleware never sends `Access-Control-Allow-Headers` (`@sap/cds/server.js:93-102`)
  while UI5's V4 model always sends `X-CSRF-Token`, so the `$batch` preflight is rejected one request
  after `$metadata` succeeds. Two further measurements: under `NODE_ENV=production` CORS is off
  entirely and the manifest fetch itself is blocked, and an absolute `http://` dataSource URI
  **crashes CAP at boot** (`@sap/cds-fiori/app/routes.js:68`). **Ruling: one origin behind a reverse
  proxy (D-141)**, which keeps every manifest's relative `/service/…` URI unchanged; the proxy itself
  was then executed at **Tech Stack** (D-184). D-69's prediction held exactly — R9 changed
  no business rule and no FUT anywhere — so **`SPEC-04` … `SPEC-07` are no longer provisional on R9**
  (R1 has since closed too, D-170). D-82's widening to the two Forms was vindicated and sharpened:
  the preflight does decide it, but it fails on the request **header**, not the method.

### Carried forward from Scaffold

1. ~~**Push to the git remote.**~~ **Done.** `https://github.com/sseryani98/LifeOS.git` carries
   `main`, `sprint/W1-S1`, `sprint/W1-S2` and `sprint/W1-S3`; the working branch is in sync with its
   upstream. D-31's durability destination is real, so the `INT-007` exporter has somewhere to export
   to. The round-trip (**R7**) is still untested.
2. **The `@sap/cds` pin is now load-bearing** (D-34). Both modules and the root are held at
   `9.8.4`; raising it is its own change, run with the suite green either side. 9.9.x breaks
   every `cds.test` suite.
3. **Note the rewiring stage exists** (§6). Ten files carry references to the retired state
   files, and `/pm-update` largely dissolves. It is catalogued as `INT-002` … `INT-006`, so it
   is estimated in the Build Plan rather than discovered during cutover.

---

## 4. Slice 1 scope

Catalogued as 22 FRICEW objects in `design/BUSINESS_ARCHITECTURE.md` (BA-001), which is now
the authoritative cut. The list below is the summary; BA-001 §3 carries the deferred items and
the boundary.

**In:**

- Hierarchy entities: Area, Engagement, Workspace, Initiative, Milestone, Task, Subtask
- Methodology + MethodologyStep (library, and per-story instantiation)
- Defect, Decision, Activity log, TestRun
- The Financial Planner migration — and only Financial Planner
- The MCP access layer, and rewiring the existing skills onto it
- The project view: next action + task queue · methodology chain per story · workspace header
  (status, Current Focus, calculated health) · the three registers

**Deferred:** meetings, agenda items, ideas, resources, notes, requirements, risks,
gamification, scheduling and work blocks, weekly/monthly planning, calendar sync, Apple Notes
capture, search.

**Seed depth:** Build phase, all sprints. W1-S1 and W1-S2 as completed Initiatives with their
stories as Done Milestones (no per-stage detail — it was never tracked). W1-S3 fully modelled
with the live methodology chain.

---

## 5. The Sprint Build methodology chain

Instantiated per story. Grounded in the real `.claude/` inventory, not aspirational.

| #   | Task                                                              | Driven by                                                                                    | Kind                                                      |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Sprint Build                                                      | `/build` → `workflows/build.js`                                                              | Required                                                  |
| ↳   | _brief → red → implement → gate → coverage → smoke → **handoff**_ | build-briefer, test-author, implementer, gate-runner, test-author, smoke-tester, implementer | Subtasks — `smoke` Conditional (`shipsUi`), rest Required |
| 2   | Code Quality                                                      | `/code-quality`                                                                              | Required                                                  |
| 3   | Test Quality                                                      | `/test-quality`                                                                              | Required                                                  |
| 4   | Functional Test                                                   | `/functional-test` → `functional-tester`                                                     | Required                                                  |
| 5   | UX Test                                                           | `/ux-test` → `ux-tester`                                                                     | Conditional — `shipsUi`                                   |
| 6   | Human Review                                                      | `/human-review-loop`                                                                         | Required — manual, Sandro                                 |
| 7   | Documentation                                                     | `/refresh-docs`                                                                              | Recommended                                               |
| 8   | PM Update                                                         | `/pm-update`                                                                                 | Required                                                  |
| 9   | Commit                                                            | `/commit-diff`                                                                               | Required                                                  |

**Re-verified against `.claude/` twice on 2026-07-27** — once preparing `SPEC-01` (D-38) and again
preparing `SPEC-02` (D-47, D-48, D-49). It had drifted both times, which is the argument for
re-verifying rather than trusting it. D-38: Sprint Build carries **seven** subtasks, not six —
`.claude/workflows/build.js:7-13` declares a `Handoff` phase this table omitted, and Handoff is where
the sprint board is written — the exact write `INT-002` rewires onto `complete_stage`. **The SPEC-08
workshop sharpened that wording (D-94): the Handoff _agent_ writes it, not the workflow.** `build.js`
has no filesystem and no Node API; its three references are prose inside the prompts it hands to
`build-briefer` and `implementer`. And
stages 4 and 5 name the commands D-35 authored rather than the bare agents. D-47/D-48: **UX Test is
conditional on `shipsUi`, not on `FRM-*`** — `.claude/commands/ux-test.md:10-12` tests whether a story
ships UI, and slice 1's four Reports all ship pages, so the prefix rule would have omitted UX Test
from the entire project view; and **two of the seven subtasks carry kinds of their own**, since
`build.js:849` runs Coverage only on a shortfall and `:960` runs Smoke only for a story whose `layers` include `ui5`.

**This table is no longer `CNV-001`'s only source, despite what this section used to claim.**
`.claude/skills/human-review-loop/SKILL.md:11-13` states the same nine stages in the same order
independently — it **corroborates** the prose table rather than replacing it. The authoritative seed
is now `SPEC-02` §3.1, which carries the slug codes, kinds, predicates and drivers this summary does
not; re-verify **both** sources against `.claude/` before `CNV-001` is built, not after.

---

## 6. Rewiring the tooling (stage 14)

Every skill, agent, command, workflow and script that reads or writes project state must move
onto the MCP verbs. This is its own stage, immediately before cutover, because it is real work
with a measurable surface — not a footnote inside cutover.

### The surface — ten files (was eight)

Measured 2026-07-26 by grepping `.claude/` and `Standards (Technical + Linting)/` for
`SPRINT_BOARD`, `DEFECT_LOG`, `sprints/`, `test-reports`. **Re-verified during Scope: all
eight counts below hold exactly (16 refs), and two more files were found** — see D-23.

**Measurement caveat — cause and count both corrected 2026-08-04 (D-116).** A directory-scoped
ripgrep over `.claude/` silently returns only the `.js` hits, and any measurement of this surface
that omits an explicit `**/*.md` glob under-reports by **five** files, not six —
`agents/build-briefer.md`, `agents/implementer.md`, `commands/build.md`,
`skills/human-review-loop/SKILL.md`, `skills/pm-update/SKILL.md`. **The stated cause was wrong.**
`rg --files .claude/` enumerates **4 of 37** files, because ripgrep applies `.gitignore:10`'s
`.claude/*.md` at **every depth** while git does not — `git check-ignore` reports those files not
ignored and `git ls-files` reports them **tracked**. The explicit glob works because command-line
globs outrank ignore files, not because the `.md` files needed naming. `SPEC-10` BR-19 therefore
forbids `lintNoMarkdownState` from delegating its walk to ripgrep, `git grep`, or any
gitignore-respecting library at all.

| File                                                            | Refs  | What changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/skills/pm-update/SKILL.md`                             | 4     | Mostly retired — see below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `.claude/workflows/build.js`                                    | 3     | Per-story board handoff → `complete_subtask` / `complete_stage`. **All three refs are prose inside agent-prompt template literals** — a Workflow script has no filesystem and no Node API, so it instructs and never writes (D-94)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `Standards (Technical + Linting)/scripts/generateTestReport.ts` | 2     | Stops writing markdown; emits a `TestRun`. **And it moves** to `Project Tracker/scripts/recordTestRun.ts` (D-103) — `process.chdir` before requiring `@sap/cds` hardcodes a module name, which a shared linter may not do. **Four `.md` files name its old path and none was ever measured** — `CLAUDE.md:50` (**the repo root, in no surface measurement at all**), `Financial Planner/CLAUDE.md:35` (a _different_ line from the `project/` block INT-002 already owns), and `Financial Planner/design/TECH_STACK.md:143` + `TEST_STRATEGY.md:539,546`, which are D-12 markdown and go to the `/refresh-docs` sweep. The two `CLAUDE.md` lines are agent instructions under D-23 and are **owed to SPEC-08** |
| `.claude/commands/build.md`                                     | 2     | Instructions repointed at MCP verbs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `.claude/agents/build-briefer.md`                               | 2     | Reads board state via `project_view` instead of parsing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `.claude/workflows/test-quality.js`                             | 1     | Repoint                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `.claude/skills/human-review-loop/SKILL.md`                     | 1     | Feedback/defect capture → `log_defect`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `.claude/agents/implementer.md`                                 | 1     | Board handoff → `complete_stage`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **`Standards (Documents)/METHODOLOGY_BLUEPRINT.md`**            | **5** | Ninth file, found at Scope. A "where state lives" table pointing at all four retired paths. The original grep only scanned `Standards (Technical + Linting)/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **`Financial Planner/CLAUDE.md`**                               | **3** | Tenth file, found at Scope. Documents a `project/` folder that stops existing; neither guard reaches it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

The blueprint was described here as the load-bearing one, because it sits inside
`lintNoMarkdownState`'s stated `Standards/**` glob. **That is wrong, and the SPEC-08 workshop found
it (D-100):** the real directory is `Standards (Documents)/`, which a literal `Standards/**` glob
does not match. So the blueprint sits outside the guard alongside `Financial Planner/CLAUDE.md` —
**two** of the ten files are unguarded, not one. Both still belong in the rewiring under D-23's
primary test (does the file instruct an agent), and the roots `lintNoMarkdownState` must actually
scan — both literal `Standards …/` directories plus every module's `CLAUDE.md` — are owed to
`SPEC-10`. Separately, **32 references across six `Financial Planner/design/*.md` files** go to a
`/refresh-docs` sweep rather than becoming build work — D-12 keeps those as markdown and they
are documentation rather than agent instructions.

### `/pm-update` — retire most of it, keep a thin reconciler

Blueprint §6 reframed `/pm-update` from write-back into a **consistency auditor**, cross-checking
board against defect log against checkpoints against git. Once there is one store with
constraints, most of that drift becomes _structurally impossible to create_ — the skill's reason
for existing largely dissolves.

- **Delete:** the checks that compare markdown artifacts against each other. The schema is now
  the audit.
- **Keep:** only what the database cannot enforce — **git history vs recorded state**, and
  **the FRICEW catalogue vs the actual story backlog**. Both cross a boundary the DB does not
  own.
- Result should be a much smaller skill that is honest about what it still buys you.

**Naming collision — settled (D-09, valued by D-60):** the canonical FRICEW type is Interfaces and
its **code-list value is singular — `Interface`**. `/pm-update` check 6 says "Integration" and gets
corrected to `Interface` when the skill is rewritten in this stage.

### Two deterministic guards

These are complementary, not alternatives. **A hook cannot perform the migration — it can only
ratchet it shut afterward.** The rewiring above is still real work.

**1. `PreToolUse` hook — runtime enforcement.** _"You cannot do the wrong thing."_

- Matcher: **two groups** — `Write|Edit|NotebookEdit` (exact list) and `mcp__.*` (regex); `MultiEdit`
  is dropped, it is not a tool (D-32). Inspects the **union** of `file_path`, `notebook_path` and
  `path` against the shared retired-artifact list and **hard-denies** with JSON on stdout and exit 0,
  returning a message naming the MCP verb to use instead (`SPEC-10` BR-08, BR-10, BR-12; D-113).
- Precise, no false positives, catches the overwhelming majority of regressions. Deliberately
  does **not** parse `Bash` commands — command regexing is fuzzy and the false positives aren't
  worth the residual shell loophole.
- Guarantees the property regardless of what any agent's prompt says, which is exactly what
  prompt-only instructions cannot do.

**2. `lintNoMarkdownState.ts` — instruction enforcement.** _"Nothing tells you to do the wrong
thing."_

- Joins the existing **23**-linter suite in `Standards (Technical + Linting)/scripts/`. Scans for
  references to retired paths and fails `npm run lint`, which is already in the gate. ~~**The glob
  this document used to state — `.claude/**` and `Standards/**` — reaches neither
  `Standards (Documents)/METHODOLOGY_BLUEPRINT.md` nor `Financial Planner/CLAUDE.md`** (D-100).
  `SPEC-10` settles the real roots.~~ **Settled 2026-08-04.** There is no glob: `SPEC-10` BR-17 gives
  a **declared root list** of six — repo `.claude/`, `Standards (Documents)/`,
  `Standards (Technical + Linting)/`, the repo-root `CLAUDE.md`, every module's `CLAUDE.md`, and
  `Project Tracker/scripts/` — and BR-16 derives the repo root from `import.meta.dirname` rather than
  `process.cwd()`, on `lintDocClaims.ts:15`'s precedent (D-110). A missing root is skipped (D-36), which
  mattered then; all six roots exist now (`Project Tracker/scripts/` since `SPEC-01`, D-224).
- Catches what the hook structurally cannot see: a skill file still _instructing_ an agent to
  edit the board.

### Sequencing constraint

**Enable both guards at cutover, not before.** While markdown is still authoritative, the hook
would block legitimate Financial Planner work. They are the final act of stage 14.

### Repo-first note

`.claude/settings.json` now carries one `PostToolUse` hook (the per-edit linter, registered by
`installHooks.mjs`, 2026-11-04) — the `PreToolUse` guard is still new for the repo, so expect to establish the convention (where hook scripts live,
how they're tested) as part of this stage. And per §9, the Cowork bridge cannot write into
`.claude/` — the hook config stages like the skills did.

**Found at Research: `.claude/settings.json` is gitignored** (`.gitignore:8`). That gives the
two guards different durability — the linter is tracked, the hook registration would not be, so
on a fresh clone half of `INT-006` silently isn't there. **D-32** settles it: the hook ships as
a **tracked installer script**, keeping machine-local permission grants uncommitted. Also
confirmed: `PreToolUse` hooks **do** fire inside subagents (`agent_id` is present 21× in the
installed v2.1.90 bundle), which matters because the entire build workflow runs through
`implementer`, `test-author` and friends — a guard that missed subagents would guard nothing.
Two matcher corrections came with it: **`MultiEdit` is not a tool** and is dropped, while
`mcp__*` and `NotebookEdit` are added — the MCP one being sharp, since this repo runs its own
MCP server after cutover.

---

## 7. Open items

### Closed by the Research stage — 2026-07-26

**1. What replaces git for project state (OI-01) — settled by D-31.** A `pg_dump -Fc` runbook as
the binary floor, plus a **built CSV exporter** (`INT-007`) as the diffable, git-committed form,
exported per sprint checkpoint. It has to be built because **CAP has no data export at all** — 27
CLI commands, none of which export data. Destination is a **git remote**, which this repo does not
yet have, so the exporter's output and the repo itself gain off-machine durability from one act.
Residual risk **R7**: the round-trip is untested, and a naive row-count check passes while
`createdAt`/`createdBy` history is destroyed.

**2. Overall CAP/UI5 plan across modules (OI-02) — settled by D-29 and D-30.** **Two CDS models,
separate Postgres databases, one shared UI5 shell.** The prior framing had this backwards: a Node
process runs exactly one CAP project by construction, so two models makes `INT-001` _simpler_, and
a composed model would have dragged Financial Planner's 128 Postgres objects, its Postgres binding,
its cron jobs and its `ENCRYPTION_KEY` into Project Tracker's process. A shared shell needs one
**origin**, not one service, which is what lets the shell ruling compose with the backend one.
~~Residual risk **R9**: two CAP processes serving into one shell page is _Inferred_ only, not
executed.~~ **R9 was executed at the Information Architecture stage, 2026-08-06, and is `Verified`
(D-140).** The ruling is **one origin behind a reverse proxy** (D-141) — see §8's session entry.

### Non-blocking

**3. Financial Planner namespace rename — deferred, not cancelled (D-16).** FP declares
`namespace com.financialplanner;`. Measured blast radius: **65 files, 192 occurrences**
(excluding `node_modules`, `gen`, `@cds-models`, `coverage` — all regenerate). Roughly 34 in
`app/` UI5 controllers and views, 11 in `db/` and `srv/` CDS, 6 in integration tests, plus
`package.json`, `CLAUDE.md`, and two design docs. Renames as its own change after W1-S3.

**4. Three stages with no invocation point (OI-03).** `functional-tester` and `ux-tester`
exist as agents but have no slash command; `/human-review-loop` has no defined trigger.
Settle before or during Scaffold.

### Small rulings, surfaced while authoring the skills

- **Blueprint §5.1 contradicts itself on Ideate's agents.** It lists `interviewer, writer`, but
  its own note and §3.2 say the interview stays in the main thread, and the proven `/workshop`
  row says `scouts + interview → writer`. The authored skill follows the proven pattern; §5.1's
  "interviewer" should be corrected to "scouts".
- **Decisions-log path — settled (D-17).** This module's log lives at
  `design/DECISIONS_LOG.md`; FP's `user-profile/` folder was planner-specific.
- **FRICEW type name collision — settled (D-09), and the value settled by D-60.** The type is
  Interfaces; the **code-list value is `Interface`**, singular. `/pm-update` gets corrected at the
  rewiring stage.
- **`research/` is precedent-only** — no `CLAUDE.md` codifies its structure. `/gather-research`
  adds `research/README.md` as pack index and gate, plus a metadata header the exemplars lack.
- **`deep-research` does not exist** despite the blueprint citing it as a seed for
  `/gather-research`. Handled as a runtime conditional.

### Defects

Found by `SPEC-02`'s `/functional-test` run, 2026-11-03, on scratch Postgres
`ft_spec_02_202611031332` (dropped). Sandro ruled all five build defects.

**5. FIXED 2026-11-03 — The verb server cannot reach Postgres — every verb returns 500.** `mcp/server.ts:109-115`:
`startServer()` deploys only when the database is in-memory, and otherwise calls `cds.serve` with
`cds.model` unset and no `cds.connect.to("db")`. Jest runs on `:memory:`, so the gate stays green.
Downstream errors: `SELECT *` keys come back lowercase, the `initiative.workspace_ID` path filter
loses its FROM clause, and chain Subtask inserts fail with `null value in column "id"`. 13 of 19
`SPEC-02` FUTs fail on this alone, and all 13 pass once the two calls are added. **Fix:** set
`cds.model = model` and `await cds.connect.to("db")` before `cds.serve`, then add a Postgres-backed
boot test so the gate can see it. **Severity: critical.** Found 2026-11-03.

**6. FIXED 2026-11-03 — A nonexistent story returns 500, not 404 `verb.target.notFound`.** Same cause as item 5. It
hides the error contract from every caller. **Fix:** item 5's fix, plus a scenario that asserts the
404 on Postgres. **Severity: high.** Found 2026-11-03.

**7. FIXED 2026-11-03 — Internal failures leave no trace.** `mcp/verbs/shared/envelope.ts:69`: `Envelope.toFailure`
maps any unknown error to `verb.internal.failure` and logs nothing. Stderr held only the ready line,
and diagnosing item 5 needed a monkeypatch. **Fix:** log the cause to stderr (D-228) before
returning the envelope. **Severity: medium.** Found 2026-11-03.

**8. FIXED 2026-11-03 (kind, position, requiresHuman frozen; driver and name stay live) — A chain's stage kind is not frozen at instantiation (BR-15).** `db/schema.cds:176`: a Task
stores only `step`, and kind is read live from `MethodologyStep`. Making `documentation` Required
turned a Done story (`F009`) back to `inProgress`. FUT-007's "kinds identical" check therefore
cannot fail. **Fix:** snapshot the kind (and any guard input BR-15 covers) on Task/Subtask at
creation, and make FUT-007 assert on the stored value. **Severity: high.** Found 2026-11-03.

**9. ~~Backlog-vs-Done creation is reachable only through the service.~~ CLOSED 2026-11-03 — not a
defect; the finding misread the spec.** SPEC-02 BR-37 (§3.2, line 182) says `plan_sprint` never
sends `createdDone`; only CNV-002 does. D-54 rejected a verb-level flag as the escape hatch D-05
removed, and SPEC-03 BR-01 routes conversions through the service layer, not the verbs. FUT-004 is a
**service-tier** FUT by design (D-243). A creation verb for Workspace, Engagement or Area would be a
twelfth verb, a design ruling and not a build fix. Original finding, kept for the record:
`srv/tracker/entities.cds:29` (cited as tracker-service.cds line 32 before the service split): `createdDone` is a virtual on `TrackerService.Milestones` that no verb
accepts, so `plan_sprint` always creates a Backlog chain and FUT-004 is a service-level test (D-243).
Workspace, Engagement and Area also have no creation verb. **Fix:** expose the path through a verb,
or re-classify FUT-004's surface. **Severity: medium.** Found 2026-11-03.

**10. FIXED 2026-11-03 (400 `verb.identity.unknown`) — An unknown actor returns 500 on every write verb.** `mcp/verbs/shared/envelope.ts` `toFailure`
(~L69-120): if `PROJECT_TRACKER_ACTOR` is not a seeded Actor code, the Activity insert fails the
Postgres FK `23503` on `activity.actor`. No branch maps that error, so it becomes
`verb.internal.failure`. **Fix:** validate the actor up front with a 4xx naming the env var and the
valid Actor codes, or map `23503` on the actor FK to that error. **Severity: high.** Found
2026-11-03, while fixing item 7.

**11. FIXED 2026-11-03 — The story-not-found message lists the workspace slug as the valid codes.**
`mcp/verbs/shared/targetResolver.ts:118`: `resolveStoryContext` passes `workspace.slug` as the
`{2}` "Valid codes" argument of `verb.target.notFound`, so the message reads
`Valid codes: scratch-ws.` **Fix:** pass the workspace's story ids, or a message key that names the
workspace instead of listing codes. **Severity: low.** Found 2026-11-03, while fixing item 6.

Found by the 2026-11-03 `/functional-test` re-runs (`SPEC-01` 16/16, `SPEC-02` 19/19, both on the
shipped Postgres server). Sandro ruled items 12–16 build defects. The sixth finding, `SPEC-02`
FUT-017's precondition, was fixed in the spec instead.

**12. FIXED 2026-11-03 — The duplicate-sprint 409 shows a raw `{0}`.** `srv/_i18n/messages.properties:18`
`verb.initiative.duplicate` reaches the caller as `Sprint "{0}" already exists in this workspace.`
The sprint name is never substituted, and `target` is missing. **Fix:** pass the sprint name as
the argument and set `target`. Find where the key is raised (`srv/` service or a CDS
`@assert.unique` message). **Severity: medium.** Found 2026-11-03.

**13. FIXED 2026-11-03 (409 `verb.defect.alreadyResolved`) — `resolve_defect` on a Closed defect overwrites the resolution.** `mcp/verbs/resolveDefect.ts:60`:
a second call returns ok, replaces the stored resolution and writes a second `defectResolved`
event, which rewrites history. **Fix:** refuse with 409 (`alreadyResolved`, mirroring
`verb.stage.alreadyComplete`) and write nothing. **Severity: medium.** Found 2026-11-03.

**14. FIXED 2026-11-03 (`stories` `.min(1)`) — `plan_sprint` with `stories: []` creates an empty Active sprint (BR-21).** `mcp/verbs/planSprint.ts`:
an Initiative with no Milestones and a `sprintPlanned` event are written. **Fix:** require at least
one story in the zod input shape, update `test/protocol/data/toolSurface.ts`, and add a test.
**Severity: medium.** Found 2026-11-03.

**15. FIXED 2026-11-03 (404 `verb.defect.notFound`) — The defect-not-found message lists nothing.** `mcp/verbs/resolveDefect.ts:53`: it reads
`No defect named "<id>". Valid codes: .` **Fix:** use a key that does not promise a code list
(defects are addressed by UUID). **Severity: low.** Found 2026-11-03.

**16. FIXED 2026-11-03 — A subtask named under the wrong stage lists nothing.** `mcp/verbs/shared/targetResolver.ts:141`
`resolveSubtask`: `complete_subtask(stage "code-quality", subtask "gate")` returns
`No step named "gate". Valid codes: .`, because `code-quality` has no subtasks. **Fix:** render
"none" through `formatValidCodes`, as item 11 did, or say the stage has no subtasks.
**Severity: low.** Found 2026-11-03.

Observed but not logged:

- **Two Active Initiatives in one workspace — CLOSED, by design.** SPEC-05 BR-20: "More than one
  Active Initiative is a legal state, not an error — `plan_sprint` creates the next sprint before the
  current one closes." The current sprint is the Active one with the highest `position`.
- `record_test_run` accepting `passed` greater than `total` was ruled a defect: item 17.

**17. FIXED 2026-11-03 (400 `verb.testrun.countsExceedTotal`; negatives refused at schema + `@assert.range`) — `record_test_run` accepts counts that exceed the total.** `mcp/verbs/recordTestRun.ts:46-49`:
`total: 1, passed: 5` is written as a TestRun. The counts are also unbounded below. **Fix:** refuse with
400 when `passed + failed + (pending ?? 0) > total`, or when any count is negative, and write no
TestRun and no Activity. **Severity: medium.** Found 2026-11-03 by the `SPEC-02` functional re-run;
Sandro ruled it a defect.

Found by `SPEC-06`'s `/functional-test` (15/15 FUTs pass; scratch Postgres `ft_spec_06_202612081529`
plus `_b`, `_c`, `_d`, all dropped) and `/ux-test` (no blocking finding), 2026-12-08. Sandro asked for
every finding to be logged, suggestions included. Items 18–22 are functional, 23–27 break a written
standard, 28–32 are reviewer suggestions with no standard behind them. The store holds only the
`financial-planner` workspace, so `log_defect` cannot target `SPEC-06` before cutover.

**18. FIXED 2026-12-08 — Two mandatory failures on one write return 500, not 400 (BR-20).** `srv/modules/shared/baseFacade.ts:63`:
`planSprint` with a row carrying `{fricewType: "", shipsUi: null}` raises CAP's `MULTIPLE_ERRORS`,
which the facade swallows into 500 `tracker.handler.failed` ("The request could not be processed").
A fresh Form row with Type unset and Ships UI untouched hits it at once. One failure alone returns
the correct 400 `ASSERT_MANDATORY`. Nothing is written. **Severity: medium.** **Fix:** `BaseFacade._isRejection` also passes an error carrying `details` through, so CAP answers 400 with each field; measured on Postgres.

**19. FIXED 2026-12-08 — Ships UI looks unticked but sends `null`, and the refusal names no field (BR-14, BR-28).**
FRM-002, Enhancement or Interface row: the untouched checkbox reads as `false`, Save sends
`shipsUi: null`, and the dialog says only "Not saved: Provide the missing value." It saves only after
the box is ticked and unticked. The server is correct per BR-14; the form gives no cue. See DS-001
§8.6 (2026-12-08 amendment). **Severity: medium.** **Fix:** the untouched checkbox renders partly ticked, and Save first names each row and empty field ("Row 1: Type, Ships UI") without sending; verified in the browser. The server still refuses as before.

**20. FIXED 2026-12-08 — Concurrent `planSprint` calls leak a raw `23505` (BR-09).** Two simultaneous calls (W1-S6,
W1-S7): one returns 200 at position 60, the other a raw 500 unique violation on `initiative_position`.
It rolls back cleanly — no orphan Milestone, Activity rows match. The key is not user-facing.
**Severity: low.** **Fix:** `planSprint` locks the workspace row (`SELECT … FOR UPDATE`) before reading the highest position; five simultaneous plans on Postgres all returned 200 at distinct positions.

**21. OPEN — FUT-015's duplicate-name fixture does not match the migrated data (BR-10).** The migration
seeds `W1-S3 — Transaction Processing`, so planning `W1-S3` returns 200, not the 409 FUT-015 expects;
the FUT passes only with the full name. Spec fixture or migrated names must change. **Severity: low.**

**22. OPEN — `plan_sprint` gives no prior-sprint signal (BR-26).** With W1-S3 holding open work the verb
envelope returns `warnings: []`. BR-26 and FUT-014 require the warning on the Form path only, so this
is a gap, not a contract break. **Severity: low.**

**23. OPEN — The on-open warning names the condition, not the consequence.** FRM-002 strip: "Open work
remains on an Active sprint". DS-001 §8.6 and SPEC-06 BR-26 require the consequence; the post-save
message does name it, so the two disagree. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** survives — the on-open warning is now the page `MessageStrip` over `priorSprintOpenWorkText`, which lists the sprints and stories and names neither the condition nor the consequence (see item 52). **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** the notice returns to the dialog when `UI5-DIALOGS` builds (D-299), so this item is about the dialog's notice again. Stays open; not designed by `SPEC-15`.

**24. CLOSED 2026-12-09 — Save has no `busy` state.** FRM-002: no `busy` binding in the fragment,
`model/SprintPlanningForm.ts` or the controller. DS-001 §12 "Long write (FRM-001, FRM-002)".
**Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the fragment and `SprintPlanningForm.ts` are gone; Plan Sprint and Add Story are FE-generated action dialogs, whose busy handling is FE's. **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** the fragment returns, and the closure now stands on `SPEC-15` BR-11 (Save `busy` during the write), which `UI5-DIALOGS` builds. Not reopened.

**25. CLOSED 2026-12-09 — Dialog fields are `sap.m` controls, not `sap.fe.macros.Field`.** FRM-002 uses `Input`,
`Select` and `TextArea`; DS-001 §8.6 names `sap.fe.macros.Field`. If deliberate, amend DS-001 instead.
**Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the dialog's fields are now generated by FE from the `planSprint` and `addStory` parameters. **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** closed as **not a defect** under D-295: inside a dialog `sap.m` fields are allowed, and DS-001 §4, §8.2 and §8.6 now name them.

**26. CLOSED 2026-12-09 — The unset Ships UI state is conveyed by colour alone.** The checkbox shows only an orange
2px border (`sapMCbWarn`, `rgb(221,97,0)`, 3.4:1), no text, and row inputs carry no required marker.
TH-001 §5.4's "nothing by colour alone" principle; DS-001 §8.6 (2026-12-08 amendment) now rules the
cue. **Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the `sapMCbWarn` checkbox is gone; Ships UI is a `@mandatory` empty Yes/No, and FE blocks OK on it with "Enter a value for …" (SPEC-13 §5), in text. **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** the `sapMCbWarn` checkbox returns; the closure now stands on `SPEC-15` BR-13 (required marker, Warning state and tooltip). Not reopened.

**27. OPEN — The value-state popup has a 12px radius.** Duplicate-ID popup (`sapMValueStateMessage`)
computes `border-radius: 12px`; TH-001 §7 rules 0 on all containers. The inherited CSS sets none of
the property it reads — owed upstream, TH-001 §7 and §13.2. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** kept — FE's generated dialogs still raise value-state popups (SPEC-13 §5's "Enter a value for …"); the radius is an upstream theme fix, not re-measured on the rebuilt page. **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** stays open — the restored dialog's duplicate-ID popup is its subject again. Owed upstream as before.

**28. CLOSED 2026-12-09 (suggestion) — Refusals never name the row or field.** The empty-row refusal reads "Not saved:
The request could not be processed" (item 18's 500). Validate empty rows and missing required fields
client-side, with row-level value states naming the field; DS-001 §8.6 now rules the treatment.
**Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** FE blocks a missing mandatory parameter client-side and names the field, and a service refusal shows through FE's message handling; one story per write leaves no rows (D-286). **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** the closure now stands on `SPEC-15` BR-10 and BR-14 (inline refusal naming the row and field). Not reopened.

**29. CLOSED 2026-12-09 (suggestion) — Every refusal and save opens a box titled "Warning".** `Messaging.showWarning`
is the dialog's only path, so a refusal reads as a warning. DS-001 §8.6 now rules refusals inline and
a clean save as a toast. **Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the dialog no longer calls `Messaging.showWarning`; refusals and warnings arrive through FE's message handling. **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** the closure now stands on `SPEC-15` BR-10 and BR-12 (refusals inline; a clean save a toast). Not reopened.

**30. OPEN (suggestion) — Plan mode prefills Sprint Name "Sprint" and Branch "sprint/Sprint".** Easy to
save unchanged; the header then shows "Sprint" beside "Sprint One". In Add Story mode the target
Select is labelled "Sprint" and lists "Sprint", which is ambiguous. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** survives — `SprintPlanningMapper.toSuccessorName` still reduces a current name with no number to its first word (`Sprint One` → `Sprint`, branch `sprint/Sprint`). The Add Story target Select is gone: Add Story targets the current sprint (D-286). **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** stays open — the client pre-fill returns (`SPEC-15` BR-17) and reduces `Sprint One` to `Sprint` the same way; the Add Story target `Select` labelled "Sprint" returns too.

**31. OPEN (suggestion) — The title repeats the mode switch, and the open-work list has no caption.** "Plan
Sprint" heads a "Plan Sprint | Add Story" switch; the on-open list of story refs and sprint names does
not say what it lists. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** the mode switch is gone (Plan Sprint and Add Story are two header buttons); the uncaptioned list survives in the page's prior-sprint `MessageStrip` (items 23, 52). **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** stays open — the mode switch and the dialog's on-open list both return.

**32. CLOSED 2026-12-09 (suggestion) — Focus stays on the old segment after a mode switch.** The focus ring sits on
the previous segment while the new one is selected, and the selected segment is the paler one. Not
measured numerically. **Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the segmented mode switch is gone; Plan Sprint and Add Story are two header buttons. **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** **reopens** when `UI5-DIALOGS` builds — the segmented mode switch returns. Not designed by `SPEC-15`.

Found by `SPEC-07`'s `/functional-test` (18/18 FUTs pass; scratch Postgres `ft_spec_07_202612082312`
plus five clones, all dropped) and `/ux-test` (standalone page, port 4006), 2026-12-08. Items 33–36
are functional, 37–42 break a written standard, 43–47 are reviewer suggestions. The two High UX
findings were fixed on the spot; the rest stay open for Sandro. The theme lens was not judged: the
standalone page loads no shell CSS.

**33. FIXED 2026-12-09 — The Defect table has no ID column, and the log ID is stored nowhere (BR-20, BR-22).**
BR-20 lists "ID" as a column and FUT-008 … FUT-010 speak of D-001 … D-027, but `references` is null on
all 27 migrated rows, so no surface can show a log ID. The FUTs were judged by severity, status and
title. Ruling owed: persist the log ID at migration and show it, or amend BR-20. **Severity: medium.**
**Fix (D-280):** `Defect.number` is a per-workspace sequence, set from the log ID at migration and
numbered highest + 1 on every other create; the table's first column renders it `D-001`. Proven on a
scratch Postgres: 27/27 migrated rows carry their log number. **The live database needs the additive
upgrade D-280 names before this code runs against it.**

**34. FIXED 2026-12-09 — The register tiebreak is a random UUID (BR-22, BR-25).** `registerOrder.ts` falls back to
`ID`, so rows that tie on severity (and all five Decisions, which tie on `decidedAt`) order
arbitrarily and differ per database. FUT-010's "D-001 above D-003" held by luck in two migrations.
Item 33's stored log ID would fix it. **Severity: low.** **Fix (D-280):** Defects tiebreak on `number`, on the
page and in `project_view`. Decisions still tie on the UUID: the checkpoint carries no decision ID.

**35. OPEN — A date-only value renders as the previous evening.** `decidedAt` 2026-07-10T00:00Z shows
as "Jul 9, 2026, 8:00 PM" in Toronto; the checkpoint `occurredAt` does the same. Recurs from earlier
stories. **Severity: low.**

**36. OPEN — `project_view` carries `driver` on Subtasks (BR-09).** The page omits it (`$select`), but
the verb's `chain[].subtasks[]` returns it, so the attribute BR-09 withholds still leaves the store.
**Severity: low.**

**37. FIXED 2026-12-08 — Every Subtask status was clipped out of view (BR-09; DS-001 §8.4, §10).** The
nested list's fixed 24rem text box pushed the status past the Stage cell's `overflow:hidden` edge.
**Severity: high.** **Fix, second attempt 2026-12-09:** the first fix passed on the standalone page
and failed inside the shell, where the side navigation left the Stage column about 120px. The table
now pops columns in by its own width (`contextualWidth="Auto"`), so Stage keeps about 20rem, and the
status sits under the Subtask name. Measured in the shell at 1440 and 1024px: 6/6 statuses fully
inside their cell.

**38. FIXED 2026-12-08 — Defect severity and status rendered as plain text (DS-001 §8.5, §9, §10).**
**Severity: high.** **Fix:** both are `ObjectStatus` — Critical/High Error, Medium/Low Warning, Closed
None with a decline icon — so severity no longer rests on text alone; 27/27 rows verified in the
browser. ~~**Open has no row in DS-001 §9/§10**; it renders None with no icon until one is ruled.~~
**Fix, 2026-12-09 (D-281):** Open renders Information with `sap-icon://status-in-process`.

**39. CLOSED 2026-12-09 — The story selector shows the raw slug, twice, with no label.** The Select and the panel
header both read `financial-planner/CNV-001`; neither shows the story name. DS-001 §8.4 §1; the
standard does not say slug or name, nor how the selector is labelled or sorted. **Severity: medium.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the story Select is gone; a Stories `macros:Table` headed "Stories" shows each story beside its description. The slug repeated in the chain header form is item 54.

**40. OPEN — No table title carries a count.** Defects, Decisions, Activity and the chain's Tasks;
DS-001 §8.7 rules `{Title} ({count})`. **Severity: medium.** **Rechecked 2026-12-09 (`UI5-MACROS`):** kept — the tables are now `macros:Table`s with a `header`; whether FE's title shows the row count DS-001 §8.7 asks for was not checked on the rebuilt page.

**41. FIXED 2026-12-09 — Machine activity rows show no icon.** DS-001 §10 names `sap-icon://robot`, which UI5
1.136.16's icon font lacks. Owed upstream in DS-001, as the session log records. **Severity: medium.**
**Fix (D-281):** DS-001 §10 and the page use `sap-icon://machine`, confirmed in 1.136.16's icon registry.

**42. OPEN — A fixed-width table can starve its one flexible column.** Item 37's cause; neither
DS-001 §7.3 nor §8.7 has a rule for it. Standard gap, not a page defect. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** item 37's nested list is gone, but DS-001 §7.3 and §8.7 still have no column-width rule; it shows now as item 55's clipped Resolution cell and truncated Position header.

**43. CLOSED 2026-12-09 (suggestion) — Selector options are unsorted.** CNV-002, CNV-003, FRM-009 … with the default
selection last. **Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** the Select is gone; the Stories table orders by sprint position, then position (D-288), and the user may sort it.

**44. CLOSED 2026-12-09 (suggestion) — Activity rows have no column labels.** "migration" appears twice (kind, then
actor) with nothing saying which is which; DS-001 §8.5 gives the timeline no column set. **Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** Activities is a `macros:Table` whose `LineItem` columns carry labels.

**45. CLOSED 2026-12-09 (suggestion) — Casing and weight are uneven.** "Chain Never Recorded" is Title Case beside
sentence-case labels; the Defect `Description` expander header is heavier than the title above it;
the Position header sits left over a number column. **Severity: low.** **Moot 2026-12-09 — removed by UI5-MACROS (D-282):** "Chain never recorded" is now a sentence-case `MessageStrip`, the Defect `Description` expander is a `@UI.MultiLineText` column, and FE aligns the Position column by its type.

**46. OPEN (suggestion) — Migrated text shows raw markdown.** `**Deferred…**` and backticks render
literally in Decisions, Resolution and Title. A rendering or data decision. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** survives — the migrated text renders verbatim in the `macros:Table` register cells.

**47. OPEN (suggestion) — The standalone page logs 15 console errors.** `Component-preload.js` and
`i18n_en*.properties` 404s, plus two `[FUTURE FATAL] PropertyInfo` notices on the older task tables.
Nothing reaches the screen. **Severity: low.** **Rechecked 2026-12-09 (`UI5-MACROS`):** survives — the `[FUTURE FATAL] PropertyInfo` notices now log once per macro table (item 55's 8); the standalone 404s were not re-checked.

**48. OPEN — `sap.m.Panel` renders a 12px radius inside the shell.** The chain header Panel and the
Registers' expandable Panels read `--sapGroup_BorderCornerRadius` (`.75rem`), which the inherited
CSS does not set. TH-001 §7 rules 0 on all containers and wrongly says
`--sapElement_BorderCornerRadius` reaches `sap.m.Panel`. Owed upstream in Financial Planner's
`theme-overrides.css`, with TH-001 §7 corrected. Found by the second UX run. **Severity: medium.** **Rechecked 2026-12-09 (`UI5-MACROS`):** kept — the page has no `sap.m.Panel` now (the chain header is a `macros:Form`, the registers are subsections), but the `theme-overrides.css` fix and the TH-001 §7 correction are still owed upstream.

Found by `UI5-MACROS`'s `/functional-test` (7/7 `SPEC-13` FUTs pass, throwaway Postgres) and
`/ux-test`, 2026-12-09. Items 49–51 and 56 are functional, 52–55 are UX, and 57 carries the two
review consensus points not applied. No High finding is open.

**49. OPEN — Complete Sprint's open-work warning sits over a stale page (SPEC-13 BR-28, D-287).** The
"completed with open work" warning dialog shows before the page refreshes; the header and the
prior-sprint strip update only once it is dismissed. `app/project-view/webapp/controller/ProjectView.controller.ts`.
**Fix:** refresh before showing the warning. **Severity: low.** Found 2026-12-09 (`UI5-MACROS`). **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** moot once `UI5-DIALOGS` ships — the warning moves into the dialog before the write and the post-write warning is not shown (`SPEC-15` BR-08, BR-09). Close at that build.

**50. OPEN — Plan Sprint's default name can already be taken.** ~~needs Sandro — Plan Sprint's defaults are wrong at the edges. With no Active sprint
they return name "" and branch `sprint/`; the branch is not re-derived when a name is typed; and
`planSprint` accepts `sprint/`.~~ **Ruled 2026-12-09 (D-293):** that no-sprint default is intended — the
user types the name (SPEC-06 BR-28). **Still open:** with a newer Completed sprint (W1-S3 Active, W1-S4 Complete) the
default name is the taken `W1-S4`, so OK answers 409 `verb.initiative.duplicate`.
`srv/modules/tracker/sprintPlanningMapper.ts`, `sprintPlanningService.ts`. ~~The no-sprint default is
documented behaviour in the mapper and the specs are silent, so the fix is a ruling first.~~
**Severity: low.** Found 2026-12-09 (`UI5-MACROS`). **Rechecked 2026-12-10 (`UI5-DIALOGS`, D-300):** stays open — the server default function is removed and the client pre-fill (`SPEC-15` BR-17) increments the current sprint's name the same way, so a newer Completed sprint's name can still be offered.

**51. OPEN — `addStory` on a completed sprint names an empty choice list.** It answers 400
`frm.story.initiativeNotActive` with "Choose one of: ." `srv/_i18n/messages.properties`. The UI never
reaches it. **Fix:** a message that does not promise a list when there is none. **Severity: low.**
Found 2026-12-09 (`UI5-MACROS`).

**52. OPEN — Header Health shows a raw code and repeats its reason (DS-001 §8.1, §10).** Health reads
"NeedsAttention"; the reason reads twice, once prefixed with the sprint name and truncated to "Show
More"; a warning-coloured `MessageStrip` shows only the sprint/story name. DS-001 §10 gives no display
text for the health values — a gap in the standard. `app/project-view/webapp/view/ProjectView.view.xml`,
`srv/modules/tracker` (`healthReasonsText`). **Severity: medium.** Found 2026-12-09 (`UI5-MACROS`).

**53. OPEN — At 600px the header pushes Next Action below the fold (DS-001 §7.2).** The header takes
about 700 of 900px; §7.2 rules the next action must not need scrolling. `ProjectView.view.xml`.
**Fix (suggested):** the gate fields as one compact block. **Severity: medium.** Found 2026-12-09
(`UI5-MACROS`).

**54. OPEN (suggestion) — Wording.** FE-generated dialogs are titled "Action Parameter" — the comment
once in `app/project-view/annotations/pageActions.cds` (removed by `UI5-DIALOGS`) claimed FE titles them from the labels, which is
false. Raw slugs show as values (Stage / Blocked By `sprint-build`, Driver `/build`). The "Next Action
…" and "Gate …" label prefixes repeat. The gate KPITag reads "Failed 0" in green. The Stories detail
form repeats the row. Activities shows both Actor and Actor Kind. Recently Completed shows FE's stock
no-data text. **Severity: low.** Found 2026-12-09 (`UI5-MACROS`).

**55. OPEN — Table layout and notes.** The Defects Resolution cell clips its top line; the Stages
"Position" header truncates; 8 "[FUTURE FATAL] PropertyInfo validation is disabled" console notices
log, one per macro table; the header briefly shows empty-state text before the first read. The page
was reviewed standalone on stock Horizon, so TH-001's shell contract is unverified on it.
**Severity: low.** Found 2026-12-09 (`UI5-MACROS`).

**56. OPEN — ~~needs Sandro —~~ Spec gaps, ruled 2026-12-09; (a) and (c) still owed.** (a) ~~Whether Recently Completed's five-row cap applies before
or after a user sort (SPEC-13 BR-10) is unspecified and untested.~~ **Ruled (D-294):** the five newest
completions always; a user sort orders those five, and no sort reads newest first (SPEC-13 BR-10, SPEC-04
BR-26). **Fixed 2026-12-09:** `ProjectViewService.applyCompletionDerivations` keeps the five newest and
returns them in the reader's order; five integration tests in `queueAndChainTables.test.ts` pin it. (b) ~~`saveFocus` with an empty string
returns 204 and writes a `focusChange` — a permitted clear or not?~~ **Closed (D-293):** a permitted
clear, logged as a focus change (SPEC-05 §3.3, §5). (c) SPEC-13 FUT-007's Postgres
Playwright e2e spec is not written: `test/e2e/` does not exist and `@playwright/test` is not installed
(TST-001 §15.6 holds it "until the first E2E spec"). Wiring it needs a new root devDependency, a
config and a throwaway-database launch script ~~— a decision~~. **Ruled (D-292): deferred to the sprint
checkpoint**, where it lands with `@playwright/test` and the launch script; the manual Postgres run
passed in the functional test. Open until then. **Severity: low.** Found 2026-12-09
(`UI5-MACROS`).

**57. CLOSED 2026-12-09 — ~~needs Sandro —~~ Two code-quality consensus points not applied, one contested.** (a) Making
Defect `scope` / Decision `targetText` calculated columns instead of a second SELECT per read
contradicts SPEC-13 BR-24 (handler-filled virtuals) and needs a spec amendment first. (b) "A
column-less read is treated as a verb read" was disproved: the OData adapter always sends columns at
`@sap/cds` 9.8.4, pinned by two tests in `test/integration/tracker/tests/registerTables.test.ts`.
Contested, ~~awaiting a ruling~~: splitting `TrackerService` into write guards and a read-side class (the
adversary called it over-engineering). **Severity: low.** Found 2026-12-09 (`UI5-MACROS` review).
**Ruled 2026-12-09 (D-292):** both points stay unapplied — Defect `scope` and Decision `targetText`
remain handler-filled virtuals (SPEC-13 BR-24 stands) — and the `TrackerService` split is declined.

The same eight test findings (49–56) were first logged through `log_defect` on the `financial-planner`
workspace (titles prefixed `UI5-MACROS:`) by mistake — D-207 makes this file the module's only record
— and those store entries were closed 2026-12-09 through `resolve_defect` on Sandro's ruling, as
logged in the wrong record.

**58. OPEN — INT-002 workshop — Decisions move to the store; the markdown logs go (ruled by Sandro
2026-12-10).** D-12 and `SPEC-12` BR-11 kept every `design/` decisions log as markdown, which with
`record_decision` meant two homes for decisions. **Ruling: no duplicated data — the store is the only
decisions log**, so D-12 and SPEC-12 BR-11 need amending. What that costs, to be settled in the workshop:
(a) agents lose grep over past rulings — the verb server has no search, so this needs a read-only
lookup (Postgres full-text, not vectors/RAG) carved out of the no-query ruling; (b) `record_decision`
is append-only with no supersede, while the logs amend by strikethrough; (c) every `D-nn` citation in
CLAUDE.md files, specs and agent memory must still resolve; (d) linters that parse the logs
(`lintDesignCounts.ts`, `lintDocClaims.ts`, `lintAgentPrompts.ts`) and the skills that read them
(`/workshop`, `/pm-update`); (e) the migration of every existing `D-nn` from both modules' logs.
**Severity: high.** Found 2026-12-10 (cutover regression sweep).

**59. OPEN — INT-002 workshop — Agents cannot read the defect register cheaply.** `project_view` is the
only read and returns every defect, all columns, unfiltered (`mcp/verbs/shared/trackerGateway.ts:242-247`):
Financial Planner's 100-row log is ~100 KB per call, possibly past the MCP output cap (inferred).
`resolve_defect` takes a UUID (`resolveDefect.ts:33`) obtainable only from that dump. Proposed: Open
defects in full, Closed as number + title; `resolve_defect` accepts `D-nnn`. **Severity: high.**
Found 2026-12-10 (cutover regression sweep).

**60. OPEN — INT-002 workshop — A logged defect cannot be amended.** No verb edits a defect, a second
`resolve_defect` returns 409 (item 13), and status is Open/Closed only (`SPEC-01` BR-18). Git history
of `Financial Planner/project/DEFECT_LOG.md` shows 16 edits to already-Closed rows and 3 to Open ones —
descriptions, resolutions, "needs Sandro" flags; `/defect-sweep` §4.2 and §4.4 depend on it. Proposed:
an amendment is a new `log_defect` citing the old number, plus one human-only edit action on the page.
**Severity: high.** Found 2026-12-10 (cutover regression sweep).

**61. OPEN — INT-002 workshop — Subagents have no grant for the verbs `SPEC-08` gives them, and every
write is `sandro`.** `tools:` in `.claude/agents/build-briefer.md`, `implementer.md` and `gate-runner.md`
names no `mcp__project-tracker__*` tool, yet `SPEC-08` BR-08, BR-11 and BR-12 have them call verbs.
The one registration declares actor `sandro` (`scripts/installMcpServer.mjs:55`), against D-41;
functional-tester, ux-tester and quality-reviewer are not seeded actors. Already flagged in D-248 and
`HARNESS_BACKLOG.md`. Proposed: tool grants on `SPEC-08`'s edit list; one registration per actor.
**Severity: high.** Found 2026-12-10 (cutover regression sweep).

**62. OPEN — INT-002 workshop — `SPEC-08`'s rewiring list misses four harness files.** Token-bearing:
`.claude/skills/defect-sweep/SKILL.md:25,34`, `.claude/commands/test-quality.md:144`. Token-free, so
neither cutover guard sees them: `.claude/commands/functional-test.md:24` and `ux-test.md:21` ("Build
Done on a module's board"). Also `Standards (Documents)/research/` holds 6 retired tokens with no opt-out
under `SPEC-10` BR-21/22, which fails `SPEC-12` BR-02's zero-violation precondition. Proposed: re-measure,
add the four to `SPEC-08` §3, drop `research/` from the scan root. **Severity: medium.** Found 2026-12-10
(cutover regression sweep).

**63. RESOLVED 2026-12-13 (D-302) — `UI5-DIALOGS` — `SPEC-15` §3.4's refresh lists contradict BR-08.** The
`planSprint` and `addStory` lists omit `currentInitiativeIncompleteStories` and `priorSprintOpenWork`;
only `complete` carries them. So after Plan Sprint (no reload) the Complete Sprint dialog still warns
about the old sprint's story (`journey-board/STORY-2`) while the server returns the new one
(`STORY-9`); a reload corrects it. BR-08 says the strip names each incomplete story of the **current**
Initiative. The build matches §3.4 exactly (`app/project-view/webapp/model/constants.ts`
`INITIATIVE_SIDE_EFFECTS`), so this is a spec defect, not defaulted. Proposed: add both paths to the
`planSprint` and `addStory` lists in §3.4 and `INITIATIVE_SIDE_EFFECTS`, plus a journey step asserting
the warning after a plan. **Severity: medium.** Found 2026-12-10 (`/build` smoke).

**64. RESOLVED 2026-12-13 (D-303), plan mode only — `UI5-DIALOGS` — Is the prior-sprint open-work notice plan-only?** The
Sprint Planning dialog shows the Warning strip and open-work list in Add Story mode too
(`SprintPlanningDialog.fragment.xml` L47, L53 bind on `planning>/openWork` with no mode condition), as at
`ee1de25`. SPEC-15 §3.2 / BR-07 say "when it opens" without naming a mode; SPEC-06 BR-31 and DS-001 §8.6
L377 do not settle it. UX suggestion: hide it in story mode. **Severity: medium (UX).** Found 2026-12-10
(`/ux-test`).

**65. OPEN — standard gap — DS-001 §8.6 / THEME.md define no selected state or initial focus for the
dialog's SegmentedButton.** In Add Story mode `aria-selected` is on "Add Story" but the only cue is a pale
inner background (~1.1:1 against the unselected segment), and focus lands on the first segment ("Plan
Sprint"), so its focus ring reads as the selection. Measured standalone (no shell theme), so re-measure in
the shell before designing. Also no spacing rule for custom dialogs (fields stack with no gap). Goes to
DS-001, not the story. **Severity: medium (a11y).** Found 2026-12-10 (`/ux-test`).

**66. RESOLVED 2026-12-13 (D-304), keep none — `UI5-DIALOGS` — Add Story's sprint when no current sprint is offered.**
SPEC-15 BR-16 defaults the target `Select` to the current Initiative, but says nothing for a Workspace
with no current sprint, or one whose current sprint is Complete (not among the Active targets). The
dialog now defaults to none and refuses Save locally ("Sprint to add the story to") — no fallback
invented. Options: first Active target, or keep none. Found 2026-12-10 (`/code-quality`).

**67. RESOLVED 2026-12-13 (D-305), removal hidden in story mode — `UI5-DIALOGS` — Add Story with zero rows.** Removing the only row in Add Story
mode leaves no Add Row button; Save is now refused locally ("Stories: at least one row", matching the
server's `frm.sprint.noStories`). The only way back to a row is switching to Plan Sprint, Add Row, and
back. SPEC-15 says only that story mode writes the first row. Options: hide row removal in story mode, or
show Add Row there. Found 2026-12-10 (`/code-quality`).

---

## 8. Session log

### 2026-12-13 — `PT-W2` boundary checkpoint: passed on the real store, writes on a copy

The `BP-001` §7 checkpoint (D-203). `BA-001` §10's Wave 2 increment: **passed**, after Sandro's rulings on
four `UI5-DIALOGS` items and one fix.

- **Rulings first, test-first.** Item 63 (D-302): `planSprint` and `addStory` now re-read
  `currentInitiativeIncompleteStories` and `priorSprintOpenWork` (`INITIATIVE_SIDE_EFFECTS`, `SPEC-15` §3.4).
  Item 64 (D-303): the prior-sprint notice shows in plan mode only. Item 66 (D-304): no guessed target; this
  was already built. Item 67 (D-305): story mode has no row removal; already built, now pinned by a journey.
  The red run failed the side-effects unit tests and the story-mode notice step. The journey's plan-then-complete
  step stayed green in the red state, because the dialog had never been read before the write. It now opens
  the Complete Sprint dialog before each write, as the smoke that found item 63 did.
  **Gate:** Jest 810/810, UI5 unit and journeys green, `app/**` 100/98.7; lint 0.
- **The real store is current.** Compared to HEAD: every table and column (55 objects, 0 gaps), and the
  `ProjectView` view SQL. `cds_model`'s stored CSN predates `6d58520`, but only in virtual elements
  (`priorSprintOpenWorkText`, `gateCriticality`); no column differs. The rows added since PT-W1 are real:
  8 Defects logged and resolved through the verbs on 2026-12-10 (actor `sandro`). No reload was needed.
  PT-W1's finding still holds: the migration snapshot is FP's ledgers at `2704696`, reconciled at `PT-W3`.
- **Reads, on `project_tracker` through `serveOneOrigin.mjs` (:4000 → :4004 FP shell, :4005 PT):**
  next action Financial Planner `CNV-001` `sprint-build` `/build` (the same as the `next_action` verb); chain:
  `CNV-001` with 8 stages and 6 workflow steps; health `NeedsAttention`, 7 open Defects on W1-S3, 5 Medium and
  2 Low, matching a query; registers Defects 35, Decisions 5, Activity 18, matching the row counts.
- **Writes, on the copy `ck_pt_w2_202612132145` (D-306), dropped afterwards.** Edit Focus re-read in place,
  with a `focusChange` Activity. Plan Sprint: defaults W1-S4 and `sprint/W1-S4`, and the notice lists `CNV-001`.
  A row with no type was refused inline ("Row 1: Type, Ships UI"). The saved plan put the header on W1-S4,
  raised the task queue from 8 to 17 and showed the open-work warning box. Query: W1-S4 `Active`, `CKP-901`
  at position 10 with 9 Tasks, and a `sprintPlanned` Activity. **Item 63 was checked live:** Complete Sprint,
  opened before the plan, named `CNV-001`; after the plan, with no reload, it named `CKP-901`. Items 64 and
  67 were checked live too: story mode shows no notice, list or row removal. Afterwards the real store still
  had Initiatives 3, Milestones 12, Defects 35 and Activities 18.
- **PSV falsifiable check 3:** testable. The next action, chain and health render from the store.
- **Observations, not raised:** the health reasons repeat the sprint name ("W1-S3 — … — 7 open defects on
  W1-S3 — …"). The Edit Focus dialog is titled "Action Parameter". The "Latest Test Run" tag reads "Failed 0"
  with a success colour. Item 65 (DS-001) was not re-measured; it does not block.
- **Not run, by rule:** no `recordTestRun`, no persona meeting (§7.1), no `INT-007` export (`PT-W3` only).
- **Ops note:** a shell that inherits Financial Planner's `CDS_REQUIRES_DB_CREDENTIALS_PASSWORD` fails
  `project_tracker`'s login, and the failure shows only as a pool timeout. Unset the variable for any PT
  process; `mcp/server.ts` already guards against this.
- **Position:** `PT-W2` closed. Next: harness Wave A (`Standards (Documents)/HARNESS_BACKLOG.md`, sequence agreed 2026-12-08), then `PT-W3`.

### 2026-12-11 — `UI5-DIALOGS` committed (`6d58520`)

- **Human review passed** (Sandro, 2026-12-11); committed with `/commit-diff`. The pre-commit lint caught two `Shared/` JSDoc openers that named their own class (the self-naming rule this story's code-quality round added); fixed before the commit.
- **Next:** the `PT-W2` boundary checkpoint. §7 items 63, 64, 66 and 67 still await Sandro.

### 2026-12-10/11 — `UI5-DIALOGS` through the chain (SPEC-15), awaiting review

- **Built** through `/build`: the Sprint Planning and Complete Initiative custom dialogs are restored as at
  `ee1de25` (D-297 … D-300), with `planSprint` back on `Workspaces`, an explicit side-effects refresh per write, and
  the prior-sprint notice moved into the dialog (the page strip and `priorSprintOpenWorkText` removed).
- **`/functional-test` and `/ux-test`:** run. Raised §7 items 63 (§3.4's refresh lists vs BR-08), 64 (is the open-work
  notice plan-only) and 65 (DS-001 SegmentedButton selected state and focus).
- **`/code-quality`, 4 rounds,** and the chain's fixes beyond the restore: the gate KPITag colours from `formatter.toGateStatus` over `gateFailed`
  (`gateCriticality` virtual removed; SPEC-13 §4); chain logic moved out of the controller into `model/ChainFlow.ts`
  with a latest-wins guard; `toCriticality`, `toStoryReference` and `toStageTarget` moved from `ProjectViewMapper` to
  `srv/modules/tracker/displayValues.ts`; dialog refusals mark every targeted field via `fieldRefusals`, untargeted
  texts in the strip (BR-10); Add Story refuses a missing or unoffered target and zero rows locally. Raised §7 items
  66 and 67 — no fallback invented.
- **`/test-quality`, 3 rounds:** findings fixed in the test tiers.
- **Gate:** Jest 810 tests, UI5 unit 170, journeys 23, all green; lint 0.
- **Open for Sandro:** §7 items 63, 64, 66, 67 (spec rulings) and 65 (DS-001 gap). None is defaulted in the build.
- **Next:** Sandro's review, then `/commit-diff`, then the `PT-W2` boundary checkpoint.

### 2026-12-10 — `UI5-CARVEOUTS` committed (`27b728e`)

- Committed after Sandro's review.

### 2026-12-10 — `UI5-CARVEOUTS` built (SPEC-14), awaiting review

- **Built** through `/build`, with 0 repair rounds.
- **`/functional-test`:** 13/13 FUTs pass. Two Low findings: `MultiEdit` and `NotebookEdit` fall outside the guard's
  matcher; `installHooks.mjs` crashes with a stack trace on a malformed existing settings JSON (the file is left untouched).
- **`/code-quality` and `/test-quality`:** findings fixed test-first — the guard now compares the register name
  case-insensitively, and the test tier was hardened.
- **Amended:** Sandro widened the approvals guard to the PowerShell tool (**D-301**).
- **Gate:** full suite green (68 suites / 792 tests); lint green.
- **Carried in:** the script-tier test files (`test/script/…bannedControls*` and the hook harness) were left out of
  commit `2322d10` and ship with `UI5-CARVEOUTS`.
- **Next:** Sandro's review, then `/commit-diff`.

### 2026-12-10 — `UI5-MACROS` committed (`2322d10`)

- Committed after Sandro's review.

### 2026-12-10 — `SPEC-14` and `SPEC-15` approved

- Sandro approved `SPEC-14` (`UI5-CARVEOUTS`) and `SPEC-15` (`UI5-DIALOGS`); both spec files read **Approved**. Recorded in the body of `2322d10`.

### 2026-12-10 — `UI5-DIALOGS` specified (SPEC-15), Draft

- **Why:** D-295 ruled that the banned-control rule never covered dialogs. Sandro chose to restore the Sprint Planning and
  Complete Initiative custom dialogs "Exactly as committed" at `ee1de25`, under "we should always strive for the correct
  technical approach".
- **Written:** `design/specs/SPEC-15-CUSTOM-DIALOGS-RESTORED.md` (**Draft**; header "Story: `UI5-DIALOGS`"; no FRICEW
  object; 21 BRs, 8 FUTs: 5 Browser, 2 OData, 1 Script). **D-297** (restore both dialogs; D-286 and D-287's `complete`
  ruling reversed; D-291 items 1–4 and 10 superseded), **D-298** (`Workspaces.planSprint` with `stories`; explicit
  side-effects refresh), **D-299** (notice in the dialog; page strip and `priorSprintOpenWorkText` go), **D-300** (DS-001
  §8.2/§8.6 met, D-278 rows included) logged; D-286, D-287, D-290, D-291 and D-293 annotated.
- **Amended:** `SPEC-06` restored in place to its `ee1de25` text (FUT-012 un-retired: 15 FUTs, 31 BRs); `SPEC-05` §3.3;
  `SPEC-13` (opposing rows marked superseded); DS-001 §3, §4, §8.2, §8.6; IA-001 §2, §3, §6.4 (disclosures 4); DM-001 v1.8;
  TST-001 v1.7 and BP-001 v1.6 (16 stories, `PT-W2` 7, **211** FUTs, **436** rules); §7 items 23–32, 49, 50 annotated.
- **Not built.** Code and tests change at build.
- **Next:** Sandro approves `SPEC-15`, then `/build Project Tracker/UI5-DIALOGS` after `UI5-CARVEOUTS`.

### 2026-12-10 — `UI5-CARVEOUTS` specified (SPEC-14), Draft

- **Why:** Sandro corrected D-282 on 2026-12-10. The ban covers pages, custom dialogs are fine, and he asked for a
  human-approved way to break the banned-control rule, for that linter only.
- **Written:** `design/specs/SPEC-14-BANNED-CONTROL-CARVE-OUTS.md` (**Draft**; header "Story: `UI5-CARVEOUTS`"; no
  FRICEW object; 12 BRs, 13 FUTs, all Script). **D-295** (dialog and custom-column carve-outs, amends D-282) and
  **D-296** (a per-module approvals register guarded by a `PreToolUse` hook; ships empty) logged.
- **Amended:** BP-001 v1.5 (§2, §3, §6, §8.3, §9: 15 stories, `PT-W2` 6, **202** FUTs, **415** rules); TST-001 v1.6
  (§2, §14: script 73).
- **Not built.** `CODING_STANDARDS.md`, the root `CLAUDE.md`, the linter, the installer and the tests change at build
  (SPEC-14 BR-11).
- **Next:** Sandro approves `SPEC-14`, then `/build Project Tracker/UI5-CARVEOUTS` after `UI5-MACROS` is committed.

### 2026-12-09 — `UI5-MACROS` built — awaiting review

- **Built** through the build workflow, with two test disputes upheld: CAP wraps several `@mandatory`
  failures as `MULTIPLE_ERRORS`, so two sprintPlanning tests now assert that every detail is
  `ASSERT_MANDATORY`; and the OPA5 journey was rewritten after the page rendered.
- **Gate green:** `tsc`; lint (25 linters, `lint:banned-controls` included, 0 findings); Jest 65 suites /
  726 tests; UI5 unit 56 and journey 18, with `app/**` at 100% lines / 94.44% branches; `cds build`.
- **Functional test:** 7/7 `SPEC-13` FUTs pass on throwaway Postgres. **UX test:** no High.
- **Reviews:** code-quality 14 of 16 consensus points applied; test-quality 10 of 11 applied (FUT-007's
  e2e spec deferred).
- **Database:** the local `project_tracker` database was redeployed (`cds deploy`, views only).
- **Defects:** §7 items 49–57.
- **Ruled by Sandro 2026-12-09 (D-291 … D-294):** §6's ten flagged changes accepted; the two
  code-quality points stay unapplied and FUT-007's e2e spec waits for the sprint checkpoint; Plan
  Sprint's no-sprint default and the empty focus are intended; Recently Completed holds the five newest
  in any sort (fixed the same day, Jest now 731 tests). §7 items 23–32 and 37–48 re-checked against the rebuilt page:
  ten closed as moot.
- **Nothing committed.**
- **Next:** Sandro's review — `SPEC-13` §6's ten flagged rulings (D-283 … D-290) — then `/commit-diff`.

### 2026-12-09 — `UI5-MACROS` specified (SPEC-13)

- **Why:** `/build Project Tracker/UI5-MACROS` stopped at its brief. The story had no spec, so it had no rules or FUTs.
  The design study and a spike on the live page (SQLite journey profile, SAPUI5 1.136.16, `@sap/cds`
  9.8.4) came first. The orchestrator then ruled on Sandro's standing delegation ("if /build needs a
  design decision, make it yourself").
- **Written:** `design/specs/SPEC-13-MACROS-ONLY-PROJECT-VIEW.md` (**Approved** under the delegation; header "Story: `UI5-MACROS`"; no
  FRICEW object; a delta over `SPEC-04` … `SPEC-07`; 33 BRs, 7 FUTs). **D-283 … D-290** logged.
- **D-282 corrected twice.** `macros:Status` does not exist at 1.136.16 (it arrives in 1.143), so statuses are
  Criticality DataPoints and DataFields (D-283). A `macros:Table` always issues its own read, so the page reads one
  `ProjectView` context plus one list per table, in the server's default order (D-284).
- **Rulings:**
  - Every table keeps FE's sort, filter and personalization, with no Create or Delete (D-285).
  - A sprint is born with its first story: `ProjectView.planSprint` takes one story, and each later story is `addStory` (D-286).
  - FRM-001's three writes are FE-generated action dialogs (D-287).
  - RPT-003 gets a Stories table over a new `stories` navigation, a header form, and separate Tasks and Subtasks tables (D-288).
  - Client-computed cells become handler virtuals (D-289).
  - Tiers are set and the model layer shrinks (D-290).
- **Amended:** `SPEC-04` (BR-31, BR-32, FUT-011, new FUT-017); `SPEC-05` (BR-30, §3.3, §5, FUT-011);
  `SPEC-06` (BR-02/03/12/16/18/22/26/27/28/31; BR-29 and BR-30 struck; FUT-012 retired); `SPEC-07`
  (BR-01/08/20/29/30/33, FUT-001/007/010/013/014, new FUT-019); DS-001 §2/§3/§8/§9.1/§10/§12; IA-001 §6.2/§6.4;
  TST-001 §2/§14 (**189** FUTs, **403** rules); BP-001 §2/§3/§8.3/§9; `research/README.md` R14 (`@sapui5/types`
  1.150.0 against a 1.136.16 runtime).
- **Flagged for Sandro** (SPEC-13 §6), all reversible at Human Review:
  - (1) multi-story atomic planning, (2) story reorder, (3) `shipsUi` pre-ticked by type and (4) the live duplicate-ID check
    are gone from the UI. They stay on the `plan_sprint` verb where applicable.
  - (5) Health reasons and (6) the Defect Scope cell are no longer links.
  - Milestone status now renders in the Stories table. The Activity label reads Human/Agent/System. `payload` previews about three lines. Complete's warning comes after the write.
- **Next:** the orchestrator flips `SPEC-13` to Approved under the delegation, then `/build Project Tracker/UI5-MACROS`. **Done 2026-12-09** — see the entry above.

### 2026-12-09 — `SPEC-07` Human Review: UI5 is macros and annotations only (D-282)

- **Finding (Sandro):** the implementer's `sap.m.Table` departure from DS-001 §8.4/§8.5 is rejected.
  `sap.m.Table` has no sort, filter or personalization. The ruling is wider: **nothing in UI5 that a
  `sap.fe.macros` building block cannot render from annotations**. That covers forms, object
  attributes and statuses as well as tables, and `SPEC-04` BR-31 / `SPEC-07` BR-33 are reversed.
- **Mechanised:** `Standards (Technical + Linting)/scripts/lintBannedControls.ts` is red on 47
  `project-view` controls and 36 in Financial Planner. It becomes `lint:banned-controls`, in the
  chain, when a module is cleared. Linter count claims raised to 25.
- **New story `UI5-MACROS`:** after this Human Review, before the `PT-W2` boundary checkpoint.
  It rebuilds `project-view` macros-only, amends SPEC-04 BR-31, SPEC-06 BR-29, SPEC-07 BR-33 and
  DS-001 §8, and wires `lint:banned-controls` into the chain. Financial Planner's 36 are owed to a planner story.
- **Human Review closed** with this one finding. **Next:** `/refresh-docs`, `/pm-update`,
  `/commit-diff`; then `UI5-MACROS`.

### 2026-12-08 — `SPEC-07` built, uncommitted: chain and registers as sections 2 and 3

- **Built** (`/build`, awaiting review): RPT-003 and RPT-004 render from the page's one
  `ProjectView` read, which now expands every story's chain (`$orderby=position` at both levels) and
  the three registers. The ProjectView after-READ orders the expanded registers (`registerOrder.ts`):
  Defects Open before Closed, then severity, then ID; Decisions `decidedAt` descending, then ID;
  Activities `occurredAt` descending. The story selector (`ChainStorySelector.ts`) defaults to the
  next action's story, else the newest, and is reflected in `?story=`. D-279 rules the FUT tiers.
- **Departs from DS-001 §8.4/§8.5, for review:** Task rows and the Defect table are `sap.m.Table`,
  not `sap.fe.macros.Table`. A macro table issues its own navigation read, which breaks BR-01's one
  read and skips the server's register order. Defect `description` expands inside the Title cell.
  No ID column: the migrated log ID is not stored, and the UUID is a technical field.
- **Owed upstream:** DS-001 §10's machine icon `sap-icon://robot` is not in UI5 1.136.16's icon font,
  so machine rows render with no icon. The UI5 unit test pins that value, so the fix starts in DS-001.
- ~~**Owed by the test authors (D-264):** RPT-003's three OData FUTs and the eight journeys.~~
  **Mostly discharged 2026-12-09:** the three OData FUTs (005, 006, 018) are
  `test/integration/tracker/tests/chainView.test.ts`, and the "Project View — chain" OPA5 module
  holds four journeys for RPT-003's rendering rules. **Still owed:** RPT-004's browser journeys
  (FUT-011, 013, 014). FUT-007's one read is pinned at the unit tier, not by a journey.
- **Chain stages 2–5 run 2026-12-08 → 09, tree still uncommitted, at Human Review:**
  - **Functional Test:** 18/18 FUTs pass on scratch Postgres; four findings, none a FUT fail (§7
    items 33–36).
  - **UX Test:** two runs. The standalone page loads no shell CSS, so the second ran inside the
    shell behind the proxy. Theme, font and every contrast ratio pass. Both High findings fixed on
    the spot (§7 items 37, 38) — item 37 twice, since its first fix failed inside the shell. The
    rest are logged open (items 39–48).
  - **Code Quality:** 10 consensus findings, all applied. The chain half left
    `chainRegistersHarness.ts` for `chainViewHarness.ts`, where `chainView.test.ts` reads it. The
    `project_view` verb now orders its registers through `RegisterOrder`, and route reading and
    hash writing moved to `model/ChainRoute.ts`.
  - **Test Quality:** 7 recommended findings applied. The integration harness sends the page's own
    `PAGE_READ` query. One contested finding (a real-`Router` parse test) is left for Sandro.
  - **Gate after all of it:** Jest 59 suites / 656 tests; UI5 journey 15, planning 13, unit 129.
- **Environment trap found:** the session shell carried a stale
  `CDS_REQUIRES_DB_CREDENTIALS_PASSWORD`, which overrides `.env` and fails every Postgres read with
  `500 ResourceRequest timed out`. That is what blocked the build's smoke phase. Start servers with
  the variable unset.

### 2026-12-08 — Build sequence agreed against the harness backlog: the tracker is not paused

- **Agreed (Sandro):** `SPEC-07` and the `PT-W2` boundary checkpoint, then the harness
  prioritisation exercise, then a short harness Wave A (H-19, H-18, H-12 step 1, H-12 C2), then
  `PT-W3` (`SPEC-08` … `SPEC-12`), cutover and Financial Planner's `CNV-001`. Harness Waves B
  (H-10 as a tracker spec, H-08, H-23) and C (H-14, H-13, H-15, H-16, H-07) follow cutover.
- **Canonical record:** `Standards (Documents)/HARNESS_BACKLOG.md` §Prioritization, with the
  reasons and the open points. Not restated here.
- **Next:** unchanged — `SPEC-07` — `/build "Project Tracker/SPEC-07"`.

### 2026-12-08 — `SPEC-06` committed (`d903532`): sprint planning dialog, `planSprint` and `addStory`

- **`SPEC-06` committed** (2026-12-08): FRM-002 — the Plan Sprint / Add Story dialog, the bound
  `planSprint` and `addStory` actions, the prior-sprint open-work notice and save-time warning, and the
  shared FRICEW-type check every story write now meets. No decision was minted at the build; D-274 … D-278 were
  ruled before it. Functional test 15/15, UX test no
  blocker, human review passed.
- **Fixed after the commit** (`b76f483`): findings 18, 19 and 20 (§7), each test-first and measured on Postgres
  or in the browser. **Carried open:** 21–32; the store cannot hold them before cutover.
- **Next:** `SPEC-07` — `/build "Project Tracker/SPEC-07"`.

### 2026-12-08 — `SPEC-05` recorded as committed; verb server stops inheriting the planner's password

- **`SPEC-05` committed** (`5470dcb`, 2026-11-22): ENH-003, RPT-001, FRM-001; D-270 … D-273. The
  page is mounted in the shared shell in the same day's `e5b215b` (D-273). The Status line had still
  read "built, tested and reviewed".
- **Verb server fix:** every verb answered `500 verb.internal.failure`. Cause: the host that spawns
  `mcp/server.ts` carried Financial Planner's `CDS_REQUIRES_DB_CREDENTIALS_PASSWORD`, CAP ranks the
  process env above `.env`, and the auth failure (`28P01`) surfaced only as a 1 s pool timeout.
  `mcp/server.ts` now loads the module's `.env` over the inherited env before CAP loads.
- **Next:** `SPEC-06` — `/build "Project Tracker/SPEC-06"`.

### 2026-11-06 — `SPEC-04` committed (`3599f6d`): docs refreshed, three rulings, UI5 gate inside `npm test`

- **`/refresh-docs`:** about 115 stale facts across 26 docs (statuses, counts, line references, a few
  contradictions). No business rule changed.
- **Rulings:** D-267 (`posttest` chains `test:ui5`), D-268 (the page depends on `com.lifeos.shared`
  only, narrowing D-147), D-269 (`SPEC-05` registers the page in the shared shell).
- **Gate:** `npm test` green end to end: 48 suites / 449 tests, then `test:ui5` 7/7 journeys and
  18/18 unit over `app/**` 85/80.
- **Left for later:** SPEC-08 §3's rewiring tables are re-baselined at SPEC-08's own build.
- **Next:** `SPEC-05`.

### 2026-11-05 — `SPEC-04` UX Test (stage 5) done: two runs, no High left

- **Run 1** (`ux-tester`, `app/project-view/`): 1 High, 5 Medium, 3 Low. The High: the Open Task
  Queue's Kind cell carried Recommended vs Required by colour alone (THEME §5.4, DS-001 §10).
- **Fixed in the tree, uncommitted:** the queue Kind cell now uses `formatKindIcon`; the card reads
  "Driver:" (was "Run:") and "Stage: Sprint Build (sprint-build)". Test-first (QUnit + journey). Gate
  green: tsc ×2, lint, **48 suites / 449 tests**, `test:ui5` 7/7 journeys + 18/18 unit at 100%, cds build.
- **Run 2:** both fixes confirmed; no High or Medium; three Low suggestions (card status/kind
  unlabelled, card line spacing, stock empty-state text on Recently Completed).
- **Deferred:** `?story=` route parameter → `SPEC-07` (RPT-003, IA-001 §4); Blocked By stage name
  needs a `blockerStepName` virtual (a `DM-001` §11.1 amendment).
- **Needs Sandro:** Recently Completed shows no "(0)" — `sap.ui.mdc.Table` hides a zero count, so
  DS-001 §8.7 `:384` is amended or a count virtual is added; plus eight Design System gaps (known
  list in `.claude/defect-sweep/ledger.md`).
- **Human Review done 2026-11-05.**
- **Position:** `SPEC-04` stages 1–6 run; **`/commit-diff` next**.

### 2026-11-05 — `PT-W1` boundary checkpoint: the real store was empty, now loaded and verified by query

The `BP-001` §7 checkpoint (D-203), run against the real `project_tracker` database rather than a
throwaway one. `BA-001` §10's wave-1 increment: **passed**, after two missing operational steps.

- **The real store was empty.** The MCP server (`.mcp.json` → `mcp/server.ts`) binds through
  `package.json` `cds.requires.db` + `.env` to `project_tracker` on `localhost:5432`. `project_view`
  answered `404 verb.target.notFound` — "Valid codes: none" — so the 2026-11-05 `{"nextAction": null}`
  meant an empty store, not a finished one. A read-only count found 27 base tables and **zero rows**
  outside `cds_model`: the schema was from the 2026-08-16 `S-00` deploy, and neither `SPEC-02`'s
  library seed nor `SPEC-03`'s load had ever reached the real DB. `CLAUDE.md`'s "library and code
  lists are seeded" was true only of the throwaway DBs until this session.
- **Sandro's ruling:** the real-DB load is a checkpoint step, not a missed step of `SPEC-03`. No doc
  assigns it to `SPEC-03`'s DoD (`BP-001` §8 is gate + FUTs, which ran 12/12 on scratch Postgres), so
  **`SPEC-03`'s Done stands** and the fix is recorded here.
- **Loaded.** `npm run migrate-financial-planner` first refused `cnv.migration.libraryMissing`;
  `npx cds deploy` seeded the 14 `db/data/*.csv` files; the rerun's `reconcile` tied out **9 of 9**
  (Area 1, Engagement 1, Workspace 1, Initiative 3, Milestone 12, Defect 27, Decision 5, TestRun 1,
  Activity 2). One run only, so D-252's register duplication does not apply.
- **Increment 1 — verified by query.** `project_view` returns workspace `financial-planner`: W1-S1
  and W1-S2 `Complete` (`v1.1`, `v1.2`), W1-S3 `Active`; Financial Planner `FRM-001` `done`,
  Financial Planner `CNV-001` `backlog` with its 8-stage chain instantiated (`ENH-001` fired);
  27 Defects, D-021 … D-027 Open. `nextAction` → Financial Planner `CNV-001` `sprint-build`, `/build`.
- **Increment 2 — four forbidden writes, all refused, with status and remediation** (Sandro chose
  more than one probe):
  - `complete_stage` `sprint-build` (never started) → `409 verb.stage.notStarted`, "Start the stage
    first, with start_stage."
  - `complete_stage` `code-quality` → `409 verb.stage.blocked` (`wfl.stage.predecessorOpen`),
    "Complete sprint-build first, with /build."
  - `start_stage` `code-quality` out of chain order → the same `409 verb.stage.blocked`.
  - `start_stage` on bare `CNV-001` → `400 verb.story.unqualified`.

  A read-only count afterwards: still 2 Activities, all 8 Tasks `notStarted` — no refusal wrote.
- **Finding, open before cutover:** the migration's embedded snapshot is Financial Planner's ledgers
  at `2704696`; three commits have touched `Financial Planner/project/` since (`83df5a2`, `77fd778`,
  `517fa28`). The real store reflects the snapshot, not HEAD. It must be reconciled before `PT-W3`
  retires the markdown, or the cutover loses whatever those commits recorded.
- **Not run, by rule:** no `recordTestRun`, no persona meeting (§7.1); no CSV export (`PT-W3` only).
- **Position:** `PT-W1` closed. Next: `PT-W2` from `SPEC-04` — `/build "Project Tracker/SPEC-04"`.

### 2026-11-04 — `SPEC-02` committed; `SPEC-03` built, functionally tested 12/12, reviewed and docs refreshed

- **`SPEC-02` closed its chain.** Human Review done 2026-11-04, then committed as `c7d29bb`. The
  2026-11-03 entry's "Human Review next" position is superseded.
- **`SPEC-03` built in the working tree, uncommitted** — `CNV-002`, `CNV-003` and `CNV-004` as a
  `srv/modules/migration/` domain behind `npm run migrate-financial-planner`, carrying an embedded
  snapshot of Financial Planner's ledgers at `2704696` (D-249 … D-251). Gate green: **42 suites /
  377 tests**.
- **`/functional-test` 12/12 on scratch Postgres** (`ft_spec_03_202611041200a`/`b`, both dropped),
  with one repeat-call finding: a second `seedRegisters` duplicates every register row. Sandro
  accepted it as **D-252** — no guard; `reconcile` catches it, and recovery is drop-and-rerun.
- **Human Review done 2026-11-04.**
- **`/refresh-docs`** corrected about 70 stale facts across 14 docs — chiefly the July 4-Defect seed
  (now 27, D-021 … D-027 Open) carried by `SPEC-01`, `-05`, `-07`, `-08`, `-11`, BA-001 and DS-001.
  It ruled four judgment items, on Sandro's delegation: **D-253** (a health reason lists one item per
  Open Defect), **D-254** (SPEC-07 BR-33 stands at 27 rows), **D-255** (BR-20 keeps `description` on
  expansion) and **D-256** (the `./scripts/**/*.ts` coverage band still waits, measured).
- **`/pm-update`:** this entry, plus §2's decision range, §3's Theme re-approval, the TST-001 FUT
  count and the Build row.
- **Position:** `SPEC-03` stages 1–8 run, UX Test skipped (no UI); **`/commit-diff` next**.

### 2026-11-04 — Harness review: hooks fixed, eleven writer agents collapsed into `doc-writer`

- **Sandro asked for an honest review of the agent fleet and chose to apply its findings one by one.** Cross-module, so the record is `Standards (Documents)/HARNESS_BACKLOG.md`; the structural ruling is **D-247** here.
- **Hooks (H-01).** The only hooks firing in Life OS were Enbridge's, registered at user level: `cds build --for hana` on every `db/*.cds` edit and ESLint from a root with no config, which failed on every save. They now live in that project. Life OS gained `lintOnEditHook.mjs` (per-file ESLint plus the custom linters for the file's kind, parallel, filtered to the edited file, report-only) and `installHooks.mjs`, registered per clone; `eslint_d` at the root keeps ESLint's type-aware program warm, so a `.ts` save costs ~4 s instead of ~9. A Stop-time full lint was rejected — 31 s, and the chain already runs at the gate and at commit.
- **A freeze on harness edits was adopted and lifted the same day**; the friction-log table it created stays in use for `SPEC-02`'s remaining chain and `CNV-001`'s.
- **D-247: one `doc-writer` replaces the eleven stage writers.** Each skill now carries a `## Writer brief`; §5's table names the new agent. The old names stay in this log's earlier entries as the record of what ran. Agents: 21 → 11.
- **Also found, not acted on:** `.agents/skills/` (the 2026-08 Codex port) is a stale mirror of `.claude/skills/` — four skills missing, five diverged. **Deleted 2026-12-08** with the rest of the Codex port (`.codex/`, `AGENTS.md`): Claude Code is the only harness.
- **`doc-writer`'s first run was a dry run over `TH-001`, into a scratch folder.** It re-rendered the approved document and reported that **the approved `THEME.md` is stale against `theme-overrides.css`**: commit `6abcd76` (2026-11-02, the WCAG AA pass) took the file from 187 to 390 lines and 44 to 89 custom properties, `--sapLinkColor` is `#7a5e1b` not `#8B6B1F`, and every `:line` citation in §4, §7, §8 and §10 has moved — so the `/ux-test` rubric measures against the wrong file. **Done the same day: `/refresh-docs` re-measured both TH-001 documents against the CSS** (Project Tracker v1.1, Financial Planner v1.4) — counts, line citations, surfaces, contrast figures and the load mechanism corrected; D-155's Link half noted as lapsed on the figures, the rule kept. The run also surfaced fourteen ambiguities in the theme brief and the agent contract; three are fixed in `doc-writer.md` (brief heading level, same-module IDs cited bare, a record older than the file it measures is a gap), the rest are `HARNESS_BACKLOG` H-05.
- **One source per rule (review item 4).** `lintAgentPrompts.ts` runs as root `lint:harness`: the canonical memory block (`Standards (Technical + Linting)/agentMemoryBlock.md`) is stamped into every agent and checked for drift, no harness file may name a machine path, and every prose linter count must match the scripts on disk — it had drifted to 18, 20 and 21. `implementer`, `test-author`, `gate-runner` and `quality-reviewer` lost their restated codebase rules and point at the standards; `build.js` renders its locked-test list once; the commands proceed on the common case instead of asking, `/ux-test` reads the BUILD_PLAN Ships UI column, and `/test-quality` derives its lenses from the module instead of carrying Financial Planner's table.
- **Review item 5, the three ledgers, is D-248:** `CNV-001`, `INT-002` and `SPEC-08` run before the next Financial Planner story, and the `INT-002` workshop settles agent identity against one-server-per-`.mcp.json`-entry before any rewiring.

### 2026-11-03 — Build `SPEC-02`, and its `/functional-test`: thirteen defects, all fixed

- **`SPEC-02` built in the working tree, uncommitted.** `CNV-001`'s library and all twelve code lists
  ship as `db/data/*.csv` loaded by `cds deploy` (D-240); the single `db/schema.cds` is split into
  `db/{common,reference,hierarchy,methodology,registers}/`; the scenarios tier gains
  `methodologyFuts.test.ts`.
- **`/functional-test` on scratch Postgres `ft_spec_02_202611031332` (dropped)** found the build
  defects logged as §7 items 5–11; Sandro ruled them build defects. The re-runs (`SPEC-01` 16/16,
  `SPEC-02` 19/19, both on the shipped Postgres server) added items 12–17. **All thirteen are fixed.**
- **Item 8 amended the model:** `Task` and `Subtask` now freeze `kind`, `position` and
  `requiresHuman` at instantiation — `DM-001` v1.3, carried back into `SPEC-02` as §2 amendment 10.
- **D-246's defect is fixed:** the `storyId` duplicate check is workspace-wide and
  `verb.story.duplicate` reads `Story "{0}" already exists.`
- **One finding went to the spec, not the code:** FUT-017's precondition now requires
  `sprint-build` and `code-quality` Complete (BR-19).
- **Position:** stages 1–5 of the chain run; **Human Review next**, then `/refresh-docs`,
  `/pm-update` (both run 2026-11-04) and `/commit-diff`.

### 2026-11-02 — `SPEC-02` workshop re-opened: `/build`'s two blockers, settled as data

- **`/build`'s briefer blocked `SPEC-02` on two holes, and both were the spec's.** The code lists its
  rows FK to were seeded at `CNV-002` — `SPEC-03`, built later — under `assert_integrity: 'DB'`, and
  §3.1's subtask table gave neither `driver` nor `requiresHuman`, both `not null` in `db/schema.cds`.
- **Sandro ruled D-239 … D-242.** `CNV-001` seeds all twelve code lists (D-239); the lists and the
  library are hand-written CSVs in `db/data/`, loaded by `cds deploy`, with no load script (D-240);
  every subtask step carries `driver` = `/build`, `requiresHuman` = false (D-241); tests read the
  deployed CSVs, and `SPEC-02`'s build removes the fixture copies `SPEC-01`'s suite uses today (D-242).
- **`SPEC-02` gains BR-34 … BR-36 and FUT-019**, classified **Verb (A)**; FUT-001 widened. Status stays
  **Approved**. Counts re-stated in `TST-001` §2, §14 and `BP-001`: **181 FUTs, 369 business rules**.
  `TST-001` §10–11, `TS-001` §12 and `DM-001` §9 corrected to match.
- **Noted, not worked:** `SPEC-11`'s restore drill (BR-10, BR-19) copies `state/*.csv` into `db/data/`,
  which now holds the tracked hand-written seeds, so a restore would overwrite them with exported copies.

### 2026-10-30 — `SPEC-01` QA chain, stage 6 Human Review: five findings mechanised, and a server no client could start

- **Stage 6 closed, and it was Sandro's.** He raised five findings over the uncommitted tree; each
  went through `/human-review-loop` and is now lint-enforced in **both** modules, not just this one.
  **#0** — ESLint never linted `mcp/` or `test/`: no `files:` glob matched them, and ESLint skips an
  unmatched file inside a passed folder silently. Both modules' leg is now `eslint .`, `mcp/**` joins
  the backend block, and a final catch-all fails any `.ts` no glob covers. **#1** imports plus one
  class per non-test file, an entry point in `static {}`; **#2** types and constants out to
  `types.ts` / `constants.ts`; **#3** `id-length`, which had simply never run here; **#4** comment
  caps (3 inline lines, 5 JSDoc); **#5** no `function` keyword, tests included. A guided sample of
  four files — the shared config, `mcp/server.ts`, `mcp/verbs/completeStage.ts`, and Financial
  Planner's `NavConfig.ts` — then drew **no further findings**.
- **The verb server could not start under its own registration, and had not since `SPEC-01`.** A
  client spawns it from the project it is open in — the repo root — and CAP roots its project at
  cwd, so `cds.connect.to("TrackerService")` threw before the transport opened. Every protocol test
  spawned from the module root, which is exactly the one cwd that hid it. The harness now spawns
  from the client's cwd (Red: the three stdout-guard tests failed with the production error), and
  `startServer` changes into the module root before CAP loads (Green). `.mcp.json` was re-registered
  through `npm run install-mcp`, replacing a stale `npx tsx` entry.
- **Also uncommitted until now: the 2026-08-27 hardening** from `research/mcp-verb-server-critique.md`
  — the server `instructions`, `.strict()` input schemas, and a connection-loss 503 with one
  reconnect-and-retry. It shares files with the refactor, so it lands in the same commit.
- **Logged on Financial Planner, not fixed:** `D-005` — Connection Manager and Transactions render
  blank on deep-link. It reproduces on unchanged `4b6615e`.
- **Gate green at close:** Project Tracker `tsc` 0, lint 0, `npm test` 0 over **181 tests in 19
  suites**, `cds build` 0; Financial Planner `tsc` 0, lint 0, **286 in 29 suites**, build 0.
- **Owed on this chain:** nothing. `/refresh-docs` (stage 7) ran in this session; `/pm-update`
  (stage 8) finds nothing here (D-207).

### 2026-08-26 — `SPEC-01` QA chain, stages 4–5: the functional units executed, and the 500 that should have been a 409

- **Stage 4 Functional Test — it ran, and all 16 units passed (D-236, D-238).** It was first ruled
  Not Applicable on the grounds that `/functional-test` drives a browser and `INT-001` ships no UI.
  **Sandro rejected the premise the same day, and he was right:** "no browser" is not "cannot be
  executed". The 16 units are executable through a real client over the advertised tools — this
  story's entire caller-facing surface, since a tool call is the outermost thing anyone can hold
  when there is no page. **The precedent for every non-UI story is therefore the opposite of what
  was first written:** stage 4 **runs**; only the browser instrument is inapplicable.
- **`test/integration/scenarios/` is now a live tier (D-238), one spec per unit, each named by its
  own identifier.** `TST-001` §12 had already reserved that folder for "Multi-step FUT workflows";
  this is the first tier to occupy it. Every unit is driven through a real MCP client over
  `InMemoryTransport`, except the stdout guard, which spawns the server as its own process because
  nothing else reproduces a log line inside a live frame stream. **16/16 pass**, about 6.5 seconds,
  four of them the spawned process.
- **Two things the run itself taught.** The composed view answers under
  `initiatives[].milestones[]`, not `stories[]` — the single assertion of the sixteen that failed on
  first run, a mismatch between the spec's vocabulary and the payload's. And `lint:tracking-ids`
  bans a design identifier anywhere under `test/` outside a `data/` folder, so the sixteen live in
  `scenarios/data/functionalUnits.ts` and the specs interpolate them into their titles — which is
  what makes a run of this tier answer the traceability question in its own output.
- **The tier deliberately re-asserts what the verb and protocol tiers already cover**, a real
  exception to `TST-001` §14's rule that a FUT is written at the outermost tier that can observe it,
  **once**. The tiers own regression; this tier owns the stage. Thinning the overlap is a judgement
  for whoever next reads §14, not a defect to fix quietly.
- **The traceability matrix stands as a second reading. 16 of 16 FUTs map to a live, passing test at
  the tier §14.2 assigns.**

| FUT | What it pins                                                                    | Tier            | Test                                                                                                     |
| --- | ------------------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------- |
| 001 | The tool list is exactly eleven, with no generic data tool                      | Protocol        | `test/protocol/tests/toolSurface.test.ts:59`                                                             |
| 002 | A completed stage advances the chain and emits one event                        | Verb            | `test/integration/tracker/tests/stageLifecycle.test.ts:72`                                               |
| 003 | A rejected verb writes nothing and logs nothing                                 | Verb            | `stageLifecycle.test.ts:110`; the `isError: true` half at `toolSurface.test.ts:140`                      |
| 004 | A second completion is 409 with status and original time                        | Verb            | `stageLifecycle.test.ts:128`                                                                             |
| 005 | Open subtasks warn rather than block, naming only materialised ones             | Verb            | `stageLifecycle.test.ts:146`                                                                             |
| 006 | A reopen preserves later stages’ records and undoes Done                        | Verb            | `stageLifecycle.test.ts:169`                                                                             |
| 007 | A reopen with an empty reason is refused                                        | Verb            | `stageLifecycle.test.ts:194`                                                                             |
| 008 | A bare story ID is rejected, not resolved                                       | Verb            | `test/integration/tracker/tests/addressing.test.ts:48`                                                   |
| 009 | The calling agent’s identity reaches the row and the event                      | Verb            | `addressing.test.ts:67`                                                                                  |
| 010 | stdout carries only JSON-RPC frames; logs go to stderr                          | Protocol        | `test/protocol/tests/stdoutGuard.test.ts:15`, `:26`                                                      |
| 011 | A methodology rejection names the blocking stage and its command                | Verb            | `stageLifecycle.test.ts:232`                                                                             |
| 012 | Closing a defect requires a resolution, then succeeds with one                  | Verb            | `test/integration/tracker/tests/registers.test.ts:83`                                                    |
| 013 | `plan_sprint` writes the sprint, its stories and **one** event                  | Verb            | `registers.test.ts:129`                                                                                  |
| 014 | An invalid FRICEW type is refused at the zod boundary                           | Protocol        | `toolSurface.test.ts:122`                                                                                |
| 015 | `project_view` answers header, queue, chain and all three registers in one call | Verb            | `test/integration/tracker/tests/projectView.test.ts:66`                                                  |
| 016 | Concurrent writes serialize                                                     | Verb + **Unit** | `stageLifecycle.test.ts:276`; the ordered-timestamp half at `test/unit/verbs/tests/writeQueue.test.ts:9` |

- **What the matrix found that the prose could not.** **No test file in this module named a FUT id
  anywhere** — the new tier is the first that does. The "all sixteen FUTs are covered" claim in the
  2026-08-16 entry below was true, but unverifiable without re-deriving it. Two rows came
  out different from §14.2’s single-tier column: **FUT-016 is covered across two tiers**, the verb
  tier taking "both succeed, two events" and the unit tier taking "distinct, strictly ordered
  timestamps"; and **FUT-003’s `isError: true`** is a protocol fact asserted in the protocol suite,
  not in the verb-tier test that carries the rest of it. Neither is a gap.
- **Stage 5 UX Test — skipped.** Conditional on `shipsUi`, which `BP-001` §3 records as **No** for
  `INT-001`. The same predicate is why the build’s smoke subtask never ran either.
- **The 500 that should have been a 409 is fixed (D-237).** D-235 recorded it as a measurement: a
  PATCH renaming a sprint onto a sibling’s name, or a story onto a sibling’s identifier, carries
  only one half of the unique pair, so the pre-check `continue`d past it and the write landed on
  D-232’s `@assert.unique` as a raw driver string. Sandro ruled the behavioural fix in. Both guards
  now judge the **merged** row — the shape `_mergeStoredInitiative` already used for the completion
  rule — so `readInitiativeCompletion` becomes `readInitiativeRow` and carries `name` and
  `workspace_ID` on the same read, and `readMilestoneRow` joins it. The two tests that pinned the
  500 now assert the named **409**; they were written to pin measured behaviour and said so.
- **Six tests added, and two of the five are branches OData cannot reach.** One integration case for
  the mirror-image write the fix makes possible — **moving** a story into a sprint that already
  holds its identifier, where the payload carries the sprint half and the stored row supplies the
  story half. Five in a new `test/unit/tracker/tests/writeGuards.test.ts`, for the pairs a merge
  cannot complete: a create carrying one half, and an update whose stored row is gone. A create
  missing a mandatory association never reaches the handler and a patch of a vanished row is a 404,
  so those defensive branches have no OData route — which is exactly what the `*Service.ts` 85%
  branch floor is for.
- **Gate green at close:** `tsc` 0, **21 linters** 0, `npm test` 0 over **159 tests in 19 suites**,
  `cds build` 0. Root `npm test` 0 over **445** — Financial Planner’s **286 in 29 suites**
  untouched.
- **Still owed on this chain:** **Human Review (stage 6)** — manual, Sandro’s, over `6fa1406`,
  `9bb6a36` and whatever this lands. `/pm-update` (stage 8) correctly finds nothing here (D-207).

### 2026-08-25 → 26 — `SPEC-01` QA chain, stages 2–3: 39 findings applied, and two rejections that were reaching the caller as a lost store

- **The gap this closes.** `SPEC-01` was committed at `5b3a53c` on the build gate alone — `tsc`, 21
  linters, 90 tests, `cds build`. Chain stages 2–6 of §5 never ran, while the stage table above said
  **Done**. Sandro ruled the chain runs before `SPEC-02` starts. That drift is the argument for §5's
  own re-verification note: look for a stage's output, not its mention.
- **Code Quality (stage 2) — 39 consensus findings, all applied.** 3 high, 0 contested, 19 dropped,
  from an isolated-agent review with a reviewer-vs-adversary debate. Sandro ruled **all 39** and
  resurrected none of the dropped. Logged **D-232 … D-234**.
- **The two schema constraints were verified rather than trusted (D-232).** `@assert.unique` on
  `Initiative [workspace, name]` and `Milestone [initiative, storyId]` deployed into the live
  Postgres schema — the first **schema evolution** any Life OS module has run, which is R4's
  "confirm on first deploy" — and a probe then inserted duplicate pairs inside rolled-back
  transactions: both fired with **`23505`**. D-174's lesson is why the deploy log was not the
  evidence.
- **Test Quality (stage 3) — 32 findings after dedup, 5 folded, and _nothing challenged_.** Five
  reviewers (three lenses plus integration/mocks and functional-coverage), then one adversary per
  bucket: **0 contested, 0 dropped**, so all **27** live findings were written. The run was killed
  during Implement and its report died with it; the outcome was recovered from the workflow's
  `journal.jsonl`, and each of the third bucket's ten items was then confirmed present in the tree
  by the tests it prescribed. The suite went **90 → 137 tests in 17 suites**. Two authored tests
  failed against the code, and both failures were the code's:
  **(1)** a CAP handler rejection reaches the verb layer as **`code: 409` — the number** — with the
  message key as `message` and **no `status` field at all**, so the envelope's rejection detection
  (written earlier the same session, from the shape `baseFacade.isRejection` checks) never matched
  and every 409/400 surfaced as **503 `verb.connection.unavailable`**, which is the retryable code.
  A driver SQLSTATE (`"23505"`) is a _string_, and that is now the discriminator that keeps a
  constraint violation from reading as a status. **(2)** `verb.value.notInCodeList` was defined,
  had a message, and was **read by nothing** — the severity code list guarded only the advertised
  zod schema, so a verb called in-process reached the store and returned a driver error instead of
  the named 400 `SPEC-01` specifies.
- **Gate green at close:** `tsc` 0, **21 linters** 0, `npm test` 0 over **137 tests in 17 suites**,
  `cds build` 0. Root `npm test` 0 over **423** — Financial Planner's **286** untouched.
- **The shared lint suite lost its copy-pasted walker.** `collectFiles`, `SKIP_SEGMENTS`, the
  missing-root guard and the report-and-exit shape moved into
  `Standards (Technical + Linting)/scripts/lib/lintWalk.ts`; **16 of the 21 linters** now import it,
  five keep walkers that were never copies. Scan counts are identical everywhere except
  `lint:tracking-ids` in Financial Planner (**177 → 172**), which is exactly the drift being healed:
  three generated `srv/@cds-models/**/*.js` and two `app/**/*.gen.d.ts` that four linters skipped
  and one did not.
- **What the new tests measured that the findings had guessed wrong.** A store-constraint backstop
  is **not** a friendly rejection: the partial-update path that `checkInitiativeWrite` and
  `checkMilestoneWrite` skip lands on `@assert.unique` and surfaces as **500 with a raw
  `SQLITE_CONSTRAINT_UNIQUE` message that never names the offending value** — two findings had
  predicted a 400 naming it. The constraint holds the invariant, which is what D-232 bought; it does
  not carry a usable message, and that is now pinned by assertion rather than assumed.
- **Still owed on this chain:** Functional Test (stage 4) and Human Review (stage 6). UX Test (stage 5) skips —
  `SPEC-01` ships no UI. `/pm-update` correctly finds nothing here (D-207).

### 2026-08-16 — Build `SPEC-01 MCP Intent-Verb Layer`: the model, the service and the verbs, and six things the documents had wrong

- **Built `SPEC-01` — six deliverables, by hand in the main thread again (D-218).** `db/schema.cds`
  with **DM-001's 25 persisted entities** plus two read views; `srv/tracker-service.{cds,ts}` — one
  service, `TrackerService` at `/service/trackerSvcs` — with the `ProjectView` projection and its
  `after READ` handler; `mcp/server.ts` and **eleven verbs** under `mcp/verbs/`;
  `scripts/installMcpServer.mjs`; the two new dependencies; and the in-module assertion that
  `CDS_TYPESCRIPT` is set at test time, which `BP-001` §11 owed to this story. Logged **D-218 … D-230**.
- **All sixteen FUTs are covered at the tiers TST-001 §14.2 assigns** — 13 at the verb tier
  (integration entry point A) and **3 at the protocol tier**, one of which spawns the server as a real
  child process and parses every line of its stdout.
- **Gate green:** `tsc` 0, **21 linters** 0, `npm test` 0 over **90 tests in 16 suites**, `cds build` 0.
  Root `npm test` 0 over **376** — Financial Planner's **286 in 29 suites** untouched. Coverage:
  three per-layer bands added and all met; overall **97.36% statements, 95.30% branches**
  against floors of 85 and 80.
- **The first real deploy of a Life OS production model to Postgres ran clean (D-229).** 25 tables of
  this module's own into the schema `S-00` emptied, no `DROP` refusal, and the probe TST-001 §10 says
  no suite can run: an unseeded code list value **is** rejected with `23503`. R4 keeps its grade and
  its owner; what changed is that the mechanism under it is now measured.
- **Six findings, five of them measurements that contradicted a document.**
  **(1)** `sap.common.CodeList` would have deployed **12 tables and 12 views beyond the contract**,
  because its `name` is `localized` — the aspect is local instead (D-219). **(2)**
  `@cds.redirection.target` **does not work on the database entity** as D-174 recorded it: annotations
  propagate into every projection, so both candidates inherit it and the tie survives. It belongs on
  the service entity, and a second, unpredicted occurrence was found on `Tasks` (D-220). **(3)** Both
  drivers render a `DateTime` to **whole seconds on read**, so `Activity.occurredAt` becomes
  `Timestamp` — FUT-016's "distinct, strictly ordered timestamps" is otherwise unreachable — and a
  `DateTime` **rejects** a fractional-second value outright with `ASSERT_DATA_TYPE` (D-221). **(4)**
  `SPEC-01` FUT-011 and `SPEC-02` FUT-010 assert **different keys on the same rejection** while
  SPEC-02 states FUT-011 passes unchanged; the envelope gains `rule` so both Approved specs can be
  true (D-222). **(5)** **`mcp/` was invisible to the entire lint suite** — absent from the module's
  `eslint` invocation and from every shared linter's roots — and two of those linters would have
  crashed on a module lacking a scanned folder, which is D-36 unmet (D-225).
- **Five amendments applied in-session, nothing left owed** — `DM-001` §7.3, §8 and §11; `TS-001` §5,
  §6 and §12; `TST-001` §8 and §13.1; `BP-001` §10 and §14; and **`SPEC-01` itself**, a third
  re-approval carrying the envelope and the identity mechanism.

### 2026-08-16 — Build `S-00 Module Bootstrap`: the module's first code, and five things the documents had wrong

- **Built `S-00` — eight items, by hand in the main thread.** `.cdsrc.json`, a gitignored `.env`,
  `"password": ""` removed, the Postgres binding with SQLite moved to a `[test]` profile,
  `"start": "cds serve --port 4005"`, `Standards (Technical + Linting)/scripts/serveOneOrigin.mjs`,
  `jest.config.ts` + `test/setEnv.ts` + the `test` script, and **one script-tier test over the proxy —
  3 tests, green**. Logged **D-210 … D-217**. Gate green: `tsc` 0, 21 linters 0, `npm test` 0 over 3
  tests, `cds build` 0.
- **The human prerequisite was cleared in-session.** Sandro supplied the superuser credential and the
  `project_tracker` role was created, given ownership of its database and schema, and verified
  non-superuser (D-217). Its password lives only in the gitignored `.env`.
- **Five things measured wrong before they could mislead a later story.**
  1. **`npm start` bound :4004** — the other module's port. Bare `cds serve` takes CAP's default and
     nothing in this module set 4005, so `BP-001` §4 item 6 and `BP-001` §10's own contract row
     disagreed with each other (**D-214**).
  2. **A Jest coverage threshold over an empty folder is a hard error**, not a skip, so `TST-001`
     §13.1's four bands could not all land — and counting the test harness put global branch coverage
     at 66.66% against an 80% floor (**D-215**).
  3. **`lint:test-structure` did reject `test/setEnv.ts`**, as `TST-001` §12 anticipated. The carve-out
     it named is applied — four runner-lifecycle names, root of `test/` only (**D-212**).
  4. **`cds deploy` cannot run from `S-00` at all.** With no CDS model it loads `0 file(s)`, which CAP
     refuses as a maximally _narrow_ deploy (D-175). The credential was proven by what the command
     reached before refusing, and by a live `npm start` (**D-211**).
  5. **R1's spike schema was still in the database** — 9 tables, 10 views and a 7-entity `cds_model`
     snapshot, superuser-owned, which blocked the new role and would have been diffed against
     `DM-001`'s 25 entities on `SPEC-01`'s first deploy. Dropped on Sandro's ruling (**D-217**).
- **Also found: `npx tsc --noEmit` was red in this module before `S-00`** — `TS18003`, no inputs, since
  every folder in `tsconfig.json`'s `include` held only a `.gitkeep`. The gate `BP-001` §8.1 specifies
  had never been runnable here. `S-00`'s four test files turn it green.
- **`/build` could not drive this story and was not taught to (D-210).** `build.md` §1 resolves a
  FRICEW ID or a `SPRINT_BOARD.md` row, and `build-briefer` resolves a story to its spec; `S-00` is
  none of those. Editing either is a repo-wide tooling change with no story owning it, and both files
  are `SPEC-08`'s rewiring targets. **The question is open for `SPEC-01`**, which has a spec but still
  no board row.
- **Amendments applied in-session: five.** `BP-001` §4 items 6 and 8, §4.1 and §10; `TST-001` §3.2,
  §3.3 and §12; `TS-001` §7.2 and §11; this module's `CLAUDE.md` §Status, §Carve-outs and
  §Folder Structure; and `PLAN.md` §1, §3 and this entry.

### 2026-08-15 — Project Planning: a story that did not exist, and eight things assigned to it

- **Authored `/generate-build-plan` and its `build-plan-writer` agent, then ran the stage.** Wrote
  `design/BUILD_PLAN.md` (BP-001, **Approved**) and logged **D-198 … D-209**. The skill carries **20**
  fixed questions against the exemplar's seven numbered sections — **eleven of which appear in neither
  `BUILD_PLAN.md` nor its `PROJECT_MANAGEMENT.md` sibling**, and **three of the exemplar's seven do not
  transfer at all**: §3 is a verbatim `CLAUDE.md` draft (this module maintains its own), §4 is a
  Scaffold Prompt (Scaffold is now a stage with its own skill), and §6 is a 32-prompt playbook written
  before the repo had an agent fleet and a `/build` chain on disk. **The writer agent could not be
  invoked** — Claude Code resolves its agent registry at session start, so a newly-authored agent is
  not callable in the session that writes it, the **sixth** stage running to hit it. The document was
  written in the main thread against the same standard.
- **The measured surface was small; the useful one was a different list.** Grepping found **6 sentences
  deferring to this stage by name across 4 files → 4 distinct questions**. What actually shaped the
  stage was **17 occurrences of "the first build story" / "the first test story" across 6 files**,
  resolving to **eight distinct items** assigned by **three documents using two different referents** —
  one of which (D-160) names two FRICEW objects rather than a story. `S-00 Module Bootstrap` is what
  they resolve to (D-199), except the Postgres role, which is a **human prerequisite** because no story
  can own a change to a PostgreSQL installation outside the repo (D-200).
- **The finding of the session: `S-00` has to carry a test, and that is what makes D-186 coherent.**
  `TST-001` §3.3 measured `jest` with no tests exiting **1** and D-186 rules the `test` script lands
  **without** `--passWithNoTests` so an empty run is loud — so a bootstrap story adding the runner and
  no test hands `SPEC-01` a red gate on day one. `S-00` ships **one script-tier test over
  `serveOneOrigin.mjs`**, a real Node entry point `TS-001` §11 specifies exactly, inside that tier's
  stated ceiling (it starts its own two `node:http` origins and assumes no CAP server it did not
  start). **So `S-00` is the first build story and the first test story at once**, and D-186's pairing
  holds exactly rather than by exception.
- **A story is a spec, and the reason is mechanical (D-198).** `TST-001` §14.2 attributes all **180**
  FUTs **per spec and never per object**, and four specs carry FUTs that span their objects — `SPEC-08`
  FUT-001 and FUT-012 cover all three of `INT-002`, `INT-003` and `INT-005` at once. A per-object cut
  leaves roughly **60 FUTs with no owner** and re-runs D-194. Re-measured against the specs themselves
  rather than carried: **180 FUTs and 366 business rules**, per-spec figures agreeing with `TST-001`
  §14 exactly — **181 and 369** since `SPEC-02`'s 2026-11-02 amendment (D-239 … D-242), and **370** rules since D-244 added BR-37. A story's **ID is its spec's ID**, so `build-briefer` resolves one straight to a file.
- **The second finding: no repo-wide dependency change can land during this build at all (D-206).** The
  deferred docket collects **eight** raised-and-owed items, and **four share one unblocking event** —
  Financial Planner's W1-S3 closing — which D-13 puts **downstream of `PT-W3`**, since cutover precedes
  that module's `CNV-001`. R11's `@sap/cds-dk` pin, its `"start": "cds-serve"` defect, `@sapui5/types`
  resolving 1.150.0, and D-16's namespace rename all wait on the same thing. `S-00` therefore
  **inherits R11 knowingly** rather than settling it.
- **Three sprints, and no branch, merge or tag of their own (D-202).** Each wave in `BA-001` §10 is
  already a testable increment, so the boundary is earned. The git half is a consequence: measured this
  session, the repo carries tags **`v1.1`** and **`v1.2`**, so a `PT-W1` tag under `v{wave}.{sprint}`
  collides with Financial Planner's sequence, and a separate branch would have to be merged back across
  `.claude/` and `Financial Planner/CLAUDE.md` — the exact files `SPEC-08` and `SPEC-12` rewrite.
  Everything commits to `sprint/W1-S3`.
- **`BA-001` §10 was left where it is, cited rather than restated (D-201)**, with a reciprocal pointer
  added to §10 so neither document reads as the whole plan. Two orderings in two documents is a failure
  this repo has already had — `PLAN.md` §5 drifted three times and `BA-001` drifted against itself in
  eight sessions.
- **This module tracks its own build nowhere, and that is structural (D-207).** `CNV-002` loads exactly
  **one** Workspace, none of the eleven verbs creates a Workspace, and `FRM-002`'s carve-out rules out a
  hierarchy maintenance form — so there is no path to a second Workspace in slice 1. Financial Planner's
  board is that module's and `SPEC-12` deletes it; a new markdown board is the defect this module exists
  to fix. `PLAN.md` §8 is the record. **Cost stated: no dogfooding in slice 1.** One consequence worth
  knowing at Build — chain stage 8, `/pm-update`, is Required and Financial-Planner-scoped, so on a
  Project Tracker story it correctly finds nothing to reconcile.
- **No risk assigned, but three became schedulable for the first time (D-209).** `research/README.md`
  §5's live rows and §7's routing table were read rather than assumed, and **§7 had no Project Planning
  row** — the **sixth** occurrence of the defect D-135 named, and the third time the consuming stage
  fixed its own. **R4** and **R7** → `SPEC-11` FUT-007, sprint `PT-W3`; **R10** → `SPEC-12` FUT-012,
  same sprint. **No owner changes** — D-121 and D-119 stand; what changes is that R7's "before
  `CNV-005` runs" deadline is now guaranteed by the sprint order rather than asserted. **R11 is docketed
  rather than scheduled.**
- **`TST-001` §17.2's linter candidate is answered rather than passed on (D-208).** No new shared
  linter — that is a Standards change with no story owning it, D-22 one level up — and the
  `setupFiles` lever gets an in-module guard in `SPEC-01`'s definition of done instead, `SPEC-01` being
  the earliest story with a `.ts` implementation for the harness to load.
- **Amendments — five, all applied in-session.** `PLAN.md` (§1, §3, §8, §9), `research/README.md` §7,
  `Project Tracker/CLAUDE.md` §Status (the two "first story" phrases now name `S-00`),
  `BUSINESS_ARCHITECTURE.md` §10 with its change history (v1.14 → **v1.15**), and `TEST_STRATEGY.md`
  §17.2 with its change history (v1.0 → **v1.1**). **Nothing raised and owed** — the six
  previously-owed items are on the docket rather than newly raised.
- **The approval gate held a fourth time (Step 0).** `TST-001` was **Approved** when this stage opened.
  Four consecutive stages have now not had to ask, after three in a row that did. D-169's reorder has
  four data points.

### 2026-08-15 — Test Strategy: the harness can do the thing every document says it cannot

- **Authored `/generate-test-strategy` and its `test-strategy-writer` agent, then ran the stage.** Wrote
  `design/TEST_STRATEGY.md` (TST-001, **Approved**) and logged **D-186 … D-197**. The skill carries **21**
  fixed questions against the exemplar's thirteen sections — **nine of which the exemplar never faced**:
  harness loading, a non-HTTP transport, the assertable surface, the test profile's blind spot, the FUT
  coverage contract, enforcement, amendments, risks and open items — **plus two it does have and got
  wrong about its own repo**. The document ID is **`TST-001`, not `TS-002`**, because `TS-001` is this
  module's Tech Stack. **The writer agent could not be invoked** — Claude Code resolves its agent
  registry at session start, so a newly-authored agent is not callable in the session that writes it,
  the **fifth** stage running to hit it. The document was written in the main thread against the same
  standard.
- **The finding of the session: `cds.test` CAN load a TypeScript service implementation, and the
  exemplar's suites say in a comment that it cannot (D-187).** D-180 handed the question here by name
  and left it open. Executed in a scratch CAP 9.8.4 project outside every module, deleted after the
  run — same tree, one variable. **Without the lever:** an action returned **501 `has no handler`**, CAP's
  boot log named the generic `app-service.js` fallback, the `after READ` mutation was absent, and the
  `.ts` file was not instrumented — but the sharp one is that the **`before CREATE` cross-field guard
  simply never registered and the invalid row was written**. **With one `setupFiles` entry setting
  `CDS_TYPESCRIPT`:** **4 of 4 green**, `impl: 'srv/probe-service.ts'` in the boot log, **409 carrying its
  named key**, and `--coverage` reporting **100%** on the implementation. The cause is one line —
  `factory.js:46`'s extension list is a **module-load-time constant**, which is why `setupFiles` works
  and a `beforeAll` cannot. **No `tsx` loader is needed under Jest**; ts-jest already transforms the file
  CAP `require`s, and `moduleNameMapper` resolves the `./types.js` specifier `module: Node16` produces.
- **The consequence is larger than the fix. Omitting the lever is a _silent pass_, not an error** — a
  suite asserting CAP's generic behaviour would be **green**, which is exactly what the shared standards
  forbid a test from doing. So the lever lives in `jest.config.ts` where one reviewer can see it, and a
  per-spec line — which also works — is forbidden. Every `before`/`on`/`after` handler is now reachable
  from the integration tier, including the three cross-field constraints D-171 pushed into handlers, and
  integration tests **count toward coverage**, which is a change in kind from the exemplar rather than in
  degree.
- **A second measurement answered the module's whole write path (D-189).** A verb-shaped async
  function — `cds.connect.to(name)` then `srv.tx({ user }, tx => tx.run(…))` — reached the real handlers
  inside a `cds.test`-booted suite with **no transport, no port and no MCP SDK**, on both paths: the
  happy path wrote and a handler rejection came back through the verb's own envelope with its named key.
  That is SPEC-01 BR-06 and BR-07's own mechanism. So the eleven verbs test as functions, and only
  **four** FUTs genuinely need a client — the tool list, the stdout guard, the `zod` boundary and the
  amended `plan_sprint` schema — which get a thin **protocol** tier.
- **All 180 Functional Unit Tests were classified, and the classification is the deliverable (D-194).**
  Measured: **180 FUTs across 366 business rules** (16, 18, 12, 16, 14, 15, 18, 12, 13, 16, 15, 15) —
  **181 across 369** since `SPEC-02`'s 2026-11-02 amendment added FUT-019 (Verb (A)), and **370** rules since D-244 added BR-37. FUT-019 also puts
  verb (60) one ahead of script (59) and makes the OData share 41 of 181. The
  rule is that **a FUT is written at the outermost tier that can observe it, once**, and unit tests are
  driven by the 366 business rules rather than by the FUTs. Destinations: **59 script, 59 verb, 41 OData,
  10 browser, 7 one-time, 4 protocol.** Two things fall out that no summary would have predicted. **The
  largest single destination is the script tier and the exemplar has no such tier at all** — `INT-004`,
  `INT-006`, `INT-007` and `CNV-005` are Node entry points, a hook and a linter, none reachable from an
  OData request, so an inherited three-tier shape would have left a third of the module's specified
  behaviour with nowhere to go. And **only 41 of 180 are OData integration tests**, so the exemplar's
  "one file per CDS service" shape covers under a quarter of the outcome surface.
- **The exemplar's coverage section is wrong about its own repo, in three ways (D-193).** Read on disk
  against `Financial Planner/jest.config.ts`: its §8.3 block writes `'./srv/modules/**/Validator.ts'`
  where the config has `*Validator.ts` — so the documented glob matches **no file**; it pins
  `'./srv/util/**/*.ts'` at 100/100 and **`srv/util/` does not exist in that repo** (the three utilities
  live in `srv/modules/shared/` and are pinned individually); and it carries **no Services entry** though
  its own §8.1 table promises 90/85 and the real config has it. The **third** design document this
  Design phase has found wrong about its own repo, after the exemplar's Theme (D-156) and its Data
  Model. **Raised, not fixed** — another module's design document, a `/refresh-docs` sweep.
- **The stage's own linter claim was false as inherited, and checking it was the fix (§17).** The
  handoff carried "this stage has no linter". Measured: **three** shared test linters are already wired
  into this module's 21-script `lint` block and pass over the empty tree — `lint:test-structure`
  (verified live: "Scanning 0 test file(s)", exit 0), `lint:test-data` and `lint:test-cql` — which is
  D-36's missing-folder rule holding. What is enforced by **nothing** is named instead: the `setupFiles`
  lever, the coverage-to-folder mapping, the tier boundaries and the FUT contract. **No new linter is
  proposed** — that would be a Standards change with no story owning it, which is D-22 one level up.
- **`test/` stays empty and no `test` script is added (D-186)**, and the reason is measured rather than
  asserted: `jest` with no tests exits **1**, `jest --passWithNoTests` exits **0**. So a script today is
  genuinely safe with the flag — and what it buys is a green gate over zero tests, the same meaningless
  green `CLAUDE.md` §Status already warns about for `cds build`. D-176's exception does not reach it: a
  `.gitignore` line removes a hazard the ruling created, a `test` script creates a signal.
- **No risk is assigned to this stage, and the check was the deliverable (D-197).** `research/README.md`
  §5's live rows and §7's routing table were read rather than assumed — and **§7 had no Test Strategy
  row at all**, the **fifth** occurrence of the defect D-135 named and the second time the consuming
  stage fixed its own. R4 and R7 stay with `INT-007`'s build (D-121), R10 with `CNV-005`, R11 with
  whoever next raises the CAP pin. **R7's settling drill gains a tier and a home** — SPEC-11 FUT-007 is
  classified `script` and placed in `test/script/` — **without changing owner**. R11 is named because a
  harness that shells out to `cds` inherits an unpinned global 9.7.2, and is deliberately not settled.
- **Amendments — six, five applied in-session.** `Financial Planner/CLAUDE.md` §Test Rules loses
  "cross-field `@assert`" from the annotations a test should assert as contract — **it does not exist at
  the pinned runtime** (D-171), so it is a test of nothing. That file's **CDS bullet was corrected at the
  Data Model stage and this second occurrence in the same file was missed**, which is the argument for
  grepping a file rather than fixing the hit you found. Plus three `Project Tracker/CLAUDE.md` sections
  (the loader ruling, the `test`-script line, the `test/` tree line) and `research/README.md` §7. **One
  raised and owed:** the exemplar's `TEST_STRATEGY.md` §8.3/§3.3. One thing flagged rather than fixed —
  `CLAUDE.md`:27 still says "Twenty linters run" against a measured **21**, which is already on the
  `/refresh-docs` list.
- **The approval gate held a third time (Step 0).** `TS-001` was **Approved** when this stage opened.
  Three consecutive stages have now not had to ask, after three in a row that did. D-169's reorder has
  three data points.

### 2026-08-15 — Tech Stack: the proxy works, and `npm start` does not

- **Authored `/generate-tech-stack` and its `tech-stack-writer` agent, then ran the stage.** Wrote
  `design/TECH_STACK.md` (TS-001, **Approved**) and logged **D-176 … D-185**. The skill carries **18**
  fixed questions against the exemplar's ten sections — **eight of which the exemplar never faced**:
  process topology, implementation loading, the database credential, runtime flags, profiles and run
  modes, the origin, risks assigned to the stage, and open items. Every one of those eight exists
  because something the exemplar could take for granted — one process, one origin, one runtime copy, a
  database it never actually reached — stopped being true. **The writer agent could not be invoked**:
  Claude Code resolves its agent registry at session start, so a newly-authored agent is not callable
  in the session that writes it — the **fourth** stage running to hit this. The document was written
  in the main thread against the same standard.
- **The surface was measured rather than inherited.** The handoff's list was a summary; grepping the
  module found **5 distinct questions deferred here by name across 14 files**. Everything else in this
  document is the stage's own standing surface, not something handed down — and saying which is which
  is the first thing the stage owes.
- **D-141's reverse proxy is EXECUTED and CLOSED (D-184).** D-140 recorded in terms that the spike
  "did not test the reverse-proxy option at all". It has now been tested: a **31-line zero-dependency**
  `node:http` proxy on :4000 fronting two CAP 9.8.4 servers, driven in a real browser. **The `$batch`
  POST that D-140 measured being rejected on its `X-CSRF-Token` preflight returned 200**, and an
  **OData write** succeeded and read back — the credentialed-write case D-82 widened R9 to cover and
  the IA spike left unproven. **Zero CORS headers, zero `OPTIONS` preflights, no manifest change,
  `cds.fiori.routes` untouched**, repeated under `NODE_ENV=production` and under `cds watch`. The
  finding is that the cheap option is the complete one: multi-origin needs three coordinated
  hand-maintained changes across two modules; one origin needs none. Residual stated: the proxy has no
  `upgrade` handler, measured harmless today because `cds watch` 9.8.4 injects no livereload snippet
  and its livereload server listens separately on :35729.
- **`npm start` cannot load a TypeScript service implementation, in either module (D-180).** Measured
  on one scratch tree with two entry points: `npx cds serve` resolved `srv/probe-service.ts` and
  answered **200**; `npx cds-serve` resolved the generic `app-service.js` fallback and answered **501
  `Service "X" has no handler`** — D-33's option-B failure mode exactly. The cause is in the installed
  source: `@sap/cds-dk@9.7.2`'s `_prepareTsIfNeeded` (`bin/cds.js`) loads `tsx/cjs` **and** sets
  `CDS_TYPESCRIPT` whenever the command is `serve` and a `tsconfig.json` sits at `cds.root` — so the
  CLI supplies **both** of D-33's levers, and `cds-serve` is `@sap/cds`'s own bin and passes through
  none of it. **`Financial Planner/package.json` declares `"start": "cds-serve"` over four `.ts`
  services**; it has evidently never bitten because that module is developed under `cds watch`, which
  is exactly why it would surface at the worst moment. **Raised, not fixed — Sandro's call.**
- **Three inherited rulings were corrected by measurement rather than confirmed.** D-173 said the
  `assert_integrity` flag "belongs in this module's `package.json` `cds` block" — measured,
  `Financial Planner/.cdsrc.json:5-6` **already carries it**, so the house had a location and D-173
  guessed a different one (D-182); the compiler's validator also lowercases both sides, so the casing
  is not load-bearing. **CAP reads `.env` only under the development profile**
  (`cds-env.js:211-216`), so "put the password in `.env`" works in the dev loop and silently does
  nothing in production (D-181). And **RSH-002 §3's "`@sap/cds` is not hoisted" is false today** —
  one copy at the root, none under either module, which is what D-34 produced.
- **R11 is minted (D-185).** The `cds` command is a globally-installed, unpinned `@sap/cds-dk@9.7.2`
  that appears in **no file in this repository** and is a patch line behind the pinned
  `@sap/cds@9.8.4`. `cap-multi-module-backend.md` §5 flagged it as a fact "needing a home regardless"
  and no risk row ever carried it. D-180 makes `npm start` depend on it, so it now has an owner —
  whoever next raises the CAP pin, since adding `cds-dk` to the root is the same change and D-34
  requires it be made with the suite green either side.
- **Two forks were ruled toward safety over convenience.** The Postgres credential gets a **dedicated
  non-superuser role**, not the `postgres` superuser, because an agent-driven write path
  authenticating as superuser reaches `financial_planner` and undoes D-29's separation (D-181). And
  **the dev loop moves to Postgres**: a `cds watch` against `:memory:` discards the board on every
  restart, which is the exact property the module exists to supply (D-183). SQLite survives as the
  test profile, with its blind spot named for Test Strategy.
- **The stage shipped one line of non-document change (D-176).** `Project Tracker/.gitignore` did not
  list `.env` — unlike Financial Planner's — so ruling that the password lives there would have
  created the hazard the ruling removes. Everything else it configures is specified and left to the
  first build story, on D-160's reasoning.
- **The approval gate held again (Step 0).** `DM-001` was **Approved** when this stage opened — the
  second consecutive stage that did not have to ask, after three in a row that did. D-169's reorder
  now has two data points rather than one.

### 2026-08-15 — Data Model: a register with no path to its own scope, and four annotations that do not exist

- **R1 EXECUTED AND CLOSED, later the same day — Sandro supplied the Postgres credential and D-168's
  re-owning was withdrawn (D-170).** A model mirroring `DM-001`'s actual shapes — a `CodeList`,
  `cuid` + `managed` entities, an association chain, compositions, a read-only projection and a
  service with `before` / `on` / `after` handlers — was deployed with `cds deploy` to a real
  `project_tracker` database on **PostgreSQL 17.6** via `@cap-js/postgres` and driven by a 20-check
  suite. **20 of 20 pass.** `cds.app === undefined` holds, all three handler phases fire, a handler
  rejection returns **409 with its named key**, `managed` and `cuid` stamp correctly, a transaction
  rollback leaves no ghost row, **D-163's collections traverse as navigation properties** and
  **D-164's sort-key `ORDER BY` is accepted**. **This is the first CDS model either Life OS module has
  ever deployed to Postgres.** Grade `Inferred` → **`Verified`**; **`SPEC-01` … `SPEC-09`, `SPEC-11`
  and `SPEC-12` are no longer provisional**. The scratch project was deleted after the run.
- **The verdict R1 could have moved did not move — but four constraint mechanisms did, and that is the
  argument for executing a risk rather than reasoning about it.** All four are the same class: an
  annotation this stage had assumed, which the pinned runtime does not have.
  - **Cross-field `@assert: (expr)` does not exist (D-171).** `@assert.constraint` has **zero**
    occurrences in `cds-compiler` 9.8.4, and the annotation written exactly as the shared standards
    describe fired nothing: an Initiative went `Complete` with `mergeCommit` and `tag` both **null**,
    and an orphan Defect with neither link was **accepted**. Three `DM-001` §9 constraints become
    handlers. **This corrects a shared standard** — `Financial Planner/CLAUDE.md`'s CDS bullet listed
    it, so a build persona following it would ship a constraint that silently never fires. Fixed
    in-session on the `ux-tester.md` precedent (D-156): a live agent instruction, not documentation.
  - **`@mandatory` emits `ASSERT_MANDATORY`, and `@assert.unique` is entity-level with no CAP key
    (D-172).** The field-level form fired nothing — **two Workspaces with slug `financial-planner`
    were written** before a row count caught it. There is **no `ASSERT_UNIQUE`**: the annotation
    compiles to a DB unique index, so D-46's verbatim message is Postgres's rather than CAP's.
    `SPEC-06` §2 amendment 3 named the wrong key and is corrected; its ruling is unchanged.
  - **`assert_integrity` defaults to `false`, which would have made D-166 vacuous (D-173).** An
    insert naming an unseeded code list value was **accepted silently**. The literal `true` is
    rejected at compile time — CAP wants `'DB'` or `'RT'`. With `'DB'`, Postgres rejects it with
    `23503`. Without the flag, D-166's stated cost is not merely unenforced, it is imaginary.
  - **A projected entity needs `@cds.redirection.target` (D-174).** A service exposing both
    `Workspace` and `ProjectView` — a projection **on** `Workspace` — **fails to compile**, four
    errors, because CAP cannot choose a redirection target for `Defect:workspace` and
    `Initiative:workspace`. Part of the price of D-163's construct choice, and cheap.
- **R4's mechanism was reproduced twice in passing, and handed on rather than owned (D-175).** A
  second `cds.deploy` from a **narrower** model tried to `DROP cds.outbox.Messages` and aborted —
  R4's mechanism seen **within one project**, since the `cds_model` snapshot is per database. And
  `cds deploy` **cannot add a `not null` column to a populated table**. Both bind `CNV-002` /
  `CNV-003` ordering, and both argue for `@mandatory` over a bare `not null` on anything added after
  the load. R4's own drill stays with `INT-007` (D-121).
- **The credential is not committed.** Both modules still declare `"password": ""`; the working
  password was supplied through the environment for the run. **Where the secret should live — a
  gitignored `.env`, a non-superuser role, or `pg_service.conf` — is the Tech Stack stage's ruling**,
  alongside the connection configuration it already owns.
- **Authored `/generate-data-model` and its `data-model-writer` agent, then ran the stage.** Wrote
  `design/DATA_MODEL.md` (DM-001, **Draft**) and logged **D-160 … D-169**. The skill carries **16**
  fixed questions against the exemplar's ten sections — **eight of which the exemplar never faced**:
  the deliverable boundary, code lists, constraints-as-annotation-or-handler, drafts, sort keys, the
  read projection, managed-versus-domain time, and risks assigned to the stage. **The writer agent
  could not be invoked** — Claude Code resolves its agent registry at session start, so a
  newly-authored agent is not callable in the session that writes it, the third stage running to hit
  it. The document was written in the main thread against the same standard.
- **`TH-001` was approved first (Step 0), and D-159's fix did not work — which is the finding
  (D-169).** `IA-001`, then `DS-001`, now `TH-001`: **three stages running** have opened on an
  unapproved predecessor. D-159 added an approval gate to four skills and left it at step 6 of an
  eight-step Phase 6. Position is what carries, so in `/generate-data-model` the gate is **step 0** of
  Phase 6 and Step 0 says a fourth occurrence is itself a finding. **Not retrofitted to the other four
  skills** — raised, not done.
- **The stage ships the document and no CDS file (D-160).** `db/` stays empty until Build. No Test
  Strategy, no Build Plan and deliberately no `test` script exist, so a schema written here would be
  code no test, gate or story covers — D-22 one level up. The exemplar is the precedent rather than
  the counter-example: its `DATA_MODEL.md` is dated 2026-02-13 and its nine `db/` folders were written
  during Build. `Project Tracker/CLAUDE.md` said `db/` is filled by "the Data Model stage"; that was an
  expectation written at Scaffold, not a decision, and it is corrected rather than left to contradict
  the ruling.
- **OI-05 resolved — the module's last open item (D-161).** Methodology is **structurally generic,
  functionally singular**: `Methodology` composes `MethodologyStep`, so a second methodology is a data
  insert rather than a schema change, and **nothing anywhere selects between methodologies**. The fork
  was narrower than OI-05's wording, because `SPEC-02` §2 and `SPEC-11` §2 had already foreclosed the
  hardcoded direction. Leaving the steps free-standing would have left `Methodology` a one-row table
  with **zero inbound references**; adding `Milestone.methodology` now would build a selector no
  fixture can exercise. Cost stated: step codes are **globally unique across methodologies**, because
  `MethodologyStep.code` is the sole key and the verbs address a step by code alone.
- **The finding of the session: two of the three registers had no navigable path from a Workspace
  (D-163).** `DS-001` §5.3 required `project_view`'s collections to be navigation properties and D-145
  deliberately named no CAP construct. Standing one up found the gap: a `Defect` links to a Milestone
  **or** an Initiative, so "every Defect in this Workspace" is a **union** that one association `on`
  condition cannot express — and a Workspace-targeted `Decision` has no path through Initiative or
  Milestone at all. So `Defect`, `Decision`, `Activity` and `TestRun` each gain a **mandatory
  `workspace` association**, and `ProjectView` is a read-only projection on `Workspace` rather than a
  CDS view (which flattens) or a function (which D-145 rules out). **No verb signature changes** —
  every write verb already resolves a workspace — so D-37 §11.1's trigger does not fire.
- **A derivation with two answers, settled (D-162).** `SPEC-02` BR-17's clauses are ordered "Backlog
  when no Task has started" first and D-64 reasons from the last clause; over an **empty** Task set
  both are vacuously true, so the rule was never a total function. D-88 found it, measured it live on
  **eleven of twelve** Milestones, and raised it here. Ruling: **`Done`**, and by construction rather
  than by luck — a Milestone is chainless **iff** it was created Done, since ENH-001 fires only on
  creation with status Backlog, a Backlog Milestone materialises at least **eight** Tasks in the same
  transaction, and no verb deletes a Task (D-50). **Nothing on screen changes**: four Approved specs
  say they deliberately do not read this value, and none reads it. Amends an Approved spec anyway,
  because a derivation with two answers is not a derivation.
- **A flagged divergence that did not exist (D-165).** `SPEC-05` §2 amendment 6 handed this stage "two
  code-list casing conventions" to settle once — `checkpoint` and `migration` lowercase against
  camelCase for the rest. **A one-word camelCase identifier _is_ lowercase**, so all sixteen
  `ActivityKind` codes are camelCase and two are single words. The real rule is that **a `code` is the
  literal an Approved spec already froze** (`Interface` by SPEC-01 FUT-014, the severities by SPEC-03
  BR-20's seed, the step kinds by SPEC-02 §3.1). The genuine exception is **three** lists —
  `MilestoneStatus`, `SubtaskStatus`, `TaskStatus` — whose spec text is a **display phrase containing
  a space** rather than an identifier; those take camelCase codes and keep the phrase in `name`.
- **`SPEC-02`'s actor rule was already false against an Approved spec (D-166).** §2 amendment 6 states
  "anything that is not `sandro` is an agent"; `SPEC-09` §2 amendment 4 adds **`test-report`** and says
  in terms that it is **not an agent**. So `Actor` becomes a code list of eight identities each
  carrying a `kind` ∈ {human, agent, system}, and BR-23 becomes referential integrity plus a lookup.
  Cost stated: an unseeded actor is rejected at insert.
- **R1 executed as far as it goes, and the register was wrong about why (D-168).** Measured: a
  Postgres server **is** listening on 5432; `pg_hba.conf` is `scram-sha-256` on **every** line with no
  `trust` entry; and **no credential exists anywhere reachable**. `research/README.md` §5 and D-39 both
  say the declared `"password": ""` is something "SCRAM rejects" — **it is not**. An empty string is
  falsy, so the driver treats it as absent and throws `SASL: … client password must be a string`
  **before the handshake begins**; the server never sees an authentication attempt. Only a non-empty
  wrong password reaches it and returns `28P01`. Both end in "no connection" and they point at
  different fixes. **Grade stays `Inferred`; re-owned to Tech Stack**, deadline before `INT-001`.
  Nothing in DM-001 is designed around R1 holding — `failures` and `payload` are `LargeString` rather
  than a CDS `array of` so they map identically on both engines.
- **The sort key is an annotation, not an attribute or a convention (D-164).** `SPEC-11` declares no
  new attribute, and a hardcoded table inside the exporter would drift silently with no linter to
  catch it. `INT-007` already reads the CSN to filter draft shadows (BR-06), so `@lifeos.sortKey` costs
  it nothing. `Defect` deliberately gets **no** domain timestamp — nothing orders or renders a Defect
  by date, so a `loggedAt` on D-72's precedent would be an attribute nothing tests.
- **Reviewing the produced document caught four defects** — the fifteenth session running, and all four
  were mine, since no writer agent ran. One count that contradicted its own table ("the seven domain
  vocabularies" over **nine** PascalCase lists). One count restated wrongly in an amendment row (nine
  frozen literals against a measured **eight** plus one minted here). Three code lists given `code`
  values containing a **space** — `Not Started`, `In Progress` — which is a poor primary key, a poor CSV
  value and a poor URL segment, and which the code/name split I had already declared should have
  caught. And one amendment row inserted **out of sequence** in `SPEC-01` §2, between amendments 3 and 4.
- **Corrections applied in-session — seven amendments.** `SPEC-02` BR-17 and §2 am. 6; `SPEC-01` §2
  (new am. 5) and `SPEC-03` §2 (new am. 15), both **Approved**, both re-approvals; `SPEC-05` §2 am. 6
  discharged; `research/README.md` §5's R1 row and D-39's finding sentence; `PSV-001` §8's OI-05 row
  and this module's `CLAUDE.md` (the `db/` line, the stale `design/` listing, and R1's owner).
- **The risk register was checked rather than assumed.** `research/README.md` §7 routes **Data Model →
  RSH-002** and D-39 assigns **R1** here by name; no other §5 row names this stage. R4 and R7 belong to
  `INT-007`'s build (D-121), R10 to `CNV-005` (D-119), and R9 is closed (D-140) and not re-opened.
  **No risk is created here.**

### 2026-08-06 — Theme: a document wrong about its own repo, and a contrast failure that turned out unreachable

- **Authored `/generate-theme` and its `theme-writer` agent, then ran the stage.** Wrote
  `design/THEME.md` (TH-001, **Draft**) and logged **D-153 … D-159**. The skill carries **15** fixed
  questions against the exemplar's nine sections — **five of which the exemplar never faced**: theme
  ownership, semantic token resolution, contrast verification, the shared-shell boundary, and risks
  assigned to the stage. Every one produced a decision. **The pattern is now the house standard for
  stages 9–12 (D-158)** rather than re-decided per stage. **The writer agent could not be invoked** —
  Claude Code resolves its agent registry at session start, so a newly-authored agent is not callable
  in the session that writes it, the same finding as the Design System session. The document was
  written in the main thread against the same standard.
- **`DS-001` was approved first (Step 0), and the pattern behind that was fixed rather than repeated
  (D-159).** It had never been approved and the Design System session ended without asking — the
  **second** stage running to do so, after `IA-001`. All four `/generate-*` skills now carry an
  explicit **approval gate** ("do not report the stage closed without an answer") and a **Step 0**
  that reads the predecessor's status. The encoding check went into the same Phase 6 in each.
- **The ruling: this module inherits Financial Planner's theme wholesale and writes no CSS (D-153)** —
  the question `DS-001` §13.1 handed this stage by name. `:root` custom properties are **global by
  construction**, so an independent palette is the collision D-152 named rather than an alternative to
  it. The scoped-override option failed on two measured facts: scoped selectors **cannot reach the
  ShellBar or side nav**, and the shell **reclaims the last position in `<head>` on every rendering**.
  The decisive positive fact: **none of the five Horizon semantic properties is overridden** by the
  inherited CSS — 0 hits across 187 lines — so this module already renders stock Horizon semantics.
- **The finding of the session: the exemplar's Theme is wrong about its own repo (D-156).**
  `Financial Planner/design/THEME.md` §6.3 and its D-312 both describe a `<link rel="stylesheet">` in
  `index.html` after the bootstrap. **There is none** — `app/index.html` carries exactly one
  `rel="stylesheet"` element (the DM Sans font) and zero references to `theme-overrides`. The sheet is
  injected by `app/shell/Component.ts:20` via `includeStylesheet` and re-appended to `<head>` by
  `:27-32`. That is what made D-153 cheap: the rejected option depended on a cascade position the
  shell actively takes back.
- **The exemplar's numbers drifted five ways, which became the argument for a ruling (D-154).**
  Measured: **44** custom properties in the file against **30** claimed in its Summary/D-317 and **35**
  listed in its §7.1; **12** targeted-selector blocks against "~5", **6** and **8** in three places;
  `--sapGroup_ContentBackground` documented as an override and **absent from the file**;
  `--sapFontFamily` filed under "Not Overridden" while overridden at `:34`; and **six "Horizon
  Default" values disagreeing with the runtime** despite a §7.3 claim they were CDN-verified. None
  changes a rendered pixel. **So TH-001 restates no default table** — it names the token, the measured
  value, and the method to reproduce it.
- **A contrast failure found, then measured out of existence — and the measurement is the point
  (D-155).** On the `#F0EDEA` page canvas, Warning is **4.44:1** and `sap.m.Link` **4.27:1**, both
  below AA at `ObjectStatus`'s measured 14px. Resolving the container chain reversed it: the dynamic
  header, lists, tables, tiles, `Panel` and `Card` are **all `#FFFFFF`**, where all seven pairings
  pass. **`ObjectPageSubSection` carries no background rule of its own**, so it is the one exposed
  surface — hence a rule rather than a tick: no semantic `ObjectStatus` or `Link` bare on the canvas.
  One exemplar figure corrected in passing: Deep Gold on white is **4.98:1**, not the "~5.6:1" its
  §3.4 states.
- **This Theme amends `DS-001` in nothing, and that is a stated "none" (D-157)** — the first time a
  downstream stage in this module has consumed an upstream document without correcting it. The
  exemplar's Theme amended its own Design System retroactively because that document never
  anticipated a Theme stage; `DS-001` §13 did.
- **Reviewing the produced document caught six defects** — the fourteenth session running, and all six
  were mine, since no writer agent ran. Two count contradictions (a font-selector list described as
  **12** in one place and **13** in another; "the four Horizon defaults" over a five-row table). Two
  wrong citations (`DS-001` §8.4 **§1** for a control that is in §8.4 **§2**; an unqualified
  `design/DESIGN_SYSTEM.md:17` that is Financial Planner's). One overclaim in the footer — "the first
  UI story implements nothing from this document" is false, since §5.3's state values and §9.3's
  placement rule both bind it. And one inferred-as-measured: `Required` "takes no icon", which
  `DS-001` §10 states by **having no row**, not by saying so.
- **Corrections applied in-session.** `.claude/agents/ux-tester.md:21-23` told the UX agent Financial
  Planner's theme is Warm Charcoal `#3D3A38`; that module's own D-317 superseded it with Obsidian
  `#2A2725` and Amber `#C8973E`. **A live rubric, so it was fixed** rather than raised. Two
  documentation items were **raised and left owed** on Sandro's call — the exemplar's §6.3/D-312 load
  mechanism, and `Financial Planner/design/DESIGN_SYSTEM.md:17` and `:29`, which still name the
  superseded brand. Both belong to a `/refresh-docs` sweep of that module.
- **No risk is assigned to this stage, and that was checked rather than assumed** —
  `research/README.md:148` routes IA / Design System / Theme → RSH-003, whose only live risk was R9,
  executed and closed at D-140. **None is created here either**: the unbuilt scoped-override mechanism
  is graded `Inferred` and D-153 removes the need for it.

### 2026-08-06 — Design System: a read path that was never named, and an FPM app that proved drafts optional

- **Authored `/generate-design-system` and its `design-system-writer` agent, then ran the stage** over
  the six UI-bearing objects. Wrote `design/DESIGN_SYSTEM.md` (DS-001, **Draft**) and logged
  **D-144 … D-152**. The skill follows the `generate-information-architecture` pattern — **thirteen
  fixed questions, a section list derived from the surface, and a stated "none" over a dropped
  heading** — which is now the house shape for every remaining `/generate-*` skill. **The writer agent
  could not be invoked**: Claude Code resolves its agent registry at session start, so a
  newly-authored agent is not callable in the session that writes it. The document was written in the
  main thread against the same standard; the agent is in place for stage 8.
- **`IA-001` was approved first (Step 0 of the stage).** It had never been approved and the IA session
  ended without asking, which was the one thing it left owed.
- **Build technology is `Fiori Elements FPM` for all six objects, with draft enablement OFF (D-144)** —
  Sandro's call, against a freestyle recommendation, and **the measurement vindicated it**. The
  recommendation rested on FPM forcing drafts, which is **false**: `connection-manager` is the only
  `sap.fe.core.fpm` target among the 4 app manifests under `Financial Planner/app/*/webapp/` (2 are
  `sap.fe.templates`, 1 freestyle), and it binds `contextPath: "/ProviderConnections"` — a plain
  projection with **no `@odata.draft.enabled`** (`srv/admin/entities.cds:73`), while 17 other
  entities in that module are draft-enabled and none of them is the FPM app's. So FPM's macros and
  field machinery arrive without rebuilding D-05's escape hatch, and **D-138's second constraint
  dissolves rather than being inherited**. Drafts OFF closes `SPEC-11` BR-06's open clause — and
  **corrects D-138's own consequence wording**, which said BR-06 goes vacuous "only if stage 7 rules
  freestyle". It is vacuous because drafts are off, which FPM permits; the FE-versus-freestyle axis
  was never the one that decided it.
- **The finding of the session: three Approved specs described a read path that cannot exist (D-145).**
  `SPEC-01` §3.1 gives INT-001 transport "MCP **stdio** … **no HTTP server, no listening socket**",
  and `SPEC-04` BR-32, `SPEC-05` BR-30 and `SPEC-07` BR-01 each say their Report "renders from a
  single `project_view` call" citing `SPEC-01` BR-22. **A browser cannot call an MCP stdio server.**
  The write path had been named twice over (D-82's "UI5 surface issuing OData writes"; D-79's
  create-handler on `Initiative` and `Milestone`) and **the read path nowhere in twelve specs**. It
  surfaced only because FPM needs a `contextPath` and asking what it binds to exposed the hole — the
  freestyle branch would have shipped without asking. Ruling: the same composed-payload implementation
  is **additionally exposed as a read-only OData projection**; one implementation, two transports;
  D-05 stands because the projection is read-only. **`SPEC-01`'s twelfth amendment, and its first
  since approval — a re-approval, exactly the cost D-136 priced in.**
- **Three further rulings worth naming.** **Theme and density are inherited, not chosen (D-146)** —
  `app/index.html:17` sets the theme attribute and `:45` the `sapUiSizeCompact` body class, both
  page-global, so a second theme is not expressible; presenting it as a choice would have been
  theatre. **The cross-module debt is wider than D-143 said (D-147)**: the shared standards mandate
  `Messaging`, `BasePageController` and `DialogManager`, which live in the
  **`com.financialplanner.shared`** library — so the dependency reaches `app/shared/` as well as the
  shell, and it is forced by the standards rather than chosen. (2026-11-05: Messaging and DialogManager since moved to `com.lifeos.shared`, `Shared/app/`.) **`ObjectPageLayout`, not a card grid
  (D-148)** — the four Reports are not peer cards, because one of them is a page header.
- **Two stated "none"s, both rulings on D-134's precedent.** **No charts (D-150)**: the grep across the
  four UI specs matches 7 lines, **five of which are the word `paragraph`** matching on `graph`, and
  the remaining two are deferral sentences rather than requirements. **No semantic role for
  `Milestone.status` or `fricewType`** (D-149) — nothing renders the first as a status, and the second
  is a category rather than a state.
- **Reviewing the produced document caught four defects** — the thirteenth session running, and **all
  four were mine**, since no writer agent ran. A count stated as **18** semantic mappings against a
  table of **17** rows, in three places. FRM-002's dialog attributed to `ExtensionAPI.loadFragment()`
  when an FPM page with its own `viewName` has an ordinary controller — `connection-manager` extends
  `BasePageController` and constructs `new DialogManager(this)`. The chart grep reported as "two hits"
  without the 7-minus-5 arithmetic behind it, which is the shape of claim the next reader "corrects".
  And "the only FPM app either module has" asserted without the manifest census that makes it true.
- **A fifth defect, caught after the fact and worth recording because it nearly shipped silently.**
  Appending the nine decisions with PowerShell `Add-Content -Encoding utf8` **double-encoded every
  em-dash** — 21 mojibake sequences, none of them in `HEAD`. Reverted and re-appended byte-exact
  through `cat`. **`git diff --stat` was what caught it**, not reading the file.
- **Six spec amendments applied in-session, none left owed.** `SPEC-01` (transport row + **BR-22a** +
  Change History), `SPEC-04` BR-33 and `SPEC-07` BR-03 (chart types answered "none"), `SPEC-05` §3.3
  and `SPEC-06` §3.1 (the deferred "Fiori Elements vs freestyle" discharged), `SPEC-11` BR-06 (its
  open clause closed, rule text unchanged). All five Approved specs keep **Approved**.
- **No risk is assigned to this stage, and that was checked rather than assumed** —
  `research/README.md:148` routes IA / Design System / Theme → RSH-003, whose only live risk was R9,
  executed and closed at D-140.

### 2026-08-06 — Information Architecture: one page, one parameter, and a risk whose premise was backwards

- **Ran the Information Architecture stage over the six UI-bearing objects.** Wrote
  `design/INFORMATION_ARCHITECTURE.md` (IA-001, **Draft**) — 6 objects onto **1 route** plus **1**
  optional `story` parameter, 8 navigation links, 2 negative link rulings, 4 in-page disclosures — and
  logged **D-137 … D-143**. The skill and its `ia-writer` agent had never been executed; both ran.
- **R9 was executed rather than deferred again, and its premise was wrong in both directions (D-140).**
  D-69 assigned it here at the `SPEC-04` workshop specifically so it would not repeat R1's history, and
  the settling test the register named was run: two CAP 9.8.4 servers on 4004/4005, in-memory SQLite
  (**R1 does not gate R9** — the risk is about origin, not the database), one component composed into
  the other's host page, in a real browser, then repeated under `NODE_ENV=production`. The register and
  D-69 both said composition "would probably work under `cds watch`". **It does not.** `$metadata`
  succeeds and `$batch` is rejected one request later, because CAP's CORS middleware sets only
  `access-control-allow-origin` and `access-control-allow-methods` and **never** sends
  `Access-Control-Allow-Headers` (`@sap/cds/server.js:93-102`, read directly), while UI5's OData V4
  model always sends `X-CSRF-Token`. Under `NODE_ENV=production` CORS is off entirely and the manifest
  fetch itself is blocked, giving a blank page. **Half of R9 never needed an experiment at all** — an
  absolute `/service/…` path resolves against the **document** origin, which is arithmetic; all four
  Financial Planner manifests use exactly that form (`manifest.json:13` ×4, re-measured).
- **A third finding nobody had predicted:** an absolute `http://` dataSource URI **crashes the CAP
  process at boot**, because `@sap/cds-fiori/app/routes.js:68` filters `!uri.startsWith('/')` and
  treats everything else as relative, joining it into an Express route. The multi-origin fix therefore
  costs three coordinated changes across two modules, and it was proven green under production **only
  with `kind: dummy` auth** — credentialed cross-origin was never exercised, which is exactly the case
  D-82 widened R9 to cover. **Ruling: one origin behind a reverse proxy (D-141)**, leaving every
  manifest's relative URI untouched; the proxy is itself untested and belongs to **Tech Stack**.
- **Build technology is ruled as a deferral with a deadline, not as silence (D-138).** Financial
  Planner's own Design System owned this question — its IA has no Build Technology section because
  DS-001 ran five days earlier — so stage 7 owns it here too, with a hard deadline of **before Data
  Model**, because `SPEC-11` BR-06's `.drafts` filter is written against it. Two constraints go with
  it: D-137's one-route shape **rules out a full Fiori Elements template app** (FE templates bring
  their own routing), leaving freestyle or FE FPM; and FE templates need OData entity sets, which sits
  in tension with D-05's removal of the CRUD path. **No spec ever deferred this for the four Reports** —
  only the two Forms asked — so the ruling answers an unasked question as well as an asked one.
- **`FRM-002`'s home was stated nowhere and is now a dialog (D-139).** BR-06 makes the Workspace
  read-only context inherited from the view it renders on, so it must launch from the page; it is a
  sprint-boundary surface competing with a daily one, which is what PSV falsifiable check 3 measures
  against. `FRM-001` stays **inline**, which BA-001 §7 already said.
- **§9 Task Flow Mapping survived one page as two flows and three stated "none" (D-142)**, on D-134's
  precedent. Check 3 is the only true journey check and it is **degenerate** — one step, zero
  navigation — and documenting it precisely is the point: the flow is the assertion under test.
- **The shared shell is Financial-Planner-owned, and that is now named rather than discovered (D-143).**
  Measured: `com.financialplanner.shell` in the manifest, `package.json`, `Component.ts`,
  `tsconfig.json` and both `index.html` references; nothing outside Financial Planner references it.
  Project Tracker registers into `Financial Planner/app/`, which gives this module's UI a build-time
  dependency on the other module's folder. Relocation is owed to the third module's UI or the first
  cross-module shell navigation, whichever comes first.
- **Reviewing the produced document caught four defects the writer's own check passed** — the twelfth
  session running. Two were the writer's (a nav-group ruling attributed to **D-140** when it is
  **D-143**; §8's six rows reading as if they were §3's six objects, which they are not — the matching
  count is a coincidence). **One was mine**: §4.2 cited `ui5-multi-app-shell.md:356` after my own
  correction to that file shifted the line to **:361**. The fourth was a soft count — "all 5 manifests"
  where there are **6** under `app/`, the sixth being the `type: library` shared manifest with no
  `sap.ui5` block.
- **Corrections applied in-session, none left owed.** `PLAN.md`: stage-6 row said _Not authored_ when
  the skill was authored last session; §9 carried BA-001 at **v1.8** (it is **v1.14**), "8 of 12
  written" (twelve, all Approved) and "D-01 … D-102" (it runs to **D-143**); §4 said **21** FRICEW
  objects where BA-001 §10 and §11 both say **22**. `RSH-003` §11 claimed `app/shared` is
  `type: application` — it is `"type": "library"` at `manifest.json:5`, and `type: application` only in
  `ui5.yaml:4`, a different field. D-21's `PLAN.md:75` pointer now resolves to the Ideate row. R9's
  grade was updated in all three registers that carry it — BA-001 §8 (→ **v1.14**), the module
  `CLAUDE.md`, and `research/README.md` §5 — and discharged across all four Report/Form specs in
  header, §6, footer and a new Change History row.

### 2026-08-04 — SPEC-12 written: the checklist that checks itself, and the deletion git cannot undo

- **Ran the `SPEC-12` workshop over CNV-005.** Wrote `design/specs/SPEC-12-DECOMMISSION.md`
  (**Approved**, **provisional on R1** — R10 owned _and discharged_, R7 checked, R4 not re-owned, R9
  ruled out) with 18 business rules, 15 FUTs, **no Data Model requirement at all**, and logged
  **D-129 … D-136**. **Workshops is complete: twelve specs, all twelve Approved.**
- **A precondition checklist needed something that checks it (D-129).** Three §6 rows and BA-001 §10's
  fan-in hand CNV-005 four ordering constraints, and PSV §2's unconstrained-artifact defect was about
  to reappear in the object that closes the cutover. The fix built nothing: `SPEC-10` BR-27 keeps
  `lintNoMarkdownState` out of every `lint` chain _because_ 27 live references would fail it — so
  **that failure is the precondition test**. Run it before wiring it in; zero violations means INT-002,
  INT-003 and INT-005 are done. Re-measured 2026-08-04: **27 references across 12 files**, exactly as
  BR-27 states. The data-side half is RSH-005 §8's own rule — _answer a question through the
  application, not through SQL_ — so `project_view('financial-planner')` returning the right next
  action is what discharges SPEC-03 §6's tie-out row.
- **The four retired artifacts do not share a durability, and one deletion cannot be undone (D-130).**
  D-02 deletes and D-12 keeps git as the system of record, which reads as "the archive is free".
  Measured: **`project/test-reports/` is gitignored** (`Financial Planner/.gitignore:21`), so its five
  files are **untracked** and `git rm` recovers nothing — while the other four artifacts are tracked
  and need no archive at all. Accepted on D-24's existing finding rather than newly argued, and
  sequenced **last** among the deletions so an abort before it costs nothing. `project/sprints/` also
  holds a **tracked `.gitkeep`** that would have kept the directory alive after its contents left.
- **"One act" was the wrong shape for the act that cannot be undone from inside (D-131).** `SPEC-10`
  BR-28 enabled both guards together. But a `PreToolUse` deny beats `bypassPermissions` and
  `--dangerously-skip-permissions` (D-112), and **no hook has ever fired in this repo** — so the
  mechanism that makes cutover stick is also the one that would block the fix. BR-28 is amended
  in-session to an **ordered sequence**: lint leg first (revertible by one `package.json` edit),
  installer second, then **one run under `claude --debug-file`** — which is R10's settling event, since
  D-115 already established that the enablement act and the proof are the same event. Rollback is
  stated and machine-local, because `.claude/settings.json` is gitignored.
- **`SPEC-01` owes nothing, and that absence is the finding (D-136).** Six of eleven workshops amended
  it — eleven amendments, the last at `SPEC-09` (D-104). The twelfth found none: CNV-005 calls no verb
  and `project_view(workspace?)` already carries what it needs. That is exactly D-93's condition, so
  **`SPEC-01` flips Draft → Approved** and the ambiguity D-93 priced in is closed.
- **Reviewing the produced spec caught eight defects the writer's own DoD check passed** — the eleventh
  session running. The sharpest: **BR-17 said "no verb call" while BR-03 calls `project_view`** — now
  scoped to _write_-verb calls, with FUT-014 stating why the Activity count holds anyway. **BR-16 said
  `SPEC-10` FUT-014 inverts "all three assertions" while FUT-013 said two** — measured, only the two
  enablement assertions invert, and **`SPEC-10` FUT-014's own closing note carried the same error** and
  is corrected. **BR-13 said it "reverses" `SPEC-10` BR-27, whose text forbids the leg "in Wave 3"** —
  and CNV-005 _is_ Wave 3, so BR-27 read literally forbade the act BR-28 mandates; corrected to
  withholding rather than forbidding. And **§7's preamble inverted BA-001 §3.3's ID convention**,
  declaring unqualified IDs to be Financial Planner's while citing §3.3 as its authority.
- **One BA-001 correction (→ v1.13)**: CNV-005's row said `generate.mjs` was **734 lines**; it is
  **733**, and the file ends in a newline so there is no off-by-one to reconcile. **One
  `research/README.md` correction**: §7 gains a **`Workshops — CNV-005`** row (D-135) — the **third**
  occurrence of D-108's and D-127's defect, which makes it a pattern rather than three accidents:
  §7 is written when a document is created and never maintained when a consumer is added.

### 2026-08-04 — SPEC-11 written: the object that reads everything, and the risk that had waited for it

- **Ran the `SPEC-11` workshop over INT-007.** Wrote
  `design/specs/SPEC-11-PROJECT-STATE-EXPORTER.md` (**Approved**, **provisional on R1** — R9 ruled out,
  **R7 owned here and R4 settled in the same execution**) with 21 business rules, 15 FUTs, **no new
  entity and no new attribute**, and logged **D-120 … D-128**. It is the fourth Wave 3 spec, the
  **fifth** standalone one, and the first that **reads every persisted entity and every persisted
  column** — so §2 states a read _surface_ and one standing Data Model requirement (a deterministic
  sort key per entity) rather than an amendment list.
- **R1 comes back, one spec after being ruled out.** `SPEC-10` was the first spec not provisional on
  R1 (D-119), because neither cutover guard touches CAP. This object reads the database and its drill
  runs `cds deploy` against a real Postgres, which per D-39 **neither module has ever connected to**
  — so R1 binds again, ruled explicitly on D-82's precedent rather than inherited either way. **R7
  and R4 gain owners in the same act (D-121)**: both are `INT-007`'s own build, because the drill
  needs a real Postgres, a built exporter and loaded data, and dropping and recreating a schema to
  re-deploy into it _is_ R4's test — the "highest-value unrun test in the wave" turns out to be a
  step inside FUT-007 rather than a separate exercise.
- **The rooting fork had a third instance, and the two prior rulings compose (D-103, D-110).** The
  exporter must `process.chdir` to this module's root before importing `@sap/cds`, which names a
  module irreducibly, so D-103 applies and the script lands in `Project Tracker/scripts/`. But
  _inside_ the module, D-110's `import.meta.dirname` still derives the output path, so
  `npm run export-state` writes to the same folder from the repo root and from the module (FUT-012).
  What forces the module home is the CAP chdir, not the file path.
- **An export that logged itself could never be idempotent (D-124).** `SPEC-01` BR-03 binds _write_
  verbs and the exporter is not one, so emitting no Activity is permitted — and it is also
  **required**, because an Activity would change the state just captured and no two consecutive
  exports could ever match. The read/write distinction and the idempotence property turned out to be
  the same rule.
- **The two round-trip hazards fail differently, and only one can announce itself (D-128).** Omitting
  keys aborts the deploy at `COMMIT`, because all foreign keys are `DEFERRABLE INITIALLY DEFERRED`
  inside one transaction (RSH-005 §5, 51 of 51 on the planner model). Omitting managed fields loads
  every row, matches every count, and rewrites the audit history to `anonymous` at the deploy
  timestamp. That asymmetry is why BR-20 makes the managed-field comparison **mandatory rather than
  advisory**, and why FUT-008 is a negative test asserting a silent pass.
- **`TestRun` volume is answered by the sort key, not a filter (D-125).** `SPEC-09` §6 raised it;
  filtering would break the round-trip, the one property the object exists to provide. Determinism
  and diff-friendliness are separate requirements — `ORDER BY ID` is byte-identical _and_ scatters
  new rows, because UUIDs do not sort chronologically — so append-growing entities declare a temporal
  key first.
- **A research document with a dedicated workshop had no route to it (D-127).** `research/README.md`
  §7 routes by stage and by `R-nn`, and RSH-005's only entry sent it to Cutover/`CNV-005`. **This is
  exactly the defect D-108 logged for INT-004**, one object over, and D-39's lesson in its fourth
  form — a risk with no owner, then a certainty with no route, then three risks with no column, now a
  document with no consumer. Four `research/README.md` corrections applied in-session: the new §7
  row, the stale Cutover row (D-31 ruled on OI-01), §3's Feeds cell and §5's R7 Affects cell, neither
  of which had ever named INT-007.
- **Three §6 rows owed to SPEC-11 discharged**, from `SPEC-03`, `SPEC-05` and `SPEC-09` — the first
  two by BR-03's emit-all-managed-fields rule, though `executedAt` and `createdBy` are carried by two
  _different_ rules and the spec says so; the third by BR-07. **Two BA-001 corrections applied
  in-session → v1.12**: INT-007's Traces To named neither **INT-001**, the service layer it reads
  through, nor **INT-004**, whose rows its sort key exists to handle; and its R7 clause is completed
  with the owner D-121 assigns. The row had received no maintenance since it was created at v1.1.

### 2026-08-04 — SPEC-10 written: a search that walked 4 files in 37, and a rule its own tests could not match

- **Ran the `SPEC-10` workshop over INT-006.** Wrote
  `design/specs/SPEC-10-CUTOVER-GUARDS.md` (**Approved**, **provisional on nothing** — **R1 ruled OUT**,
  R9 ruled out, **R5 discharged**, R6 confirmed closed, R10 owned by CNV-005) with 29 business rules,
  16 FUTs and **no Data Model requirement at all**, and logged **D-109 … D-119**. **SPEC-09 was
  approved in the same session (D-109)** on D-103's precedent. **SPEC-10 is the first spec not
  provisional on R1** — every prior spec inherited it, and neither guard touches CAP.
- **The rooting fork had already been answered inside the suite, and nobody had looked (D-110).**
  D-103 moved `generateTestReport.ts` out of the shared folder because `process.chdir(<module root>)`
  hardcodes a module name, and the same collision recurs here: `lintNoMarkdownState`'s roots are under
  no module's cwd. But `lintDocClaims.ts:15` already reaches outside cwd via `import.meta.dirname`,
  with a comment saying why — "renaming or moving the Standards folder cannot silently defeat the
  check". That honours the cwd rule's **purpose** (one copy serves every module, no module named)
  where D-103's script could not, because a `chdir` target is irreducibly a module name. **D-103 was a
  precedent for the question, not for the answer**, and the difference is whether the outside-cwd path
  can be _derived_ or must be _named_. A module-local script was rejected on measurement: `build.js:371`
  runs `cd "${moduleDir}" && npm run lint`, so a Project-Tracker-only linter would never fire in the
  gate that matters, and every retired path lives in Financial Planner.
- **ripgrep and git disagree, and the whole guard rested on it (D-116).** `PLAN.md` §6 recorded that a
  directory-scoped `rg` over `.claude/` "returns only the `.js` hits" and blamed a missing `**/*.md`
  glob. Measured: `rg --files .claude/` enumerates **4 of 37** files. The cause is `.gitignore:10`'s
  `.claude/*.md`, applied by ripgrep at **every depth** while `git check-ignore` reports those files
  **not ignored** and `git ls-files` reports them **tracked**; the explicit glob works because
  command-line globs outrank ignore files. So the obvious implementation of "scan for a string" hides
  **every `.md` consumer SPEC-08 rewires** and reports green — **phantom enforcement in the object built
  to end it**. BR-19 forbids delegating the walk at all. The caveat's **count** was wrong too: five, not
  six, wrong since Scope and restated as verified at the SPEC-08 workshop.
- **A rule and its own three tests used four different spellings, and two real references matched none
  of them (D-117).** SPEC-08 BR-02 names `SPRINT_BOARD`, `DEFECT_LOG`, `project/sprints/`,
  `project/test-reports/`. `Financial Planner/CLAUDE.md:77` reads **`sprints/`** bare under the
  `project/` header at `:74`, so deleting `:75-76` and leaving `:77` would **pass BR-02** with the
  retired path intact — only SPEC-08 FUT-006 catches it, and FUT-006 spells the string differently while
  citing BR-02 as its authority. `generateTestReport.ts:6` splits the path as
  `join(process.cwd(), "project", "test-reports")`, which no literal matches. Hence **one tracked list,
  two projections** (D-111): the hook's path globs and the linter's tokens are fields on one record, so
  a missed spelling is a token added rather than a second list to remember. It gained a **fifth record**
  for the moved test-report generator — measured, that token is the _only_ thing that makes the
  repo-root `CLAUDE.md` guardable at all, which is exactly the gap SPEC-08 BR-14a describes.
- **Two rulings the register had no column for.** `research/README.md` §5 has **no Owner column and no
  Grade column**, which is why R5, R6 and R10 have carried neither. R5 is discharged, R6's closure
  re-verified rather than assumed, and **R10 gains an owner — CNV-005**, because D-07 forbids the one
  hook run that would settle it, so the settling event and the enablement event are the same event.
  **D-39's and D-108's lesson a third time**: there a risk had no owner, then a certainty had no route;
  here three risks had no column.
- **Reviewing the produced spec caught eight defects the writer's own DoD check passed** — the tenth
  session running. The sharpest: **BR-10 scoped the path read per tool**, so a `Write` carrying
  `notebook_path` would have been allowed and FUT-003 asserted that weaker behaviour as correct — now a
  union read, fail-safe. **FUT-008 listed five files as its expected set** while a correct implementation
  reports seven, the SPEC-09 FUT-001 class recurring. **§5 asserted a fail-open behaviour with no rule
  and no test behind it** — now BR-13a and FUT-016, and the asymmetry is load-bearing: a `PreToolUse`
  deny beats `bypassPermissions`, so failing closed on the hook's own bug would block every `Write` in
  the session with no override. And **BR-19 inherited the "six files" the same session proved was five**.
- **Five BA-001 corrections applied in-session → v1.11.** INT-006's row had received **no maintenance
  across nine amendments** while D-100 deferred work to it: it still carried the `Standards/**` glob
  D-100 refuted (the correction had been applied to INT-003's row and not this one), still said
  "20-linter suite" after D-36 corrected the count, and listed R6 as closed in §4 while §11 row 10 named
  it a live reason for the cut.

### 2026-07-30 — SPEC-09 written: the hook that skips the run worth recording, and a script that had to leave the shared folder

- **Ran the `SPEC-09` workshop over INT-004.** Wrote
  `design/specs/SPEC-09-TEST-REPORT-TO-TESTRUN.md` (**Draft**, provisional on **R1** alone, **R9 ruled
  out**) with 23 business rules, 13 FUTs and four Data Model amendments, and logged **D-103 … D-108**.
  **SPEC-08 was approved in the same session** — it owed nothing, no decision held it in Draft, and
  SPEC-09's amendments to it were applied rather than left owed (D-103).
- **The `posttest` lifecycle was the session's real finding, and it was found by testing rather than
  reading (D-107).** BA-001 §11 row 09 names it as one of three reasons INT-004 is cut standalone;
  running the case shows **npm does not run a `post` script when the main script exits non-zero** (npm
  10.9.3, both directions). Jest exits non-zero on failure, so the hook records only green runs — and
  `build.js`'s phase-3 gate is _deliberately_ red. Unfixed, **`TestRun.failed > 0` is unreachable on the
  ongoing path**, which makes `SPEC-05` BR-10 a rule over an empty set and its FUT-008 untestable
  through the only writer — **D-83's shape live in an Approved spec** — and leaves a gate tile that can
  only ever show a pass. Both gate call sites now call `npm run record-test-run` explicitly, made safe
  by **idempotence on (`executedAt`, scope)** rather than by a conditional an instruction could get
  wrong. `build.js:382` also tells the gate agent that generator "always fires", which is **false today**
  and is corrected rather than repointed.
- **`record_test_run` required a scope its only caller does not have (D-104)** — structurally D-96's
  `log_defect` problem one verb over, and the **seventh** occurrence of D-40's analysis. It gains a
  `workspace` mode as `SPEC-01`'s **eleventh** amendment, applied in-session under D-93. What made it
  cheap is that **the entity already carried the shape**: `SPEC-03` BR-26 permits a null Task link and
  the seeded run is permanently that shape, so no attribute and no link is added — and `SPEC-05` BR-13
  already keeps such a run out of health, so a bare `npm test` is recorded without becoming a health
  signal about a story it never ran against. **`SPEC-02` BR-29 is scoped to story mode** with it; SPEC-02
  is Approved and was amended in-session, the third such amendment.
- **The script leaves the shared linter folder, and the root `CLAUDE.md` is what forces it (D-103).**
  RSH-001 §10 proves by execution that only `process.chdir(<PT root>)` **before** the first `@sap/cds`
  import recovers `cds.env` — and that hardcodes a module name, which the root standard forbids in a
  folder whose one copy serves every module. So `generateTestReport.ts` becomes
  `Project Tracker/scripts/recordTestRun.ts`, reversing that module's "no `scripts/` folder" carve-out,
  and it calls the **same CAP service the verbs call** on D-58's precedent and D-79's mechanism — a
  third kind of caller, bypassing no guard. Two consequences worth carrying: static imports hoist, so
  the CAP interaction needs a **dynamic `await import()`**; and the pool keeps the event loop alive, so
  the script needs an explicit **`process.exit(0)`** or it hangs `npm test`.
- **Re-verification paid for itself three times, and the third was the largest.** `executedAt` and
  `linesPct` were both discharged as expected — but `SPEC-01`'s mapping table names **four** per-failure
  fields where the source produces **three** (`generateTestReport.ts:95` sets `location` to `suite.name`
  — D-106); `linesPct`/`branchesPct` are **nullable** and no spec said so, since the coverage summary is
  read in a silent `catch`; and **grepping the script's own name found four `.md` files naming its old
  path that no surface measurement had ever touched** — including the **repo-root `CLAUDE.md`**, which
  has appeared in none. Two are agent instructions and go to INT-002 (SPEC-08 is **ten** files now, not
  nine, at the same sixteen references); two are Financial Planner design docs and go to the
  `/refresh-docs` sweep.
- **`research/README.md` §7 had no "Workshops — INT-004" row (D-108)**, and the cause is worth the
  entry: §5 routes work by `R-nn`, while the `chdir` trap and the `exit(0)` teardown are **verified
  constraints rather than risks** — so nothing in the routing mechanism would ever have carried them to
  a workshop. **D-39's lesson in a second form**: there a risk had no owner; here a certainty had no
  route.
- **Reviewing the produced spec caught nine defects the writer's own DoD check passed** — the ninth
  session running, and the largest count yet. The sharpest: **FUT-001 asserted "exactly one TestRun
  exists" against a fixture that already carries the seeded one** (`SPEC-03` BR-25), so a correct
  implementation fails it. Four preconditions ran the recorder in **workspace mode without loading the
  fixture**, which makes BR-15 fire and the asserted write unreachable — the unreachable-precondition
  class, sixth session in nine. **FUT-008 and FUT-009 each asserted an outcome their own steps never
  produced** (SPEC-06 FUT-012's class, recurring). Plus BR-03a stating an unconditional call that
  SPEC-08 BR-13b carves out, §5 claiming "no agent in the loop" when BR-03a puts one there, §5 calling a
  rejection "unreachable in practice" that nothing structurally prevents, and a cross-spec note whose
  bold lead sentence belonged to a different note.

### 2026-07-30 — SPEC-08 written: a workflow that never wrote anything, and a chain nobody opened

- **Ran the `SPEC-08` workshop over INT-002, INT-003 and INT-005.** Wrote
  `design/specs/SPEC-08-CONSUMER-REWIRING.md` (**Draft**, provisional on **R1** alone) with 29 business
  rules, 12 FUTs and three Data Model amendments, and logged **D-94 … D-102**. It resolves **no OI**, and
  it is the **first Wave 3 spec** and the first whose deliverable is edited agent instructions.
- **The expected fork about `build.js` reaching a gitignored MCP registration dissolved on reading the
  file (D-94).** All three of its references are prose inside agent-prompt template literals — `:76` a
  `BRIEF_SCHEMA` field description, `:248` a doc-path list in the briefer's prompt, `:734` the Handoff
  _agent's_ prompt — and a Workflow script has no filesystem and no Node API; a grep for `fs.`/`require`/
  `writeFile` across both `.js` files returns nothing. So all sixteen `.claude/` references are one kind
  of thing, an instruction to an agent, and D-38's "the workflow writes the sprint board" is corrected to
  the Handoff _agent_. D-44's installer is the single precondition, and **R6 does not widen** — it names
  the hook registration, a different gitignored file.
- **The session's real finding came from reviewing the produced spec against its own end-to-end FUT
  (D-102).** The surface was measured as **retired-path references**, and every one of them sits at the
  story level, because D-15 and D-24 record that per-stage detail "was never tracked". So converting the
  references converts **only Handoff** — and SPEC-02 BR-24 and BR-25 then refuse `complete_subtask('handoff')`
  on its first call, because the parent is Not Started and five blocking Subtasks are open. The rewiring
  would have shipped leaving every chain mid-flight. **D-40's analysis in a subtler form**: not a state no
  verb can write, but a state **no instruction tells anyone to write** — which is why an exactly-correct
  reference count did not make the object complete.
- **`log_defect`'s missing scope was already on the record, and that made the ruling easier (D-96).**
  `DECISIONS_LOG.md:389` (D-58's context) names it verbatim — "`log_defect` requires a `story` and the
  defect log records only a Sprint" — and D-58 routed **around** it for the migration alone. Correct for a
  one-time Conversion, silent about every caller after it. INT-005's ad-hoc entry point is the first to
  walk back in, so `log_defect` gains a `workspace` mode as **SPEC-01's tenth amendment**, applied
  in-session under D-93. **D-37 §11.1's trigger does not fire** — D-77's precedent, a consumer finding its
  own input need is the cut working.
- **"Retirement" was a misnomer that would have broken the chain (D-97).** SPEC-02 §3.1 seeds `pm-update`
  as a Required stage at position 80 with driver `/pm-update`, D-52 makes it block `commit`, and D-56 (1)
  generates its remediation from that driver — so deleting the skill makes `complete_stage('commit')`
  permanently unreachable on every story. The checks retire; the skill does not.
- **D-23's justification for including `METHODOLOGY_BLUEPRINT.md` does not survive (D-100).** It cites
  `lintNoMarkdownState`'s `Standards/**` glob, which does **not** match the real directory
  `Standards (Documents)/`. So **two** of the ten files are outside every guard, not one, and until
  SPEC-10 fixes the roots, SPEC-08's own FUT-006 and FUT-009 are the only things catching a missed edit.
- **R9 ruled OUT — the first spec to do so (D-101)**, on D-82's own per-origin test read the other way:
  stdio transport, no origin, no page, no browser request.
- **Reviewing the produced spec caught four defects the writer's own DoD check passed** — the eighth
  session running. Two substantive, both in D-102: the unopened chain, and **BR-04 requiring a qualified
  story ID with no mechanism** while `build.js` carries a bare `storyId` beside a `moduleDir` that is a
  folder name, not a workspace slug. Two smaller: §5 claimed INT-003 can provoke no rejection, but D-41
  binds read verbs too; and BR-12 named three identities where five call sites exist, making
  `build-briefer` and `pm-update` new enumeration values. **BA-001 → v1.9** with four corrections,
  three of them stale claims it made about itself.

### 2026-07-30 — SPEC-07 written: a rule over an empty set, and a partition that never worked

- **Ran the `SPEC-07` workshop over RPT-003 and RPT-004.** Wrote
  `design/specs/SPEC-07-CHAIN-AND-REGISTERS.md` (**Approved**, provisional on **R1 and R9**) with 36
  business rules, 18 FUTs and two Data Model amendments, and logged **D-83 … D-92**. **It resolves no OI.**
  All five inherited cross-spec notes are discharged.
- **`Activity.kind` had no verb-emitted value anywhere, and two approved rules referenced that empty set
  (D-83).** SPEC-01 BR-03 requires every state-changing verb to emit exactly one Activity event carrying a
  `kind`; nine write verbs exist; **no spec named one value**. All eight kinds required so far are Form- or
  migration-written. So `SPEC-05` BR-33 and `SPEC-06` BR-25 each forbade a Form writing "a kind a verb
  emits" — a constraint over nothing — and RPT-004's timeline could not be tested against a vocabulary half
  of which did not exist. **Fifth occurrence of D-40's analysis** (after D-40, D-74, D-76, D-77): an
  attribute or rule whose values nothing produces is this module's most reliable defect shape.
- **Naming the nine broke the mechanism they were supposed to serve (D-84).** `plan_sprint` is a verb and
  FRM-002's Plan Sprint mode writes the same event, so `sprintPlanned` has **two writers of opposite
  natures** and a kind-based machine/human split misfiles one of them. The fix was already in the data:
  every Activity row carries `actor` (D-41, D-63, D-74). **The split reads `actor`, never `kind`** — and
  `SPEC-05` §6 and `SPEC-06` §6's claim that the kind partition is what makes the timeline separable is an
  overstatement, corrected in both. `SPEC-06` BR-25's "a kind a verb emits" clause is **struck**; its
  positive enumeration already carried the whole constraint. `SPEC-05` BR-33 does **not** break.
- **`project_view` returned "chain", singular, and never said whose (D-85).** RPT-003 is per-story by
  BA-001 §8. Returning only the candidate set's chains was the trap: a **Done** story holds no incomplete
  Task, so its chain would be invisible — and "did Code Quality run on that story" is exactly the question
  asked about finished work. It returns **every** Milestone's chain; RPT-003 renders one at a time.
- **Two Reports, one spec, opposite sides of D-22 (D-89).** RPT-004 has **no reachable empty state** — the
  migration writes 4 Defects, 5 Decisions and 2 Activity rows before anyone opens the page and nothing
  deletes any of them — so none is specified or tested. RPT-003's empty state is the **normal case**, on
  eleven of twelve Milestones. That contrast is the clearest evidence available that the principle is being
  applied rather than recited.
- **D-64's vacuous-derivation trap, third occurrence (D-88)** — and it got sharper on inspection.
  RPT-003's header renders **no** derived `Milestone.status`, because on eleven chainless Milestones
  SPEC-02 BR-17 derives a computed claim rather than a recorded fact. Then the ambiguity: **BR-17's clauses
  are ordered "Backlog when no Task has started" first**, so the literal rule returns **Backlog** over an
  empty Task set while D-64 reasons from the last clause and concludes **Done**. Live on eleven rows,
  raised to `SPEC-02` and Data Model rather than settled here.
- **`Decision` had no date, so the register's ordering would have read the cutover date (D-92).** This is
  **D-72 one table over** — `TestRun` gained `executedAt` for the identical reason, from the identical
  source file, at the identical date — which makes the defect a pattern rather than a `TestRun` quirk: a
  migrated row's managed timestamp is a load fact, not a domain fact. `Decision.decidedAt` added; **`SPEC-03`
  amended a third time**.
- **Re-verification paid for itself twice, and both were stale claims BA-001 made about itself.** §8's
  RPT-003 row said "a story's **9** stage Tasks" when a `shipsUi: false` story materialises **8** — the only
  chain in existence on day one. And §9's WFL-001 row still read "UX Test is skippable only on non-`FRM-*`
  stories", **the prefix rule D-47 overturned** — while **v1.3's own change-history row claims that
  correction was made**. D-47 called for two row edits; only §6's ENH-001 row received one. BA-001 → **v1.8**,
  with a thirteenth §3.6 deferral row for `PRD.md:798` (D-91).
- **Reviewing the produced spec caught seven defects the writer's own DoD check passed** — the seventh
  session running. The sharpest: **BR-05 defaulted RPT-003 to the story `next_action()` resolves to, and
  `next_action()` may return null** — SPEC-04 BR-15's own fourth state, reachable the moment every Task in
  the Workspace is Complete, leaving the Report with no rule at all; now BR-05a and FUT-018. **FUT-004
  asserted an outcome its own steps never produced** (SPEC-06 FUT-012's class, recurring). §2 declared
  `Defect.description` and `Milestone.description` as read while **no rule rendered either** — and SPEC-03
  BR-23 folds the _only Open Defect's_ content into `description`, so the register's one actionable row was
  hiding what makes it actionable. `decidedAt` was made **not null with no writer** on the ongoing path.
  Plus a bare `BR-31` where this spec carries one, and a wrong-rule citation. **And one defect was mine, not
  the writer's:** I briefed that D-37 §11.1's trigger fires for the `project_view` change. It does not —
  §11.1 scopes it to "a **guard** that cannot be stated without changing INT-001's verb signature", which
  D-55 and D-77 both already applied, and D-77 recorded the trigger holding even when a signature genuinely
  did change.

### 2026-07-30 — SPEC-06 written: a Form that was scoped create-only, and a verb that was missing two inputs

- **Ran the `SPEC-06` workshop over FRM-002.** Wrote `design/specs/SPEC-06-SPRINT-PLANNING.md`
  (**Approved**, provisional on **R1 and R9**) with 31 business rules, 15 FUTs, four Data Model amendments
  and **no new attribute**, and logged **D-76 … D-82**. **It resolves no OI** — OI-05 is the only one
  open and it is not a workshop question.
- **Grepping `shipsUi` across three specs found a gap nobody had raised (D-76).** `SPEC-02` §3.2's
  Inputs table says `Milestone.shipsUi` is "set by the creating caller" and names `plan_sprint` and
  FRM-002 as creating callers; `SPEC-02` FUT-006 creates a story "via `plan_sprint` with `shipsUi`
  true" — and `SPEC-01`'s verb row, BR-21 and FUT-013 all carry **three** fields per story. `SPEC-02` §6
  raised exactly this for CNV-002 and it landed as `SPEC-03` BR-16; nobody raised it for the verb.
  Unfixed, D-47's predicate would evaluate against **null** on every human-planned story, `ux-test` and
  `smoke` would silently never materialise, and `SPEC-03` BR-16's "no Milestone carries a null
  `shipsUi`" would be unsatisfiable for every row created after cutover. Deriving it from `fricewType`
  is the `FRM-*` prefix rule **D-47 overturned**; it becomes a _pre-filled tick_ instead (BR-28).
- **The same read found `plan_sprint` has no `workspace` input (D-77)**, while `SPEC-01` §5 already
  rejects a "duplicate story ID **in workspace**". The verb works today only because D-11 gives slice 1
  exactly one Workspace — and a duplicate check whose scope is implicit fails **by writing to the wrong
  place rather than by erroring**, which is D-45's own argument one level up. Both amendments were
  **applied in-session** as `SPEC-01`'s seventh and eighth; it is Draft, so no re-approval was needed.
- **FRM-002 was scoped create-only, and that leaves a third "no legal write path" (D-78).**
  `plan_sprint` creates a whole Initiative and **none of D-40's other ten verbs creates a Milestone**, so
  adding a story to a live sprint could not be done at all — while Financial Planner's own W1-S3 carries
  four stories and INT-006's hook hard-denies the markdown path that serves it today. Same analysis D-40
  ran to find four missing verbs and D-74 ran to find `mergeCommit` had no writer; **third occurrence**.
  Add Story is added; editing and descoping are refused as the start of the CRUD surface D-05 removed —
  and descoping raises a question **D-50 does not answer**, since D-50 forbids deleting a Task or
  Subtask and is silent on a Milestone. **Cost, stated:** a mistyped story ID has no correction path.
- **BA-001 §7's "validation is shared rather than duplicated" named no mechanism, and now does (D-79).**
  It is a **CAP create-handler** on `Initiative` and `Milestone`, on D-58's precedent (ENH-001 in a
  create-handler rather than verb-layer logic). The repo's documented Validator-class pattern was
  rejected for one property: it is **skippable**, and a caller that forgets to invoke it bypasses every
  rule silently — the property D-05 removed the CRUD hatch to buy. Consequence worth knowing: because
  the check is one check, the Form **reuses `verb.story.duplicate` verbatim** rather than minting a
  `frm.*` key, which is the _opposite_ call from `SPEC-05`'s `frm.activity.kindNotPermitted` and correct
  for the opposite reason — that rule was FRM-001's own, this one is the shared handler's.
- **Two new Activity kinds, `sprintPlanned` and `storyAdded` (D-81)**, extending `SPEC-05` §2's kind list
  to eight and `SPEC-05` BR-33's partition to cover them. One kind per action, because a single kind
  would leave RPT-004's timeline unable to tell "planned a sprint" from "added a story mid-sprint"
  without parsing payloads.
- **R9 was ruled to reach a Form (D-82).** BA-001 §8 and `SPEC-04` §6 named only `SPEC-05` and
  `SPEC-07`, and `research/README.md:106`'s Affects cell named `RPT-001`…`004`, so whether a Form
  inherits R9 was simply unstated. It does, and for a **sharper** reason than a Report has: R9's
  mechanism is **per-origin, not per-object-type**, and FRM-002 issues OData **writes** — a POST is not
  a CORS simple request, so it preflights. The register was widened in-session to name both Forms.
  Ownership is **not** re-decided: it stays with Information Architecture (D-69), deadline unchanged.
- **One carve-out recorded as a Data Model instruction rather than an omission.** The live board header
  carries `Sync point: #4 — Categorization engine trained` (`Financial Planner/project/SPRINT_BOARD.md:7`)
  and **nothing in slice 1 reads it** — no Report renders it, no verb writes it, no rule turns on it. So
  **no `Initiative.syncPoint` attribute exists** (§2 amendment 4), on D-22's principle, and `SPEC-03`
  owes nothing.
- **Reviewing the produced spec caught seven defects the writer's own DoD check passed** — the sixth
  session running, and this time three of them were one class: **the rejection mechanism named cannot
  fire.** §5 rejected a duplicate `Initiative.name` with 409 `frm.sprint.nameDuplicate` while §2
  amendment 2 made it `@assert.unique` — under D-46 that passes through as `ASSERT_UNIQUE`/400 verbatim
  and the named key is unreachable; uniqueness is now a handler check, mirroring `storyId`. The same
  contradiction held for `branch`, whose `@mandatory` cannot produce a `frm.sprint.branchRequired`, so
  that key is withdrawn. **This is `SPEC-05`'s `ASSERT_ENUM` defect recurring** — that one rejected a
  legal value with an assertion that could not fire, this one rejected an illegal one with a key the
  assertion pre-empts; **D-46's split is the module's most-missed rule, three specs running.** The third
  substantive one is a D-64 echo: **BR-18 put BR-07 … BR-17 in a create-handler, but BR-12's story count
  is invisible on a committed Initiative row** — vacuous over an empty set, exactly D-64's trap. BR-18
  now states Plan Sprint arrives as **one deep insert**, which puts the rows in the handler's payload and
  makes BR-22's atomicity structural rather than arranged. Plus four smaller: FUT-003 cited a bare
  `BR-09` where `SPEC-05` carries one too; FUT-012 asserted an ENH-002 outcome its own steps never
  produced; FUT-009's Form step read as impossible without saying that BR-14's refusal of a default is
  what makes an untouched row null; and BR-10 and BR-11 carried `frm.*` keys **with no test at all**,
  now FUT-015. The **unreachable-precondition class did not appear** this time — the first session in
  six where it did not, because the writer had caught its own three before delivery.

### 2026-07-30 — SPEC-05 written: OI-04 resolves, and the PRD was thinner and wider than the catalogue said

- **Applied `SPEC-01`'s sixth and last owed amendment** before opening the workshop (D-68) — §3.1's
  `next_action` row now names **both** modes and the null result, and **BR-16 states the `nextAction` is
  story-scoped to the verb's target story and null when that story has no incomplete Task**, with no
  fallback to workspace scope. `SPEC-01` stays **Draft** and now owes nothing; `SPEC-04` §6's row is
  struck through as applied.
- **Ran the `SPEC-05` workshop over ENH-003, RPT-001 and FRM-001.** Wrote
  `design/specs/SPEC-05-WORKSPACE-HEADER-AND-HEALTH.md` (**Approved**, provisional on **R1 and R9**)
  with 37 business rules, 14 FUTs, one new attribute and one new code list, and logged **D-70 … D-75**.
  **OI-04 is closed** — only OI-05 remains, and it settles at Data Model.
- **Re-verifying the PRD paid for itself, and this time the error was in the catalogue's reasoning
  rather than in a number.** BA-001 §6 asserted the health band vocabulary is "defined **only** for
  personal systems", concluding there was nothing for work-project health to inherit.
  **`PRD.md:1035-1037` applies the identical four values as Area ratings**, and Area is the top of the
  work hierarchy — so a vocabulary did exist. The conclusion survived in weakened form (it is a manual
  monthly-review rating inside a deferred cluster), but slice 1 now **inherits three of the four bands**
  rather than inventing a vocabulary. The other two claims held: "may consider" is verbatim at
  `PRD.md:813`, and the manual-health mandate is real — stated in **three** places, where §3.6 cited one.
- **What decided OI-04 was testing the PRD's six named inputs against data that exists.** Two have
  **no data at all** — no due-date attribute exists on any entity across `SPEC-01` … `SPEC-04` §2, so
  Deadlines and Overdue tasks have nothing to read; **one has no concept**, since `Decision` carries no
  status and records a decision made rather than a pending one; and **one is non-discriminating**, since
  `SPEC-04` BR-25's blocker is structural and every incomplete Task has one. The two inputs the PRD's
  list does **not** name are the ones the module owns — open Defects and the TestRun — because
  `PRD.md:326` modelled a defect as a Task type and **D-19 overruled it**, so the list predates the entity.
- **The storage question turned out not to be a preference (D-70).** The stall input makes health a
  function of `now`, and this module **schedules nothing**, so a stored value would have no recompute
  trigger and would be wrong between writes. Derived-on-read is forced, and the reason is computed in the
  same pass — which is the PRD's explainability principle discharged without a column.
- **The roll-up question split, and that was the finding (D-71).** D-22 and D-67 point opposite ways, and
  the honest answer is that both apply to different halves: **below the Workspace the migration already
  supplies 3 Initiatives and 12 Milestones**, so n>1 exists on real data without conjuring anything —
  stronger than D-67's case, which needed a `plan_sprint` call. **Above the Workspace nothing creates a
  second Area or Engagement** — no verb (D-58), no Form (BA-001 §7) — which is D-22's shape exactly, and
  BA-001 §6 already stopped the roll-up at the Workspace in its own wording. Then the neat part:
  **`PRD.md:836`'s "completed children stop affecting health" changes no outcome and is therefore not
  coded.** A Done Milestone's only possible incomplete Task is Recommended (SPEC-02 BR-17 derives Done
  exactly when every blocking Task is Complete), and Recommended never degrades health, so its only route
  to an adverse signal is an Open Defect — which degrades either way. Under worst-child-wins, "excluded"
  and "Healthy" are indistinguishable, so health **never reads a derived status at all**, exactly as
  `SPEC-04` BR-03 does not.
- **A gap between two approved decisions, again found by specifying the object that exercises both
  (D-72).** `TestRun` has **no attribute recording when the test ran**, so the gate tile would order by
  `createdAt` — which on the seeded run reads the cutover date for a run executed 2026-07-10, while
  **`SPEC-03` BR-28 already stamps the checkpoint Activity from the same source file at its own date.**
  Same checkpoint, opposite treatment. `executedAt` closes it; **`SPEC-03` was amended in-session** on
  D-67's precedent (§2 amendment 13, BR-25a, FUT-007), the second amendment made to an Approved spec.
- **Initiative-status gating is answered no, and the argument is D-66's own (D-73).** A gate would make a
  Done story's residual `documentation` unreachable the moment the sprint closes — undoing, one spec
  later, the two decisions D-66 and D-67 spent on making it surface. Complete records a git fact, not a
  lock; **FRM-001 warns at the transition instead**, which is `SPEC-01` BR-11's shape applied one level up
  and puts the check where the human is. **`SPEC-04` BR-04's candidate set is unchanged and `SPEC-04` owes
  no amendment** — stated explicitly, because the question was handed here twice.
- **D-40's "no legal write path" analysis recurred one object over (D-74).** `Initiative.mergeCommit` and
  `tag` have **no writer**: CNV-002 seeds the two historical Initiatives, no verb in D-40's eleven writes
  either, and W1-S3 needs both the moment Financial Planner's CNV-001 closes. FRM-001 writes them,
  **mandatory on the transition to Complete**, which turns D-62's "Complete means merged and tagged" from
  a description into a constraint.
- **Reviewing the produced spec caught seven defects the writer's own DoD check passed** — the fifth
  session running, and the largest count yet. The sharpest: **§3.2 claimed more than one Active Initiative
  is unreachable in slice 1, and its own FUT-005 disproves it** — `plan_sprint` creates W1-S4 while W1-S3
  is still open, which is also `SPEC-04` FUT-006's fixture, and D-62 gave the Initiative no Planned state
  to land in; BR-20 now names the tiebreak (highest `position`). **FUT-014 rejected a `migration` narrative
  kind with `ASSERT_ENUM`, which cannot fire** — `migration` is a _valid_ `Activity.kind`, so the payload is
  well-formed and the rule broken is the write partition, not the enum; that is D-46's split read
  correctly, and it needed its own key. **BR-32 gained the rejected-write guarantee**, because `SPEC-01`
  BR-05 binds _verbs_ and does not reach a Form, leaving FUT-012's "the Initiative is unchanged" with no
  rule behind it. Plus four fixture fixes — two preconditions asserting D-004 without seeding it, one step
  with no expected result, and a `resolve_defect` call with no resolution, which `SPEC-01` BR-19 rejects.
  **The unreachable-precondition class appeared twice more**, making it five sessions out of five.

### 2026-07-28 — SPEC-04 written: a Recommended stage that surfaces, and the first amendment to an Approved spec

- **Applied `SPEC-01`'s fifth owed amendment** before opening the workshop — FUT-014's accepted FRICEW
  value becomes **`Interface`**, not `Interfaces` (D-60 rules the code-list values singular); the
  rejected value stays `Integration`. One word, no rule or fixture touched. `SPEC-01` stays **Draft**;
  `SPEC-03` §6's row is struck through as applied. Note the row lived in **`SPEC-03` §6 only** —
  `SPEC-01` §6 never carried it, so there was nothing to strike there.
- **Ran the `SPEC-04` workshop over ENH-002 and RPT-002.** Wrote
  `design/specs/SPEC-04-NEXT-ACTION.md` (**Approved**, provisional on **R1 and R9**) with 34 business
  rules, 16 FUTs and two Data Model amendments, and logged **D-66 … D-69**.
- **Re-verification found no drift this time, which is itself worth recording** — it had found some
  three sessions running. The board holds exactly as `SPEC-03` documents it (12 stories, 11 Done,
  Financial Planner's CNV-001 Backlog, nothing In Progress, three Initiatives); `build.js:6-14` still
  declares the same seven phases; all nine stage drivers exist as five commands and four skills.
- **`BA-001` v1.4 had left three values stale that D-60 and D-65 had already ruled on**, all applied
  in-session at **v1.5**: INT-003's and CNV-002's `Interfaces` → **`Interface`** (§2's plurals are
  count-row headings and correctly stay), and RPT-004's "~6 seeded decisions" → **five**. The same
  stale D-09 wording was live twice in this document, §6 and §7, and is fixed. A decision can be
  logged and still not reach the documents it governs — which is the fourth time a re-verification
  pass has paid for itself.
- **The question `SPEC-02` handed here is answered, and it moved more than one line (D-66).**
  `next_action` returns the next incomplete Task in **position order regardless of kind**, carrying
  the kind so the display ranks it. The option rejected is the one that reads as tidier: skipping
  Recommended steps would mean `documentation` is surfaced at **no point in any story's life** — a
  step CNV-001 seeds, `/refresh-docs` drives, and D-56 (5) spent a per-step `description` on. That is
  P3 reintroduced by the object built to remove it.
- **Answering it forced the candidate set, which is the session's real finding (D-67).** Had workspace
  mode considered only Backlog/In Progress Milestones, a Done story's open `documentation` would still
  have surfaced nowhere, because RPT-002's headline is workspace-scoped — D-66 would have been true on
  paper and false in the product. So the resolver now runs on **every Milestone holding an incomplete
  Task** and **never reads `Milestone.status`**: a three-tier rank computed from Tasks alone that
  coincides exactly with `SPEC-02` BR-17's derivation, which also sidesteps D-64's vacuous-derivation
  trap rather than depending on it.
- **D-22's "no specification without a test" was tested against the ordering rule and does not
  reach it.** D-22 refused a Type system because a second type cannot be conjured; a second open story
  is one `plan_sprint` call, which `SPEC-02` FUT-006 already makes. Migrated data exercises the
  degenerate n=1 case and a synthetic fixture exercises n>1, so the rule is written. Scoping it out
  would also have amended BA-001 §6 and left RPT-002 — "the component that must work alone" for PSV
  falsifiable check 3 — with no headline.
- **The tiebreak is where an Approved spec had to be amended.** `createdAt` is not one: CNV-002 loads
  twelve rows in one instant and `plan_sprint` creates a sprint's stories in one call, so it
  degenerates to alphabetical within a batch — CNV before ENH before FRM, which is neither board order
  nor build order. `Initiative.position` and `Milestone.position` are added instead, using ordering
  information `plan_sprint`'s `stories[]` array already carries and currently discards. **`SPEC-03` is
  Approved and was amended in-session** — §2 amendment 12, both §3.1 tables, BR-14a, BR-33a, FUT-001
  and FUT-002. Rules were **inserted as `BR-14a` / `BR-33a` rather than renumbered**, because `SPEC-02`
  and `SPEC-03`'s own FUTs cite BR-15 … BR-34 by number.
- **`R9` now has an owner (D-69).** `SPEC-04` is the first spec carrying a Report and ships
  **provisional on R9** the way `SPEC-01`…`SPEC-03` ship provisional on R1. R9 changes no rule and no
  FUT here — it decides which **origin** serves the page, not what the page says — so it was assigned
  rather than executed mid-workshop: to **Information Architecture**, which D-21 already gives the job
  of composing the four Reports into one page. Assigning it at all is D-39's lesson; an unowned R1 is
  what left "neither module has ever connected to Postgres" to be discovered at the `SPEC-01` workshop.
- **Reviewing the produced spec caught four defects the writer's own DoD check passed** — the fourth
  session running. The real one: **FUT-010's precondition was unreachable through its own guards**,
  naming `commit` as the last incomplete Task and then calling `complete_stage` on it, which
  `SPEC-02` §5 rejects with `verb.stage.notStarted`; `commit` must be **In Progress**. This is the
  third time that exact defect class has appeared — `SPEC-01` FUT-005, `SPEC-02` FUT-016, now here —
  and it is worth naming as a standing check: **a spec that specifies ordering writes fixtures its own
  ordering forbids.** Also: **BR-12 was overclaimed and contradicted by its own FUT-002**, asserting no
  `SPEC-02` guard can refuse the resolved Task when BR-20 plainly refuses `start_stage` on an In
  Progress one — scoped to the verb the payload's `status` names. And two FUT titles cited bare
  `BR-16` and `BR-19` where **`SPEC-04` has rules of those numbers too**, so both now name their spec.
- **D-37 §11.1's amendment trigger was tested a second time and again did not fire.** The positions
  are derived from `plan_sprint`'s existing ordered `stories[]` array, so no verb signature changes —
  D-55's precedent, recorded rather than left silent.

### 2026-07-28 — SPEC-03 written: the verbs cannot perform the migration, and CNV-004 earns its row back

- **Applied `SPEC-01`'s four owed amendments** before opening the workshop — FUT-005's precondition
  mirrored onto `SPEC-02` FUT-014, `MethodologyStep.conditional` restated as a predicate name, the
  `complete_stage` guard precedence added to §5, and BR-13 cross-referenced to `SPEC-02` BR-28. `SPEC-01`
  stays **Draft**; `SPEC-02` §6's four rows are struck through as applied.
- **Ran the `SPEC-03` workshop over CNV-002, CNV-003 and CNV-004.** Wrote
  `design/specs/SPEC-03-FINANCIAL-PLANNER-MIGRATION-LOAD.md` (**Approved**, provisional on R1) with 34
  business rules, 12 FUTs and eleven Data Model amendments, and logged **D-58 … D-65**.
- **The load cannot run on the verb layer, and that is the spec's spine (D-58).** Testing CNV-002/003
  against D-40's eleven found four separate blocks: no verb creates an Area, Engagement or Workspace;
  `plan_sprint` creates Milestones in Backlog, so under D-54 all twelve would get a chain — the exact
  inverse of D-15; `log_defect` requires a `story` and `DEFECT_LOG.md` records only a **Sprint**; and
  `record_test_run` is **structurally blocked**, since `SPEC-02` BR-29 refuses a Not Started target Task
  and W1-S2's Milestones have no Tasks at all. The migration writes through the CAP service layer
  instead — D-05 binds _agents_ bypassing the service layer, the same reading D-20 used to clear the two
  Forms. This also settles where the checkpoint narrative comes from: CNV-003 itself, not FRM-001, which
  is Wave 2 and would have repeated D-51's rejected option B.
- **CNV-004 was hollow and is now rescoped rather than deleted (D-59).** D-54 left it asserting what
  `SPEC-02` FUT-004 and FUT-005 already assert. Widened from the chain alone to the **whole load's
  tie-out** — counts, chain, typing, provenance — which is the reconciliation approach
  `DESIGN_WORKSHOP.md` §4.2 demands of every Conversion and which genuinely spans CNV-002 and CNV-003.
  BA-001 → **v1.4**. The distinction that saves it: `SPEC-02`'s FUTs test whether ENH-001's _rule_ works;
  CNV-004 tests whether _this load's data_ came out right.
- **Re-verifying the source paid for itself three times.** The board held **exactly** as documented (12
  stories, 11 Done, nothing In Progress, three Initiatives, both SHAs and tags confirmed against git) —
  but the checkpoint metrics are misquoted everywhere: BA-001, `PLAN.md` and the brief all say "98.73%
  statements", the checkpoint separates **Statements 98.73%** from **Lines 98.71%**, and `SPEC-01`'s
  `TestRun` carries `linesPct` with **no statements attribute**. The correct seed is **98.71**.
  `DEFECT_LOG.md` has **no story column and no title column**. And the checkpoint records **five**
  decisions, not six — its third narrative bullet says "(see FRM-003 decision 1)" and is that decision
  recorded twice (D-65).
- **A gap between two approved decisions, found only by specifying the object that exercises both
  (D-64).** D-53 and `SPEC-02` BR-17 make `Milestone.status` derived and never written; D-54 fires
  ENH-001 on "created with status Backlog". At creation both cases have zero Tasks and BR-17's "every
  blocking Task is Complete" is **vacuously true over an empty set**, so the derivation returns Done for
  both and cannot discriminate the very case the trigger turns on. It is a **transient creation input** —
  not a stored flag either, which D-54 explicitly rejected. Amends `SPEC-02` §3.2.
- **Reviewing the produced spec caught three defects the writer's own DoD check passed** — the third
  session running that this has been worth doing. BR-23 was one-directional ("resolution only when
  Closed"), so FUT-006's assertion that the three Closed defects **carry** resolutions had no rule behind
  it; §5 claimed a failed migration leaves an **empty** database, which contradicts FUT-012's own second
  fixture, since atomicity is per conversion and a failing CNV-003 leaves CNV-002's rows committed; and
  BR-04 never named **which** conversion emits the `migration` Activity row, which a build persona would
  have had to ask. All three fixed.
- **Other rulings:** FRICEW code-list values are **singular** (D-60), so CNV-002 remaps only two rows and
  `SPEC-01` FUT-014 owes one word; thin sources **derive shape, never linkage** (D-61), so every Defect
  ships with a null story rather than an inferred one; Initiative status is **written**, Active/Complete,
  with new `mergeCommit` and `tag` attributes (D-62); and the migration writes under a dedicated
  **`migration`** identity emitting **two** Activity rows rather than one per row (D-63).

### 2026-07-27 — SPEC-02 written: the guard table, no twelfth verb, and a fourth drift in §5

- **Ran the `SPEC-02` workshop over CNV-001, ENH-001 and WFL-001.** Wrote
  `design/specs/SPEC-02-METHODOLOGY-AND-STAGE-ENFORCEMENT.md` (**Draft**, provisional on R1) with 33
  business rules and 18 functional unit tests, and logged **D-47 … D-57**. All three things `SPEC-01`
  deferred here are discharged.
- **`PLAN.md` §5 had drifted a third time, and this section's claim about itself was also wrong.**
  Re-verifying against `.claude/` before seeding found **UX Test's condition is `shipsUi`, not
  `FRM-*`** (`.claude/commands/ux-test.md:10-12`) — the load-bearing one, because slice 1 carries four
  Reports that all ship pages against two Forms, so the prefix rule would have left UX Test
  structurally absent from the entire project view (D-47). Also: **two of the seven subtasks are
  conditional in the workflow** (`build.js:597`, `:666`), resolved as `smoke` Conditional and
  `coverage` Required, because `build.js:772` always yields a coverage outcome (D-48). And §5's claim
  to be `CNV-001`'s only source is false — `human-review-loop/SKILL.md:11-13` states the same nine
  stages in the same order.
- **A fourth drift, inside `BA-001` itself and dated the same day.** Its CNV-004 row still read
  "Sprint Build's **6** Subtasks" — D-38 corrected CNV-001's row and `PLAN.md` §5 and missed this one.
  Fixed at BA-001 v1.3.
- **D-37 §11.1's amendment trigger was tested and did not fire (D-55).** Every guard is decided from
  `story`, `stage`, `subtask`, `reason` and the caller identity `INT-001` already carries under D-41,
  so none needed a new or changed verb input and **D-37 stands unamended**. The seam held in a
  stronger form than §11.1 anticipated: `SPEC-01`'s `verb.stage.blocked` is the **envelope** and
  `SPEC-02`'s nine `wfl.*` keys (eight since D-245) are the rules inside it. Recorded rather than left silent, because a
  tested-and-held trigger is a finding.
- **No twelfth verb, and D-40's eleven stand (D-50).** With conditionality resolved once at
  instantiation, a step that does not apply is **never created** — so there is nothing to cancel, and
  "the record survives" becomes an invariant (nothing deletes a Task or Subtask) rather than a
  transition needing a verb. `SPEC-01`'s BR-02 is untouched.
- **`BA-001` said ENH-001 fires "on Milestone creation" — which collides with CNV-002 creating twelve
  Milestones of which eleven must get no chain.** Settled as creation-in-Backlog (D-54), which turns
  D-15's policy into a mechanism: you cannot honestly hold a chain for work finished before the system
  existed. **Consequence for `SPEC-03`: CNV-004 stops being an instantiation step** and becomes the
  assertion that the chain came out right.
- **Two more `SPEC-01` amendments surfaced beyond the ones already known.** Its FUT-005 precondition
  names `smoke` open on `financial-planner/CNV-001`, a backend-only Conversion where `smoke` is never
  materialised; and its §5 lists rejection conditions with no precedence, which D-52 now supplies.
  Four amendments are owed in total — listed in §3 and in `SPEC-02` §6, none applied yet.
- **Reviewing the produced spec caught two defects the writer's own DoD check passed.** A business
  rule was missing for D-56's `start_stage`-returns-subtasks ruling, leaving §3.3 citing a rule that
  said nothing about it and FUT-006 asserting behaviour no rule carried; and FUT-016's precondition
  was **unreachable through its own guards** — `functional-test` In Progress while `test-quality` was
  Not Started is a state BR-19 refuses to create. Both fixed. The second is the same defect class as
  the `SPEC-01` FUT-005 problem, which is worth noting: a spec that specifies ordering can write test
  fixtures its own ordering forbids.

### 2026-07-27 — SPEC-01 written: eleven verbs, four of them forced

- **Ran the `SPEC-01` workshop over `INT-001`** — 18 questions across six rounds, no `[WORKSHOP]`
  placeholder surviving. Wrote `design/specs/SPEC-01-MCP-INTENT-VERB-LAYER.md` (**Draft**) with 29
  business rules and 16 functional unit tests, and logged **D-40 … D-46**.
- **The verb inventory was the real gap, and it grew from seven to eleven (D-40).** D-05 sketched six
  and D-20 added `plan_sprint`; testing that list against every slice-1 object that has to write
  found four with no legal write path — which matters _only_ because D-05 removed the CRUD escape
  hatch, so an unlisted capability is unreachable rather than merely awkward. Added:
  `record_test_run` (INT-004 writes a `TestRun`), `reopen_stage` (WFL-001 owns stage reopening),
  `resolve_defect` (**CNV-003 seeds defect D-004 as Open, and nothing could ever have closed it**),
  and `complete_subtask` (RPT-003 displays subtask state). No `complete_story` — a Milestone's state
  is derived, so nothing can advance a story past its own methodology.
- **Two rulings whose consequences are worth knowing before they surprise someone.** Activity events
  emit _inside_ the verb's transaction (D-42), so the log only ever records what happened — and a
  rejected call therefore leaves **no trace at all**, making enforcement invisible in the timeline.
  That is written as a carve-out and as a cross-spec note against RPT-004, not left to be
  rediscovered. And agents write under their **own** identity rather than a shared `claude-agent`
  (D-41), which is what makes "who advanced this stage" a queryable fact — at the stated cost that a
  caller declaring itself falsely is unprovable.
- **The template's §2 had nothing to point at, and the fix is cross-spec (D-43).** DESIGN_WORKSHOP
  §4.1 wants a DM-001 entity table, but this module runs Workshops at stage 5 and Data Model at
  stage 9. Each spec's §2 now _states_ the entities and attributes it requires, as an **input** to
  Data Model rather than a reference to it — so the model gets built from twelve specs' worth of
  stated requirements instead of guesses. Applies to all twelve specs.
- **R6's shape recurred one object over (D-44).** `.mcp.json` is gitignored (`.gitignore:13`) and
  untracked, exactly like `.claude/settings.json` — so INT-001's server registration would be absent
  on a fresh clone while INT-006's linter and hook installer survived. It ships as a tracked
  installer on D-32's precedent. Root `CLAUDE.md` claimed `.mcp.json` was a repo artifact; corrected.
- **Addressing is workspace-qualified (D-45)** — `financial-planner/CNV-001`, with a bare story ID
  **rejected rather than resolved**, because BA-001 §3.3 documents five IDs live on both modules'
  boards and the cheap option fails by writing to the wrong story rather than by erroring.

### 2026-07-27 — Workshops opened: grouping settled as D-37, two documents found stale

- **Settled the grouping before running any workshop (D-37).** `DESIGN_WORKSHOP.md` §3 is the
  planner's own 21-spec cut over 43 objects and is not inherited; its _principle_ is. Applying that
  principle to 22 objects gives **twelve specs** — five grouped, seven standalone — recorded as
  `BUSINESS_ARCHITECTURE.md` §11 rather than only in the decisions log, because `/workshop` Phase 0
  reads a module grouping table and derives one only when there is none. Without it the same question
  would have been re-litigated at the start of all twelve sessions, with no guarantee of the same
  answer twice. **Spec number is build order**, which the planner's numbering is not — it needs §8 as
  a second table to reconcile the two, and one sequence needs no reconciliation.
- **The contested cut is `SPEC-01`.** `complete_stage`'s failure modes _are_ `WFL-001`'s rejections,
  so merging `INT-001` and `WFL-001` was a real option. Split, on the seam BA-001 §4 already drew:
  INT-001 says _that_ a rejection surfaces as a typed MCP error, WFL-001 says _which_ rejections
  exist. Recorded with its own amendment trigger — if `SPEC-02`'s workshop cannot state a guard
  without changing a verb signature, D-37 gets amended rather than quietly patched.
- **`PLAN.md` §5 had drifted from `.claude/`, and §5 is `CNV-001`'s only source (D-38).** Sprint
  Build has **seven** subtasks, not six — `build.js:7-13` declares a `Handoff` phase both this
  document and BA-001 omitted. That is the load-bearing one: Handoff is where the build workflow
  writes the sprint board, the exact write `INT-002` rewires onto `complete_stage`, so a chain seeded
  six deep would have left the migration's most-cited handoff with no node to land on. Stages 4 and 5
  also still named bare agents rather than the `/functional-test` and `/ux-test` commands D-35
  authored. A continuity doc naming a superseded driver is P4 — in the document the seed reads from.
- **R1 was attempted and is worse than the research recorded (D-39).** Postgres is listening on 5432
  and `@cap-js/postgres` is installed, so the spike was cheap — but the server accepts neither an
  empty password nor the default, and `Financial Planner/package.json:82-88` declares
  `"password": ""`, which SCRAM rejects outright. **Financial Planner has never connected to this
  Postgres either**; all six of its integration suites run `--in-memory` on SQLite. R1 is unproven
  for _both_ modules. Deferred to **Data Model**, together with standing the binding up; `SPEC-01`
  ships **provisional on R1** with the dependency stated in the spec rather than left in a register.
- **The Scaffold push carry-forward is closed** — all four branches are on the remote and
  `sprint/W1-S3` is in sync with its upstream.

### 2026-07-27 — Scaffold complete: module wired, root §Undecided emptied, R2 and OI-03 closed

- Authored `/scaffold-module` + the `scaffold-writer` agent (D-14 — skills as their stage
  arrives), then ran the stage. Created `Project Tracker/` with `package.json`,
  `eslint.config.mjs`, `tsconfig.json`, `CLAUDE.md` and an empty `db/ srv/ app/ test/` skeleton.
  **No FRICEW object was built** — structure only.
- **Root `CLAUDE.md` §Undecided is empty.** All three items closed: namespace (D-03),
  cross-module data (D-29), shell (D-30). The section became **Cross-Module Rulings**, and R9's
  unexecuted cross-origin problem is written into it rather than left in the research pack where
  a future module would not look. One new item opened: where the shared standards live, which a
  second module _in build_ should trigger.
- **R2 is settled by execution, not by reasoning (D-33).** `CDS_TYPESCRIPT=true` plus a `tsx`
  loader — both required, independent levers. Node 22.19's native type stripping is **not**
  sufficient: the shared `tsconfig.base.json` sets `module: Node16`, so source imports a sibling
  as `./types.js` and strip-only mode cannot resolve that to `./types.ts`. Financial Planner
  writes `.js` specifiers in every relative import, so this is the repo idiom. `tsx` alone fails
  differently and more quietly — the service starts, then rejects every call with "no handler",
  because the resolver never offered the file. `INT-001` and `INT-004` are unblocked.
- **Scaffolding broke Financial Planner and the verification caught it (D-34).** Adding the
  second workspace package made npm hoist one CAP runtime for the whole repo and pull 9.9.3 via
  `@cap-js/cds-test`'s `>=8.8` peer range — **68 tests across 6 suites failed** mid-sprint, because
  9.9.x `await`s `cds.plugins` in `bin/serve.js` and Jest's CJS VM rejects the dynamic import.
  `@sap/cds` is now pinned to `9.8.4` at the root and in both modules; FP is back to 286/286.
  npm `overrides` was tried first and is silently ignored when it conflicts with a direct
  dependency. Also hit: `@cap-js/cds-types`' `postinstall` symlink for `@types/sap__cds` does not
  survive an incremental install, which fails every module's `tsc`.
- **OI-03 closed (D-35).** Authored `/functional-test` and `/ux-test`; gave `/human-review-loop`
  a chain position and the rule that an agent may never close the stage on its own behalf. All
  nine Sprint Build stages now have an invocation point — which the project view depends on,
  since a next action naming an unrunnable stage is the P4 defect the module exists to remove.
- **The second module falsified three shared claims, all fixed at the root (D-36).** The `lint:*`
  block is not copy-verbatim safe (`lint:ui5` names a planner app folder); `lintNoTrackingIds.ts`
  crashed on a `scripts/` folder only the planner has; and `eslint` exits 2 on an empty source
  tree. The root's linter count read 20 and is 21.
- **Git remote configured** — `https://github.com/sseryani98/LifeOS.git`. Nothing pushed yet.

### 2026-07-26 — Research complete: pack written, OI-01 and OI-02 closed, BA-001 → v1.1

- Ran `/gather-research` in a fresh agent, deliberately without this thread's context, on four
  topics. Wrote `research/` — six documents, all **Draft**. Gate verdict: **GO WITH CAVEATS**.
- **D-05 holds, and was proven rather than argued.** A spike executed CAP `before`/`on`/`after`
  handlers, `ASSERT_MANDATORY`, `ASSERT_RANGE`, managed fields and transaction rollback with
  `cds.app === undefined` and zero server handles, plus a full MCP stdio → CAP round trip with a
  handler rejection surfacing as a typed error. **Wave 1 may proceed on `INT-001`.**
- **Fourteen prior assumptions graded; the refutations were the valuable output.** A bare
  `cds.connect.to()` **throws** — D-05 named a mechanism that fails as written, so the sentence
  was amended and the decision kept (D-28). `INT-001`'s OI-02 carve-out was **inverted** — two
  models makes it simpler, not harder. **CAP has no data export at all**, so OI-01's assumed
  mechanism does not exist and had to become an object. **`.claude/settings.json` is
  gitignored.** **`MultiEdit` is not a tool.** Financial Planner **already runs a hand-built
  shell**, so "nobody has checked" was wrong for the single-module case.
- **Five decisions ruled: D-28 … D-32.** Two CDS models and separate Postgres databases (D-29);
  one shared UI5 shell, non-negotiable, which composes with D-29 because a shell needs one
  _origin_ rather than one service (D-30); `pg_dump -Fc` plus a built CSV exporter to a git
  remote (D-31); `INT-006` matcher and installer-script corrections (D-32).
- **BA-001 amended to v1.1 — 21 → 22 objects.** `INT-007` Project State Exporter added, typed
  as an **Interface** rather than the Conversion D-27 pre-labelled it: a recurring exporter
  inside §5's strict `CNV-001 → … → CNV-005` execution chain would not belong there.
- The research agent **declined to write to the decisions log**, correctly — it ran unattended,
  and every entry would have asserted a ruling not yet made. It staged five proposals instead.
- **The repo has no git remote at all.** So "survives laptop loss" is a property the current
  markdown state does not have either — the migration is not taking away something already held.

### 2026-07-26 — Scope complete: BA-001 written, 21 objects in 3 waves

- Ran `/generate-business-architecture`: two scouts in parallel (the PRD; the repo migration
  and rewiring surface), boundary and pile confirmation, eleven scoping forks worked through,
  `ba-writer` production.
- Wrote `design/BUSINESS_ARCHITECTURE.md` (BA-001, **Approved**) — 21 objects: 6 Interfaces,
  5 Conversions, 3 Enhancements, 2 Forms, 4 Reports, 1 Workflow. Waves are _the store exists_
  (7) → _Sandro can see and steer it_ (8) → _cutover_ (6).
- Appended **D-19 … D-27** to the decisions log. The load-bearing ones: Defect is its own
  entity with four registers written and three shown (D-19); slice 1 ships two Forms plus a
  `plan_sprint` verb, because cutover otherwise removes the only way to create a sprint
  (D-20); the rewiring surface is ten files, not eight (D-23); no stage history is backfilled
  and `TestRun` starts at FP's CNV-001 (D-24); the Activity log is a side effect of the verb
  layer rather than an object (D-25).
- **D-26 corrects D-10** — `gate-runner` cannot write the `TestRun`. Its tools are
  `Read, Grep, Bash`, it has no write channel, and it carried zero retired-path references so
  it was invisible to the original surface measurement. The write moves to
  `generateTestReport.ts`, which already runs as `posttest` and already holds the Jest JSON.
- **P2 is knowingly unserved by slice 1** — D-11 executing as written. PSV §4 falsifiable
  check 6 cannot be evaluated until a later slice. Recorded in BA-001 §3.2, not left silent.
- Corrected two factual errors in PSV-001 §2 that the scouts caught against the repo: the
  defect log holds **four defects, one still Open** (it said "currently empty"), and **11 of
  12 stories are Done** (it said 12). Both are the P4 error class, in the traceability root.
- Settled the linter count, which four documents disagreed on: **20 wired `lint:*` scripts**,
  21 linter files on disk — `lintI18n.ts` exists in `Standards (Technical + Linting)/scripts/`
  but is not wired into any npm script.
- **D-21 settles stages 6–8**: IA, Design System and Theme run in full, because four Reports
  and two Forms is a real UI.

### 2026-07-26 — Ideate complete: PSV-001 written, decisions log seeded

- Moved the staged skills/agents from `Project Tracker/_claude-staging/` into `.claude/` and
  deleted the staging folder.
- Ran `/generate-problem-statement-vision`: three scouts (prior material, FP precedent, repo
  constraints), gap map confirmed by Sandro, gap interview, vision-writer production.
- Wrote `design/PROBLEM_STATEMENT_AND_VISION.md` (PSV-001, **Draft** — amended by later
  stages, Approved only at design close) and seeded `design/DECISIONS_LOG.md` with
  D-01 … D-18 and OI-01 … OI-05. All eight Definition-of-Done checks passed.
- Problems were reframed **module-wide** during the interview (P1 integrity-is-manual as the
  foundation, P2 fragmented project universe, P3 invisible process, P4 reconstruction tax,
  P5 history-as-prose); slice 1 is cut from them in PSV §6, not the other way round.
- Rulings landed: cutover before **CNV-001**, since FRM-001 is Done (D-13); FRICEW type is
  **Interfaces** (D-09); decisions log at `design/DECISIONS_LOG.md` (D-17); source precedence
  PLAN > KICKOFF > PRD > BLUEPRINT (D-18); root `CLAUDE.md` §Undecided update owed at
  Scaffold (D-03).
- Deleted `IDEATE_KICKOFF.md` per its own instruction, after verifying every ruling it
  carried now lives in PSV-001, the decisions log, or this file.

### 2026-07-26 — Foundations settled, Plan-phase skills authored

- Read the PRD, `METHODOLOGY_BLUEPRINT.md`, `IDEATE_KICKOFF.md`, and FP's current board.
- Settled all twelve decisions in §2, including the three framing forks the kickoff note left
  open and two `CLAUDE.md` "undecided" items.
- Verified FP's namespace is `com.financialplanner` and measured the rename blast radius.
- Authored three Plan-phase skills with four companion agents:
  - `/generate-problem-statement-vision` + `vision-writer`
  - `/generate-business-architecture` + `domain-scout`, `ba-writer`
  - `/gather-research` + `research-scout`
- Rewrote `IDEATE_KICKOFF.md` with the settled decisions.
- Added the **Rewire tooling** stage (§6): measured the eight-file migration surface, decided
  `/pm-update` retires down to a thin git-vs-state and catalogue-vs-backlog reconciler, and
  specified two deterministic guards — a hard-denying `PreToolUse` hook and a
  `lintNoMarkdownState` linter — both enabled at cutover, not before.

**Tooling constraint discovered:** the Cowork device bridge **cannot write into `.claude/`**
("Writing to .claude is not permitted via remote tools"). Skills and agents authored in a
Cowork session must be staged elsewhere and moved locally. The three skills above were staged
to `Project Tracker/_claude-staging/` — copy `skills/*` → `.claude/skills/` and `agents/*` →
`.claude/agents/`, then delete the staging folder.

**Also note:** past chat transcripts are not reachable from a Cowork session — Claude Code
stores them under the user's home directory, which the bridge cannot access.
`DESIGN_PHASE_TIMELINE.md` is the closest record of how FP's artifacts came to be.

---

## 9. Related documents

| Document                                                 | What it holds                                                                                                                                                                                                                                                     |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Project Tracker/PRD.md`                                 | Full product design. Slice 1 is a small fraction of it.                                                                                                                                                                                                           |
| `Project Tracker/design/PROBLEM_STATEMENT_AND_VISION.md` | PSV-001 — the traceability root: problems P1–P5, scope, boundary.                                                                                                                                                                                                 |
| `Project Tracker/design/BUSINESS_ARCHITECTURE.md`        | BA-001 v1.15 — the FRICEW catalogue and the story backlog. 22 objects, 3 waves, deferred items in §3, **the 12-spec grouping in §11**.                                                                                                                            |
| `Project Tracker/design/specs/`                          | The twelve functional specs, written in `SPEC-01` → `SPEC-12` order. Grouping and membership are BA-001 §11. **12 of 12 written, all Approved.**                                                                                                                  |
| `Project Tracker/research/`                              | Seven research documents plus `README.md` — the index, assumption ledger, open risks and gate verdict. All **Draft**.                                                                                                                                               |
| `Project Tracker/design/INFORMATION_ARCHITECTURE.md`     | IA-001 — page and route decomposition, navigation, shell placement and origin. **Approved.**                                                                                                                                                                      |
| `Project Tracker/design/DESIGN_SYSTEM.md`                | DS-001 — build technology, theme, density, layout, controls, semantic roles, status indicators, state conventions. **Approved.**                                                                                                                                  |
| `Project Tracker/design/THEME.md`                        | TH-001 — theme ownership, the inherited palette, semantic token resolution, border radius, contrast and the CSS contract. **Approved.**                                                                                                                           |
| `Project Tracker/design/DATA_MODEL.md`                   | DM-001 — 13 domain entities, 12 code lists, relationships, constraints, sort keys and the read projection. **Approved.**                                                                                                                                          |
| `Project Tracker/design/DATA_MODEL.md` §15               | The R1 execution record — 20/20 checks on PostgreSQL 17.6, and the four constraint mechanisms it corrected.                                                                                                                                                       |
| `Project Tracker/design/TECH_STACK.md`                   | TS-001 — versions and their pins, process topology, the service split, libraries, implementation loading, the DB binding and its credential, runtime flags, profiles, the origin, structure and the run story. **Approved.**                                      |
| `Project Tracker/design/TECH_STACK.md` §11.1             | The reverse-proxy execution record — `$batch` POST and an OData write, in a real browser, under `NODE_ENV=production`, with zero CORS headers.                                                                                                                    |
| `Project Tracker/design/TEST_STRATEGY.md`                | TST-001 — tooling, harness loading, the tier list, per-tier standards, the assertable surface, the test profile's blind spot, test data, file structure, coverage targets and their layer mapping, the FUT contract, run recording and enforcement. **Approved.** |
| `Project Tracker/design/TEST_STRATEGY.md` §4             | The harness execution record — `cds.test` **can** load a `.ts` service impl, and omitting the lever is a silent pass rather than an error.                                                                                                                        |
| `Project Tracker/design/TEST_STRATEGY.md` §14            | The FUT coverage contract — all 211 Functional Unit Tests classified onto six destinations.                                                                                                                                                                       |
| `Project Tracker/design/BUILD_PLAN.md`                   | BP-001 — the story list, story zero, the sprint plan, the definition of done, per-story test obligations, cross-story contracts, the deferred change docket, progress tracking and enforcement. **Approved.**                                                     |
| `Project Tracker/design/BUILD_PLAN.md` §4                | Story zero — the eight things three documents assigned to "the first build story", each resolved to `S-00` or to a named human prerequisite.                                                                                                                      |
| `Project Tracker/design/BUILD_PLAN.md` §12               | The deferred change docket — eight owed changes, four of them sharing one unblocking event that is downstream of this plan.                                                                                                                                       |
| `Project Tracker/design/DECISIONS_LOG.md`                | D-01 … D-301 with full rationale. (`IDEATE_KICKOFF.md` was scratch — absorbed and deleted 2026-07-26.)                                                                                                                                                            |
| `Standards (Documents)/METHODOLOGY_BLUEPRINT.md`         | The methodology→tooling map. **§7 is partly superseded** — the module is real, not a generator, and it writes rather than only reads.                                                                                                                             |
| `Financial Planner/design/`                              | The artifact set this module's design phase mirrors.                                                                                                                                                                                                              |
| `Financial Planner/design/DESIGN_PHASE_TIMELINE.md`      | How the design phase actually ran, step by step.                                                                                                                                                                                                                  |
