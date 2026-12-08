# Per-agent memory process — how the repo defines it (rules, wiring, enforcement)

State: 2026-12-08, branch `sprint/W1-S3`, working copy (uncommitted edits included). All paths are relative to `c:\Projects\Life OS\`. Citations are `file:line`; "cmd:" marks a fact observed by running a read-only command rather than read from a line.

## 1. What does `agentMemoryBlock.md` say, how is it stamped, and does every agent carry it?

### Takeaway
One 30-line canonical block, "Learn from every task", is the entire written process. It is stamped verbatim (agent name substituted) as the last section of all 12 agent files, and `lint:harness` passes today. Only 10 of the 12 agents have a memory folder: `domain-scout` and `smoke-tester` carry the block but have never written anything.

### Cited Findings
- The block's rules, in order — `Standards (Technical + Linting)/agentMemoryBlock.md`:
  - Read: "`MEMORY.md` is loaded into your prompt ... Apply it before you start" (:3-4).
  - Location: memory dir is the repo root's `.claude/agent-memory/{{agent}}/`, "never a module's"; the harness resolves the path from the start folder, so a module-started run "loads an empty module copy"; the agent must then Read the root file itself and write there (:6-9).
  - Write trigger: "Before you return, spend one step on it" (:11).
  - What qualifies: only something "reusable a future run would otherwise rediscover — a gotcha, a leak point, a check that caught a real defect, a brief that misled you"; "One concrete bullet with its evidence (file, value, selector). Never this task's results." (:13-15).
  - Hygiene: sharpen instead of near-duplicating; delete a lesson proved wrong (:16). `MEMORY.md` under 200 lines, grouped by theme, detail in a linked topic file (:17).
  - Routing by reach (:18-21) and by layer (:22-25) — see section 5.
  - Concurrency: "Edit in place, never rewrite the whole file — parallel runs of you may share it." (:26).
  - Null outcome: "Nothing new learned is a normal outcome. Write nothing." (:27).
  - Scope of write permission: "Memory writes go only to your memory directory. That is the single exception to any rule above about what you may edit — it loosens nothing else." (:29-30).
- Stamping mechanism — `Standards (Technical + Linting)/scripts/lintAgentPrompts.ts`: `expectedBlock()` reads the canonical file, normalises CRLF, replaces `{{agent}}` with the file's basename (:129-131). `checkAgent()` finds the heading `## Learn from every task` (:12, :140); a missing heading is a violation, or with `--write` the block is appended (:142-146). Everything from the heading to end-of-file must equal the block exactly (:147-148), so the block must be the file's final section; `--write` truncates and restamps from the heading down (:149-152).
- Wiring: root `package.json:17` defines `lint:harness`; `package.json:13` runs it first in `npm run lint`; `.git/hooks/pre-commit` runs `npm run lint` (untracked hook, per `.claude/skills/human-review-loop/SKILL.md:44`). Root `CLAUDE.md:117-119` documents the rule and `--write`.
- Current result — cmd: `npm run -s lint:harness` → "Checked 12 agent(s), 107 file(s) ... Harness prompts are in sync."
- All 12 agent files carry the heading and the root-path line — cmd: grep per file. Heading line / path line: build-briefer :88/:93, doc-writer :80/:85, domain-scout :102/:107, functional-tester :129/:134, gate-runner :33/:38, implementer :71/:76, quality-reviewer :58/:63, research-scout :155/:160, smoke-tester :58/:63, test-author :61/:66, ui5-test-author :81/:86, ux-tester :82/:87 (all under `.claude/agents/`).
- Memory folders on disk (cmd: `ls .claude/agent-memory`): build-briefer, doc-writer, functional-tester, gate-runner, implementer, quality-reviewer, research-scout, test-author, ui5-test-author, ux-tester. No folder for `domain-scout` or `smoke-tester`.
- History of the block: introduced inline in every agent 2026-11-02 (commit f16236f, 19 lines x 22 agents); root-pin paragraph added the same day (7d67581); reach rule 2026-11-04 (16cdf48); single-sourced into `agentMemoryBlock.md` plus the linter 2026-11-04 (86a3f11, which cites "27 identical memory-boilerplate lines repeated in every agent"); layer rule added 2026-11-04 (a83a33b).

### Inferences
- A missing folder is consistent with the block's "write nothing" outcome, so it is not a violation. It also means nothing distinguishes "ran and learned nothing" from "never ran" or "skipped the step".
- `smoke-tester` is invoked by `/build` on every ui5 story (`.claude/workflows/build.js:962-991`), so its empty memory after several UI stories is the weakest evidence in the set that the end-of-task step always happens. Not proven either way from the files.

### Gaps
- Whether `domain-scout` and `smoke-tester` ran since 2026-11-02 and wrote nothing, or wrote to an untracked stray copy, cannot be established from the repo alone (transcripts were out of scope).

## 2. Native `memory:` field or hand-rolled? Which tools let each agent write memory?

### Takeaway
It is a hybrid: all 12 agents use Claude Code's native `memory: project` frontmatter (which loads `MEMORY.md` and grants write tools), and the hand-rolled block layers the routing rules and a path workaround on top. For 7 agents declared read-only, the native field silently adds `Write` and `Edit`, and only prose confines those writes to the memory directory.

### Cited Findings
- Every agent has `memory: project` at frontmatter line 6 — cmd: grep `^memory:` across `.claude/agents/*.md` (12 of 12).
- Frontmatter `tools:` as authored (`.claude/agents/<name>.md:4`) versus tools the running session lists for the agent (session agent registry, 2026-12-08):
  - build-briefer: authored `Read, Grep, Glob`; runtime adds `Write, Edit`.
  - domain-scout: authored `Read, Grep, Glob`; runtime adds `Write, Edit`.
  - gate-runner: authored `Read, Grep, Bash`; runtime adds `Write, Edit`.
  - quality-reviewer: authored `Read, Grep, Glob, Bash, Skill`; runtime adds `Write, Edit`.
  - functional-tester, smoke-tester, ux-tester: authored `Read, Grep, Glob, Bash, ToolSearch` plus Playwright tools; runtime adds `Write, Edit`.
  - doc-writer, implementer, test-author, ui5-test-author, research-scout: `Write, Edit` authored explicitly (they write the tree anyway).
- The auto-grant is known and accepted: commit f16236f body — "memory auto-grants Write and Edit, so the read-only agents are held to writes in their memory directory by prompt alone. No tool list enforces it." Repeated in user memory `~/.claude/projects/c--Projects-Life-OS/memory/feedback_agents_self_learn.md` ("held to memory-dir-only writes by prompt alone, not by a tool restriction").
- Agent descriptions still state the stronger claim: build-briefer "Cannot write, cannot run commands" (`.claude/agents/build-briefer.md:3`); quality-reviewer "cannot modify the tree" (`.claude/agents/quality-reviewer.md:3`); smoke-tester "Read-only against the tree" (`.claude/agents/smoke-tester.md:3`).
- The native path resolution is the reason for the block's root-pin paragraph: commit 7d67581 body — "The harness resolves the memory path from the working directory, so the fix has to name the root path in every agent prompt and keep stray copies out of git."
- Six agents with `Bash` (gate-runner, quality-reviewer, functional-tester, smoke-tester, ux-tester, plus the writers) could also write anywhere through the shell; the block's last paragraph (`agentMemoryBlock.md:29-30`) is the only limit.

### Inferences
- The "read-only" guarantee for review and test agents is a prompt-level convention since 2026-11-02, not a tool-level one. A reviewer that edits source would not be stopped by the harness.
- `lintAgentPrompts.ts` does not check that `memory: project` is present (no frontmatter parsing anywhere in the file), so a new agent with the block but without the field would pass lint and get no auto-loaded `MEMORY.md` and possibly no write tools.

### Gaps
- Native behaviour details (exactly how much of `MEMORY.md` is injected, any byte cap, whether a missing file is created) were not verified against Claude Code documentation; the brief was local-files-only. The block's "under 200 lines" (:17) matches what I recall of the native limit, but that is unverified here.

## 3. What does `lintAgentPrompts.ts` check about memory, and what does it not check?

### Takeaway
The linter checks exactly one memory fact: each agent prompt ends with the canonical block. It never opens `.claude/agent-memory/`. Index consistency, size, staleness, duplicates, heading structure and dead references are all unchecked.

### Cited Findings
- Checks performed, per `main()` (`lintAgentPrompts.ts:270-299`): memory block per agent (:279); linter-count prose claims (:280); drive-letter paths in agents, commands and workflows (:282-284); workflow script compiles (:285); `path.md §Heading` citations (:286).
- The only paths the script reads are `.claude/agents`, `commands`, `workflows`, `skills`, root and module `CLAUDE.md`, and module `design/*.md` (`CLAIM_FILES`, :60-68). `agent-memory` does not appear in the file.
- Not checked (absence confirmed by reading all 302 lines):
  - `memory: project` frontmatter present.
  - A memory folder or `MEMORY.md` exists per agent.
  - The 200-line cap of `agentMemoryBlock.md:17`.
  - Every topic file is linked from `MEMORY.md`, and every link resolves.
  - Heading structure for reach (`## <Module>`) or layer (`## CAP`, `## UI5`).
  - `modules/<slug>/` uses only the two sanctioned slugs.
  - Duplicates, contradictions, lesson age, or lessons that cite files or D-numbers since changed.
  - Machine-specific paths inside memory files or skills (the machine-path check covers agents, commands, workflows only, :282).
  - Stray module-level copies.
- The per-edit hook does not cover memory either: `.claude/settings.json:88-101` registers `lintOnEditHook.mjs` on `Write|Edit`, and that script has no reference to `.claude` or `.md` (cmd: grep returned nothing).
- Ad hoc integrity check run for this review (cmd, read-only): all 24 topic files are linked from their `MEMORY.md` and all links resolve; no orphans, no dead links today. Line counts: build-briefer 5, doc-writer 13, functional-tester 55, gate-runner 10, implementer 41, quality-reviewer 16, research-scout 3, test-author 65, ui5-test-author 18, ux-tester 90 (total 316).
- The line cap is satisfied but does not bound size: `functional-tester/MEMORY.md` is 15,658 bytes in 55 lines with a longest line of 1,153 characters; `test-author` is 12,403 bytes in 65 lines; `ux-tester` is 7,781 bytes in 90 lines (cmd: `wc -c`, awk max line).

### Inferences
- The index is healthy now because agents followed the prose, not because anything would catch a break.
- A line cap with no bullet-length rule invites exactly the growth seen in `functional-tester`: the "index" holds paragraph-length bullets instead of pointers, so the always-loaded cost is about 4x what the line count suggests.

### Gaps
- No staleness measurement was attempted (would require checking each lesson's cited file and value against the tree).

## 4. How do workflows, skills and commands reference agent memory? Is there a prompt, review or promotion step?

### Takeaway
None. No workflow, command or skill mentions `.claude/agent-memory/`. The lesson write depends wholly on the stamped block; nothing asks for a lesson, reports one, reviews one, or promotes one to `CLAUDE.md` or a linter. Committing lessons is a manual, irregular act.

### Cited Findings
- Repo-wide grep for `agent-memory` outside the agent files and the memory folder returns four hits only: `Standards (Technical + Linting)/agentMemoryBlock.md:6`; `Standards (Documents)/CODING_STANDARDS.md:147` ("CAP gotchas go in `.claude/agent-memory/implementer/cap_runtime_gotchas.md`"); `Standards (Documents)/HARNESS_BACKLOG.md:28`; `Project Tracker/design/DECISIONS_LOG.md:1778` (doc-writer inherits spec-writer's memory). Zero hits in `.claude/workflows/`, `.claude/commands/`, `.claude/skills/`.
- Workflows reference the *user* auto-memory instead: `.claude/workflows/build.js:287`, `.claude/workflows/code-quality.js:87`, `.claude/workflows/test-quality.js:303` each say "Sandro's standing corrections are `feedback_*.md` files in `~/.claude/projects/c--Projects-Life-OS/memory/`". Same pointer in `.claude/agents/implementer.md:37-38` and `.claude/agents/quality-reviewer.md:28`.
- No workflow output schema carries a lesson field — cmd: grep `lesson|learned|memoryUpdated` over `.claude/workflows/*.js` returned nothing. `build.js` spawns agents by `agentType` (build-briefer :368, test-author :456/:493/:541/:884, ui5-test-author :582/:913, gate-runner :658, implementer :717/:797/:1070, smoke-tester :991), which is what makes the native memory load apply.
- `build.js` passes `layers` to every agent (:73-75, :281-285), which is the input the block's layer rule (`agentMemoryBlock.md:22-25`) relies on; the workflow prompt does not mention memory headings.
- `/human-review-loop` routes findings to four destinations — Jest test, ESLint/custom linter, hook, "Memory file" (`.claude/skills/human-review-loop/SKILL.md:102-108`, :122-128). Its "Memory" is the user auto-memory (`SKILL.md:39`, schema at :133-138 with `metadata: {node_type: memory, type: feedback ...}`). It has no row for agent memory and no step that reads agent lessons as candidates.
- The only named promotion path is one-directional and human-driven: finding → mechanism + user-memory file + one `CLAUDE.md` line naming the script (`SKILL.md:125`), with "amend" on escalation (:137-138).
- The only place an agent's role prompt itself asks for a memory write: `.claude/agents/build-briefer.md:39-40` ("A module not in this table: read its BUILD_PLAN ... and record them in your memory").
- Commit 63154d2 (2026-11-22): "The agents learn from every task, and those lessons are only useful to the next run once committed." 17 files, +167/-16, across seven agents' memories plus `.claude/defect-sweep/ledger.md`. It is the only commit whose purpose is filing lessons after 2026-11-04; other memory changes rode along in feature commits (cmd: `git log -- .claude/agent-memory`, 15 commits, e.g. 3599f6d, 00b2573, c4d67a8).
- `/build` never commits (`.claude/commands/build.md:10-11`, :116) and `/commit-diff` has no memory mention (cmd: grep over `commit-diff/SKILL.md`). Today three `doc-writer` memory files are modified and uncommitted (cmd: `git status`; +14/-4, timestamps 2026-12-08 12:32).
- Ambiguous references: `.claude/skills/workshop/SKILL.md:202` ("flip status Draft → Approved and update `MEMORY.md`") and `.claude/skills/gather-research/SKILL.md:161` ("you do not update `MEMORY.md`") do not say which `MEMORY.md`.

### Inferences
- Lessons accumulate in the working tree and reach git only when a human-run commit happens to include them. Because the files are tracked, an uncommitted lesson is still read by the next local run; the cost of not committing is loss on reset/stash and noise in story diffs, not invisibility.
- There are two disconnected learning loops: Sandro's corrections flow to user memory, `CLAUDE.md` and linters; agent discoveries flow to agent memory and stop there. A lesson an agent rediscovers every run (a strong signal for a lint rule or a standards line) has no route upward, and a rule later mechanised has no route to delete the agent lesson it supersedes.
- `CODING_STANDARDS.md:147` makes one agent's topic file a destination for a shared standard ("CAP gotchas go in ..."), yet only the implementer loads that file. Other agents and the main session do not see it unless they go looking.

### Gaps
- Whether Sandro reads agent-memory diffs at commit time (an informal review step) is not written down anywhere I found.

## 5. What is the "filed by reach" rule and where is it written?

### Takeaway
A lesson true in every module goes under a theme heading with detail in a root topic file; a lesson true of one module goes under `## <Module>` with detail in `modules/<slug>/`. A parallel "by layer" rule uses `## CAP` and `## UI5`. Both live in the canonical block and one user-memory file; neither is in any `CLAUDE.md` or enforced.

### Cited Findings
- Reach rule: `agentMemoryBlock.md:18-21`, slugs fixed as `financial-planner` and `project-tracker`; "A module section you are not working in is context, not instruction."
- Layer rule: `agentMemoryBlock.md:22-25`; "A layer the story does not ship is context, not instruction — skip its heading and its topic files."
- Rationale: commit 16cdf48 (2026-11-04) — per-module specialist agents were ruled out ("N roles times M modules multiplies prompt drift"); "its memory is partitioned by module, so a Project Tracker lesson no longer reads as a Financial Planner rule." Mirrored in `~/.claude/projects/c--Projects-Life-OS/memory/feedback_agents_self_learn.md` ("Memory is partitioned by module, agents are not (ruled 2026-11-04)") and its index line in the user `MEMORY.md`.
- Root `CLAUDE.md` mentions only the stamping rule (:117-119) and that an agent file is "role, prohibitions and memory" (:125-126). It does not state the reach or layer rule. Module `CLAUDE.md` files have no mention of agent memory (cmd: grep, zero hits).
- Observed compliance (cmd: grep `^#` per `MEMORY.md`): module headings present in build-briefer, doc-writer, functional-tester, implementer, quality-reviewer, test-author, ui5-test-author, ux-tester. Layer headings: implementer has `## CAP` and `## UI5`; test-author has both; ui5-test-author has `## UI5`; research-scout has `## UI5 / Fiori Elements`. `ux-tester/MEMORY.md` has 45 lines of content before its first `##` heading (first at :47), and its headings carry provenance ("from the D-316 contrast ruling, 2026-10-30") rather than plain themes. build-briefer and research-scout have no H1 title; the others do.
- `modules/` subfolders exist under build-briefer, doc-writer, functional-tester, quality-reviewer, ui5-test-author, ux-tester (cmd: glob); all use the two sanctioned slugs.

### Inferences
- "Context, not instruction" asks the agent to ignore part of a file that is injected whole. The partition reduces misapplication but saves no tokens: every module's and layer's index lines load on every run; only topic files are skipped.
- The slug list is hard-coded in the block, so adding a third module requires editing the block and restamping; `/scaffold-module` has no memory step (cmd: grep, zero hits in `scaffold-module/SKILL.md`).

### Gaps
- No written rule for a lesson that is both module-specific and layer-specific (which heading wins), or for moving a lesson from module to root once a second module confirms it.

## 6. What does `HARNESS_BACKLOG.md` say is open about memory?

### Takeaway
The one open memory item is in H-01, not H-05: "Agent memory has no review or expiry step." H-05 is about the doc-writer theme brief and says nothing on memory. The uncommitted edit adds H-10 (observability and evals), which does not mention memory either.

### Cited Findings
- H-01 "Combat entropy" (Open): "Agent output drifts: one-off patterns, stale memory, sprawl. ... Agent memory has no review or expiry step." (`Standards (Documents)/HARNESS_BACKLOG.md:22-23`). Option B proposes tracking "agent-memory size" among entropy metrics (:28-29). Option A is a weekly read-only sweep of `cap-annotation-hunter`, `/pm-update` and the quality workflows (:26-27); it does not name memory.
- All items "stay Open until Sandro picks an option; options are candidates, not decisions" (:4-5).
- H-05 is "doc-writer theme brief ambiguities" (:56-65): six questions about `generate-theme`'s brief. No memory content.
- The user-memory index line "Harness Rework Plan ... open follow-ups in HARNESS_BACKLOG H-05" therefore points at an item unrelated to memory (context: user `MEMORY.md`, entry `project_harness_rework.md`).
- Uncommitted diff (cmd: `git diff`): one table row (:18) and a new section H-10 (:103-175). Relevant constraint dated 2026-12-08: "Code measures, never an LLM ... a hook triggers that script, not an agent following an instruction" (:111-114), and it rules out "a workflow command telling the agent to run the recorder at close ... it depends on the LLM remembering" (:142-143). Verified there: `SubagentStart`/`SubagentStop` hooks fire for workflow agents and the stop payload carries `agent_type` and `agent_transcript_path` (:147-151).
- H-08 notes `/human-review-loop` "fixes escapes but nothing counts them" (:87).

### Inferences
- The H-10 constraint, written today, is the opposite of how memory works: the lesson write is an agent following an instruction at close. Applying Sandro's own stated principle to memory would mean a hook or script detects and audits memory writes. This is my reading; the backlog does not draw the connection.
- The verified `SubagentStop` hook is an available mechanism for memory checks (did this agent type touch its memory dir, did it write outside it), though nothing proposes that.

### Gaps
- `project_harness_rework.md` in user memory was not opened; its "H-05" pointer may predate a renumbering when the backlog was trimmed (commit 6ef034e "trim the harness backlog to its open items"). Not verified.

## 7. Is `.claude/agent-memory/` tracked? How does it relate to the user auto-memory?

### Takeaway
The root `.claude/agent-memory/` is tracked (34 files); module-level copies are gitignored but still get created as empty folders. The user auto-memory lives outside the repo, is untracked, and holds Sandro's corrections. No document states a rule for which store a given lesson belongs in.

### Cited Findings
- Tracked — cmd: `git ls-files .claude/agent-memory` → 34 files (10 `MEMORY.md` + 24 topic files). Nothing under it is untracked; three doc-writer files are modified and uncommitted.
- `.gitignore:26-27`: "Agent memory lives only at the repo root. A run started in any subfolder writes a stray copy there." / `/*/**/.claude/agent-memory/`. Also ignored: `.claude/settings.json`, `.claude/settings.local.json`, `.claude/*.md` (`.gitignore:8-10`).
- Stray copies exist on disk (cmd: `find -name agent-memory`): `Financial Planner/.claude/agent-memory/` (7 agent subfolders), `Project Tracker/.claude/agent-memory/` (at least build-briefer, doc-writer, functional-tester, gate-runner), and `Financial Planner/app/transactions/webapp/.claude/agent-memory/`. They contain no files (cmd: `find -type f` returned nothing). `Project Tracker/.claude/agent-memory/doc-writer/` is dated 2026-12-08 12:31, one minute before the root doc-writer memory edits (12:32).
- User auto-memory: `~/.claude/projects/c--Projects-Life-OS/memory/`, 58 index entries, mostly `feedback_*.md`. Root `CLAUDE.md:235-236` describes it as "Life-OS-wide — the standards it records apply to every module" but writes the path as `.claude/projects/c--Projects-Life-OS/memory/` (repo-relative in appearance; the folder is under the user home).
- What is stated about the split: `feedback_agents_self_learn.md` — "Lessons that belong to an agent go into its memory file, not its role prompt — the role prompt stays stable, memory grows." `human-review-loop/SKILL.md:130-131` — user "Memory files are the review log ... Do not invent a second ledger."
- `lintAgentPrompts.ts:41-43` comment: "the one path they legitimately need — the memory folder — is reachable as `~/.claude/...`" — this refers to the user memory, which agents are told to read for standing corrections.

### Inferences
- De facto split: user memory = Sandro's corrections and preferences, written by the main session during human review; agent memory = an agent's own operational discoveries, written by subagents. That split is implied by who writes each, not ruled anywhere.
- Today's timestamps show the root-pin workaround working as designed: a doc-writer run started under `Project Tracker/` got an empty module copy and still wrote to the root.
- The two stores overlap in subject (lint gotchas, CAP behaviour, test-tree rules appear in both), and nothing reconciles them. An agent reading both can meet the same rule twice or two versions of it.
- User memory is not in git, so agent prompts that depend on `feedback_*.md` (build.js:287 and others) depend on one machine's state, while agent memory travels with the clone.

### Gaps
- No overlap or contradiction audit between the two stores was run (memory content was out of scope).

## 8. Gaps, contradictions and unenforced claims observed

### Takeaway
The design is prose-only beyond "the block is present". By the repo's own standard ("Prose has no Red", `human-review-loop/SKILL.md:148`), every memory rule except stamping is unenforced, and there is no review, expiry or promotion loop.

### Cited Findings
Unenforced claims (rule written, nothing checks it):
1. Write confinement to the memory dir — prose only (`agentMemoryBlock.md:29-30`; commit f16236f). Seven "read-only" agents hold `Write`/`Edit` at runtime.
2. `memory: project` on every agent — required by `feedback_agents_self_learn.md`, not linted (`lintAgentPrompts.ts` parses no frontmatter).
3. 200-line cap (`agentMemoryBlock.md:17`) — not linted; and it does not bound bytes (functional-tester 15.6 KB in 55 lines).
4. "Grouped by theme", reach headings, layer headings, sanctioned slugs (`agentMemoryBlock.md:17-25`) — not linted; `ux-tester/MEMORY.md` has 45 ungrouped lines before its first `##`.
5. "One concrete bullet with its evidence", "Never this task's results", "sharpen instead of near-duplicate", "delete one this task proved wrong" (`agentMemoryBlock.md:13-16`) — judgment rules with no reviewer.
6. "Edit in place" for parallel safety (`agentMemoryBlock.md:26`) — `build.js` runs several `test-author` instances in one phase (:502-541); nothing detects a lost update.
7. The end-of-task step itself — no workflow schema field, hook or log records whether it ran (grep over `.claude/workflows/*.js`).
8. Index integrity (links resolve, no orphan topic files) — holds today, unchecked.

Contradictions and stale statements:
9. Agent descriptions say "Cannot write" / "cannot modify the tree" (`build-briefer.md:3`, `quality-reviewer.md:3`) while the runtime grants Write and Edit.
10. `human-review-loop/SKILL.md:43` says `.claude/settings.json` has "zero hooks today"; `.claude/settings.json:88-101` registers a PostToolUse hook. Same file: "(21, shared by every module)" at :41 versus 23 linters on disk (the count regex in `lintAgentPrompts.ts:21-22` does not match that phrasing), "before writing #19" (:114), "18 precedents" (:117-118).
11. Root `CLAUDE.md:235` gives the user-memory path as `.claude/projects/...` (reads as repo-relative; it is under the user home).
12. The user-memory index points at "HARNESS_BACKLOG H-05" for open harness follow-ups; H-05 is the theme-brief item, and the memory gap sits in H-01 (`HARNESS_BACKLOG.md:22-23`, :56-65).
13. `workshop/SKILL.md:202` and `gather-research/SKILL.md:161` name a bare `MEMORY.md` with no store specified.
14. H-10's 2026-12-08 constraint ("a hook triggers that script, not an agent following an instruction", `HARNESS_BACKLOG.md:111-114`) versus the memory write, which is exactly an agent following an instruction.

Process gaps (no rule exists):
15. No review or expiry of lessons — acknowledged open in H-01 (`HARNESS_BACKLOG.md:23`).
16. No promotion path from agent memory to `CLAUDE.md`, `CODING_STANDARDS.md` or a linter, and no demotion when a rule becomes lint-enforced; `/human-review-loop` routes only to user memory (`SKILL.md:102-108`, :122-128).
17. No rule for user memory versus agent memory; overlapping subjects, no reconciliation.
18. No commit rule for memory. One dedicated commit (63154d2) in five weeks; three doc-writer files uncommitted now; `/commit-diff` and `/build` do not mention memory.
19. Stray module copies are ignored in git but still created (three locations on disk), and the block spends a paragraph of every agent prompt on the workaround (`agentMemoryBlock.md:6-9`) rather than fixing the start directory.
20. Two agents with the block and no memory (`domain-scout`, `smoke-tester`); nothing distinguishes "nothing learned" from "step skipped".
21. Cross-agent lessons have no home: `CODING_STANDARDS.md:147` sends CAP gotchas to the implementer's topic file, which only the implementer auto-loads; `test-author` keeps its own `cap_test_facts.md` and `cap_rejection_shapes.md`.
22. Adding a module requires editing the hard-coded slug list in the block; `/scaffold-module` has no step for it.

### Inferences
- The highest-leverage missing piece, by the repo's own philosophy, is a mechanical check over `.claude/agent-memory/` (size in bytes, index integrity, heading set, slugs) plus a periodic human or agent review that promotes recurring lessons and expires stale ones. This is my assessment; H-01 lists the gap but picks no option.
- Items 1 and 9 are the only ones with a correctness risk (an unintended source edit by a reviewer or tester). The rest are entropy and cost risks.

### Gaps
- Not verified: whether any read-only agent has actually written outside its memory dir (needs transcript or git-blame analysis).
- Not verified: Claude Code's documented behaviour for `memory: project` (injection size limits, directory resolution). Findings on it rest on commit messages, the block text, and the session's agent tool listing.
- Memory content quality (duplicates, staleness, task-results leakage) was out of scope here.
