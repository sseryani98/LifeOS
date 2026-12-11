---
name: tooling-gotchas
description: Shell/tooling traps hit while editing specs in this repo (Git Bash on Windows)
metadata:
  type: feedback
---

- **A Bash heredoc feeding a Python edit script that contains `'''` and apostrophes fails** with `unexpected EOF while looking for matching ''` and writes nothing, even with a quoted `'EOF'` delimiter. Use the Edit tool (several parallel Edits) for multi-hunk spec changes instead.
  The same failure hits JS template literals (`${...}`) inside the heredoc.
  **Why:** lost one round-trip on 2026-11-02 editing readPath.test.ts.
- **`python` and `python3` both run from Bash here** (rechecked 2026-12-10; the 2026-11-03 Store-launcher REPL hang is gone). `perl -0pi -e` still works for a multi-line source mutation in a prototype.
- **Prototype mutation, fast path**: `tar --exclude=coverage --exclude=design --exclude=research -cf - . | (cd ../.proto-pt && tar -xf -)`, `sed`/`perl` the mutation, run one spec, `rm -rf`. Under a minute for a pure verb guard.
- **Git Bash `sed -i` rewrites a CRLF file as LF** (every line, silently; `file` shows the CRLF gone, git warns "LF will be replaced by CRLF"). After a line-addressed `sed -i` on a test file, restore with `perl -pi -e 's/\r?\n/\r\n/' <f>` and re-run `file` (FP transaction specs, 2026-12-10).
- **`prettier --check` is not a gate**: untouched specs (harnessLever, registers) already fail it. Gate is eslint + `lint:test-*` + tsc + jest; do not "fix" formatting in files outside the item.
- **Both modules have their own `node_modules/`** (not only the root; Project Tracker's holds `@sap`), so a tar'd prototype (`--exclude=node_modules`) needs it linked: from Bash run `powershell -NoProfile -Command "New-Item -ItemType Junction -Path '.proto-x\node_modules' -Target 'Financial Planner\node_modules'"` (`cmd //c mklink /J` fails with "Invalid switch" under Git Bash). `Remove-Item` on the junction throws NullReferenceException; git-bash `rm -rf .proto-x` unlinks it without touching the target (verified 2026-11-04: target intact, suite green).
