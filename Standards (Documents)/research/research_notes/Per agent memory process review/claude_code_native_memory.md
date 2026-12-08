# Claude Code native per-agent memory and related harness features

Researched 2026-12-08. Docs fetched live from code.claude.com that day; changelog read from the raw `CHANGELOG.md` on GitHub (latest entry 2.1.339). The locally installed CLI is **2.1.318** (`claude --version`), so anything marked "requires v2.1.3xx" above that is not yet on this machine.

Source shorthand used below:

- SUB = https://code.claude.com/docs/en/sub-agents.md
- MEM = https://code.claude.com/docs/en/memory.md
- HOOKS = https://code.claude.com/docs/en/hooks.md
- DIR = https://code.claude.com/docs/en/claude-directory.md
- FEAT = https://code.claude.com/docs/en/features-overview.md
- WT = https://code.claude.com/docs/en/worktrees.md
- WF = https://code.claude.com/docs/en/workflows.md
- SDKSUB = https://code.claude.com/docs/en/agent-sdk/subagents.md
- SDKFEAT = https://code.claude.com/docs/en/agent-sdk/claude-code-features.md
- CL = https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md

## 1. The subagent `memory` frontmatter field: scopes, directories, injection, tools, prompting guidance

### Takeaway

`memory: user | project | local` is a documented, native feature (since v2.1.33) that gives each subagent its own directory, injects memory instructions plus the first 200 lines / 25KB of that directory's `MEMORY.md` into the subagent's **system prompt**, and force-adds Read, Write and Edit to its tools. The repo's hand-rolled layout (`.claude/agent-memory/<agent>/MEMORY.md`) is byte-for-byte the native `project` scope location, and every `.claude/agents/*.md` in this repo already sets `memory: project` — so native memory is already switched on underneath the pasted block.

### Cited Findings

- Frontmatter row: "`memory` | No | Persistent memory scope: `user`, `project`, or `local`. Enables cross-session learning" — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- "The `memory` field gives the subagent a persistent directory that survives across conversations. The subagent uses this directory to build up knowledge over time, such as your preferences, your corrections, and project decisions." — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Scope table (verbatim): `user` → `~/.claude/agent-memory/<name-of-agent>/` ("the subagent should remember learnings across all projects"); `project` → `.claude/agent-memory/<name-of-agent>/` ("the subagent's knowledge is project-specific and shareable via version control"); `local` → `.claude/agent-memory-local/<name-of-agent>/` ("the subagent's knowledge is project-specific but shouldn't be checked into version control") — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Dependency on auto memory: "Subagent memory is part of auto memory: if you turn auto memory off, with the `autoMemoryEnabled` setting or `CLAUDE_CODE_DISABLE_AUTO_MEMORY`, the `memory` field has no effect and the subagent launches without the memory instructions or the memory tool access described below." — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- What is injected / enabled (verbatim): "When memory is enabled: The subagent's system prompt includes instructions for reading and writing to the memory directory. The subagent's system prompt also includes the first 200 lines or 25KB of `MEMORY.md` in the memory directory, whichever comes first, with instructions to curate `MEMORY.md` if it exceeds that limit. Claude Code adds Read, Write, and Edit to the subagent's tools, and they work outside the memory directory too. To remove one, list it in `disallowedTools`." — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- SDK restates the tool side effect: "List tools: the subagent gets those. With `memory` enabled, it also gets Read, Write, and Edit." — [SDKSUB](https://code.claude.com/docs/en/agent-sdk/subagents.md)
- Directory explorer entry for `.claude/agent-memory/`: "First 200 lines of a subagent's `MEMORY.md`, capped at 25KB, loaded into its system prompt when the subagent runs ... Subagents with `memory: project` in their frontmatter get a dedicated memory directory here while auto memory is on. Each subagent reads and writes its own `MEMORY.md`, separate from your main session's auto memory in `~/.claude/projects/`." — [DIR](https://code.claude.com/docs/en/claude-directory.md)
- Format of the index: "An index of the notes the subagent has saved. The subagent creates and updates this file itself, in the same format as your main auto memory index." — [DIR](https://code.claude.com/docs/en/claude-directory.md)
- Documented prompting guidance ("Persistent memory tips", verbatim): "`project` is the recommended default scope. It makes subagent knowledge shareable via version control." / "Ask the subagent to consult its memory before starting work: \"Review this PR, and check your memory for patterns you've seen before.\"" / "Ask the subagent to update its memory after completing a task: \"Now that you're done, save what you learned to your memory.\"" / "Include memory instructions directly in the subagent's markdown file so it proactively maintains its own knowledge base" — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- The doc's own example block to paste into an agent body is four lines: "Update your agent memory as you learn the team's preferences, project constraints, and the reasons behind key decisions. This builds up institutional knowledge across conversations. Write concise notes about what you learned and why it matters." — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- `memory` is accepted in `--agents` CLI JSON (listed among: "`description`, `tools`, `disallowedTools`, `model`, `permissionMode`, `mcpServers`, `hooks`, `maxTurns`, `autoCompactWindow`, `skills`, `initialPrompt`, `memory`, `effort`, `background`, `omitClaudeMd`, and `isolation`") — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Plugin agents: "plugin subagents don't support the `hooks`, `mcpServers`, or `permissionMode` frontmatter fields" — `memory` is not in the excluded list — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Landed in v2.1.33: "Added `memory` frontmatter field support for agents, enabling persistent memory with `user`, `project`, or `local` scope" — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- 25KB cap added later, v2.1.83: "Memory: `MEMORY.md` index now truncates at 25KB as well as 200 lines" — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Unverified third-party bug report: GitHub issue #57507 claims `memory:` was non-functional on v2.1.137 because a `tools` allowlist overrode the auto-enable of Write/Edit. Not confirmed, no fix entry located — [issue](https://github.com/anthropics/claude-code/issues/57507)

### Inferences

- **Local observation (not a doc claim):** in this session (CLI 2.1.318) the harness lists `build-briefer` as "Tools: Read, Grep, Glob, Write, Edit", `gate-runner` as "Read, Grep, Bash, Write, Edit", `quality-reviewer` and the testers likewise — while their frontmatter `tools:` lines omit Write/Edit. That matches the documented auto-add and contradicts issue #57507 for this version. Consequence: agents the repo describes as "read-only" (build-briefer, domain-scout, gate-runner, quality-reviewer, smoke/ux/functional testers) hold Write and Edit that "work outside the memory directory too". Read-only-ness currently rests on the prompt, not the tool list. `disallowedTools` is the documented lever, but removing Write/Edit would also stop the agent writing its own memory — the docs offer no path-scoped variant; a `PreToolUse` hook restricting Write/Edit to the memory path would be the enforcement route.
- Because the native feature already injects "instructions for reading and writing to the memory directory" and the first 200 lines of `MEMORY.md`, the pasted `agentMemoryBlock.md` duplicates at least the "where is my memory / read it first" part. What the native instructions do not know is the repo's own filing rule (root vs `modules/<slug>/`), so only that delta needs to live in the agent body.
- The native loader reads only `<dir>/MEMORY.md`. Files under `modules/<slug>/` are topic files reached on demand, exactly as the repo already treats them; nothing native walks subfolders.
- The exact text of the injected memory instructions is not published in the docs; it can be read from a subagent transcript (transcripts "can also hold ... the system prompt" per DIR).

### Gaps

- The verbatim injected system-prompt memory instructions are not in the public docs.
- Whether the write-time "index over its read limit" error (documented for main auto memory, see §2) also fires for a subagent's `MEMORY.md` is not stated explicitly; SUB only says the prompt carries "instructions to curate `MEMORY.md` if it exceeds that limit".
- Whether `/memory` lists agent-memory directories is not stated (it "provides an option to open the auto memory folder").

## 2. How it differs from main-session auto memory, CLAUDE.md and `.claude/rules/` — and when to use which

### Takeaway

Four distinct stores: CLAUDE.md/rules (you write; instructions; loaded for main session and subagents), main auto memory (Claude writes; machine-local under `~/.claude/projects/<project>/memory/`; main session only), subagent memory (Claude writes; per agent; in-repo for `project` scope), and skills (on demand). The docs' rule of thumb: rules that must be followed go in CLAUDE.md, path-specific ones in `.claude/rules/` with `paths:`, sometimes-needed reference in skills, and learned corrections in memory; anything that must happen every time is a hook.

### Cited Findings

- Comparison table (verbatim cells): CLAUDE.md — written by "You", contains "Instructions and rules", loaded into "Every session", use for "Coding standards, workflows, project architecture". Auto memory — written by "Claude", contains "Learnings and patterns", scope "Per repository, shared across worktrees", loaded "up to the first 200 lines or 25KB of `MEMORY.md`", use for "Your preferences, corrections you give Claude, project context Claude can't derive from the code" — [MEM](https://code.claude.com/docs/en/memory.md)
- "Subagents can also maintain their own auto memory." — [MEM](https://code.claude.com/docs/en/memory.md)
- Neither is enforcement: "Claude treats CLAUDE.md files and auto memory as context. They aren't enforced configuration. To block an action regardless of what Claude decides, use a PreToolUse hook instead." — [MEM](https://code.claude.com/docs/en/memory.md)
- Main auto memory location: "Each project gets its own memory directory at `~/.claude/projects/<project>/memory/`. The `<project>` path is derived from the git repository, so all worktrees and subdirectories within the same repo share one auto memory directory." and "Auto memory is machine-local ... Files are not shared across machines or cloud environments." — [MEM](https://code.claude.com/docs/en/memory.md)
- Load limit and topic files: "the first 200 lines or 25KB of `MEMORY.md`, whichever comes first, load at session start. Claude keeps `MEMORY.md` concise by moving detailed notes into separate topic files." / "Claude Code doesn't load topic files such as `user_role.md` or `feedback_testing.md` at startup. Claude reads them on demand using its standard file tools when it needs the information." — [MEM](https://code.claude.com/docs/en/memory.md)
- Layout: "`MEMORY.md` # Index, one line per memory, loaded at session start" with "one topic file per memory" — [MEM](https://code.claude.com/docs/en/memory.md)
- Four memory types recorded as a `type` frontmatter field: `user`, `feedback`, `project`, `reference`. "Claude skips anything it can derive from the codebase, such as architecture, file paths, or debugging fixes. It also skips anything your CLAUDE.md files already say." — [MEM](https://code.claude.com/docs/en/memory.md)
- Write-time size guard: "After Claude writes to `MEMORY.md`, Claude Code measures the file against the 200-line and 25KB read limits. If the file is near a limit, Claude Code reminds Claude to shorten it: keep one line per entry, move detail into topic files, and merge or drop stale entries. If the file is over a limit, the write still succeeds, but Claude Code returns an error telling Claude to rewrite the index, because everything past the limit is dropped on the next load." — [MEM](https://code.claude.com/docs/en/memory.md); landed v2.1.186 (reminder) and v2.1.210 (explicit error) — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Freshness stamp: "When Claude writes a memory file that begins with YAML frontmatter, Claude Code records the write time in a `modified` frontmatter field as an ISO 8601 timestamp." — [MEM](https://code.claude.com/docs/en/memory.md) (v2.1.75 per [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md))
- CLAUDE.md delivery differs from agent memory: "CLAUDE.md content is delivered as a user message after the system prompt, not as part of the system prompt itself." — [MEM](https://code.claude.com/docs/en/memory.md). Agent `MEMORY.md` goes into the subagent's system prompt — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- When to add to CLAUDE.md: "Claude makes the same mistake a second time", "A code review catches something Claude should have known about this codebase", ... "If an entry is a multi-step procedure or only matters for one part of the codebase, move it to a skill or a path-scoped rule instead." — [MEM](https://code.claude.com/docs/en/memory.md)
- Size guidance: "target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence." and "Imports help you organize a long file but don't reduce its context cost, because imported files load together with the CLAUDE.md that imports them." — [MEM](https://code.claude.com/docs/en/memory.md)
- Path-scoped rules: "Rules can be scoped to specific files using YAML frontmatter with the `paths` field. These conditional rules only apply when Claude is working with files matching the specified patterns." / "A path-scoped rule loads when Claude uses the Read, Write, or Edit tool on a matching file." / "`paths` is the only field Claude Code reads from a rule". Rules without `paths` "are loaded at launch with the same priority as `.claude/CLAUDE.md`". — [MEM](https://code.claude.com/docs/en/memory.md)
- On-demand rule/nested-CLAUDE.md size cap: 40,000 characters on a 200K context window; "Before v2.1.309, Claude Code didn't apply this limit to files that load on demand." — [MEM](https://code.claude.com/docs/en/memory.md)
- Three-way comparison (verbatim): CLAUDE.md loads "Every session", best for "Core conventions and build commands"; `.claude/rules/` loads "Every session, or when matching files are opened", best for "Language-specific or directory-specific guidelines"; Skill loads "On demand, when invoked or relevant", best for "Reference material, repeatable workflows". — [FEAT](https://code.claude.com/docs/en/features-overview.md)
- "Put guardrails in hooks. An instruction like \"never edit `.env`\" in CLAUDE.md or a skill is a request, not a guarantee." — [FEAT](https://code.claude.com/docs/en/features-overview.md)
- Compaction: "Project-root CLAUDE.md survives compaction: after `/compact`, Claude re-reads it from disk and re-injects it into the session. Nested CLAUDE.md files in subdirectories and rules with `paths:` frontmatter load again on demand." — [MEM](https://code.claude.com/docs/en/memory.md)

### Inferences

- The docs' own taxonomy says agent memory is for *learnings* ("preferences, corrections, project decisions"), not rules. A lesson that has hardened into "always do X" belongs in CLAUDE.md / a path-scoped rule / a lint — which matches the repo's existing "prevention ladder" in `human-review-loop`. Agent memory is the right home only for role-specific operational knowledge (e.g. the implementer's `cap_runtime_gotchas.md`).
- Path-scoped rules are a native alternative to the repo's `modules/<slug>/` memory split for *rule-like* module knowledge: `paths: ["Project Tracker/**"]` loads only when an agent touches that module, in any agent, with no index to maintain. They are not agent-specific, though — `paths` is the only field read.
- The repo's CLAUDE.md imports `CODING_STANDARDS.md` via `@`, which the docs say "doesn't reduce context"; every subagent that loads CLAUDE.md pays that cost too (see §3).

### Gaps

- No doc states an explicit decision rule "agent memory vs CLAUDE.md" for subagents beyond the scope table and the tips; the mapping above is assembled from MEM and FEAT.

## 3. Do subagents load CLAUDE.md and main auto memory? Are preloaded skills an alternative for stable knowledge?

### Takeaway

Custom subagents load the whole CLAUDE.md hierarchy (including project rules) but **not** the main session's auto memory; only a fork inherits that. `skills:` preloads full skill content at startup and is the documented way to give a subagent stable domain knowledge; `omitClaudeMd` (v2.1.271) is the lever in the other direction.

### Cited Findings

- What loads at startup: "**CLAUDE.md files**: every level of the CLAUDE.md hierarchy the main conversation loads, including `~/.claude/CLAUDE.md`, project rules, `CLAUDE.local.md`, managed policy files, and any `AGENTS.md` files loaded as project instructions. The built-in Explore, Plan, and `web-fetch` agents skip this. A subagent whose definition sets `omitClaudeMd` loads only the managed policy files" — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- "**Auto memory**: the main conversation's auto memory isn't loaded. To give a subagent persistent memory of its own, use the `memory` field." — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Same from the memory side: "The main conversation's auto memory isn't loaded into subagents; the exception is a fork, which inherits the parent conversation and system prompt. A subagent's own auto memory, enabled with the subagent `memory` field, is a separate directory." — [MEM](https://code.claude.com/docs/en/memory.md)
- Subagent context contents: "The agent's own system prompt, not the Claude Code system prompt"; "Full content of skills listed in the agent's `skills:` field"; "CLAUDE.md and git status"; "Whatever context the lead agent passes in the prompt" — [FEAT](https://code.claude.com/docs/en/features-overview.md)
- Skills preload: "Use the `skills` field to inject skill content into a subagent's context at startup. This gives the subagent domain knowledge without requiring it to discover and load skills during execution." / "The full content of each listed skill is injected into the subagent's context at startup, up to the first 32 distinct names in the list. This field controls which skills are preloaded, not which skills the subagent can access" — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Limit: "You can't preload skills that set `disable-model-invocation: true`" — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- `omitClaudeMd` added v2.1.271: "letting custom and plugin subagents run without user, project and local CLAUDE.md files; managed policy files still load" — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Worktree-isolated subagents: "A subagent in its own worktree takes the instruction files it starts with from your main conversation, not from its worktree." — [WT](https://code.claude.com/docs/en/worktrees.md)
- `/doctor prompt-audit` (v2.1.283+) audits "CLAUDE.md, CLAUDE.local.md, and AGENTS.md files, plus the rules, skills, commands, subagents, and output styles under `.claude/`" for "instructions written for older models, references to files or commands that don't exist, and files that contradict each other" — [MEM](https://code.claude.com/docs/en/memory.md)

### Inferences

- The repo's main auto-memory index (60-odd `feedback_*` entries in `~/.claude/projects/c--Projects-Life-OS/memory/`) never reaches a non-fork subagent. Anything there that an implementer or test-author must obey reaches them only because it is *also* in CLAUDE.md / CODING_STANDARDS.md / a lint.
- Stable, curated, role-specific knowledge (e.g. "CAP runtime gotchas", "doc editing mechanics") fits a preloaded skill better than memory: full content at startup with no 200-line index cap, human-reviewed, versioned, and not rewritten by the agent. Memory then holds only what is still provisional. A "graduation" path memory → skill/rule is consistent with the docs but not prescribed by them.
- `/doctor prompt-audit` covers agent *definitions*, not `.claude/agent-memory/` — the listed scope does not include it.

### Gaps

- The skills page itself was not fetched this session; skill-frontmatter details beyond what SUB/FEAT/DIR state are unverified here.

## 4. Hooks for memory hygiene: inputs, blocking, and what could be mechanised

### Takeaway

`SubagentStop` is the event that can mechanise "did you file a lesson?" — it receives `agent_type`, `agent_transcript_path` and `last_assistant_message`, and can force the subagent to continue via exit 2, `decision: "block"`, or `additionalContext`; it also accepts `prompt` and `agent` hook types. `SubagentStart` can only inject context, `PreCompact` can block or steer the summary, and `InstructionsLoaded` is observe-only and does not cover `MEMORY.md`.

### Cited Findings

- **SubagentStop input:** "SubagentStop hooks receive `stop_hook_active`, `agent_id`, `agent_type`, `agent_transcript_path`, and `last_assistant_message`. The `transcript_path` is the main session's transcript, while `agent_transcript_path` is the subagent's own transcript stored in a nested `subagents/` folder. The `last_assistant_message` field contains the text content of the subagent's final response." Also receives `background_tasks` and `session_crons` "scoped to the parent session, not the subagent". — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **SubagentStop control:** "To keep the subagent running, return `decision: \"block\"` with a `reason` field, or return a `hookSpecificOutput.additionalContext` field, as for Stop hooks. The subagent receives that text." Exit-2 table: SubagentStop "Prevents the subagent from stopping". — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **Matcher:** SubagentStart/SubagentStop match on agent type — "the `name` field from the agent's frontmatter, not the filename". — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **SubagentHandback caveat (v2.1.271+):** "a subagent that runs with the `SubagentHandback` tool delivers its report through that tool before it stops. The `last_assistant_message` field then holds the subagent's closing text, if any, which is not the delivered report. The report is that call's `message` input, which a `PreToolUse` or `PostToolUse` hook matched on `SubagentHandback` receives as `tool_input.message`." — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **Internal agents also fire it:** "SubagentStop fires when one of those finishes too [prompt suggestions, `/btw`] ... `agent_type` is ... an empty string when the session runs without one. A `matcher` that names agent types doesn't match an empty `agent_type`." — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **Loop guard:** "The `stop_hook_active` field is `true` when Claude Code is already continuing as a result of a stop hook." and "Claude Code applies an 8-consecutive-continuation cap: after stop hooks have continued the turn eight times in a row, Claude Code overrides the next block and ends the turn. The count ... resets each time Claude calls a tool. To raise the cap, set `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`." (stated under Stop input) — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **`continue: false` trap:** "on events such as `Stop` and `SubagentStop`, the field takes precedence over exit code 2, so Claude or the subagent ends its turn. To keep Claude or the subagent working, leave the field out." — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **Missing-script trap:** for Stop/SubagentStop, "when stdout is blank and stderr contains `No such file` or `can't open`... Claude Code assumes a missing script, so exit 2 is a non-blocking error." — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **LLM-judged variants:** `Stop` and `SubagentStop` are among the events that "support all five hook types (`command`, `http`, `mcp_tool`, `prompt`, and `agent`)". Prompt hook `ok: false` on Stop/SubagentStop: "the reason is fed back to Claude and the turn continues. If the response also sets `impossible: true`, Claude Code allows the stop". Agent hooks "spawn a subagent that can use tools like Read, Grep, and Glob" for "up to 50 turns", but "Agent hooks are experimental ... For production workflows, prefer command hooks." — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **SubagentStart:** fires "when Claude spawns a subagent with the Agent tool, when Claude resumes a subagent, and each time an in-process agent team teammate handles a new message"; receives `agent_id`, `agent_type`; "can't block subagent creation, but they can inject context into the subagent" via `additionalContext` — "String added to the subagent's context at the start of its conversation, before its first prompt". Supports `command`, `http`, `mcp_tool` only (not `prompt`/`agent`). — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **Stop:** "Runs when the main Claude Code agent has finished responding." Receives `stop_hook_active`, `last_assistant_message`, `background_tasks`, `session_crons`; same decision control as SubagentStop. No matcher support. — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **PreCompact:** receives `trigger` (`manual`/`auto`) and `custom_instructions`; "Exit with code 2 to block compaction ... You can also block by returning JSON with `\"decision\": \"block\"`."; "When a PreCompact hook exits 0 and doesn't block, Claude Code uses its stdout as instructions for the compaction summary" (≤10,000 chars). Command/http/mcp_tool only. — [HOOKS](https://code.claude.com/docs/en/hooks.md). `agent_id`/`agent_type` are present when a subagent compacts as of v2.1.323 — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- **PostCompact:** receives `trigger` and `compact_summary`; "no decision control". — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **InstructionsLoaded:** "Fires when a `CLAUDE.md` or `.claude/rules/*.md` file is loaded into context ... The hook doesn't support blocking or decision control. It runs asynchronously for observability purposes." Fields: `file_path`, `memory_type` (`User`/`Project`/`Local`/`Managed`), `load_reason` (`session_start`, `nested_traversal`, `path_glob_match`, `include`, `compact`), `globs`, `trigger_file_path`, `parent_file_path`. — [HOOKS](https://code.claude.com/docs/en/hooks.md). `agent_id`/`agent_type` included for subagent-triggered loads since v2.1.288 — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- **Agent-frontmatter hooks:** "Claude Code runs them only while that subagent is running and removes them when it finishes. Claude Code converts a `Stop` hook here to `SubagentStop`, the event it fires when a subagent completes." `once` is "Only honored for hooks declared in skill frontmatter; ignored in settings files and agent frontmatter." — [HOOKS](https://code.claude.com/docs/en/hooks.md)
- **Frontmatter hooks need trust, and `-p` does not count:** "To let a project-level subagent's frontmatter hooks run, accept the workspace trust dialog for the folder that contains the agent file." / "Until you trust the folder, the subagent still runs, but Claude Code skips its frontmatter hooks and logs an error to the debug log ... trusting a parent folder isn't enough, and a `-p` session doesn't count as trusted." — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- **Settings-level hooks reach subagents:** filesystem hooks "fire in the main agent and any subagents it spawns"; hook input "carries `agent_id` and `agent_type` fields that identify which agent fired the hook". — [SDKFEAT](https://code.claude.com/docs/en/agent-sdk/claude-code-features.md)
- Changelog history: `agent_id` + `agent_transcript_path` on SubagentStop v2.0.42; `SubagentStart` v2.0.43; `last_assistant_message` v2.1.47; `InstructionsLoaded` and `agent_id`/`agent_type` on hook events v2.1.69; `additionalContext` on Stop/SubagentStop v2.1.163; fix "`SubagentStop` hooks running about twice a minute for each running subagent instead of once when it finishes" v2.1.311; fix "failing hooks showing nothing: SubagentStop in background agents" v2.1.327; "SubagentStop hooks now wait for [the last reply]" v2.1.331; fix "Stop hooks receiving an earlier turn's reply in `last_assistant_message`" v2.1.339 — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)

### Inferences

- A "did you file a lesson?" gate is mechanisable as a **command** `SubagentStop` hook in `.claude/settings.json` with a matcher on the agent names: check `git status --porcelain .claude/agent-memory/<agent_type>/` (or grep `agent_transcript_path` for a Write/Edit under that path, or look for an explicit "no lesson" token in `last_assistant_message`), and return `decision: "block"` + reason once, guarded by `stop_hook_active`. This fits the repo's existing "installer script, not committed config" pattern (`installHooks.mjs`).
- Prefer settings-level hooks with a matcher over agent-frontmatter hooks here: frontmatter hooks are skipped in untrusted folders and "a `-p` session doesn't count as trusted", which would silently disable the check in the scheduled Wednesday `/defect-sweep --pick` run if it is headless.
- Agents in this harness hand back through `SubagentHandback`, so a hook that inspects `last_assistant_message` for the report would see only closing text. The check should key on the filesystem/transcript, or hook `PreToolUse` on `SubagentHandback` (`tool_input.message`) instead.
- "Validate the memory index" is mechanisable as a `PostToolUse` hook on `Write|Edit` filtered to `.claude/agent-memory/**` (every index line resolves to a file; every topic file is indexed; ≤200 lines / 25KB), or simply as one more check in the repo's existing `lint:harness`. A lint is deterministic and runs at the build gate; a hook gives the agent the error in-turn. The PostToolUse section of HOOKS was not read in detail this session, so the exact output contract is unverified here.
- `SubagentStart` `additionalContext` is a native way to inject per-run memory pointers (e.g. "module = project-tracker, read `modules/project-tracker/`") without pasting a block into every agent file — but it is injected once per context and cannot be a `prompt`/`agent` hook.
- `InstructionsLoaded` cannot audit memory loads: it fires for CLAUDE.md and rules only, and `MEMORY.md` injection is not an instruction-file load. No hook event is documented for "agent memory loaded".
- The 8-continuation cap is documented under Stop for "stop hooks"; the docs do not say explicitly that it applies to SubagentStop. Treat `stop_hook_active` as the guard.

### Gaps

- The docs do not enumerate which hook events are valid in agent frontmatter (examples show `PreToolUse`, `PostToolUse`, `Stop`).
- `TaskCompleted` / `TeammateIdle` (agent-team events; block via exit 2 or `decision: "block"`) were confirmed only from the summary tables, not their full sections.
- No documented hook fires on a memory read or on `MEMORY.md` truncation.

## 5. Memory in Workflow-tool, Agent SDK and headless runs; worktrees, background agents, concurrency

### Takeaway

`memory` is a documented field on SDK `AgentDefinition` and in `--agents` JSON, and main auto memory loads in SDK runs regardless of `settingSources`. The workflow docs say nothing about memory at all, and nothing anywhere documents concurrent writers to one agent-memory directory or how `project` memory resolves under `isolation: worktree` — both are real exposures for a build workflow that fans out several agents of the same type.

### Cited Findings

- SDK `AgentDefinition` row: "`memory` | `'user' | 'project' | 'local'` | No | Memory source for this agent" — [SDKSUB](https://code.claude.com/docs/en/agent-sdk/subagents.md)
- SDK main auto memory: "Auto memory at `~/.claude/projects/<project>/memory/` | Loaded into the system prompt at session start. The agent writes new memories there with the standard `Write` and `Edit` tools rather than a dedicated memory tool, so those tools must be enabled for the agent to save memories | [To disable] Set `autoMemoryEnabled: false` in settings, or `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` in `env`" — read "regardless of [`settingSources`]". — [SDKFEAT](https://code.claude.com/docs/en/agent-sdk/claude-code-features.md)
- Filesystem agents load in the SDK when `settingSources` includes `project` ("project skills, commands, and subagents"); omitting `settingSources` equals `["user","project","local"]`. — [SDKFEAT](https://code.claude.com/docs/en/agent-sdk/claude-code-features.md)
- `--bare`: "skips hooks, LSP, plugin sync, and skill directory walks ... auto-memory fully disabled" (v2.1.81) — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md). Since subagent memory "is part of auto memory", SUB says disabling auto memory makes the `memory` field have "no effect". — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Auto memory default-off contexts: "Auto memory is on by default in local sessions. ... a session in a self-hosted environment runs with auto memory off by default." The `/memory` toggle "turns auto memory off but doesn't turn it back on" in "A background session" or "A session that another Claude Code session started, such as when Claude runs `claude` through its Bash tool". — [MEM](https://code.claude.com/docs/en/memory.md) (v2.1.285 per [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md))
- Workflows: the page describes `agent()`, `pipeline()`, `parallel()`, "Up to 16 concurrent agents by default", "1,000 `agent()` calls per run", and that agents sharing "the same model, effort level, agent type, tools, output schema, and working directory" share a prompt-cache prefix. It calls custom subagents "the worker primitive workflows orchestrate". **It contains no mention of memory, agent frontmatter, or hooks.** — [WF](https://code.claude.com/docs/en/workflows.md)
- Workflow agent restarts: "An agent whose output stops arriving for long enough starts over from the same prompt ... The new attempt starts without the stalled attempt's transcript. Files the stalled attempt already changed stay changed". Relaunch: a failed agent "runs again, and so does every agent the script starts after it, even ones that completed." — [WF](https://code.claude.com/docs/en/workflows.md)
- Worktree isolation blocks writes to the main checkout: "**File edits**: Claude Code blocks an `Edit`, `Write`, or `NotebookEdit` that targets a path in the main checkout." This applies to "Subagents that run in their own worktree". — [WT](https://code.claude.com/docs/en/worktrees.md)
- Worktrees are fresh checkouts of tracked files: "checks out only tracked files"; gitignored files are absent unless listed in `.worktreeinclude`; by default a subagent worktree "branch[es] from your repository's default branch unless `worktree.baseRef` is set to `\"head\"`". Clean worktrees are removed when the subagent finishes; dirty ones stay until the `cleanupPeriodDays` sweep. — [WT](https://code.claude.com/docs/en/worktrees.md)
- Main auto memory (not agent memory) is shared across worktrees: v2.1.63 "Project configs & auto memory now shared across git worktrees of the same repository"; v2.1.339 "Windows: Fixed worktrees being refused in VS Code; they now use the main checkout's trust, auto memory and MCP servers". — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Background is the default for spawned custom subagents: "By default, custom subagents Claude spawns from the main conversation already start in the background". Concurrency default: "At least `20` subagents running at once" (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`). — [SUB](https://code.claude.com/docs/en/sub-agents.md), [SDKSUB](https://code.claude.com/docs/en/agent-sdk/subagents.md)
- Memory hardening relevant to shared/committed memory: v2.1.284 "invisible characters and tags that imitate Claude Code's own markup are neutralized in `MEMORY.md` and recalled memory notes before they reach Claude"; v2.1.311 "Fixed Claude seeing stale MEMORY.md and CLAUDE.md content right after automatic compaction when those files were edited earlier in the session". — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)

### Inferences

- **Local observation:** `.claude/workflows/build.js` passes `agentType: 'build-briefer'` / `'test-author'` etc. to `agent()`. The public workflows page does not document an `agentType` option (the script-API reference lives in the bundled `/workflow-authoring` skill, not read here), so whether a workflow agent of a given type gets that type's `memory`, `skills` and frontmatter `hooks` is **undocumented**. It is cheap to verify empirically: read one workflow agent's transcript under `~/.claude/projects/<project>/<session>/subagents/` and check whether the system prompt contains the `MEMORY.md` content.
- Concurrent writes: `build.js` fans out several `test-author` agents (foundation + per-object red). They share one `.claude/agent-memory/test-author/MEMORY.md`. Nothing in the docs describes locking or merge behaviour; the Edit tool's read-before-write staleness check is the only protection, so two agents appending index lines can lose one update or fail an edit. Undocumented = unprotected for planning purposes.
- A subagent with `isolation: worktree` and `memory: project`: `.claude/agent-memory/` is tracked, so the worktree holds its own copy (from the default branch unless `baseRef: "head"`), and writes to the main checkout's copy are blocked by the isolation check. Lessons written there would live on the worktree branch and vanish with it unless merged. This is inference from WT + SUB; no doc addresses the combination. No agent in this repo currently sets `isolation`.
- A workflow stall-restart or relaunch re-runs an agent from the same prompt with files "already changed stay changed" — an agent that files a lesson then restarts can file it twice. Dedup must be the agent's (or a lint's) job.
- The scheduled headless defect sweep depends on auto memory being on in that launch context; if it runs `--bare`, or is started by another Claude Code session with auto memory toggled off, native agent memory silently disappears (the pasted block would then be the only thing still pointing agents at their memory files — a genuine argument for keeping a thin pointer in the agent body).

### Gaps

- No official statement on whether Workflow-tool agents honour agent frontmatter (`memory`, `skills`, `hooks`).
- No official statement on concurrent writes to one memory directory, by parallel subagents or parallel sessions.
- No official statement on agent-memory path resolution under `isolation: worktree` or in background sessions.
- The Python/TypeScript SDK reference pages were not fetched; only the SDK subagents guide table confirms `memory`.

## 6. Best practices and limits: concision, review, consolidation, version control

### Takeaway

Documented hygiene is light: keep `MEMORY.md` a one-line-per-entry index under 200 lines / 25KB (the harness now warns and errors at write time), keep detail in topic files, review by hand via `/memory` or the plain markdown, and commit `project`-scope agent memory. No user-facing "dreaming"/consolidation command or scheduled cleanup for Claude Code memory was found in the docs or changelog.

### Cited Findings

- Index discipline: "keep one line per entry, move detail into topic files, and merge or drop stale entries" (what Claude Code tells Claude near the limit); over the limit "everything past the limit is dropped on the next load". — [MEM](https://code.claude.com/docs/en/memory.md)
- Truncation visibility: v2.1.268 "Improved the MEMORY.md truncation warning to say how many lines were cut and where the cut starts". — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Review: "Auto memory files are plain markdown you can edit or delete at any time. Run `/memory` to browse and open memory files from within a session." `/memory` "lists your CLAUDE.md, CLAUDE.local.md, and other memory file locations ... lets you toggle auto memory on or off and provides an option to open the auto memory folder." — [MEM](https://code.claude.com/docs/en/memory.md)
- VS Code (v2.1.274): "Memory shows the auto-memory toggles, the saved memories and the memory folders". — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Version control: "`project` is the recommended default scope. It makes subagent knowledge shareable via version control." — [SUB](https://code.claude.com/docs/en/sub-agents.md). File reference table marks `agent-memory/<name>/` with Commit ✓ ("Persistent memory for subagents"), while `projects/<project>/memory/` (main auto memory) is global-only and not committed. — [DIR](https://code.claude.com/docs/en/claude-directory.md)
- Retention: memory is never swept — "`MEMORY.md` and topic files stay until you or Claude edits or deletes them"; "the sweep doesn't delete the memory files in a project's auto memory directory"; `~/.claude/agent-memory/` is listed under "State files to keep". Subagent *transcripts* are removed with the parent session after `cleanupPeriodDays` (default 30). `claude purge` deletes "Transcripts and auto memory under `projects/`" for a project. — [MEM](https://code.claude.com/docs/en/memory.md), [DIR](https://code.claude.com/docs/en/claude-directory.md)
- Subagent best practices (general): "Design focused subagents", "Limit tool access: grant only necessary permissions", "Check into version control". — [SUB](https://code.claude.com/docs/en/sub-agents.md)
- Adherence caveat that applies to any memory prose: "The more specific and concise your instructions, the more consistently Claude follows them." — [MEM](https://code.claude.com/docs/en/memory.md)
- Traces of background memory maintenance exist only as changelog one-liners, with no doc page: v2.1.181 "Changed the `Improved N memories` line to no longer list individual files outside verbose mode"; v2.1.323 mentions "auto-memory extraction" in Anthropic-hosted cloud sessions. — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)
- Team memory stores exist for remote sessions only as a changelog mention: v2.1.172 "Fixed memory recall not finding mounted team memory stores (`CLAUDE_MEMORY_STORES`) in remote sessions". — [CL](https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md)

### Inferences

- The repo's ten agent indexes are small today (3–90 lines; `ux-tester` at 90 and `test-author` at 65 are the closest to the 200-line cut), so the native limit is not yet biting, but a per-agent line budget in `lint:harness` would catch it before the silent drop.
- Because agent memory is committed and the docs position it as "shareable via version control", review belongs in the normal diff: a lesson is a tracked change like any other. That is the only documented review mechanism for agent memory; `/memory` is described for the main session's stores.
- Consolidation is the agent's own job under the native design ("instructions to curate `MEMORY.md` if it exceeds that limit"). There is no documented scheduler; a periodic curation pass would have to be a repo skill/scheduled task, which the repo already has the pattern for (`installDefectSweepTask.mjs`).
- Committed memory is a prompt-injection surface into every future run of that agent (it lands in the system prompt). v2.1.284's neutralisation covers markup imitation only, not plausible-but-wrong lessons — hence the value of human diff review.

### Gaps

- **"Dreaming"/consolidation:** a case-insensitive search of the full changelog for "dream" returned no entries, and MEM/SUB/DIR describe no consolidation command, setting or schedule. I could not confirm any such feature for Claude Code. (A "dreaming" feature for Claude Managed Agents on the API platform is something I recall but did **not** verify this session; treat as unconfirmed and out of scope for the CLI.)
- **API memory tool** (platform.claude.com, client-side `memory` tool for the Messages API): not fetched this session. SDKFEAT states the Agent SDK uses "the standard `Write` and `Edit` tools rather than a dedicated memory tool", so the API memory tool is a separate mechanism and not what Claude Code subagents use; its details are unverified here.
- The Anthropic engineering posts on context engineering / agent memory and the "Steering Claude Code" blog post linked from FEAT were not read.
- No documented guidance on topic-file count, topic-file size, or subfolder structure inside an agent-memory directory.
- Docs fetched are the live pages as of 2026-12-08; features gated above v2.1.318 (e.g. v2.1.323 `agent_id` on compaction hooks, v2.1.327/331/339 SubagentStop/Stop fixes) are not on the locally installed CLI.
