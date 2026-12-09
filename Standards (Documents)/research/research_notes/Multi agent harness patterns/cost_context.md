# Cost and context-management patterns in multi-agent coding harnesses (2025-2026)

Scope note: judged against the Life OS harness (HARNESS_CONTEXT.md) and backlog H-01..H-22. Claude Code features were checked against code.claude.com docs fetched 2026-12-09; the local CLI is 2.1.318, so any feature needing a later version is flagged. "Duplicate of H-xx" means not a finding.

## Context engineering guidance (Anthropic, Cognition, Manus, OpenAI)

### Takeaway
The sources agree: context is a finite budget that degrades as it grows. Spend it on small, stable prefixes, load detail just in time, clear or mask stale tool output, and persist state in files rather than in the transcript. Cognition's caution (fragmented context gives conflicting decisions) argues against more agents. It does not argue against handoffs through files.

### Cited Findings
- Context rot: "the model's ability to accurately recall information from that context decreases" as tokens grow. All models show it, and no threshold is given. — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Just-in-time retrieval: agents "maintain lightweight identifiers (file paths, stored queries, web links, etc.)" and load them at runtime. — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Tool result clearing is called "one of the safest lightest touch forms of compaction". In Claude Code, compaction keeps the summary plus the five most recently accessed files. — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Subagents may explore with "tens of thousands of tokens or more" but return a distilled summary of about 1,000–2,000 tokens. — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Context editing (clears stale tool calls and results, such as "old file reads and test results") cut token consumption 84% in a 100-turn web-search eval. It improved performance 29% alone and 39% with the memory tool (Sep 29, 2025; API feature). — [Claude, Context management](https://claude.com/resources/articles/context-management)
- Cognition (Walden Yan, 2025-06-12) gives two principles: "Share context, and share full agent traces, not just individual messages" and "Actions carry implicit decisions, and conflicting decisions carry bad results". The Flappy Bird example has parallel subagents that build mismatched pieces. The post recommends a single-threaded linear agent, plus a compression model for long tasks, which it says is "hard to get right". — [Cognition, Don't build multi-agents](https://cognition.com/blog/dont-build-multi-agents)
- Manus findings:
  - The input:output ratio is about 100:1.
  - Cached Sonnet input costs $0.30/MTok against $3/MTok uncached, a 10x difference.
  - KV-cache hit rate is "the single most important metric".
  - The context should be append-only, with deterministic serialization, because JSON key order can break the cache.
  - Mask tools rather than removing them.
  - Use the filesystem as restorable memory: drop page content but keep the URL.
  - Recite goals in a rewritten `todo.md`, and keep errors in context.
  - Vary serialization to avoid few-shot ruts.
  — [Manus, Context Engineering lessons](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)
- OpenAI harness engineering (Feb 11, 2026):
  - One big AGENTS.md failed. It was replaced by about 100 lines that act as "the table of contents" (progressive disclosure).
  - The repo `docs/` is the system of record. Linters carry remediation text.
  - Recurring "doc-gardening" and garbage-collection agents replaced a weekly cleanup day worth about 20% of the week.
  - Output was about 1M lines and about 1,500 PRs in 5 months by 3–7 engineers.
  — [OpenAI, Harness engineering](https://openai.com/index/harness-engineering/)
- Claude Code docs recommend keeping CLAUDE.md "under 200 lines" and moving workflow-specific instructions into skills, which load on demand. — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)

### Inferences
- Life OS already follows progressive disclosure in part: `build.js` `standardsFor(layers)` points to sections. The OpenAI and Claude Code numbers (about 100 or under 200 lines) strengthen **H-12 option Y / B2**, path-scoped rules. Root `CLAUDE.md` (17.6 KB) plus the imported standards (27.4 KB) is far above both, and under H-12's chosen option X the main session keeps paying for it. Possible H-12 addition: trim root `CLAUDE.md` itself, not only the agents' copy.
- OpenAI's doc-gardening and garbage-collection agents match **H-01 A / H-02**. They are evidence for those items, not new findings.
- Cognition's principle bears on **H-15**. Parallel functional and UX test stages are read-only finders, so conflicting implicit decisions are unlikely there. The risk sits in any parallel *writers*, and H-15's `fix-defects` loop is sequential, which fits.

### Gaps
- No source gives a token threshold where context rot becomes material for Claude models.
- The 84% and 29%/39% context-editing figures are Anthropic's own eval (web search, not coding). No independent replication was found.

## Handoff artifacts between agents (progress files, NOTES.md, filesystem as memory)

### Takeaway
Anthropic's long-running harness, its research system and Manus all hand off through files, not transcripts. The evidence is design reports and failure-mode tables, not controlled A/B numbers. Life OS already has most of this (SPEC, frozen red tests, DECISIONS_LOG, `/handoff`, per-agent MEMORY.md), so the pattern is mostly covered.

### Cited Findings
- Long-running harness (Nov 2025). An initializer session writes `init.sh`, `claude-progress.txt`, a JSON feature list (200+ features, all failing) and an initial commit. Each coding session:
  - reads `pwd`, the git log and the progress file;
  - picks one unfinished feature;
  - runs init.sh and an end-to-end smoke test before new work;
  - ends with a commit and a progress update.
  "It is unacceptable to remove or edit tests". JSON was chosen because the model "is less likely to inappropriately change or overwrite JSON files compared to Markdown files." "compaction isn't sufficient" for long work. — [Anthropic, Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Research system: "Subagent output to a filesystem to minimize the 'game of telephone'". The lead saves its plan to Memory because context past 200k is truncated. — [Anthropic, Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
- Structured note-taking: the agent "regularly writes notes persisted to memory outside of the context window" (NOTES.md example). — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Claude Code Workflows keep intermediate results "in script variables instead of landing in Claude's context". An `agent()` call with a `schema` returns validated JSON and retries up to 5 times (`MAX_STRUCTURED_OUTPUT_RETRIES`). — [Claude Code, Workflows](https://code.claude.com/docs/en/workflows.md)

### Inferences
- The "one feature per session + progress file + smoke-check on start" pattern addresses implementer runs that grow long (169 turns measured in H-12); see the next questions. Otherwise Life OS's spec, red-test and DECISIONS_LOG chain already plays the feature-list role. Not a new finding.
- The JSON-over-Markdown observation is a small supporting point for H-16 ("functional-tester returns free text; a blocking step needs a schema-typed result") and for H-15's review packet.

### Gaps
- No controlled study found comparing file-based handoff with transcript passing on cost or quality. The evidence is practitioner reports.

## Prompt caching for repeated agent starts (stable prefix, breakpoints, Claude Code specifics)

### Takeaway
Caching is where most of the hidden money sits, and Claude Code has knobs the backlog does not yet use. Subagents and workflow agents get a **5-minute** cache TTL even on a subscription, while the main session gets an hour. A 1h TTL can be set per agent. Cache reuse between sibling agents needs an identical model, effort, agent type, tools, output schema and cwd.

### Cited Findings
- The cache is an exact prefix match: "a change anywhere in the prefix recomputes everything after it." The order is system prompt plus tools, then project context (CLAUDE.md, auto memory, unscoped rules), then the conversation. — [Claude Code, Prompt caching](https://code.claude.com/docs/en/prompt-caching.md)
- TTL buckets: the main conversation, including `-p` runs, gets 1h on a subscription within plan usage. "Everything else" (subagents, workflows, compaction) gets 5 minutes. Controls (v2.1.242+):
  - `subagentPromptCacheTtl` / `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL`;
  - per-agent frontmatter `experimental: { cacheTtl: 1h }` (v2.1.248+);
  - `ENABLE_PROMPT_CACHING_1H=1`.
  1h writes are billed at a higher rate. — [Claude Code, Prompt caching](https://code.claude.com/docs/en/prompt-caching.md); [Claude Code, Sub-agents](https://code.claude.com/docs/en/sub-agents.md)
- "A subagent starts its own conversation… Its first request doesn't read the parent's cache". A *fork* inherits the parent prefix and reads its cache. Resumed subagents (`SendMessage`) can read the cache the original run warmed. — [Claude Code, Prompt caching](https://code.claude.com/docs/en/prompt-caching.md)
- In a workflow, agents "with the same model, effort level, agent type, tools, output schema, and working directory" share a prefix. A fan-out holds siblings up to 5 s (`CLAUDE_CODE_WORKFLOW_PREFIX_STAGGER_MS`) so they read the first agent's cache. — [Claude Code, Workflows](https://code.claude.com/docs/en/workflows.md)
- Cache scope is "effectively scoped to one machine and directory". Sessions in different directories miss each other's cache. Sequential sessions share only if the startup git-status snapshot matches. `--exclude-dynamic-system-prompt-sections` moves per-user context, such as the auto memory path, out of the system prompt to improve reuse in `-p` workloads. — [Claude Code, Prompt caching](https://code.claude.com/docs/en/prompt-caching.md); [Claude Code, CLI reference](https://code.claude.com/docs/en/cli-reference)
- Invalidators: model switch, effort change (except on 5.5-generation models with API or subscription), fast mode, MCP or tool-set changes when tool search is off, whole-tool deny rules without tool search, compaction, and a CLI upgrade. A skill or command with its own `model` value is a model switch for that turn. Cache-safe: editing CLAUDE.md mid-session, permission-mode changes, invoking skills, `/rewind`, spawning subagents. — [Claude Code, Prompt caching](https://code.claude.com/docs/en/prompt-caching.md)
- `/usage` shows a `Prompt cache (main)` line: hit share, misses and likely cause (v2.1.251 / v2.1.260+). It covers the **main conversation only, not subagents**. The status line exposes `prompt_cache` and `current_usage.cache_*`. — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)
- The Claude Code team alerts on cache hit rate and declares SEVs when it drops: "A few percentage points of cache miss rate can dramatically affect cost and latency." Past breakages came from a timestamp in the system prompt, non-deterministic tool ordering, and changing which agents the Agent tool can call. Switching to Haiku 100k tokens into an Opus conversation costs more than staying on Opus. Use a subagent handoff instead. — [Claude blog, Prompt caching is everything](https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything)
- Manus: cached input costs 10x less than uncached (Sonnet $0.30 vs $3/MTok). — [Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)

### Inferences
- **New: per-agent cache TTL tuning.** `build.js` restarts the same agent types (gate-runner, implementer in repair, quality-reviewer) across gate rounds. A gap of more than 5 minutes between two starts of the same type (likely while the implementer works) means each restart rewrites the 37k–66k start-up prefix instead of reading it. Setting `experimental.cacheTtl: 1h` on the repeatedly-started agents would turn those writes into reads if the prefixes match. The local 2.1.318 meets the v2.1.248 requirement. Cost is a higher write rate, so it pays only if the same prefix is reused within the hour. **Verify first** from H-10 transcript data: per agent start, `cache_creation_input_tokens` against `cache_read_input_tokens` on the first request.
- **New: a cache-hit-rate metric per agent start.** H-10 already stores cache tokens. A derived "first-request cache read share" per agent type, plus an alert on drops, follows Anthropic's internal practice and Manus's "most important metric". It is a small extension of H-10, not a separate item. `/usage` covers only the main session, so subagents need H-10's own parsing.
- **Interaction with H-12 and H-17:** every CLI upgrade, and any change to an agent's tool list or frontmatter, invalidates that agent's prefix once. That is acceptable, but H-12's per-agent edits should land together, not drip in.
- **H-15 worktree runs** start in a different directory, so they never share cache with main-tree sessions. Agents inside one worktree still share with each other. This is a cost the H-15 budget should include.
- **H-14 adapter:** `-p` calls are in the main-conversation bucket and get the 1h TTL on a subscription. Consider `--exclude-dynamic-system-prompt-sections` so repeated `claude -p` calls of the same role share a prefix. _verify_ by probe, since auto memory paths and the git snapshot may still differ.

### Gaps
- Whether a subagent's prefix includes the git-status snapshot (which would break reuse between sequential starts after a commit) is documented for sessions, not explicitly for subagents. Not verified.
- Exact cache write and read multipliers were not fetched this session (see platform.claude.com pricing). How subscription plan-usage accounting weighs cache reads against writes is not documented in the pages read.
- No measured cache-hit data exists for Life OS agents yet; H-10 would produce it.

## Model routing (Haiku / Sonnet / Opus per role)

### Takeaway
There is vendor evidence that a smaller model is close to the next tier on coding at much lower cost, and that an orchestrator-plus-cheaper-workers split beats a single strong agent on research tasks. Claude Code offers four routing levers: per-agent `model`, per-agent `effort`, the advisor tool, and a forced global subagent model. Switching model *mid-conversation* is a cache trap.

### Cited Findings
- Haiku 4.5 (Oct 15, 2025): "similar levels of coding performance [to Sonnet 4] but at one-third the cost and more than twice the speed". It scores 73.3% on SWE-bench Verified and costs $1/$5 per MTok. Augment (vendor-quoted customer) reports 90% of Sonnet 4.5's performance in its agentic eval. Sonnet 4.5 can "orchestrate a team of multiple Haiku 4.5s". — [Anthropic, Claude Haiku 4.5](https://www.anthropic.com/news/claude-haiku-4-5)
- Research system: an Opus 4 lead with Sonnet subagents "outperformed single-agent Claude Opus 4 by 90.2%". Agents use about 4x the tokens of chat, and multi-agent systems about 15x. Token usage alone explains 80% of performance variance on BrowseComp. — [Anthropic, Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
- Subagent model order: per-invocation `model`, then frontmatter `model`, then `CLAUDE_CODE_SUBAGENT_MODEL`, then the parent model. `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` applies one model to all subagents and workflow agents (v2.1.257+). Per-agent `effort` frontmatter overrides the session effort. — [Claude Code, Sub-agents](https://code.claude.com/docs/en/sub-agents.md)
- The advisor tool (experimental): the executor consults a stronger model "before committing to an approach, when stuck on a recurring error, or before declaring a task complete". The advisor reads the full transcript **uncached** on each call. Suggested pairings are Sonnet + Opus advisor and Haiku + Opus advisor ("higher cost than Haiku alone but lower than switching the main model"). Subagents inherit the configured advisor. It needs feature-flag fetching, is off if telemetry is disabled, and works on subscriptions. There is no setting to cap calls. — [Claude Code, Advisor](https://code.claude.com/docs/en/advisor.md)
- Docs: "Sonnet handles most coding tasks well… Reserve Opus for complex architectural decisions". They suggest `model: haiku` for simple subagent tasks. Extended thinking is billed as output, and lower `/effort` cuts it. — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)

### Inferences
- **New (moderate value): an explicit role-to-model-and-effort map in agent frontmatter, scored by H-10 golden-story replay.** The backlog records only the Sonnet-or-Opus repair routing (H-13) and Haiku for `/commit-diff` (H-22). The obvious candidates for a cheaper model or lower effort are the read-only or mechanical roles:
  - `gate-runner` until H-13;
  - `build-briefer`;
  - `smoke-tester`;
  - the scouts;
  - `doc-writer`.
  Keep `implementer` and `quality-reviewer` on the stronger model. Do this only with H-10's before-and-after, since H-12 already notes quality loss is invisible without seeded-defect recall.
- **Advisor tool as an alternative to Opus-for-repair:** a Sonnet implementer with an Opus advisor could replace switching the repair to Opus. Uncertainties:
  - Each advisor call re-reads the whole (long) implementer transcript uncached.
  - Call frequency cannot be capped.
  - Status is experimental.
  - Whether it reaches Workflow-tool agents is not stated beyond "Subagents inherit the configured advisor".
  Treat as a spike, not a plan.
- Do not route by switching models inside one conversation. Per the Claude Code blog, it costs more than staying. Routing belongs at agent boundaries, which is how Life OS is already structured.

### Gaps
- No independent (non-vendor) cost/quality data was found for Haiku against Sonnet on TypeScript/CAP-style repo work. Vendor and customer quotes only.
- Which model each Life OS agent currently uses is not in the context files.
- The advisor's billing weight on a subscription and its behaviour in Workflow-tool agents are not documented in detail.

## Codebase maps / repo indexes / code-intelligence servers

### Takeaway
For a TypeScript repo on Claude Code, the lowest-effort option is the **official `typescript-lsp` code intelligence plugin**: symbol navigation plus automatic diagnostics after each edit. Aider's repo map and Serena are credible, but neither publishes measured token savings, and both add more moving parts than a solo developer needs.

### Cited Findings
- Code intelligence plugins give "precise symbol navigation instead of text-based search… A single 'go to definition' call replaces what might otherwise be a grep followed by reading multiple candidate files". Language servers also "report type errors automatically after edits, so Claude catches mistakes without running a compiler." — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)
- Setup is `typescript-lsp@claude-plugins-official` with the `typescript-language-server` binary (`npm install -g typescript-language-server typescript`). The docs give the PowerShell `Get-Command` check, so Windows is anticipated. The LSP tool is read-only. Servers run in terminal sessions, not cloud sessions. Unlisted languages can be added via a plugin `.lsp.json`. Plugin skills, agents and hooks do not break the cache. — [Claude Code, Code intelligence](https://code.claude.com/docs/en/plugins/code-intelligence.md); [Claude Code, Prompt caching](https://code.claude.com/docs/en/prompt-caching.md)
- Aider repo map: graph-ranked across file dependencies, it sends "the most important parts of the codebase which will fit into the active token budget". `--map-tokens` defaults to 1k. No measured savings are published. — [Aider, Repo map](https://aider.chat/docs/repomap.html)
- Serena: an MCP server for find symbol, symbol overview and find referencing symbols, over 40+ languages including TypeScript, and it works with Claude Code. It claims its tools are "much more token-efficient than typical alternatives". No benchmark numbers are given, and Windows is not mentioned. — [Serena GitHub](https://github.com/oraios/serena)
- Claude Code suggests a "codebase-overview" skill so Claude "gets this context immediately instead of spending tokens reading multiple files". — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)

### Inferences
- **New (good value, low cost): install `typescript-lsp`** in the Life OS project. Two expected effects:
  - Fewer exploratory Reads for `implementer` and `quality-reviewer`, which have the 64k–66k start-ups and the longest runs.
  - Type errors caught at edit time instead of at the gate, which should cut `mechanical`-class repair rounds (H-13's classification).
  Cost: one global npm install plus a plugin. It adds an LSP tool to the toolset once. Measure with H-10: gate rounds per story and Read calls per agent, before and after.
- `.cds` files are not covered by the TypeScript server. A custom `.lsp.json` pointing at SAP's CDS language server is conceivable but unverified.
- Serena, ctags and an Aider-style map: **drop for now**. They overlap the LSP plugin, Serena adds an MCP server and many tool definitions, and there are no numbers. H-02 C ("generate facts", entity and verb tables from code) already covers a hand-off map of the domain layer.

### Gaps
- No public measurement of token savings from LSP navigation in Claude Code was found. The claim is qualitative in Anthropic's docs.
- Not verified that `typescript-language-server` resolves this repo's CAP-generated types (`@cds-models`) and that diagnostics behave in a monorepo with multiple modules. The docs mention "false positive diagnostics in a monorepo" as a known symptom.
- Whether workflow agents get the LSP tool is not stated.

## Token budgets per agent / run and enforcement

### Takeaway
Claude Code enforces hard limits only at a few points:
- `maxTurns` per subagent (frontmatter);
- `--max-turns` and `--max-budget-usd` for `claude -p`, where subagent spend counts but can overshoot;
- the Workflow runtime's 1,000-agent and 16-concurrency caps;
- `autoCompactWindow` per agent.
The Workflow tool's cost warning is advisory only. Context growth, not start-up, is where most of a long agent's input goes.

### Cited Findings
- `maxTurns` is a per-subagent frontmatter limit. At the limit, output returns "marked as partial" (v2.1.246+) and can be resumed. `autoCompactWindow` per agent lowers the compaction threshold to 100,000 tokens or more (v2.1.296+; the local 2.1.318 qualifies). — [Claude Code, Sub-agents](https://code.claude.com/docs/en/sub-agents.md)
- `--max-budget-usd` stops a print-mode run at a client-side cost estimate. "Spend from subagents counts toward the cap. Spend can pass the cap, so leave headroom." `--max-turns` limits agentic turns in print mode. — [Claude Code, CLI reference](https://code.claude.com/docs/en/cli-reference)
- Workflows warn ("Large workflow") above 25 agents or a projected 1.5M tokens. The warning "is advisory: it doesn't pause or limit the run". Hard caps are 1,000 `agent()` calls per run and 16 concurrent agents by default. `workflowSizeGuideline` is advice to Claude when it writes workflows. — [Claude Code, Workflows](https://code.claude.com/docs/en/workflows.md)
- The cost docs give a PreToolUse hook that rewrites test commands to `| tail -n 100` via `updatedInput`, cutting context "from tens of thousands of tokens to hundreds". — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)
- Observation masking (JetBrains, NeurIPS '25 DL4C workshop, SWE-agent on SWE-bench Verified, 5 model configs) "halves cost relative to the raw agent". It matches or slightly exceeds LLM summarization's solve rate, and a hybrid saves 7–11% more. — [Lindenbauer et al., The Complexity Trap, arXiv 2508.21433](https://arxiv.org/abs/2508.21433)
- Claude Code re-sends the full conversation each request, so "a one-line question in a session that has been open all day still draws usage for the whole conversation". — [Claude Code, Manage costs](https://code.claude.com/docs/en/costs)

### Inferences
- **Key reading of the backlog's own numbers.** H-12 measured start-up × turns at 30% of the `implementer`'s total input over 169 turns. That means about 70% of the implementer's input is **accumulated conversation**: file reads, test, tsc and lint output, re-sent every turn. Rough arithmetic: 64k × 169 ≈ 10.8M start-up tokens, so about 36M total and about 25M from growth. This is inference from H-12's figures, not a measurement. H-12 trims only the 30%. Nothing in H-01..H-22 targets the 70%.
- **New, and the highest value: cap context growth in the long-running writers.** Three options:
  1. **Output-filtering PreToolUse hook** on `Bash` for `jest`, `tsc`, `eslint`, `cds build` and the lint suite. It rewrites the command to emit failures only (Jest `--silent`/JSON summary, tail N). Cheap and deterministic, in the "code decides" spirit of H-10 and H-13. Risk: hiding a needed line, so keep the full log on disk and print its path (Manus's "restorable compression").
  2. **`autoCompactWindow`** in `implementer.md` (for example 120k–150k), so compaction fires before the conversation balloons. Weigh this against "compaction isn't sufficient" (Anthropic) and the summarization cost.
  3. **Smaller units of work per agent**: one BR or test group per implementer instance, with a progress file between, per Anthropic's long-running harness. This needs `build.js` changes and fits H-14.
  Score all three with H-10 (tokens per story, gate rounds, FUT pass) before keeping any.
- **New (cheap guard): `maxTurns` in every agent's frontmatter** as a runaway brake inside the Workflow tool, where no cost cap exists. Set from H-10's observed turn distribution (for example p95 × 1.5). It returns partial output rather than burning on.
- **Strengthens H-15 / H-14 (budget ceiling "has no number yet"):** the enforcement mechanism exists. Per agent step, `--max-budget-usd` plus `--max-turns` on each `claude -p` call. Per run, a running total from the result JSON's `total_cost_usd` (already verified in H-14). The docs warn that overshoot happens, so the run-level check belongs in orchestrator code between steps.

### Gaps
- No Life OS measurement of how the implementer's 70% conversation share splits by tool (Read vs Bash output vs Edit echoes). H-10 transcripts could produce it. It decides between options 1, 2 and 3.
- Whether Claude Code's built-in tool-result clearing ("expected rebuild (compaction or tool-result clearing)" in `/usage`) is configurable or applies to subagents is not documented in the pages read.
- How `--max-budget-usd` behaves on subscription login (estimate at list price) against actual plan usage is not documented.

## Which patterns add value beyond H-01..H-22 (summary for the report writer)

### Takeaway
Five candidates are new, and all are cheap to try. All should be scored through H-10 rather than adopted blind. Ranked by value for a solo developer:

| # | Pattern | Evidence | Life OS gap addressed | Cost | Duplicate? |
|---|---|---|---|---|---|
| 1 | Cap conversation growth in long writers: test/tsc output-filter hook, then `autoCompactWindow`, then smaller units per agent | Observation masking halves cost ([arXiv 2508.21433](https://arxiv.org/abs/2508.21433)); context editing −84% tokens ([Claude](https://claude.com/resources/articles/context-management)); hook pattern in [costs docs](https://code.claude.com/docs/en/costs) | About 70% of implementer input is conversation growth (inferred from H-12's 30% start-up share) | Low (hook), Medium (unit split, H-14) | New. H-12 trims only start-up |
| 2 | `typescript-lsp` code-intelligence plugin | [Code intelligence docs](https://code.claude.com/docs/en/plugins/code-intelligence.md); qualitative only | Exploration reads; `mechanical` gate rounds | Low | New |
| 3 | Per-agent `experimental.cacheTtl: 1h` for repeatedly restarted agents, plus first-request cache-read share as an H-10 metric | [Prompt caching docs](https://code.claude.com/docs/en/prompt-caching.md); [Claude blog](https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything); [Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) | 37k–66k start-ups re-written after 5-min expiry between gate rounds | Low (frontmatter); verify with transcripts first | New. Extends H-10 metrics |
| 4 | `maxTurns` per agent as a runaway brake | [Sub-agents docs](https://code.claude.com/docs/en/sub-agents.md) | No hard cost cap inside the Workflow tool (its warning is advisory) | Very low | New. Complements H-15's budget |
| 5 | Role-to-model and effort map in frontmatter; spike the advisor tool (Sonnet + Opus advisor) for repair | [Haiku 4.5](https://www.anthropic.com/news/claude-haiku-4-5); [research system](https://www.anthropic.com/engineering/multi-agent-research-system); [Advisor docs](https://code.claude.com/docs/en/advisor.md) | Opus or Sonnet on read-only roles; Opus-for-repair switch | Low to try; needs H-10 replay to judge | Partly new. H-13 mentions repair routing only |

### Cited Findings
- See the sections above. Every row's evidence is cited there.

### Inferences
- **Evidence that strengthens existing items (not findings):**
  - **H-12 Y / B2** and a root `CLAUDE.md` trim: OpenAI's ~100-line map, Claude Code's under-200-line guidance.
  - **H-15 / H-14 budget:** `--max-budget-usd`, `--max-turns`, `total_cost_usd`. Note the overshoot warning.
  - **H-14:** `--exclude-dynamic-system-prompt-sections` for cache reuse across `-p` calls.
  - **H-15:** worktrees cannot share cache with the main tree.
  - **H-10:** `/usage` `Prompt cache (main)` covers the main session only, so subagent cache data must come from transcripts as already planned.
  - **H-16:** JSON results resist overwrite better than Markdown.
  - **H-01 A / H-02:** OpenAI's doc-gardening agents.
  - **H-22 C:** the blog says switching model mid-conversation costs more than staying, which supports drafting outside the session rather than switching it.
- **Dropped as low value for a solo developer:**
  - Serena or ctags or an Aider-style repo map (overlaps item 2, no numbers).
  - Agent teams (about 7x tokens per the [costs docs](https://code.claude.com/docs/en/costs)).
  - A separate compression model (Cognition calls it hard and fine-tunes its own).
  - Manus logit masking (not available through Claude Code).
  - Cross-machine cache tuning (single machine).

### Gaps
- None of the five candidates has a Life OS measurement. Each depends on H-10's capture existing first, or on a one-off transcript parse.
