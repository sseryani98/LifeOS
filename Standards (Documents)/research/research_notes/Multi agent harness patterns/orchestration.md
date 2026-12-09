# Orchestration patterns for unattended multi-agent coding pipelines (Life OS harness)

Scope note: H-13, H-14, H-15 and H-10 already decide a custom Node orchestrator over headless `claude -p`, with a journal, resume, worktrees, checkpoint commits, bounded fix loops and code-only metrics. Restating any of those is not a finding here. Every finding below either changes one of those designs or covers a gap the backlog does not name, and each one cites the H-ID it touches. Research date: 2026-12-09. Life OS runs Claude Code 2.1.318 on native Windows.

## Q1. Claude Agent SDK (TypeScript) vs headless `claude -p` as the adapter for H-14

### Takeaway
The TypeScript Agent SDK runs the same Claude Code binary as `claude -p`, and it ships a native Windows build. It adds four things H-14 would otherwise build by hand: hooks as in-process JS callbacks, per-call agent definitions (with `omitClaudeMd`, `tools`, `maxTurns`), a hard per-call `maxBudgetUsd`, and caller-chosen session IDs plus file checkpoint rewind. The open blocker is authentication. The SDK docs point to API keys, and whether personal use on the claude.ai login is allowed is not documented. That is the deciding question for the H-14 adapter.

### Cited Findings
- The SDK is "a library that runs the Claude Code binary", with Claude Code's built-in tools, permissions, sessions and hooks. For languages other than Python and TypeScript, the docs say to run the CLI as a subprocess with `-p` and `--output-format json` — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)
- There is a native Windows binary subpath, `@anthropic-ai/claude-agent-sdk-win32-x64/claude.exe` — [TS SDK reference](https://code.claude.com/docs/en/agent-sdk/typescript.md)
- Auth: "Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK. Use the API key authentication methods…" — [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md). (The text is about third-party products. Personal use on your own login is not addressed; see Gaps.)
- `query()` options relevant to H-14 — [TS SDK reference](https://code.claude.com/docs/en/agent-sdk/typescript.md):
  - `hooks` (callbacks per HookEvent) and `includeHookEvents`
  - `outputFormat: { type: 'json_schema', schema }`
  - `resume`, `resumeSessionAt`, `forkSession`, `sessionId` ("Use a specific UUID for the session instead of auto-generating one"), `persistSession`
  - `settingSources` (default is all sources, `[]` disables user/project/local)
  - `allowedTools` ("does not restrict Claude to only these tools") vs `disallowedTools` (a bare name removes the tool)
  - `maxTurns`, `maxBudgetUsd` ("The estimate can pass this value, so leave headroom"), `cwd`, `abortController`
  - `enableFileCheckpointing` plus `rewindFiles(userMessageId, {dryRun})`
- `projectConfigRoot`: Claude Code reads project settings, `.mcp.json` and the project's `.claude/` commands, agents and skills from that directory instead of `cwd`, while "`CLAUDE.md` files and `.claude/rules/` still load from `cwd`". Requires v2.1.275+ — [TS SDK reference](https://code.claude.com/docs/en/agent-sdk/typescript.md)
- `AgentDefinition` fields — [SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents.md):
  - `tools`, `disallowedTools` (accepts `mcp__server__*`), `model`, `skills`, `memory`, `mcpServers`, `maxTurns` (output marked partial at the limit), `effort`, `permissionMode`
  - `omitClaudeMd` (TS SDK v0.3.271+)
  - Programmatic `agents` override `.claude/agents/*.md` files with the same name
- Cost fields — [SDK cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking.md):
  - `total_cost_usd` and `costUSD` "are client-side estimates, not authoritative billing data".
  - `usage` excludes subagents. `total_cost_usd` and `modelUsage` include them.
  - Per-step `output_tokens` is a placeholder; read output tokens from the result.
  - A session crash can yield `error_during_execution` with every cost field zeroed.
  - `error_max_budget_usd`: `usage` omits the response that crossed the budget.
- Resumed sessions restore earlier spend (since v2.1.277): "Read the latest result for the session total; summing results double-counts the restored spend" — [SDK cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking.md)
- Spend and spawn caps — [SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents.md):
  - `maxBudgetUsd` counts subagent spend, refuses new subagents ("Budget limit reached") and ends the turn with `error_max_budget_usd`.
  - `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` defaults to 3. `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` defaults to at least 20.
  - The TS SDK's `env` option replaces the subprocess environment, so spread `process.env` into it.
- "Claude Opus 5 delegates to subagents more readily than earlier models". With a custom system prompt, Claude Code does not add its "don't call the Agent tool unless asked" line — [SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents.md)
- The Workflow tool is callable from the TS SDK (v0.3.149+) and from `claude -p`. Workflow scripts still have "No direct filesystem or shell access from the workflow itself" — [Dynamic workflows](https://code.claude.com/docs/en/workflows.md). This confirms H-13/H-14's premise; nothing new removes it.

### Inferences
Each candidate below gives the pattern, the evidence, the Life OS gap, the cost, and whether it duplicates a backlog item.

- **C1. Build the H-14 adapter on the TS Agent SDK `query()`, not on spawning `claude -p` (changes H-14 "one adapter over headless `claude -p`").**
  - Pattern: the SDK covers several of H-14's open items.
  - Evidence: from the options list above:
    - `agents` with `omitClaudeMd`/`tools`/`maxTurns` gives a privilege envelope per call. This answers H-14's open item "verify `--agent` loads `.claude/agents` with project settings off", because the orchestrator passes definitions in code.
    - `hooks` as JS callbacks give the per-edit lint and an `agent_type`-keyed PreToolUse deny. This answers H-14's open item that `--setting-sources ""` drops project hooks.
    - `maxBudgetUsd` enforces H-15's "token and cost budget" per step.
    - A caller-set `sessionId` lets journal entries be written before the call starts.
  - Cost: same binary, so no capability is lost. One npm dependency.
  - Duplicate: no. This changes H-14's adapter choice.
  - Condition: the auth question in Gaps. If the SDK must use an API key, `claude -p` on the existing login may still win on cost. (That `-p` uses the login is verified in H-14; that the SDK can is not.)
- **C2. Use `projectConfigRoot` to give worktree runs the main tree's `.claude/` and `.mcp.json` (changes H-15's open item that a fresh worktree has no `.mcp.json`).** SDK-only and v2.1.275+, so it works on 2.1.318.
  - Caveat: CLAUDE.md and rules still load from the worktree `cwd`, which is the right behavior.
  - Caveat: `.mcp.json` would then point at the main tree's server config and database. A run that must not write the real tracker needs a per-run override.
  - Cost: low. Duplicate: no.
- **C3. Take every agent step's cost from the result's `total_cost_usd`/`modelUsage` only, and never sum across resumes (changes H-10/H-14 metrics).**
  - `usage` undercounts nested agents.
  - Resumed sessions restore spend, so summing double-counts.
  - Crash results can be zero: a zero-cost result with subtype `error_during_execution` should be stored as "unknown", not as 0.
  - All of these numbers are estimates. On a subscription they are not billing data, which matches H-14's unverified "how it counts against the plan".
  - Cost: trivial. Duplicate: partial (H-10 lists cost as a metric). The accounting rules are new.
- **C4. Agent steps disallow `Agent` (or set `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1`) by default (new guard for H-14/H-15).**
  - Opus 5 delegates more readily, and a custom system prompt drops the built-in brake. An implementer that spawns its own tree breaks the step's privilege envelope and its budget.
  - Cost: one option per step. Duplicate: no.

### Gaps
- **Not verified:** whether a solo developer may run the Agent SDK on their own claude.ai subscription login. The overview's note targets third-party products, and the Quickstart says to set an API key. I found no primary statement for personal or local use, and Sandro should confirm it before choosing C1. `claude -p` on the login is verified in H-14.
- The `SDKResultMessage` field list and the full HookEvent list were past the part of the TS reference I fetched (342k characters; I read the first 100k). The result field names above come from the cost-tracking page instead.
- **Not verified:** whether `claude -p` has an equivalent of `maxBudgetUsd` (I believe there is a `--max-budget-usd` flag, but did not confirm it in docs this session).
- **Not verified:** whether SDK in-process hook callbacks fire for subagents spawned inside a step (relevant only if C4 is not applied).

## Q2. Existing orchestrators and frameworks: reuse vs build

### Takeaway
None of the tools surveyed runs an unattended, gated, code-step pipeline on native Windows. The parallel-session tools (Conductor, Vibe Kanban, Sculptor, Claude Squad) are interactive and human-reviewed. Agent teams cannot run headless. Temporal's agent harness is pre-preview and has no Claude integration. Building H-14 is still justified. The useful reuse is in Claude Code's own primitives (SDK, Workflow tool semantics), not in a third-party orchestrator.

### Cited Findings
- **Agent teams:**
  - Experimental and off by default (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`) — [Agent teams](https://code.claude.com/docs/en/agent-teams.md)
  - "Spawning teammates also requires an interactive session. In non-interactive mode with the `-p` flag, including Agent SDK sessions, Claude doesn't spawn teammates" — same page
  - Limitations: no session resumption for in-process teammates, task status can lag, the lead can stop early, no nested teams — same page
  - Useful hooks: `TeammateIdle`, `TaskCreated`, `TaskCompleted` (exit code 2 blocks) — same page
- **Workflow tool (current `build.js` runtime):**
  - Resume replays in start order. "Failed: runs again, and so does every agent the script starts after it, even ones that completed." Resume works only within the same session, or after `claude --resume` — [Dynamic workflows](https://code.claude.com/docs/en/workflows.md)
  - Built-in stall handling: a silent agent restarts up to 5 times (`stallMs`, `CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS`) — same page
  - The usage-limit pause works only in interactive sessions; it "doesn't pause in non-interactive mode with `claude -p` or the Agent SDK" — same page
  - `agent()` schema output is retried up to 5 times (`MAX_STRUCTURED_OUTPUT_RETRIES`). Limit of 1,000 `agent()` calls per run — same page
- **Third-party tools** (vendor-written survey, updated 2026-12-07) — [Nimbalyst survey](https://nimbalyst.com/blog/best-agent-management-tools-2026/):
  - Conductor: macOS only. The survey gives conflicting shutdown and continuation status.
  - Vibe Kanban: Apache-2.0, community-maintained after the company shut down on 2026-04-10.
  - Sculptor: macOS (Apple Silicon) and Linux, Docker per agent, research preview.
  - Claude Squad: tmux-based, AGPL-3.0.
  - Only Nimbalyst lists Windows.
  - None is described as running unattended pipelines with automated gates.
- claude-flow/ruflo: not covered by the survey. I did not check it. See Gaps.
- **Temporal Agent Harness:**
  - "Earlier than public preview. The APIs will change."
  - It wraps Gemini, the OpenAI Agents SDK and PydanticAI. Claude Code is named only as an example harness.
  - "Every agent built with the harness is a Temporal Workflow."
  - Source: [Temporal blog, 2026-08-20](https://temporal.io/blog/temporal-agent-harness-durable-agent-infrastructure)
- **Anthropic's own long-running harnesses:**
  - Plain files, git and an init script. No workflow engine: [effective harnesses, 2025-11-26](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)
  - A planner/generator/evaluator that "communicated through files": [harness design, 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps)

### Inferences
- **C5. Port the Workflow tool's two missing guards into H-14 (changes H-14 "Lost from the Workflow tool").**
  - H-14 lists the live view, cached resume and the concurrency cap as lost. It omits two more:
    - (a) the automatic stall restart
    - (b) the usage-limit pause, which never worked under `-p`/SDK anyway
  - An unattended orchestrator needs (a) a stall watchdog per agent step: no stream message for N minutes → abort via `abortController` → retry once with the same journal key.
  - It also needs (b) a rate-limit classifier that pauses the run until the reset time instead of failing the step. Otherwise a run started at night fails at the first plan limit and leaves the fix-loop state half done.
  - Cost: about 50 lines. Duplicate: no.
- **C6. Journal keyed per step, not replay-by-prefix (confirms and sharpens H-14).**
  - The Workflow tool reruns every agent after a failed one, and resume is tied to the session. The H-14 journal should key each step by (run ID, step ID, attempt), so a resume reruns only steps with no "done" record.
  - It should also refuse to resume when the `.claude/` commit differs from the launch commit, because replay under changed code is the known hazard (Q5).
  - Duplicate: partial (H-14 says "resume from the last finished step"). The keying rule and the harness-commit guard are new.
- **Reuse verdict.** Use the SDK, the hook semantics and the agent-definition files. Do not adopt Conductor, Sculptor or Vibe Kanban (wrong platform or wrong shape), agent teams (interactive only), or Temporal/LangGraph (a server to run for a single-user, hours-long pipeline). See Q5.
- **Low value for a solo developer, dropped:** agent teams for H-15's parallel functional/UX stage. H-14 runs headless, and teams cannot spawn there.

### Gaps
- claude-flow/ruflo, LangGraph checkpointers and Conductor's current status were not verified in primary sources this session (tool-call budget). The survey's claims about Conductor contradict each other.
- Vibe Kanban's Windows support: the survey says "desktop browser", which is not a platform statement.

## Q3. Failure modes of long-running agent loops and the guards used

### Takeaway
The failure modes Anthropic documents are:
- premature victory
- one-shotting too much
- untested "done"
- unclean handoffs
- context anxiety
- self-grading that skews positive
- evaluators that talk themselves into approval

The guards used in practice are structured state the agent can only toggle, fresh-context handoffs, separate evaluators, and code-enforced circuit breakers. H-15 already covers round caps, no-progress exit and budgets. Two guards are not in it: a repeated-identical-failure breaker and a stall watchdog. A third guard, a non-editable pass ledger, is in H-15 only implicitly.

### Cited Findings
- **Effective harnesses** ([Anthropic, 2025-11-26](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)):
  - Failure modes: one-shotting that runs out of context mid-feature; "Claude declares victory on the entire project too early"; features marked complete after only unit tests or curl.
  - Guards:
    - A JSON feature list where agents may only change `passes`. JSON was chosen because the model is less likely to overwrite it than Markdown.
    - "It is unacceptable to remove or edit tests"
    - One feature per session, and a start-up routine (progress file, git log, init.sh, smoke e2e).
- **Harness design** ([Anthropic, 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps)):
  - Failure modes: "context anxiety"; agents "reliably skew positive when grading their own work"; out of the box Claude "is a poor QA agent".
  - Scaffolding was removed as models improved: sprints, per-sprint evaluation, and context resets after Opus 4.5.
  - Cost: $9/20 min for a broken solo run vs $200/6 h for a working harness run.
- **ralph-claude-code circuit breaker** ([dev.to repost of a 2026-01-11 article](https://dev.to/tumf/ralph-claude-code-the-technology-to-stop-ai-agents-how-the-circuit-breaker-pattern-prevents-3di4)):
  - Opens after 3 loops with no file changes (`CB_NO_PROGRESS_THRESHOLD=3`), the same error in 5 consecutive loops (`CB_SAME_ERROR_THRESHOLD=5`), or output down more than 70%.
  - States: closed, open, half-open.
  - No independent measurement of false-positive rates.
- The Workflow runtime restarts stalled agents up to 5 times and distinguishes "stalled", "lost its reply" and "abandoned" — [Dynamic workflows](https://code.claude.com/docs/en/workflows.md)
- Agent teams: "Teammates may stop after encountering errors instead of recovering", and "The lead can stop early too" — [Agent teams](https://code.claude.com/docs/en/agent-teams.md)

### Inferences
- **C7. Same-failure signature breaker in the `fix-defects` and repair loops (adds to H-15 bounds).**
  - H-15's "no progress" checks the open count and reopened items.
  - Add: hash the normalized failure set (failing test IDs plus H-13's failure class, from Jest JSON). If two consecutive rounds produce the same hash, exit as "stuck", even if a count moved elsewhere.
  - Cost: small, since it uses H-13's classifier output. Duplicate: partial (H-15 no-progress). The signature check is new.
- **C8. Stall watchdog per agent step.** Same as C5(a). The Workflow tool gave this for free, and H-14 loses it.
- **C9. Red-test freeze as a pass-only ledger.** Life OS already freezes red tests and hashes them (H-13), which is stronger than Anthropic's JSON toggle. No finding.
- **C10. Treat the bounds as removable scaffolding, measured by H-10.** Anthropic removed sprints, per-sprint evaluation and resets as models improved. This supports H-15's "starting values, tuned from run data". Duplicate: yes (H-15). This is evidence only, not a new item.
- **Evidence for H-09/H-15 adversary triage.** Self-evaluation skews positive and evaluators lean lenient, which supports H-15's separate adversary triage and code-scored evals (H-10). No new item.

### Gaps
- I found no published false-positive data for no-progress or same-error breakers. The thresholds (3 and 5) are one project's defaults.
- I found no source for a measured rate of "infinite repair loops" in Claude Code pipelines. The evidence is anecdotal or design-level.

## Q4. Parallel agents in git worktrees: collisions, provisioning, merging

### Takeaway
Worktrees isolate files, not runtime state. The recurring problems are dev-server ports, a shared dev database, Docker project names, untracked `.env`/`.npmrc`, and `node_modules` disk use. The tools that create worktrees (Conductor, Claude Squad, agent teams) mostly leave these to hand-written setup scripts. For Life OS the collision surface is small: Jest runs on in-memory SQLite. Only the Postgres leg (H-16 A), the dev server for functional and UX tests, and the tracker MCP collide.

### Cited Findings
- Problem list (ports, shared DB, Docker namespace, `node_modules` at about 12 GB for 5 worktrees, untracked `.env`/`.npmrc`), and the claim that Conductor, Claude Squad, Agent Deck and agent teams do not handle them — [Rohan Sharma, DEV](https://dev.to/rohansx/every-ai-agent-tool-creates-git-worktrees-none-of-them-make-worktrees-actually-work-3ae9). The author promotes his own `workz` tool (symlinked heavy dirs, copied env files, `--isolated` unique ports, DB names and Docker project names), so treat it as promotional. Windows support is not stated.
- Agent teams docs: "Two teammates editing the same file leads to overwrites. Break the work so each teammate owns a different set of files" — [Agent teams](https://code.claude.com/docs/en/agent-teams.md)
- The SDK's `projectConfigRoot` loads `.mcp.json` and `.claude/` from another root while `cwd` is the worktree (v2.1.275+) — [TS SDK reference](https://code.claude.com/docs/en/agent-sdk/typescript.md)
- Agent SDK `enableFileCheckpointing` plus `rewindFiles` restores files to the state at a user message. "The fork doesn't include the original session's file checkpoints" — [TS SDK reference](https://code.claude.com/docs/en/agent-sdk/typescript.md)

### Inferences
- **C11. Derive every runtime resource name from the run ID (answers H-15/H-16 open items on ports and database names).**
  - Port = base + (hash(runId) mod N), checked free before use.
  - Postgres DB name = `lifeos_<module>_run_<shortId>`, created by the preflight and dropped on accept or abandon.
  - The run writes these values into the worktree's `.env` copy, so CAP picks them up with no code change.
  - Cost: low. Duplicate: no. H-15 lists the problem but not the scheme.
- **C12. Provisioning preflight.**
  - Copy `.env`.
  - Share `node_modules` with an NTFS directory junction rather than a copy. That avoids about 1–2 GB per run, and on Windows a junction (`mklink /J`) needs no admin rights. *(Not verified this session: whether CAP/UI5 tooling resolves correctly through a junction, and whether `npm` hoisting differs. A fresh `npm ci` per run is the safe fallback.)*
  - Use `projectConfigRoot` (C2) for `.claude/` and `.mcp.json` if the adapter is the SDK.
  - Duplicate: partial (H-15 names the need). The mechanisms are new.
- **C13. Merge strategy is already decided** (squash the scratch branch into the sprint branch, H-15), and runs are sequential per story. No parallel-merge finding applies. The stage that runs in parallel (functional and UX tests) reads code and does not edit it, except through `fix-defects`. That loop must stay single-writer.
- **C14. File checkpointing vs checkpoint commits.** `rewindFiles` duplicates H-15's per-round commits, but it is session-scoped and lost on fork. The commits are the better primitive. Duplicate of H-15. Do not adopt.

### Gaps
- No primary source found on running CAP (`cds watch`) and Postgres per worktree on Windows. C11 and C12 are design inferences, not reported practice.
- **Not verified:** whether Claude Code has a worktree-creation hook or setting that provisions files automatically (the CLI's `--worktree`, or a WorktreeCreate hook). I did not fetch the worktrees doc.

## Q5. Durable execution and idempotency for agent steps

### Takeaway
Durable execution (Temporal, Restate, Inngest, DBOS, Cloudflare Workflows) is a journal of step results, with replay that skips completed steps. It gives at-least-once delivery, so steps must be idempotent. Its two known hazards are effects the journal did not see, and code that changes between the original run and the replay. For a single-machine, hours-long, single-user pipeline, a local append-only journal with idempotent steps gives the same guarantees without a server. The design rules carry over; the infrastructure does not.

### Cited Findings
- Durable execution keeps "a record of the result of each step that interacts with the outside world". On failure it reruns, skips completed steps and rebuilds state — [Martin Fowler site, K. Prakash, 2026-11-10](https://martinfowler.com/articles/durable-execution-agents.html)
- Retries are at-least-once, not exactly-once. The receiver must be idempotent (an idempotency key kept the same across retries), and compensating actions follow the saga pattern — same source
- Code that changes while workflows are suspended is a hazard ("replay runs new code against a log the old code wrote"). The fix is Parallel Change. Temporal and Cloudflare handled one rule change differently — same source
- Durability fixes neither stale decisions nor prompt injection — same source
- The Workflow tool makes `Date.now()`/`Math.random()` throw inside scripts "so that a relaunched run repeats the same `agent()` calls", which is the same determinism rule in Claude Code's own runtime — [Dynamic workflows](https://code.claude.com/docs/en/workflows.md)
- Temporal Agent Harness: pre-preview; every agent is a Temporal Workflow — [Temporal blog](https://temporal.io/blog/temporal-agent-harness-durable-agent-infrastructure)

### Inferences
- **C15. Idempotency rules per step type in the H-14 journal (changes H-14).**
  - Write "started" with a deterministic key before the effect, and "done" plus the output after it.
  - On resume, a "started without done" record is checked before rerunning:
    - Code step (gate, hash): pure, so rerun it.
    - Agent step that edits files: `git reset --hard` to the last checkpoint commit (H-15), then rerun.
    - Commit step: check whether HEAD already carries the step's trailer before committing again.
    - Tracker verb write (H-10): send the step key as the idempotency key. H-10 already makes `SubagentStop` writes idempotent by `agent_id`; extend that to orchestrator writes.
  - Cost: low. Duplicate: partial (H-14 journal and H-10 idempotent writes). Defining it per step type is new.
- **C16. Freeze or guard the harness version per run (changes H-14 resume).**
  - Record the `.claude/` commit at launch (H-10 already stores it as a metric).
  - Refuse to resume when the orchestrator code or the workflow-definition data has changed since launch. Restart the run instead.
  - This is Fowler's replay-under-changed-code hazard, scaled down. Cost: trivial. Duplicate: no.
- **C17. No Temporal/Restate/LangGraph for Life OS.**
  - One user, one machine, runs of hours, and no external side effects beyond git and the local tracker.
  - Temporal's agent harness has no Claude integration and is pre-preview.
  - The cost of a server outweighs the value. Drop.
- **Supports H-14's Bootstrap open item.** Durability depends on the journal being local and always writable. That backs Claude's earlier suggestion of a local journal with the tracker as a view (H-14 Bootstrap), and argues against H-10's "no spool, tracker required" for the orchestrator's own journal. *Inference; the source does not address it directly.*

### Gaps
- I found no source that measures durable-execution overhead or benefit for coding-agent pipelines specifically. The Temporal posts are vendor material.
- LangGraph checkpointers were not checked this session.

---

**Ranked candidates for the report (value to a solo dev, cheapest first among equals):**
1. C1 — SDK adapter; blocked on the auth question.
2. C5/C8 — stall watchdog and usage-limit pause.
3. C15 — per-step idempotency.
4. C7 — same-failure breaker.
5. C11/C12 — run-ID resource naming and provisioning.
6. C3 — cost accounting rules.
7. C16 — harness-version guard.
8. C4 — disallow `Agent` in steps.
9. C2 — `projectConfigRoot`.

**Dropped:** agent teams, Temporal/LangGraph, the third-party parallel-session tools, and `rewindFiles`.
