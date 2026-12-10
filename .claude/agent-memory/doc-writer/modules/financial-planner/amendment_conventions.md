---
name: fp-amendment-conventions
description: Financial Planner spec-amendment and /build registration conventions found on disk (status, code lists, board reopen, BUILD_PLAN prompts)
metadata:
  type: project
---

Checked 2026-12-10 (FRM-010 rework, D-338). Re-verify; these are on-disk conventions, not rules.

- **No Draft marker on amendments.** SPEC-02's D-336/D-337 rows keep `Status: Approved` and add a plain
  Change History row (author `Sandro & Claude` or `Claude`). Do the same and say so.
- **Label code lists are not DM-001 entities.** `CategorizationStatusType`/`TransactionSourceType` have
  no §3 row; the enum rows (§5.1, §9) say "labels from the `X` code list". A record asking for a
  "reference-entity row" contradicts this — write the enum-row note instead (DM-001 §2 counts stay).
  `CLAUDE.md`'s "N reference entities" counts `^entity` in `db/reference/schema.cds` (26 → 27).
- **Board reopen:** FRM-001's 2026-11-04 reopen only rewrote its Done row's description in place (git
  `77fd778`). A story reopened from an earlier sprint has no precedent; D-338 added a W1-S3 Backlog row
  and set the old sprint row's status to `Done — reopened <date> in W1-S3 (D-nn); see the W1-S3 Backlog`.
- **BUILD_PLAN §6 prompts:** a rework prompt takes the next number in its sprint and an
  **Execution order** line under the §6.3 header places it; §7 table row + "N prompts" header + BP-001
  Change History. Blocks keep `Co-Authored-By: Claude Code <noreply@anthropic.com>` as written.
- **Prettier:** every FP design doc touched (SPEC-01, DM-001, DESIGN_SYSTEM, BUILD_PLAN, SPRINT_BOARD,
  CLAUDE.md, DECISIONS_LOG) was already unclean — never `--write`. Line endings differ per file
  and flip between runs: count per file with Python (`grep $'\r$'` returns 0 in Git Bash).
  `prettier --check` also warns on a content-clean CRLF working copy (HEAD stores LF; DECISIONS_LOG
  was content-clean after D-340 … D-345). Real check, from the root:
  `npx prettier --stdin-filepath "$f" < "$f" | diff --strip-trailing-cr "$f" -`.
- **`D-036` / `D-051` (three digits) are DEFECT IDs** in `project/DEFECT_LOG.md` (the code-list
  label pattern), not decisions; decisions D-36 / D-51 are unrelated. Cite them as "defects D-036, D-051".
- **FPM precedent:** `app/connection-manager` is already an FPM custom page (`AppComponent`,
  `sap.fe.core.fpm` target, `BasePageController`, annotations loaded by `app/<app>/index.cds`). The
  shell mounts apps by component + route + hash (`app/shell/constants.ts`), so keeping those keeps the shell untouched.
- **Postgres deploy needs `--profile production`.** FP's default `[development]` profile binds
  in-memory SQLite (`npx cds env requires.db.kind` → `sqlite`), so a bare `cds deploy` (what
  BUILD_PLAN §5 says) never touches `financial_planner`. Client tools live in
  `Program Files/PostgreSQL/17/bin`, not on PATH. Procedure now in TECH_STACK §8 (D-339).
- **Bundled prompt, one board row:** `/build` builds a story alone and drops `bundledWith`
  siblings' scope. D-339 registered ENH-009 + FRM-001 as FRM-001 only, so Prompt 5 states the
  ENH-009 backend is in FRM-001's scope. Do the same, and report the untouched sibling Done row.
