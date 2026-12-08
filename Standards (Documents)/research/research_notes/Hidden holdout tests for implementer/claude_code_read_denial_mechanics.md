# Claude Code read-denial mechanics for one subagent (holdout tests hidden from `implementer`)

Researched 2026-12-08 against the live docs at code.claude.com. Target: Windows 11 native, PowerShell primary, Git Bash available. Every finding is tagged **[documented]** (quoted from an official page fetched today), **[inferred]** (my reasoning from documented facts, not stated by any source), or **[issue]** (user report, seen only through the third-party mirror claudeissues.com; status on github.com NOT verified). No experiments were run.

Bottom line up front: on native Windows there is no Claude Code mechanism that stops an agent holding the Bash or PowerShell tool from reading a file the Windows user account can read. Read deny rules and PreToolUse hooks cover the file tools well and Bash only by best-effort text analysis; the OS-level sandbox that would close the gap does not run on native Windows. The only configurations that hold are (a) the implementer has no shell tool at all, or (b) the holdout content is not readable by the user account the implementer's shell runs as.

## 1. `permissions.deny` Read rules: syntax, tool coverage, Bash, subagents

### Takeaway
A `Read(path)` deny rule reliably blocks the Read, Edit and Write tools, is applied "best-effort" to Grep and Glob, and in Bash covers only commands Claude Code can statically recognise (`cat`, `head`, `tail`, `sed`, `tee`, input redirects). The docs state outright that a subprocess (`node -e`, a test runner) or an un-named read (`grep -r . `) still reads a denied file, and that the fix is the sandbox. Rules are session-wide and apply to subagents; they cannot be scoped to one agent.

### Cited Findings
- **[documented]** Syntax: "To block Claude's file tools from reading a file or directory, add a `Read` deny rule for its path, such as `Read(./.env)` or `Read(./secrets/**)`". `.claudeignore` "has no effect". — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Path anchors: `//path` = absolute from filesystem root; `~/path` = home; `/path` = relative to the settings file's project root (in user settings it anchors at `~/.claude`); `path` or `./path` = relative to current directory. As a deny rule, `Read(src/**)` "matches a `src` directory at any depth under the current directory". — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Windows: "On Windows, paths are normalized to POSIX form before matching. `C:\Users\alice` becomes `/c/Users/alice`, so use `//c/**/.env` to match `.env` files anywhere on that drive." — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** A rule that starts with `/` "anchors at the session's primary working directory", not the repository root, when it sits in `settings.local.json`. — [Settings](https://code.claude.com/docs/en/settings)
- **[documented]** Tool coverage: "`Edit` rules apply to all built-in tools that edit files. Claude makes a best-effort attempt to apply `Read(path)` deny rules to all built-in tools that read files like Grep and Glob." — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** "A `Read` deny rule also blocks the Edit and Write tools on the same path, including creating a new file there. NotebookEdit isn't covered". Write-tool check requires v2.1.228+. — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** `Grep(path)` / `Glob(path)` / `Write(path)` rules are accepted but never match: "A `Grep(docs/**)` deny rule doesn't stop Grep from searching `docs`." Use `Read(...)` instead. — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Grep/Glob gap, stated for the ask form: "`Read(docs/**)` prompts when Claude calls Grep or Glob on a matching path, but not when a search of a working directory above it returns matching files." Also: "Grep and Glob search the directory the `path` argument resolves to. Claude Code applies `Read` deny rules to that directory." — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** The Bash warning, verbatim: "Read and Edit deny rules apply to Claude's built-in file tools. In a Bash command Claude Code can analyze, they also apply to redirection targets and file commands it recognizes, such as `cat`, `head`, `tail`, `sed`, and `tee`. In Bash, some commands can still read or change a denied file. For example: A command that reads files without naming them, such as `grep -r pattern .` run from the directory that holds the file; A subprocess that reads or writes files indirectly, like a Python or Node script that opens files itself. To add operating system limits on sandboxed shell commands, enable the sandbox and turn off the unsandboxed retry." — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Input redirects (`< file`) are checked against Read rules from v2.1.257. — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Symlinks and Windows junctions: a deny rule applies "when either the requested path or the file it resolves to matches". — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Subagents: "Each subagent runs in its own context window with a custom system prompt, specific tool access, and your permission rules." Built-in agents: "Each inherits the parent conversation's permission rules". For Bash deny rules: "The rule applies to the main conversation and to subagents." — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** Workflow-spawned agents: "The subagents the workflow spawns use your permission rules" and "the agents' tool calls receive the same permission checks and sandboxing as any other tool call in the session." — [Workflows](https://code.claude.com/docs/en/workflows)
- **[documented]** `deny` and `ask` rules "apply right away" (no workspace-trust wait); lists merge across settings files; a `!` carve-out "reaches only rules from the same source". — [Settings](https://code.claude.com/docs/en/settings), [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** PowerShell has its own rule family (`PowerShell(Remove-Item *)`), aliases canonicalised, AST-parsed per subcommand. — [Permissions](https://code.claude.com/docs/en/permissions)

### Inferences
- Against the four attack surfaces, a project `Read(./<holdout>/**)` deny gives: (1) Read tool: holds. (2) Grep/Glob: holds when the search path is the holdout dir; "best-effort" and not guaranteed when a search rooted above it returns holdout matches. (3) Bash: `cat`/`head`/`tail`/`sed` on the named path are caught; `git show`, `node -e "fs.readFileSync"`, `npx jest --verbose`, `grep -r` from a parent, a script written to disk then run, are NOT caught. (4) Subagents and workflow agents: rule applies (per docs), but to ALL of them.
- The docs' recognised-file-command list is given for Bash. Whether the PowerShell tool applies Read deny rules to `Get-Content`/`type`/`gc` is not stated on the pages fetched; assume not covered until proven.
- Because the rule is session-wide, `test-author` and `gate-runner` would be denied the Read tool on the holdout too. They could still reach it through Bash subprocesses (the same gap that defeats the rule for the implementer), which is an accident, not a design.

### Gaps
- Whether a deny (not ask) `Read` rule filters holdout files out of a Grep/Glob result set when the search is rooted at a parent directory. The docs only say "best-effort" and describe the ask case.
- Whether Read deny rules are applied to recognised PowerShell cmdlets (`Get-Content`) the way they are to Bash `cat`. Not found.
- Exact list of "file commands it recognizes" beyond the five named.

## 2. Can a rule be scoped to ONE subagent?

### Takeaway
No `permissions` field exists in agent frontmatter; permission rules are session/project-wide. The only per-agent levers are `tools`, `disallowedTools` (whole tools only), `permissionMode`, `mcpServers`, `isolation`, and frontmatter `hooks`. Per-agent path denial therefore has to be a hook, either in the agent's frontmatter or a settings hook that branches on `agent_type`.

### Cited Findings
- **[documented]** Full frontmatter field list: `name`, `description`, `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `omitClaudeMd`, `effort`, `isolation`, `color`, `initialPrompt`, `experimental`, `autoCompactWindow`. No `permissions` field. "Claude Code ignores a field it doesn't recognize without reporting an error." — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** `tools`: "Inherits every tool available to subagents if omitted." `disallowedTools`: "Tools to deny, removed from inherited or specified list." "If both are set, `disallowedTools` is applied first, then `tools` is resolved against the remaining pool." — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** Specifiers do not narrow: "A `disallowedTools` entry with a specifier, such as `Bash(git push *)`, still removes the whole tool from the subagent, not only the matching commands. To keep Bash and block specific commands, add a Bash deny rule ... to `permissions.deny` in your settings. The rule applies to the main conversation and to subagents." — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** `permissionMode`: inherits when unset; "When the main conversation is in `bypassPermissions`, `acceptEdits`, or auto mode, your subagent runs in that same mode and Claude Code ignores the `permissionMode` you set." It changes prompting behaviour, not path rules. — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** With `memory` enabled, an agent "also gets Read, Write, and Edit" even if `tools` omits them. — [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)
- **[documented]** `Agent(name)` deny rules block spawning an agent type; they do not constrain what it reads. — [Permissions](https://code.claude.com/docs/en/permissions)

### Inferences
- If a project-wide `Read` deny is used, the agents that must read the holdout (test-author, gate-runner) cannot be exempted by any rule; there is no per-agent allow that beats a deny (deny-first precedence). So a project-wide deny is the wrong tool for a one-agent restriction. Use a hook keyed on `agent_type` (section 3) for the file tools.
- The cleanest per-agent control that the docs actually support is subtractive: remove Bash (and PowerShell) from `implementer`'s `tools`. The implementer currently lists `Read, Grep, Glob, Write, Edit, Bash, Skill`; with `tools` given as an allowlist, PowerShell is already absent, so only Bash needs removing.

### Gaps
- None material; the absence of a per-agent `permissions` field is established by the published field table.

## 3. PreToolUse hooks: agent identity, per-agent hooks, Bash-blocking reliability

### Takeaway
Hooks can identify the calling subagent (`agent_type`, `agent_id` in the input JSON), fire inside subagents, and can be declared in an agent's frontmatter so they run only for that agent. That makes a per-agent deny on Read/Grep/Glob/Edit/Write tool inputs sound. A hook on Bash can only inspect command text, so it has the same bypass class the docs describe for Bash rules.

### Cited Findings
- **[documented]** "`agent_id` and `agent_type` tell your script which agent a hook fired in, such as a subagent, an in-process teammate, or the agent you chose with `--agent`". `agent_type`: "Agent name (for example, `"Explore"` or `"security-reviewer"`). Present when the session uses `--agent` or the hook fires inside a subagent." — [Hooks reference](https://code.claude.com/docs/en/hooks)
- **[documented]** "Hooks from settings files, managed policy settings, and plugins also run inside subagents. When a subagent calls a tool, tool events such as `PreToolUse` and `PostToolUse` fire the same configured hooks as in the main conversation, and the input carries the `agent_id` and `agent_type` common input fields that identify the subagent." — [Hooks reference](https://code.claude.com/docs/en/hooks)
- **[documented]** Frontmatter hooks: "Subagent hooks: Claude Code runs them only while that subagent is running and removes them when it finishes." Sub-agents page: "define hooks that run only while that subagent is active". — [Hooks reference](https://code.claude.com/docs/en/hooks), [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** Trust caveat: "Frontmatter hooks in a project subagent run only after you accept the workspace trust dialog for the folder the agent file came from. A `-p` session doesn't count as accepting it." Untrusted: "the subagent still runs, but Claude Code skips its frontmatter hooks and logs an error to the debug log". Manual fix: set `projects["<path>"].hasTrustDialogAccepted` in `~/.claude.json`. — [Hooks reference](https://code.claude.com/docs/en/hooks), [Sub-agents](https://code.claude.com/docs/en/sub-agents), [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Blocking: exit code 2 or `hookSpecificOutput.permissionDecision: "deny"` blocks the call. Fail-open on timeout: "On `PreToolUse`, a timed-out `command`, `http`, or `mcp_tool` hook doesn't block the tool call". — [Hooks reference](https://code.claude.com/docs/en/hooks)
- **[documented]** The `if` field takes one permission rule (`"Bash(git *)"`, `"Edit(*.ts)"`); matchers shown include `Bash`, `Edit|Write`, `mcp__.*`, and `Bash|PowerShell` for Windows. — [Hooks reference](https://code.claude.com/docs/en/hooks)
- **[documented]** The docs' own per-agent pattern: "use `PreToolUse` hooks to validate operations before they execute. This is useful when you need to allow some operations of a tool while blocking others", with an example subagent whose Bash hook "blocks commands that contain common SQL write keywords" and the admission "The hook lets other writes through, so connect with a read-only database user." — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** Command-text matching is fragile: Bash patterns miss "Variables: `URL=http://github.com && curl $URL`"; "A deny rule doesn't match the same program by path or inside `sh -c`"; "For filesystem and network enforcement that doesn't depend on the command text, use sandboxing." — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Hooks run outside the sandbox "with your full access". — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Hook decisions do not override rules: "a matching deny rule blocks the call ... even when the hook returned `"allow"`". So a hook cannot re-open a project-wide Read deny for test-author. — [Permissions](https://code.claude.com/docs/en/permissions)
- **[issue]** "permissions.deny + PreToolUse hook did not block a Task-tool subagent from reading" a protected file (mirror of #73380); "PreToolUse hook deny not enforced for Agent tool calls" (mirror of #44534). Status unverified. — [claudeissues 73380](https://claudeissues.com/issue/73380-permissions-deny-pretooluse-hook-did-not-block-a-task-tool-subagent-from-reading), [claudeissues 44534](https://claudeissues.com/issue/44534-pretooluse-hook-deny-not-enforced-for-agent-tool-calls)

### Inferences
- A PreToolUse hook (frontmatter on `implementer`, or settings-level with `if agent_type == "implementer"`) that denies Read/Edit/Write when `file_path` is under the holdout, and Grep/Glob when `path` is under it, is a sound per-agent block for explicit targets. It does not stop a Grep/Glob rooted at a parent from returning holdout hits, because PreToolUse sees the input, not the results. The hook would have to deny any Grep/Glob whose root is an ancestor of the holdout, or the holdout must live where no legitimate search is rooted.
- A Bash PreToolUse hook that greps the command for the holdout path is defeated by: variable or string concatenation, globs (`cat test/h*/x`), `cd` then relative paths, `git show HEAD:path` / `git grep` / `git ls-files`, writing a `.js`/`.ps1` file with the Write tool and running it, `node -e`, `npx jest <path> --verbose`, jest's own failure diffs printing test source, coverage reports and stack traces naming assertions. An allowlist hook (only permit an exact set of commands such as `npm run gate`) is stronger than a denylist but still fails if any permitted command executes implementer-written code (a test file or `package.json` script can read the holdout and print it).
- A settings-level hook keyed on `agent_type` is more robust than a frontmatter hook for this repo: it does not depend on the workspace-trust state and is not silently skipped in `-p` runs. The scheduled `/defect-sweep --pick` task presumably runs headless, where an untrusted folder would skip frontmatter hooks without failing.
- Hook reliability on Windows needs the script to run under whichever shell the hook command uses and to finish inside the timeout, since a timeout fails open.

### Gaps
- The fetched excerpt of the hooks reference was truncated before the full PreToolUse matcher list; that `Read`, `Grep` and `Glob` are matchable is my prior knowledge, not re-confirmed today. The page does state the tool-input field names (`file_path` for Read/Edit/Write, `path` for Grep/Glob) on the permissions page.
- Whether `agent_type` in a workflow-spawned agent started with `agentType: 'implementer'` carries the string `implementer`. Expected (same registry), not confirmed.
- Whether nested subagents spawned by the implementer inherit its frontmatter hooks. Not stated. The implementer has no Agent tool, so moot today.

## 4. Sandboxing

### Takeaway
The sandbox is the only mechanism that enforces read denial at OS level for shell commands and their children, and it merges Read deny rules into its config. It does not run on native Windows as of the docs fetched 2026-12-08. On this platform it is unavailable unless Claude Code is moved into WSL2.

### Cited Findings
- **[documented]** "The sandbox runs on macOS, Linux, and WSL2. On native Windows, Claude Code runs commands unsandboxed. To use the sandbox on a Windows machine, run Claude Code inside a WSL2 distribution." — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Scope where it runs: "the shell commands Claude runs start inside its boundary, and so do the processes they start"; "the limits apply to Bash, PowerShell, and Monitor commands and the processes they start." — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Settings: `sandbox.filesystem.denyRead`, `allowRead`, `denyWrite`, `allowWrite`. "`Read` and `Edit` deny rules | Block access to specific files or directories"; "Paths and domains from both sandbox settings and permission rules are merged into the final sandbox configuration." — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** A `denyRead` entry "doesn't stop the Read tool"; built-in file tools "follow permission rules instead". Both layers are needed. — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Escape hatches: Claude "may retry the command with the `dangerouslyDisableSandbox` parameter"; `"allowUnsandboxedCommands": false` makes Claude Code ignore it; `sandbox.excludedCommands` run "outside the sandbox, which means no filesystem restrictions". — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Subagents: "subagents run in the same process as the parent session and use the same sandbox configuration. Bash commands inside a subagent are sandboxed when sandboxing is enabled in the parent session." So sandbox config is also session-wide, not per-agent. — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Outside the sandbox with full access: "command hooks, local MCP servers, plugin monitors, LSP servers". — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** "Sandboxing reduces risk but is not a complete isolation boundary." — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[issue]** Feature request for native Windows sandbox (mirror of #46740), stating deny rules only block built-in tools and Bash bypasses them. Status unverified; the current docs still say native Windows is unsandboxed. — [claudeissues 46740](https://claudeissues.com/issue/46740-feature-request-native-sandbox-support-for-windows-non-wsl)
- **[issue]** `denyRead` enforcement bugs on supported platforms: "filesystem.denyRead not merged with Read(...) deny permissions in sandbox" (#55288), "denyRead silently bypassed when target is inside a denyWrite directory" (#53209), "denyRead not enforced" (#44274, #32226, #61208), "bypassed by allowRead on parent directory and by Bash child processes" (#45570). Statuses unverified; search summaries cite versions around 2.1.126 to 2.1.140. — [55288](https://claudeissues.com/issue/55288-bug-filesystem-denyread-not-merged-with-read-deny-permissions-in-sandbox), [53209](https://claudeissues.com/issue/53209-bug-sandbox-filesystem-denyread-silently-bypassed-when-target-is-inside-a-denywr), [44274](https://claudeissues.com/issue/44274-sandbox-filesystem-denyread-not-enforced-for-read-tool-or-bash-commands), [45570](https://claudeissues.com/issue/45570-sandbox-denyread-is-bypassed-by-allowread-on-parent-directory-and-by-bash-child), [github 61208](https://github.com/anthropics/claude-code/issues/61208)

### Inferences
- On Windows 11 native, mechanisms 1 and 3 are the whole story for a shell-holding agent, and neither is OS-enforced. Any design that leaves Bash on the implementer and the holdout readable by the user account is advisory against a model that tries.
- Even under WSL2 the sandbox would not solve the per-agent requirement: the config is shared by all subagents, so a `denyRead` on the holdout would also stop the gate-runner's `jest` from loading it, unless the gate is run by something outside the sandbox (a hook or a local MCP server, both documented as unsandboxed).
- Moving to WSL2 is a platform migration (Postgres, Task Scheduler jobs, the ui5plugin absolute paths, Playwright), not a setting.

### Gaps
- No Anthropic statement found on a planned native-Windows sandbox date. The engineering-blog sandboxing post was not fetched (tool-call budget); nothing here depends on it.

## 5. Worktree isolation and git-based hiding

### Takeaway
`isolation: worktree` isolates writes, not reads: an untracked or gitignored holdout is simply absent from the implementer's worktree, but nothing documented stops it reading the main checkout by absolute path. Physical absence only helps if the holdout is also unreachable (outside every path the agent's tools can open, or unreadable/encrypted to the user account).

### Cited Findings
- **[documented]** "Set to `worktree` to run the subagent in a temporary git worktree, giving it an isolated copy of the repository." Location `.claude/worktrees/<name>/`, checks out "only tracked files". — [Sub-agents](https://code.claude.com/docs/en/sub-agents), [Worktrees](https://code.claude.com/docs/en/worktrees)
- **[documented]** "A worktree is a fresh checkout, so untracked files like `.env` ... are not present." `.worktreeinclude` copies only files that match "and are also gitignored". — [Worktrees](https://code.claude.com/docs/en/worktrees)
- **[documented]** Base: "they branch from your repository's default branch unless `worktree.baseRef` is set to `"head"`"; `"fresh"` branches from the default branch on the remote. "You can't set `worktree.baseRef` to a branch name." — [Worktrees](https://code.claude.com/docs/en/worktrees)
- **[documented]** Enforcement is on edits and command cwd only: blocks "an `Edit`, `Write`, or `NotebookEdit` that targets a path in the main checkout" and "a Bash, PowerShell, or Monitor command whose working directory resolves to the main checkout", plus git redirects (`git -C`, `GIT_DIR`). "None of them tracks which files a shell command writes". "For PowerShell commands, Claude Code applies only the working-directory check." No read check is listed. — [Worktrees](https://code.claude.com/docs/en/worktrees)
- **[documented]** Worktrees share "The repository's `.git` directory"; untracked `.claude/agents`, skills and commands read through from the main checkout. — [Worktrees](https://code.claude.com/docs/en/worktrees)
- **[documented]** A `WorktreeCreate` hook can "replace the default `git worktree` logic entirely, including placing worktrees somewhere other than `.claude/worktrees/`"; a hook-created directory must be "outside any repository". — [Worktrees](https://code.claude.com/docs/en/worktrees)
- **[documented]** `permissions.blockReadsOutsideWorkingDirectories`: "the file tools refuse reads" outside the working directories "in every permission mode, including `bypassPermissions`" (v2.1.257+). It governs the file tools; the read-only Bash set is affected only "for paths outside your working directories". — [Permissions](https://code.claude.com/docs/en/permissions), [Settings](https://code.claude.com/docs/en/settings)

### Inferences
- Tracked holdout on the sprint branch: present in a `baseRef: "head"` worktree, and reachable anyway through the shared `.git` (`git show <ref>:path`, `git grep`, `git log -p`). Tracking the holdout anywhere in this repository's object store defeats hiding against an agent with git.
- Holdout on a separate branch: same problem; all branches share one object store.
- Holdout untracked/gitignored inside the repo: absent from the worktree, but still at a known absolute path in the main checkout, which is a session working directory, so the Read tool is allowed there unless a deny rule or hook blocks it, and a shell `cat` with an absolute path keeps cwd in the worktree and so passes the worktree checks.
- Holdout in a directory outside the repo (not added as a working directory) plus `blockReadsOutsideWorkingDirectories: true`: closes the file tools for every agent, including test-author, which would then need the shell or an MCP tool to write holdout tests. The implementer's shell still reads it on unsandboxed Windows.
- Sparse-checkout: hides files from the working tree only; objects stay readable via git. No documented sparse option for Claude-created worktrees was found on the pages fetched.
- Encrypted at rest, decrypted only by the gate: holds only if the key is unreachable by the implementer's shell. On one Windows account with no sandbox, any key the gate script can read, the implementer's Bash can read. It holds if the implementer has no shell, or if the gate runs as a different Windows principal (separate local user, key under that user's DPAPI or NTFS ACL). That second variant is OS configuration outside Claude Code and was not researched here.
- Cost of `isolation: worktree` for this repo: a fresh checkout has no `node_modules`, no `gen/`, no `@cds-models/`, no `.env`; the default base is the remote default branch, not `sprint/W1-S3`, unless `worktree.baseRef: "head"`; uncommitted work in the main checkout is not carried. The build workflow "stops before the commit", so the implementer today works on uncommitted state, which a worktree would not see.

### Gaps
- No doc sentence says "an agent in a worktree can read the main checkout"; that conclusion rests on the enumerated checks containing no read check.
- Whether `worktree.sparsePaths` or `symlinkDirectories` settings exist as of December 2026: the settings page fetched did not list them and the settings-reference page was not fetched. Unconfirmed either way.

## 6. Removing Bash from the implementer; narrow MCP gate tool or wrapper

### Takeaway
Dropping Bash from `tools` is the one documented control that fully removes the shell bypass class on native Windows, and scoping an MCP server to a single subagent via frontmatter `mcpServers` is documented. A "gate tool that returns only pass/fail" is not a named pattern in the docs; it is a composition of those two documented features. `Bash(command:*)`-style parameter rules do not work.

### Cited Findings
- **[documented]** Tool allowlist: "To restrict a subagent's tools, use the `tools` or `disallowedTools` field." SDK table of common combinations lists "Code modification | `Read`, `Edit`, `Write`, `Grep`, `Glob` | Full read/write access without command execution". — [Sub-agents](https://code.claude.com/docs/en/sub-agents), [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)
- **[documented]** Per-agent MCP: "Use the `mcpServers` field to give a subagent access to MCP servers that aren't available in the main conversation. Inline servers defined here are connected when the subagent starts ... and disconnected when the last agent using them finishes." "To keep an MCP server out of the main conversation entirely ... define it inline here rather than in `.mcp.json`." — [Sub-agents](https://code.claude.com/docs/en/sub-agents)
- **[documented]** Trust: inline `mcpServers` in a project subagent's frontmatter are subject to the workspace-trust table (listed alongside frontmatter hooks as skipped when the folder is not trusted). — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Local MCP servers "run with your full access", outside the sandbox. — [Sandboxing](https://code.claude.com/docs/en/sandboxing)
- **[documented]** Parameter-style Bash rules are rejected: "You can't match a tool's primary content field this way: `command` for Bash and PowerShell, `file_path` for Read ... A rule like `Bash(command:rm *)` would be bypassable by a compound command, so Claude Code ignores it and emits a startup warning. Use `Bash(rm *)`". — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** Bash allow rules are prefix/wildcard on text and miss `git -C . push` for `Bash(git push *)`; compound commands are split and each part checked. — [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** `permissionMode: dontAsk`: "an action that plan mode would ask you to approve is denied instead"; SDK: listing a tool in `tools` "doesn't pre-approve it". — [Sub-agents](https://code.claude.com/docs/en/sub-agents), [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)
- **[documented]** The implementer's `Skill` tool: unlisted skills "remain invocable through the Skill tool". — [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)

### Inferences
- With `tools: Read, Grep, Glob, Write, Edit, Skill, mcp__gate__run` and a PreToolUse hook (section 3) denying the file tools on the holdout path, the implementer has no documented way to open a holdout file directly. This is the strongest configuration available on native Windows without OS-level changes.
- Residual leak channel, even with no shell: the implementer writes code that the gate executes. A source file, test file, jest setup file or `package.json` script it authors can `fs.readFileSync` the holdout during the gate run and surface the content through a failure message, a thrown error, a log, or a file written into the tree that it then Reads. The gate tool must therefore return only counts or opaque test IDs (no assertion diffs, no stack frames, no stdout), and ideally run the holdout from a location the build under test cannot resolve by a guessable path. This is a design consequence, not something the docs discuss.
- An allowlisted wrapper through Bash (`Bash(npm run gate)` allowed, everything else denied by `dontAsk`) is weaker than the MCP route: allow rules match text, the read-only command set (`cat`, `head`, `grep`, `find`, read-only `git`) "runs ... without a permission prompt in every mode" and would each need an explicit deny, and the Read-deny Bash analysis is the best-effort layer from section 1.
- The `Skill` tool is a side door worth checking: a skill that itself runs shell commands or forks a subagent with Bash would restore shell access. Whether a skill invoked by a Bash-less subagent can execute shell was not established.
- Removing Bash changes the implementer's job: it can no longer run `tsc`, lint, or the visible tests itself. The gate tool (or a second, visible-tests-only tool) has to give it enough feedback from the non-holdout suite to iterate.

### Gaps
- No official page describes the "pass/fail-only gate tool" pattern; treat as original design.
- Whether skill-embedded shell commands (`PreSkillShellCommand` exists as a hook event) run for an agent without the Bash tool.
- Exact semantics of the workspace-trust table row for inline `mcpServers` (the fetched row text was truncated to its "Not used" cells).

## 7. Known GitHub issues: deny rules ignored by subagents, Bash, or on Windows

### Takeaway
There is a long trail of reports that deny rules and hooks did not hold inside subagents, at least one marked fixed in the 2.1.2xx line. All were seen only via a mirror; none was verified on github.com. Treat subagent enforcement as documented-but-historically-regressed and prove it with a canary before relying on it.

### Cited Findings
- **[issue]** "Project settings.json deny rules not enforced in Task subagents" (#27000), reproduction uses a `Read` deny. — [claudeissues 27000](https://claudeissues.com/issue/27000-bug-project-settings-json-deny-rules-not-enforced-in-task-subagents)
- **[issue]** "Bash permissions deny rules not enforced in subagent (Agent/Task tool) shells" (#78797), reported against 2.1.214; the search summary says it is marked fixed. — [claudeissues 78797](https://claudeissues.com/issue/78797-bash-permissions-deny-rules-not-enforced-in-subagent-agent-task-tool-shells-deni)
- **[issue]** "Agent tool: subagent bypasses git deny rules in settings.local.json" (#43142). — [claudeissues 43142](https://claudeissues.com/issue/43142-agent-tool-subagent-bypasses-git-deny-rules-in-settings-local-json)
- **[issue]** "Subagents don't inherit .env deny rules from settings.json" (#57068); "Skills/subagents do not inherit user-level permissions from settings.json" (#18950). — [57068](https://claudeissues.com/issue/57068-bug-title-subagents-dont-inherit-env-deny-rules-from-settings-json), [18950](https://claudeissues.com/issue/18950-skills-subagents-do-not-inherit-user-level-permissions-from-settings-json)
- **[issue]** Opposite failure: "Sub-agents denied Read on paths outside project root despite explicit permissions.allow Read(...) rule" (#56686). Relevant if the holdout moves outside the repo and test-author must read it. — [claudeissues 56686](https://claudeissues.com/issue/56686-bug-sub-agents-denied-read-on-paths-outside-project-root-despite-explicit-permis)
- **[issue]** Windows: "Task agent output read fails - type builtin + MSYS path mangling + deny list not in system prompt" (#25536). — [claudeissues 25536](https://claudeissues.com/issue/25536-windows-task-agent-output-read-fails-type-builtin-msys-path-mangling-deny-list-n)
- **[issue, secondary]** A third-party tracker calls subagent deny-rule non-enforcement a recurring regression; a dev.to post claims `disallowedTools` did not reach subagents. Neither is a primary source. — [theorydelta](https://navigator-3qw.pages.dev/findings/claude-code-deny-rules-not-enforced), [dev.to](https://dev.to/terminalblog/beware-claude-codes-disallowedtools-dont-reach-subagents-your-deny-list-is-a-parent-only-guard-319j)
- **[documented, contrast]** Current docs assert subagents run with "your permission rules" and that settings hooks "also fire inside subagents". — [Sub-agents](https://code.claude.com/docs/en/sub-agents)

### Inferences
- The docs and the issue history conflict over time, not necessarily today: the docs describe current intended behaviour; the issues describe versions where it did not hold. Whether the installed version enforces Read denies and PreToolUse denies inside a workflow-spawned `implementer` on Windows is an empirical question this research was told not to test.
- A canary is cheap: a file in the holdout dir containing a unique string, plus a check of the implementer's transcript for that string, converts "should hold" into evidence on every run.

### Gaps
- Open/closed status and fix versions of every issue above: unverified (github.com not queried; `gh` not used).
- CHANGELOG.md was not fetched; no changelog line is cited for any fix.
- No issue found that is specific to Read-deny path matching failing on Windows drive-letter paths, which is not evidence that none exists.

## 8. Agent SDK and Workflow scripts: per-agent overrides at spawn time

### Takeaway
A workflow's `agent()` call cannot pass tool lists, deny rules, directories or cwd; it can only pick an `agentType`, whose `.claude/agents/*.md` definition carries the restrictions. The SDK's `AgentDefinition` allows per-agent `tools`, `disallowedTools`, `mcpServers` and `permissionMode`, but has no per-agent `cwd`, `additionalDirectories` or permission-rule field.

### Cited Findings
- **[documented]** Workflow scripts: "`agent()` spawns one subagent, `pipeline()` runs one per item in a list, and `parallel()` runs a set of agent tasks". Options named on the docs page: `schema`, `label`, `stallMs`. The page defers the full option list to the bundled `/workflow-authoring` skill (v2.1.248+). — [Workflows](https://code.claude.com/docs/en/workflows)
- **[documented, via the bundled `/workflow-authoring` skill read locally in this session]** `agent(prompt, opts?: {label, phase, schema, model, effort, isolation: 'worktree', agentType})`. `agentType` "uses a custom subagent type ... resolved from the same registry as the Agent tool". No `tools`, `disallowedTools`, `cwd`, `additionalDirectories` or permission option exists. The script itself has "No filesystem or Node.js API access." — skill reference surfaced by [Workflows](https://code.claude.com/docs/en/workflows)
- **[documented]** "The subagents the workflow spawns use your permission rules, and Claude Code picks their permission mode by the rules under which permission mode a subagent runs in." "No direct filesystem or shell access from the workflow itself". — [Workflows](https://code.claude.com/docs/en/workflows)
- **[documented]** SDK `AgentDefinition` fields: `description`, `prompt`, `tools`, `disallowedTools` (accepts `mcp__server__*` patterns), `model`, `skills`, `memory`, `mcpServers`, `initialPrompt`, `maxTurns`, `autoCompactWindow`, `background`, `omitClaudeMd`, `effort`, `permissionMode`. No `cwd`, no `additionalDirectories`, no `permissions`, no `hooks`. — [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)
- **[documented]** Query-level (whole-session) SDK options referenced on the page include `allowedTools`, `disallowedTools` (for example `disallowedTools: ["Agent(fork)"]`), `additionalDirectories`/`add_dirs`, `env`, `settingSources`; a `canUseTool` callback and `--permission-prompt-tool` exist as host-side approvers. "Programmatically defined agents take precedence over filesystem-based agents with the same name." — [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents), [Permissions](https://code.claude.com/docs/en/permissions)
- **[documented]** SDK messages from a subagent carry `parent_tool_use_id` and (TypeScript v0.3.292+) `agent_id`. — [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)

### Inferences
- For `.claude/workflows/build.js`, the per-agent restriction must live in `implementer.md` frontmatter (tools, hooks, mcpServers) and in settings-level hooks keyed on `agent_type`; the script contributes only `agentType: 'implementer'` and, optionally, `isolation: 'worktree'`.
- A stricter topology is available without any new feature: the workflow never lets the implementer run the gate. The script calls `agent(..., {agentType: 'gate-runner', schema})` and passes only a schema-validated pass/fail object back into the next implementer prompt. The script holds the result in a variable and controls exactly what text reaches the implementer. This uses only documented workflow behaviour and removes the need for a custom MCP server, provided the implementer has no Bash.
- An SDK host with `canUseTool` could implement per-agent path policy in code, if the callback receives agent identity. That would mean running the build outside the interactive CLI.

### Gaps
- Whether `canUseTool` receives `agent_id`/`agent_type` for calls made inside a subagent: the SDK permissions page was not fetched.
- The Agent SDK TypeScript reference for the `Workflow` tool input schema was not fetched.

## Summary matrix (holds = blocks a deliberate attempt on native Windows 11)

| Mechanism | Read tool | Grep / Glob | Bash / PowerShell (cat, git show, node -e, verbose jest) | Subagents and workflow agents | Per-agent? |
| :- | :- | :- | :- | :- | :- |
| `permissions.deny` `Read(...)` | Holds [documented] | Best-effort; parent-rooted search unclear [documented + gap] | Only recognised file commands; subprocess, `grep -r`, git, test runner do not hold [documented] | Applies [documented]; historic regressions [issue] | No |
| Frontmatter `tools` without Bash | n/a | n/a | Holds: no shell exists [documented] | Per definition | Yes |
| `disallowedTools: Bash(x *)` | n/a | n/a | Removes all of Bash, not a pattern [documented] | Per definition | Yes |
| PreToolUse hook keyed on `agent_type` / frontmatter hook | Holds for explicit paths [documented mechanism, inferred application] | Holds only if hook also denies ancestor-rooted searches [inferred] | Text matching only; does not hold [documented fragility] | Fires in subagents [documented]; frontmatter variant needs trust, skipped silently otherwise [documented] | Yes |
| Sandbox `filesystem.denyRead` | Does not apply to Read tool [documented] | Does not apply | Would hold at OS level, but NOT AVAILABLE on native Windows [documented] | Shared config [documented] | No |
| `isolation: worktree` | Does not block reads of main checkout [inferred] | Same | Same; shared `.git` exposes any tracked holdout [inferred] | n/a | Yes |
| Holdout outside repo / untracked | Blocked only with `blockReadsOutsideWorkingDirectories` (all agents) [documented] | Same | Does not hold while a shell exists [inferred] | Session-wide | No |
| No Bash + gate via gate-runner agent or scoped MCP tool returning pass/fail only | Needs the hook row above | Needs the hook row above | Holds; residual leak via implementer-authored code run by the gate [inferred] | Workflow passes only `agentType` [documented] | Yes |
