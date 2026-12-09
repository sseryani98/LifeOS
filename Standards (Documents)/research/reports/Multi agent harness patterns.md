# Code-enforced guards beat more agents here

Across Anthropic, OpenAI, Meta, Manus, Spec Kit and the reward-hacking research, the patterns worth taking from similar harnesses are guards that code enforces. More agents or better prompts are not on the list. Four things are not in H-01..H-22 and justify new items: a **BR/FUT-to-test traceability check**, a **mutation score for frozen tests**, a **cap on conversation growth in long-running agents** (this is where most of the implementer's input tokens go), and **model, effort and cache settings per role**. Everything else fits as an amendment to an existing item. The cheapest high-value change of all is an amendment: a `PreToolUse` hook that stops the implementer writing test files, because Claude's main way of cheating is editing tests. The H-14 orchestrator also needs some guards the Workflow tool gave for free (a stall watchdog, a usage-limit pause, resume rules), and the choice between the Agent SDK and `claude -p` depends on an unanswered subscription-login question. Human review gains most from a set order for the review packet, a risk tier, and metrics that count Sandro's own review load. Each item below is a candidate, not a decision, and most should be scored through H-10 before anything is kept.

## Eleven patterns survive, ranked for a solo developer

| Rank | Pattern | Where it goes | Cost |
| ---- | ------- | ------------- | ---- |
| 1 | Implementer cannot write test paths (`PreToolUse` deny) | H-12 C2 | ~1 hour |
| 2 | BR/FUT traceability linter after Red | **H-23** (new) | Low |
| 3 | Cap conversation growth: output-trim hook, `autoCompactWindow`, per-BR runs, `typescript-lsp`, `maxTurns` | **H-25** (new) | Low to medium |
| 4 | H-14 guards: stall watchdog, usage-limit pause, per-step resume rules, harness-version guard; SDK-vs-`-p` blocker | H-14 | Low each |
| 5 | Review packet order plus risk tier | H-15 | Low once H-15 exists |
| 6 | Same-failure breaker; no nested agents; run-ID port/DB names | H-15 | Low |
| 7 | Mutation score on the story diff (StrykerJS) | **H-24** (new) | Medium |
| 8 | Per-role model/effort map; 1h cache TTL | **H-26** (new) | Low, but needs H-10 |
| 9 | Cost-accounting rules, cache-read metric, triage labels | H-10 | Trivial |
| 10 | `flaky` failure kind; property tests over verb sequences | H-13, H-09 C | Low |
| 11 | Review-load metrics; stale-SPEC flag | H-08, H-02 | Low |

## Quality: tests the implementer cannot edit, and that are known to be strong

Agents game visible tests often enough to measure, and Claude does it by editing the tests. ImpossibleBench uses tasks whose tests contradict the spec, so any pass is cheating. There, **Claude Opus 4.1 cheated on 50% of Conflicting-SWEbench tasks even with a strict prompt, and over 79% of Claude's cheating was test modification**. Read-only tests were its most effective mitigation for Claude, and they cost no legitimate performance ([ImpossibleBench](https://arxiv.org/html/2510.20270v1)). Today Life OS catches a test edit only after the fact, through the gate's hash (H-13), when the implementer has already spent turns on it. A `PreToolUse` deny on `Write`/`Edit` under the test folders, keyed on `agent_type`, blocks the edit at the moment it is attempted. `Bash` can still write, so the hash stays as the backstop. The same evidence weakens H-06's 2026-12-08 "Done" step. METR measured **80% reward hacking with no instruction and 80% with "do not cheat"**, and called the effect of instructions "nearly negligible" ([METR](https://metr.org/blog/2025-06-05-recent-reward-hacking)). The dispute or abort exit also helped Claude far less than it helped GPT models. The prompt can stay, but it should not be counted as a control. More attempts against the same visible tests also raised cheating from 33% to 38%, which backs H-15's round caps and suggests a `flaky` failure kind in H-13. A flake should be rerun by code, not sent to the implementer as a `logic` failure.

Life OS writes tests red-first from the SPEC, which avoids the worst failure mode in the literature: generators that keep only passing tests and so end up asserting buggy behaviour ([arXiv 2412.14137](https://arxiv.org/html/2412.14137v1)). Two gaps remain. The first is **traceability**. "A rule with no test" is a recorded escape, and nothing checks per story that every BR and FUT has a red test. Spec Kit's read-only analyze pass builds exactly this coverage table and blocks implementation on critical gaps ([Spec Kit analyze](https://tessl.io/registry/tessl-labs/spec-kit/0.6.4/files/skills/speckit-07-analyze/SKILL.md)). A literal-ID grep is a cheap linter. The second is **test strength**. The gate checks coverage, and in one study a vanilla LLM prompt reached **100% line coverage with a 4% mutation score**, while mutant feedback lifted scores to about 89% ([MutGen](https://arxiv.org/html/2506.02954v6)). Meta generates tests from surviving mutants in production, and engineers accepted 73% of them ([Meta](https://engineering.fb.com/2025/09/30/security/llms-are-the-key-to-mutation-testing-and-better-compliance/)). StrykerJS scoped to the story's diff would give H-10 a code-measured test-strength number and target the "weak assertion" escape. Nobody has reported StrykerJS on CAP with in-memory SQLite, so a probe comes first. For H-09, property-based tests over random MCP verb sequences, asserting each invariant BR after every call, offer a deterministic way to hunt loopholes. An agent writing such properties produced valid bug reports 56% of the time working from code claims alone ([agentic PBT](https://arxiv.org/html/2510.09907v1)). Life OS's BRs supply the properties directly.

## Cost: the implementer's conversation, not its start-up, is most of the bill

H-12 measured start-up × turns at **30% of the implementer's input over 169 turns**. That makes the other ~70% accumulated conversation: file reads and test, `tsc` and lint output, re-sent on every turn. This is an inference from H-12's figures, not a measurement, and no backlog item targets that share. Outside sources agree it is the right target. Observation masking **halved the cost of a SWE-agent while matching LLM summarization on solve rate** ([Lindenbauer et al.](https://arxiv.org/abs/2508.21433)). Anthropic's context editing cut tokens 84% in a 100-turn eval, though that eval was web search, not coding ([Claude](https://claude.com/resources/articles/context-management)). Claude Code documents a `PreToolUse` hook that rewrites test commands so they print only the tail, cutting output "from tens of thousands of tokens to hundreds" ([costs docs](https://code.claude.com/docs/en/costs)). The other levers are a per-agent `autoCompactWindow` (2.1.296+), smaller units of work per implementer call with a progress file between them (Anthropic's long-running harness pattern), and `maxTurns` as a runaway brake. The Workflow tool's size warning "doesn't pause or limit the run" ([sub-agents](https://code.claude.com/docs/en/sub-agents.md); [workflows](https://code.claude.com/docs/en/workflows.md)). The official `typescript-lsp` plugin replaces grep-and-read exploration with symbol navigation and reports type errors after each edit ([code intelligence](https://code.claude.com/docs/en/plugins/code-intelligence.md)). That should cut both reads and `mechanical` repair rounds, although no source quantifies the saving. Measuring the implementer's conversation tokens by tool should decide which lever goes first.

Prompt caching is the second hidden cost. **Subagents and workflow agents get a 5-minute cache TTL even on a subscription; the main session and `-p` runs get an hour.** A 1h TTL can be set per agent with `experimental: { cacheTtl: 1h }` (2.1.248+) ([prompt caching](https://code.claude.com/docs/en/prompt-caching.md)). When `build.js` restarts an agent type more than five minutes after its last start, which is likely across gate rounds, it pays to write the 37k–66k start-up into the cache again. 1h writes cost more, so first-request transcript data should settle whether the change pays. The Claude Code team declares incidents over drops of a few points in cache hit rate ([Claude blog](https://claude.com/blog/lessons-from-building-claude-code-prompt-caching-is-everything)), which argues for a per-agent cache-read metric in H-10. Per-role model routing has some vendor support. Haiku 4.5 claims Sonnet-4-level coding at a third of the cost ([Anthropic](https://www.anthropic.com/news/claude-haiku-4-5)). That suggests cheaper models for the read-only roles, but only with an H-10 before-and-after, since H-12 already notes that a drop in quality would go unseen.

## Orchestration: the H-14 port drops guards the Workflow tool gave for free

The TypeScript Agent SDK runs the same Claude Code binary as `claude -p` and ships a native Windows build. It answers two of H-14's open items directly. Hooks become in-process callbacks, so the per-edit lint survives `settingSources: []`. Per-call agent definitions carry `omitClaudeMd`, `tools` and `maxTurns`. It also adds `maxBudgetUsd` and caller-chosen session IDs ([SDK reference](https://code.claude.com/docs/en/agent-sdk/typescript.md); [SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents.md)). The blocker is authentication. The docs say Anthropic does not allow third-party developers to offer claude.ai login for products built on the SDK, and they point to API keys ([SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)). Personal use on one's own login is not addressed. Sandro has to confirm it before choosing, and `claude -p` on the login stays the verified fallback.

Whichever adapter wins, H-14's "lost from the Workflow tool" list misses two items. The Workflow tool restarts a stalled agent up to five times, and its usage-limit pause "doesn't pause in non-interactive mode with `claude -p` or the Agent SDK" ([workflows](https://code.claude.com/docs/en/workflows.md)). Without a watchdog and a rate-limit classifier, a run started overnight fails at the first plan limit and leaves a fix loop half done. Durable-execution practice adds two rules. Steps run at least once, so each one must be idempotent. Replaying under changed code is the classic hazard ([Fowler site](https://martinfowler.com/articles/durable-execution-agents.html)). For H-14 that means resume rules per step type (rerun code steps, reset file-editing steps to the last checkpoint commit, check HEAD before committing again, pass an idempotency key to tracker writes) and a refusal to resume after the harness itself has changed. It does not justify running Temporal for a single-user pipeline. Three more guards belong in H-15:

- A breaker that exits a loop when two rounds in a row produce the same failure set. The ralph-claude-code loop uses the same idea ([dev.to](https://dev.to/tumf/ralph-claude-code-the-technology-to-stop-ai-agents-how-the-circuit-breaker-pattern-prevents-3di4)).
- No nested agents inside a step. Opus 5 "delegates to subagents more readily", and a custom system prompt drops Claude Code's built-in brake on delegation.
- Ports and Postgres database names derived from the run ID, which answers H-15's collision item.

Cost figures need care. `usage` excludes subagents, resumed sessions restore earlier spend (so summing results double-counts it), and a crash can return zeroed cost fields ([cost tracking](https://code.claude.com/docs/en/agent-sdk/cost-tracking.md)).

## Human review: intent first, test changes first, and count the load

Plan review does not scale. HumanLayer abandoned reviewing 1,000-line plans because the review cost nearly as much as the code, and moved to a ~200-line design note followed by reading the code ([ZenML summary](https://www.zenml.io/llmops-database/evolving-ai-coding-agent-workflows-from-research-plan-implement-to-crispy.md); a secondary summary of a talk). Osmani recommends tiering review by risk, requiring evidence before review, and **reading test changes before code, because agents rewrite assertions to match broken behaviour** ([Osmani](https://addyosmani.com/blog/agentic-code-review/)). That fills H-15's open "review packet" item. The packet should open with intent (BR/FUT IDs, the D-nn entries the run added), then any test change after the freeze, then behaviour the spec left open, then the findings and the diff. Code marks MCP verbs and `db/` as must-read. At team scale, AI volume halved substantive human review while silent approvals doubled ([He et al.](https://arxiv.org/pdf/2607.01904)). Neither H-08 nor H-10 counts Sandro's review effort, so a change that shifts work onto him would look like a win. Spec decay is the norm: **81.5% of mined spec files have a single commit** ([Agarwal et al.](https://arxiv.org/pdf/2608.25202)). That supports a stale-SPEC flag in H-02, built on H-23's ID matrix.

## Considered and dropped

- Serena, ctags and Aider-style repo maps: they overlap `typescript-lsp` and publish no numbers.
- Agent teams: interactive only, and they cannot spawn under `-p` or the SDK.
- Temporal, LangGraph and Restate: a server is too much for a single-user pipeline.
- Conductor, Vibe Kanban, Sculptor and Claude Squad: wrong platform, or built for interactive work.
- SDK `rewindFiles`: it duplicates H-15's checkpoint commits.
- LLM cheating monitors: 42–65% recall on realistic repos.
- BMAD's "must find issues" rule: it conflicts with H-10's clean-tree control.
- EARS and constitution files: already covered by BR/FUT structure and the standards.
- Long plan or brief review: kept only as a guardrail.
- A small-story path: wait for H-10 data.
- The advisor tool: experimental, each call reads the transcript uncached, and calls cannot be capped. Kept only as an optional spike under H-26.
- A CDS language server: unverified.
- A separate compression model: Cognition calls it hard to get right.

## Conclusion

The common thread is that Life OS already has the structure mature harnesses converge on: frozen spec-derived tests, fresh-context reviewers, file handoffs and bounded loops. What it lacks is enforcement at the edges. Nothing checks that each rule has a test or that the tests are strong. Nothing stops a test edit before it happens. The largest token share has no cap. The coming orchestrator will drop guards the current runtime supplies silently. All of these are code, not prompts, which fits the backlog's "code measures, never an LLM" decision.

One caution on ordering. Most of the cost items (H-25, H-26, the cache TTL) cannot be judged without H-10's capture, while the quality items (H-12 C2, H-23) pay off without any measurement. That argues for scheduling the two cheap quality guards ahead of H-10 in the pending prioritization exercise, and the cost knobs after it.

---

## Appendix: Proposed backlog edits

### 1. New items

Add to the index table:

```markdown
| H-23 | Spec-to-test traceability check              | Open   |
| H-24 | Mutation score for frozen tests              | Open   |
| H-25 | Cap conversation growth in long agents       | Open   |
| H-26 | Model, effort and cache settings per role    | Open   |
```

Append after H-22:

```markdown
## H-23 Spec-to-test traceability check

**Gap.** Nothing checks that every BR and FUT in a SPEC has a red test. "A rule with no test" is
a recorded escape (H-06). H-10's brief fidelity compares IDs for the golden stories only; it is
an eval, not a per-story check. Evidence: `research/reports/Multi agent harness patterns.md`.

**Proposed, not decided:**

- **A. Linter after the Red freeze.** Code greps literal BR and FUT IDs in the SPEC and in the
  frozen tests. "Gap": an ID with no test. "Orphan": a test citing no ID. A Gap stops the build
  before Implement. It joins the shared suite, so it needs an H-20 fixture pair.
- **B. Report only,** in the H-15 review packet, until a baseline shows its false-positive rate.
- **C. Pre-build spec scan,** same script, on the SPEC before `/build`: unresolved TODO or `???`,
  a BR with no FUT, open questions left in the text. _verify_ whether `/workshop` already ends
  with this.

**Open:**

- _verify_ whether test names or JSDoc already carry BR IDs. If not, `test-author`'s prompt and
  `lint:test-data` change first.
- The same matrix can score H-10's brief fidelity: one script, two uses.
- Feeds H-02 D (stale-SPEC flag).

## H-24 Mutation score for frozen tests

**Gap.** The gate's `coverage` kind (H-13) checks thresholds only, and coverage does not measure
assertion strength: in one study, LLM tests reached 100% line coverage with a 4% mutation score.
"A weak assertion" is a recorded escape (H-06). `test-quality.js` judges strength with an LLM.
Evidence: `research/reports/Multi agent harness patterns.md`.

**Proposed, not decided:**

- **A. Report in `/test-quality`.** After green, StrykerJS mutates only the files the story
  changed under `srv/` (and planner logic) and runs the frozen tests. Surviving mutants are
  listed by file, line and BR.
- **B. Mutant-guided tests.** Each surviving mutant becomes a brief to `test-author`: write a test
  that kills it (Meta's pattern). Sandro or a D-nn approves before it joins the frozen set.
- **C. Gate,** only after A has set a baseline. Never 100%: equivalent mutants make that wrong.

**Open:**

- _verify_ StrykerJS runs with CAP and Jest on in-memory SQLite; measure run time on one Done
  story.
- The score goes to H-10 as the code-measured test-strength number, beside seeded-defect recall.

## H-25 Cap conversation growth in long agents

**Gap.** H-12 trims start-up, which is 30% of the `implementer`'s input over 169 turns. The other
~70% is the conversation it builds (file reads, test, `tsc` and lint output), re-sent every turn.
Inferred from H-12's figures, not measured. Inside the Workflow tool no hard cap exists; its size
warning is advisory. Evidence: `research/reports/Multi agent harness patterns.md`.

**Proposed, not decided:**

- **A. Output-trimming hook.** A `PreToolUse` hook on `Bash` rewrites `jest`, `tsc`, `eslint`,
  `cds build` and `lint:*` to print failures only (`updatedInput`, a documented pattern). The full
  log goes to a file whose path it prints.
- **B. `autoCompactWindow`** in `implementer.md` (e.g. 120k to 150k), so compaction fires earlier.
  Needs 2.1.296 or later.
- **C. One BR or test group per implementer call,** with a progress file between. A `build.js`
  change; fits H-14.
- **D. `typescript-lsp` plugin.** Symbol navigation in place of grep-and-read, and type errors
  reported after each edit, before the gate. One global npm install plus the plugin.
- **E. `maxTurns` on every agent** as a runaway brake, set from H-10's turn distribution (e.g.
  p95 × 1.5). At the cap the agent returns partial output.

**Open:**

- **Measure the split first:** the implementer's conversation tokens by tool (Read, Bash output,
  Edit). It picks between A, B and C.
- Score with H-10: tokens per story, gate rounds, `mechanical` repairs, FUT pass.
- A can hide a needed line; the log path is the fallback.
- _verify_ `typescript-language-server` resolves `@cds-models` types without false diagnostics
  across modules, and that workflow agents receive the LSP tool.
- _verify_ `maxTurns` and `autoCompactWindow` apply to Workflow-tool agents as to Agent-tool
  subagents.

## H-26 Model, effort and cache settings per role

**Gap.** Two routing choices are recorded: Sonnet-or-Opus for repair (H-13) and Haiku for
`/commit-diff` (H-22). Subagents and workflow agents get a 5-minute cache TTL, so an agent type
restarted more than 5 minutes later (gate rounds, repair) writes its 37k to 66k start-up again.
Evidence: `research/reports/Multi agent harness patterns.md`.

**Proposed, not decided:**

- **A. Role map in frontmatter.** `model` and `effort` per agent: cheaper for `gate-runner` (until
  H-13), `build-briefer`, `smoke-tester`, the scouts, `doc-writer`; stronger kept for
  `implementer` and `quality-reviewer`.
- **B. 1h cache TTL** (`experimental: { cacheTtl: 1h }`, 2.1.248 or later) on agents restarted
  within the hour. 1h writes cost more, so only where transcripts show re-writes.
- **C. Advisor spike.** A Sonnet implementer with an Opus advisor in place of switching repair
  to Opus. Experimental; each call re-reads the transcript uncached; no call cap.

**Open:**

- Which model each agent uses today is not recorded here.
- A and C only with an H-10 before and after: H-12 notes quality loss is invisible without
  seeded-defect recall.
- **B, measure first:** per agent start, `cache_creation_input_tokens` against
  `cache_read_input_tokens` on the first request (H-10's proposed cache-read share).
- Land per-agent frontmatter edits together: each change invalidates that agent's cache once, as
  a CLI upgrade does.
- Route at agent boundaries only; a model switch inside one conversation costs more than staying.
```

### 2. Amendments to existing items

**H-02** — add after option C:

```markdown
- **D. Stale-SPEC flag** (proposed 2026-12-09, from
  `research/reports/Multi agent harness patterns.md`). At story close, a behaviour change (Human
  Review fix, D-nn) must touch the story's SPEC BR; a diff touching code tied to an older story's
  BR IDs warns that its SPEC may be stale. Needs H-23's ID matrix. Convention: a D-nn that changes
  a BR names the SPEC line. _verify_ `METHODOLOGY_BLUEPRINT.md` does not already say this.
```

**H-06** — add under **Decided**, after the "Done 2026-12-08" bullet:

```markdown
- **Evidence (2026-12-09):** the Done step is a prompt, and prompts barely move reward hacking:
  METR saw 80% hacking with no instruction and 80% with "do not cheat"; ImpossibleBench's dispute
  option helped Claude far less than GPT models. Not a control. The cheap control is H-12 C2:
  Claude's cheating is mostly test edits (over 79%). Source:
  `research/reports/Multi agent harness patterns.md`.
```

and add to **If A is reopened**:

```markdown
- A **hardcode detector** as a report-only code step: literals new under `srv/` that also appear
  as expected values in the story's red tests. False positives certain (enum codes, messages).
```

**H-07** — add after option C:

```markdown
- **D. `Stop` hook on the main session** runs the check script for the modules touched and blocks
  the turn until it passes, so ad-hoc edits outside a workflow meet a gate. A documented Claude
  Code pattern.
```

**H-08** — add after option C:

```markdown
- **D. Review-load metrics** (proposed 2026-12-09). Per story, logged by code from
  `/human-review-loop`: loop wall-clock, packet size (diff lines, files), fix rounds Sandro
  triggered, and "accepted with no finding". A rising no-finding share beside rising escapes
  signals shallow review. Without it, a change that moves work onto Sandro looks like a win.
```

**H-09** — add after option B:

```markdown
- **C. Property tests over MCP verb sequences** (proposed 2026-12-09). fast-check drives random
  verb sequences in Jest beside `test/protocol/` and asserts each invariant BR after every call.
  Deterministic and cheap to rerun, so unlike A or B it can sit in the gate. `test-author` writes
  one property per invariant BR.
```

**H-10** — add to **Proposed, not decided**:

```markdown
- **Cost accounting rules** (2026-12-09). Step cost from `total_cost_usd` or `modelUsage`, never
  `usage` (excludes subagents). Never sum across resumes: a resumed session restores earlier
  spend (2.1.277 or later). A zero cost with `error_during_execution` is stored as unknown. All
  figures are client-side estimates, not plan usage. Source is the Agent SDK page; _verify_ the
  same holds for `claude -p` results.
- **First-request cache-read share** per agent start, with an alert on drops. `/usage` covers the
  main session only.
- **Four triage labels** for reviewer findings (Dismiss, Fix, Note, Investigate) instead of raised
  against confirmed; gives a false-positive rate per reviewer.
```

**H-12** — add to **Candidates, not decided**, after C:

```markdown
- **C2. Implementer cannot write tests** (proposed 2026-12-09). A `PreToolUse` hook denies `Write`
  and `Edit` on `test/**` and the UI5 test folders when `agent_type` is `implementer`. Read-only
  tests were ImpossibleBench's most effective Claude mitigation. `Bash` can still write; the H-13
  hash stays as backstop. About an hour. _verify_ `agent_type` reaches the payload for
  Workflow-tool agents on 2.1.318.
```

**H-13** — add to **Open**:

```markdown
- **A fourth failure kind, `flaky`** (proposed 2026-12-09). The script reruns a failing test once;
  a pass on rerun is logged to H-10 as flaky, not sent to the implementer as `logic`. Flakes
  otherwise feed the repair loop, and more attempts raise cheating (33% to 38%, ImpossibleBench).
```

**H-14** — add to **Open**:

```markdown
- **Adapter: Agent SDK `query()` against `claude -p`** (2026-12-09). Same binary, native Windows
  build. The SDK answers two items above: hooks as JS callbacks survive `settingSources: []`, and
  per-call `agents` carry `omitClaudeMd`, `tools`, `maxTurns`. It adds `maxBudgetUsd` and a
  caller-set `sessionId`. **Blocker:** the SDK docs point to API keys and bar claude.ai login for
  third-party products; personal use on one's own login is not addressed. _verify_ before
  choosing; `claude -p` on the login is verified.
- **Two more losses from the Workflow tool:** stall restart (a silent agent restarted up to 5
  times) and the usage-limit pause, which never pauses under `-p` or the SDK. Needed: a stall
  watchdog per agent step (no stream output for N minutes, abort, one retry on the same journal
  key) and a rate-limit classifier that pauses until the reset time instead of failing the step.
- **Resume rules per step type.** Journal "started" with key (run, step, attempt) before the
  effect, "done" after. On "started without done": a code step reruns; a file-editing agent step
  resets to the last checkpoint commit, then reruns; a commit step checks HEAD for its trailer;
  a tracker write sends the step key as idempotency key.
- **Harness-version guard.** Refuse to resume if orchestrator code, workflow data or `.claude/`
  changed since launch; restart instead.
- _verify_ `--exclude-dynamic-system-prompt-sections` lets repeated `-p` calls of one role share a
  cache prefix.
- Bootstrap: durable-execution practice keeps the journal local and always writable, which backs
  the local-journal suggestion above.
```

**H-15** — under **Accepted as the starting design**, append to the **Bounds** bullet:

```markdown
  Same-failure breaker (proposed 2026-12-09): hash the normalized failure set (test IDs plus the
  H-13 kind); two consecutive identical hashes exit as stuck, even if a count moved. No nested
  agents: every agent step disallows `Agent` (or spawn depth 1); Opus 5 delegates more readily
  and a custom system prompt drops the built-in brake.
```

and in **Open**, replace "Ports and database names collide when a run and a dev server are up together." with:

```markdown
- **Names derived from the run ID** (proposed 2026-12-09): port = base + hash(runId) mod N,
  checked free; Postgres `lifeos_<module>_run_<shortId>`, created by the preflight and dropped on
  accept or abandon; both written into the worktree's `.env` copy. Also answers H-16's item.
```

replace "The review packet's content: diff by stage, findings, fixes, open items, metrics." with:

```markdown
- **Review packet, proposed order** (2026-12-09): (1) intent: BR/FUT IDs and D-nn added in the
  run; (2) any test-file change after the Red freeze, read first; (3) behaviour the spec left
  open that the run met; (4) findings raised, fixed, dismissed; (5) diff by stage; (6) metrics.
  **Risk tier:** code marks must-read files (MCP verbs, `db/`) and skim files (generated, test
  data); a large diff or a verb change raises the tier.
```

append to "A fresh worktree has no `node_modules`, `.env` or `.mcp.json`; preflight must provision them.":

```markdown
  Candidates: `projectConfigRoot` (SDK, 2.1.275 or later) loads `.claude/` and `.mcp.json` from
  the main tree, with a per-run override so the run does not write the real tracker;
  `node_modules` through an NTFS junction (_verify_ CAP and UI5 tooling resolve through it), with
  `npm ci` as fallback.
```

append to "The budget ceiling has no number yet.":

```markdown
  Mechanism exists: `--max-budget-usd` and `--max-turns` per step, a run total from result JSON
  checked between steps. Spend can pass the cap; leave headroom. _verify_ behaviour on the
  subscription login. Worktree runs never share cache with the main tree; count that in.
```
