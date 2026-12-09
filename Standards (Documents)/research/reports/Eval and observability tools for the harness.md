# Build the run record in the tracker; adopt no platform, spike two eval runners

**Keep H-10 as decided and put none of the four tools on the harness's required path.** The vendors' own Claude Code integrations capture data the way H-10 already plans to: a hook fires, a script reads the transcript, rows are written. What Langfuse and Phoenix add is a second store and a second UI, and H-10 has decided both (tracker Postgres, shared shell). DeepEval's value is its LLM-judge metrics, which H-10 excludes. promptfoo is closer than first thought: it runs a coding agent in a fresh git workspace with repeats and code-only checks. Its unit is one agent call from the current commit, though, so it does not run golden-story replay as designed. Claude Code also ships its own eval runner now (`claude plugin eval`, with a baseline arm and repeats), which was not on the list and is scoped to plugins. Both runners are worth a short spike on a small unit such as one skill. The gap the research exposes in H-10 is not tooling: one run per story before and after a change cannot separate the change from run-to-run noise.

| Tool                         | Verdict                               | Why, in one line                                                                                  |
| ---------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Langfuse                     | **Skip**                              | Seven services to self-host; its Claude Code capture is a Stop hook parsing transcripts, as H-10   |
| Phoenix                      | **Optional viewer, only on demand**   | One process on SQLite or Postgres; nothing may depend on it; Elastic License, not MIT              |
| promptfoo                    | **Spike for small evals, not replay** | Code-only checks, repeats and a fresh workspace per case; one agent call from the current commit   |
| DeepEval                     | **Skip**                              | Without judge metrics it is a test runner in a second language; TypeScript is beta, not at parity  |
| `claude plugin eval`         | **Spike** (not on the original list)  | First-party, repeats and a no-plugin baseline; scoped to plugins, and the harness is not one       |
| Community hook dashboards    | **Read as reference, do not adopt**   | Same hooks to SQLite to live UI design as H-10, MIT; useful for payload handling                   |

| Order | Action                                                                                                   | Size   |
| ----- | -------------------------------------------------------------------------------------------------------- | ------ |
| 1     | Build H-10's record as decided: tables, one verb, the hook script                                        | As is  |
| 2     | Add trials to every eval: several runs per arm, and an unchanged-harness baseline to size the noise       | Small  |
| 3     | Spike `claude plugin eval` and promptfoo on one skill with code-only graders; keep one or neither         | Small  |
| 4     | Take cost per agent from the `claude -p` result JSON (H-14) or the OTel `api_request` event, not spans    | Small  |
| 5     | Link each tracker run to its transcript; add Phoenix only if reading transcripts becomes routine          | Small  |

## The vendors capture Claude Code with the same hooks H-10 chose

Langfuse's official integration is a global Stop hook that runs after each response, reads the transcript Claude Code wrote and converts the messages into traces ([Langfuse](https://langfuse.com/integrations/developer-tools/claude-code)). Its own overview of coding agents lists Claude Code under "Stop hook script" and notes that session context files are not captured ([Langfuse](https://langfuse.com/resources/engineering/coding-agent-tracing)). Arize does the same for Phoenix: a plugin subscribes to sixteen hook events and emits spans, with no instrumentation in code ([Arize](https://arize.com/docs/ax/integrations/platforms/claude-code/claude-code-tracing), [Phoenix](https://arize.com/docs/phoenix/integrations/coding-agents/claude-code)). The tracing repo's README says a foreground subagent appears as a subtree "when available" and points to a list of current limitations ([coding-harness-tracing, fork](https://github.com/erSpell/coding-harness-tracing)). The community project closest to H-10's design is agents-observe: a Node script reads each hook event from stdin, posts it to a local server, which stores it in SQLite and pushes it to a React dashboard; it records agent parentage, tokens and cost, and is MIT ([agents-observe](https://github.com/simple10/agents-observe)).

**So capture is not what a platform would save.** H-10's verified facts (`SubagentStart` and `SubagentStop` payloads, the transcript path, the sibling `.meta.json`, the run's `journal.jsonl`) already cover it, and they carry what no vendor hook does: workflow phase, run ID and outcome. What a platform would save is the trace viewer.

## Native OpenTelemetry is a second capture path, with cost missing from spans

Claude Code exports traces itself once `CLAUDE_CODE_ENABLE_TELEMETRY=1`, `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA=1` and `OTEL_TRACES_EXPORTER` are set ([Claude Code docs](https://code.claude.com/docs/en/monitoring-usage)). From that page:

- **Shape.** An interaction span holds model-request, tool and hook spans. A subagent's spans nest under the parent's tool span; there is no subagent root span. Model-request and tool spans carry `agent_id` and `parent_agent_id`.
- **Tokens yes, cost no.** Input, output and cache tokens sit on the model-request span. No span carries cost. Cost is on the `claude_code.api_request` event, which does carry `agent_id`. The cost and token metrics carry only the agent type, never an agent ID.
- **Gated detail.** `subagent_type`, `workflow.name`, file paths and full commands need `OTEL_LOG_TOOL_DETAILS=1`. Prompt text is redacted unless `OTEL_LOG_USER_PROMPTS=1`.
- **Beta limits.** The hook span needs organization allowlisting in interactive sessions, but not in `-p` sessions. Only model requests, tool execution and hooks mark an error status, so a workflow's pass, fail or retry still has to come from the journal.

For H-14 this matters less: the `claude -p` result JSON already returned usage, cost, turns and duration in the 2026-12-08 probes. OTel is worth keeping in mind as the feed for a viewer, since any OTLP backend accepts it, and as a cross-check on transcript parsing.

## Self-hosting cost differs by an order of magnitude

Langfuse's Docker Compose stack is seven services (web, worker, AI gateway, ClickHouse, MinIO, Redis, Postgres) and about 980 MB of images ([Langfuse](https://langfuse.com/self-hosting/local)). Its stated minimums are 2 CPU and 8 GiB for ClickHouse, 2 CPU and 4 GiB each for the web container, the worker and Postgres, and 1 CPU and 1.5 GiB for Redis ([Langfuse](https://langfuse.com/self-hosting/scaling)). The Compose deployment has no backups ([Langfuse](https://langfuse.com/resources/engineering/self-hosted-langfuse-production-checklist)), which would add to H-19.

Phoenix is one process. It stores to SQLite under `~/.phoenix` by default, or to Postgres through `PHOENIX_SQL_DATABASE_URL`, with `PHOENIX_SQL_DATABASE_SCHEMA` for a schema of its own ([Phoenix](https://arize.com/docs/phoenix/self-hosting/architecture)). It could therefore sit in the tracker's Postgres server under a separate schema; that is not tested here. Phoenix is released under the Elastic License 2.0, free to self-host with no feature gates ([Phoenix](https://arize.com/docs/phoenix/self-hosting/~gitbook/pdf)). Langfuse and promptfoo are MIT.

Each adopted tool is one more runtime to keep up, back up (H-19) and version-watch (H-17). Two changed owners recently: ClickHouse acquired Langfuse ([Langfuse](https://www.langfuse.com)) and promptfoo joined OpenAI in March 2026, both staying MIT ([promptfoo](https://raw.githubusercontent.com/promptfoo/promptfoo/main/README.md)).

## promptfoo runs a coding-agent eval with code-only checks, one agent call at a time

promptfoo has a Claude Agent SDK provider and a guide for evaluating coding agents ([provider](https://www.promptfoo.dev/docs/providers/claude-agent-sdk/), [guide](https://www.promptfoo.dev/docs/guides/evaluate-coding-agents/)). What the two pages state:

- **Login.** It needs an API key by default; `apiKeyRequired: false` uses the existing Claude Code session.
- **Workspace.** `copy_working_dir` gives each eval step a fresh clone of the current commit, without ignored files, deleted after the assertions run. It isolates steps from each other and is not a sandbox.
- **Code-only checks.** `javascript` assertions can read the workspace and a diff against the cloned commit; `cost`, `latency` and `trajectory` assertions (tool used, step count) need no grader. `--repeat N` measures variance.
- **Harness loading.** `setting_sources` is off by default. Hooks are programmatic only. Whether `.claude/agents` is discovered is not documented.
- **Results.** Stored locally in a SQLite file, and exportable as JSON, CSV or HTML with `--output`; `--no-write` skips the local store ([promptfoo](https://promptfoo.dev/docs/usage/command-line), [Willison](https://simonwillison.net/2025/Apr/24/exploring-promptfoo)). A script could push the JSON through the tracker verb.

**Where it does not fit: golden-story replay.** Replay starts from a story's parent commit, and the clone takes the current one. The clone omits `.env`, `node_modules` and `.mcp.json`, which is H-15's open item again. And after H-14 the unit under test is the orchestrator, not a Claude session, so promptfoo would wrap it through a custom provider and contribute only the repeat loop, the matrix and a viewer. A team with a similar phased Claude Agent SDK build found promptfoo the closest fit and still went custom, because grading with their own reviewer agents meant custom JavaScript that duplicated the scoring ([Notch](https://wearenotch.com/blog/building-an-eval-suite-for-a-real-agent/)).

**Where it could fit: one skill or one agent on a fixture.** `/commit-diff` (H-22), the comment checklist (H-21), `build-briefer` brief fidelity, and seeded-defect recall on a fixture tree are all one call, one workspace, code-checked.

**H-09 gains little.** The red-team plugins target security risks such as object-level authorization and prompt injection ([promptfoo](https://promptfoo.dev/docs/red-team/mcp-security-testing)), generation runs on promptfoo's hosted service unless switched off ([NHI guide](https://nhimg.org/promptfoo-guide)), and scans ask for email verification ([StationX](https://app.stationx.net/articles/promptfoo)). Its MCP provider can call verbs directly with deterministic assertions, but the repo already has a Jest MCP harness (`Project Tracker/test/protocol/support/mcpHarness.ts`, seen by name, not read).

## Claude Code ships its own eval runner, scoped to plugins

`claude plugin eval` arrived in v2.1.269, below the 2.1.318 this backlog was verified on. It runs each case several times in an isolated session with only the target plugin loaded, and by default again without it, so the report shows the difference ([Claude Code docs](https://code.claude.com/docs/en/plugins/cli-reference)). Secondary write-ups list six grader types (regex, tool_used, tool_order, file_exists, llm, baseline), three runs per arm by default, JSON and HTML reports, and a cost cap flag ([DEV](https://dev.to/davekurian/claude-code-plugin-eval-gate-skills-on-delta-before-you-merge-5bh6), [Rhize](https://rhize.media/resources/how-to-test-claude-code-plugins-and-interpret-eval-results)). Four of the six graders are code, which honours H-10's rule.

The limit is scope. It evaluates a plugin, and the harness is project `.claude/` configuration. Whether a project skill can be evaluated without packaging it as a plugin is not verified. If it can, it is the cheapest runner for skill-level evals, with nothing to install.

## DeepEval's value is the judge metrics H-10 excludes

DeepEval is a pytest-style framework whose metrics (G-Eval, task completion, faithfulness) are scored by an LLM ([DeepEval](https://pypi.org/project/deepeval/)). Its "deterministic" DAG metric still uses a judge, routed through a decision tree ([Confident AI](https://www.confident-ai.com/blog/how-i-built-deterministic-llm-evaluation-metrics-for-deepeval)). Non-LLM custom metrics are possible ([DeepEval](https://deepeval.com/docs/metrics-custom)), but then it is a test runner. A TypeScript package is in beta, and its maintainers say it is not at parity with Python ([DeepEval](https://deepeval.com/blog/typescript-in-deepeval-monorepo)). This corrects the earlier chat answer, which called it Python-only.

## Published guidance backs code-only grading and asks for trials

Anthropic's guide to agent evals says teams combine tools, build their own harness or start with scripts, and that the tasks matter more than the framework ([Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)). Its points, against H-10:

- **Deterministic graders where possible.** H-10's code-only rule is stricter than the guide, which says coding evals usually pair unit tests with an LLM rubric for code quality.
- **Grade the outcome, not the path.** Gate green and FUTs pass are outcomes. A tool-order check would be a path check.
- **Run several trials.** Outputs vary between runs. The guide's example: a 75% per-trial pass rate gives about 42% for passing three of three.
- **Read transcripts before trusting a grade.** That is the case for linking each tracker run to its transcript, and the only real case for a viewer.
- **Start with 20 to 50 tasks from real failures,** covering both when a behaviour should happen and when it should not. The clean-tree control already does the second half.

**The gap this exposes (Claude's reading).** Golden-story replay on two or three stories, once before and once after, has no way to tell a harness change from noise. The first measurement H-10 needs is the spread between repeated runs of an unchanged harness. That spread sets how many runs per arm a comparison needs, and what a full `/build` replay costs decides whether that is affordable. The cheaper evals (seeded-defect recall, brief fidelity, context manifest) are where the task count can grow toward the guide's range.

## Not verified

- Whether `claude plugin eval` can target a project skill or agent that is not packaged as a plugin.
- Whether promptfoo's Claude Agent SDK provider loads `.claude/agents` and project hooks with `setting_sources: project`, and how it behaves on native Windows.
- Whether the OTel trace export covers Workflow-tool agents the same way as Agent-tool subagents; the docs name a `workflow.name` attribute but do not describe the nesting.
- Phoenix in the tracker's Postgres server under its own schema.
- The cost of one full `/build` replay, which decides how many trials are affordable.

## Proposed backlog edits, not applied

- **H-10 Open:** trials per arm and an unchanged-harness baseline; a link from each run to its transcript.
- **H-10 candidates:** a runner for small evals, `claude plugin eval` or promptfoo, chosen by spike; OTel `api_request` as a second cost source.
- **H-09:** no change.
- **H-17:** if any OTel beta variable is used, add it to the probed facts.
