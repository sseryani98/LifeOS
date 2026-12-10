---
name: doc-editing-mechanics
description: Line endings, prettier state and Bash heredoc pitfalls when editing Project Tracker design docs
metadata:
  type: reference
---

- **Line endings differ per file, and they flip.** 2026-11-02: `TECH_STACK.md`, `DATA_MODEL.md`
  CRLF; specs, `DECISIONS_LOG.md`, `TEST_STRATEGY.md` LF. 2026-12-08: `DECISIONS_LOG.md` was CRLF
  and `DATA_MODEL.md` LF. Run `file` on each target every time; never trust this list. A multi-line
  exact-match replace fails on CRLF unless normalised first.
- **Run `npx prettier --check` (from the repo root) before `--write`.** `DECISIONS_LOG.md`,
  `TECH_STACK.md` and `DATA_MODEL.md` were already prettier-unclean, so `--write` would churn the
  whole file; there, add table rows unpadded or pad by hand. Specs and `TEST_STRATEGY.md` were clean,
  so `--write` safely re-pads their tables.
- **Financial Planner (2026-11-04):** `design/TEST_STRATEGY.md` and `design/user-profile/DECISIONS_LOG.md`
  are LF; TEST_STRATEGY was prettier-unclean (two hand-added rows), the log was clean. Exact-match
  prefixes like `| **Frontend**` hit both §2 and §10 — include the padding or more text.
- **Large Bash heredocs carrying JSON/markdown failed** with `unexpected EOF while looking for
  matching '` even when quoted `<<'EOF'`. Reliable path: Write the replacement pairs to a JSON file in
  the scratchpad, apply with a small Python script that asserts each old string matches exactly once.
  Even a short Python heredoc doing `str.index('\\n…')` failed (2026-11-02) — Write the script file
  and fix it with Edit. **2026-12-09:** quoted heredocs (`python - <<'EOF'`,
  `cat > scratch/x.py <<'EOF'`) do work for ~150-line `rep(old,new)` scripts with backticks and `"`
  (assert `count==1` per pair); only backslash escapes in the payload get mangled. Prefer the
  scratch file: it is easier to re-run.
- **Never exact-match a padded table row.** Trailing pad widths differ row to row (DM-001 §9's
  `storyId` row failed on its spaces). Insert rows by line prefix (`startswith` → insert after), and
  replace a cell by matching only up to its text, leaving the padding and `|` in place.

Related: [[amendment-ripple-checks]].
