# Harness Backlog

Improvements to the agentic setup itself (agents, skills, workflows, hooks, linters), not module
features. **Owner:** Sandro. Every item stays **Open** until Sandro picks an option; options are
candidates, not decisions. _verify_ marks an unconfirmed assumption about tooling.

| ID   | Item                                         | Status |
| ---- | -------------------------------------------- | ------ |
| H-01 | Combat entropy                               | Open   |
| H-02 | Keep documentation in sync with code         | Open   |
| H-03 | Stay current with CAP / UI5 releases         | Open   |
| H-04 | Domain-expert roles/agents to chat with      | Open   |
| H-05 | doc-writer theme brief ambiguities           | Open   |
| H-06 | Hidden scenario holdout for the implementer  | Open   |
| H-07 | Full gate outside the agent loop             | Open   |
| H-08 | Measure defect escape rate                   | Open   |
| H-09 | Red-team probing for business-rule loopholes | Open   |

## H-01 Combat entropy

**Gap.** Agent output drifts: one-off patterns, stale memory, sprawl. `.claude/settings.json`
`permissions.allow` holds ~79 entries, many one-off. Agent memory has no review or expiry step.
Done 2026-11-04: `lint:harness` and the per-edit `lintOnEditHook.mjs` (`installHooks.mjs`).

- **A. Scheduled entropy sweep.** Weekly read-only run of `cap-annotation-hunter`, `/pm-update` and
  the quality workflows, one report to triage.
- **B. Entropy metrics.** Track lint-disable count, allow-list size, agent-memory size, files over
  N lines; flag growth.
- **Unverified tweak:** `asyncRewake: true` on the edit hook, so a clean edit costs nothing.

## H-02 Keep documentation in sync with code

**Gap.** `/refresh-docs`, `lint:doc-claims` and `/pm-update` run only when invoked.

- **A. Gate it.** `build.js` runs `/refresh-docs` and `lint:doc-claims` at story close.
- **B. Change-coupling warning.** Flag a diff touching `db/` or `srv/` with no `design/` change.
- **C. Generate facts.** Derive entity, service and verb tables from code instead of hand-writing.

## H-03 Stay current with CAP / UI5 releases

**Gap.** `@sap/cds` is pinned (9.8.4); nothing watches what newer releases change.

- **A. Release-watch task.** Monthly read of CAP and UI5 release notes, mapped to an impact report.
- **B. Canary upgrade.** A worktree bumps the pin and runs the full suite.
- **C. `/cap-ui5-upgrade` skill.** A + B, outcome recorded as a D-nn.

## H-04 Domain-expert roles/agents to chat with

**Open question:** which domains (CAP, UI5/Fiori, testing, planner rules, Project Tracker/MCP)?

- **A. Expert skills** loaded into the main chat, like `mcp-surface-critic`.
- **B. Expert subagents** with their own memory. _verify_ whether a subagent can be chatted with.
- **C. Hybrid:** a thin skill backed by a subagent for deep reading.

## H-05 doc-writer theme brief ambiguities

From `doc-writer`'s 2026-11-04 dry run on `THEME.md`. All in `generate-theme`'s standard and brief:

- Fixed section names, or only fixed questions?
- Question 11 for an inheriting module: allow "cite, don't copy" (D-154)?
- Contrast scope: icons (3:1), inherited chrome, button text on the accent?
- Status renderings and icon colour have no record field.
- Process decisions (D-158, D-159) have no home in the 15 questions.
- Date, Version and decision IDs on a re-render of an existing document.

## H-06 Hidden scenario holdout for the implementer

**Gap.** Tests are frozen but visible, so the implementer can fit code to assertions, not rules.

- **A. Holdout suite** in a path the implementer cannot read, run at the gate. _verify_ a Read
  deny holds for subagents and `Bash cat`.
- **B. Thin the brief:** BRs only, no FUT steps.
- **C. Gate on FUTs:** a failed FUT blocks Build Done.

## H-07 Full gate outside the agent loop

**Gap.** Git `pre-commit` runs lint only; `tsc`, tests and `cds build` run only inside workflows.
No CI.

- **A. Extend pre-commit** to `tsc` + tests for modules with staged changes (slower commits).
- **B. Pre-push** runs the full gate; lint stays on commit.
- **C. CI** via GitHub Actions, only if the repo gets a remote.

## H-08 Measure defect escape rate

**Gap.** `/human-review-loop` fixes escapes but nothing counts them.

- **A. Log per story:** findings Sandro caught vs the gate/testers caught.
- **B. Project Tracker `logDefect`**, tagged by the stage that should have caught it.
- **C. Fold into H-01 B.**

## H-09 Red-team probing for business-rule loopholes

**Gap.** `functional-tester` probes stay near the happy path; nothing tries to reach a state the
BRs forbid. The MCP verbs are the only write path (D-05), so a loophole there matters most. Not
inside `/build`: adversarial findings would loop the gate.

- **A. Widen the probes (recommended first):** a "loophole" probe category in `functional-tester`.
- **B. Separate red-team stage** after `/functional-test`, with `defect-sweep` triage. Only if A
  keeps finding real issues.
