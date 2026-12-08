# File-based long-term memory / "lessons learned" loops for LLM coding agents — best practices and evidence (as of 2026-12-08)

Source legend used below: **[fetched]** = page read this session; **[recalled]** = well-known primary source cited from prior knowledge, not re-fetched this session — verify the number before quoting it in a final report.

Source-quality note: the strongest quantitative evidence comes from (a) ACE (ICLR 2026), (b) Xiong et al. "How Memory Management Impacts LLM Agents" (ACL 2026), (c) Gloaguen et al. "Evaluating AGENTS.md" (ICLR 2026), (d) Chroma "Context Rot" (vendor technical report, but methods published), and (e) Anthropic's "The components of agent memory" (Nov 2026; vendor, self-reported, internal evals). Only (c) and (e) are about coding/file-memory setups directly; (a) and (b) are agent benchmarks outside a repo-with-subagents setting.

## 1. Write policy: what to save, write-time gating, and who writes

### Takeaway
The best-supported finding is that **selective, quality-gated addition beats "append after every task"** — unconditional addition performed worse than a small fixed memory in a controlled study — and that the quality of the judge deciding what gets in matters more than the mechanism. Evidence favours saving tested rules plus how the agent knows them over incident/state logs, and separating reflection/curation from acting helps, but rigid write rules ("only record failures") measurably hurt strong models.

### Cited Findings
- Add-all vs selective addition across four agents (final performance, memory size in records): RegAgent 55.48% (4100) add-all vs 70.95% (2938) strict-selective vs 67.53% (100) fixed memory; EHRAgent 13.05% vs 38.50% vs 16.75%; AgentDriver 32.32% vs 51.00% vs 40.11%; CIC-IoT 59.90% vs 85.40% vs 71.50%. I.e. **add-all was worse than never adding anything in all four**. [fetched] — [Xiong et al., arXiv 2505.16067v2 (ACL 2026)](https://arxiv.org/html/2505.16067v2)
- Same paper: "careful construction of the evaluator is particularly important"; with a coarse (noisy) evaluator the benefit of later maintenance was inconsistent. Recommendations: do not add everything; use a reliable evaluator; cap memory size ("naive, unbounded memory growth is unnecessary"). [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2)
- "Experience-following": agents reproduce what a similar retrieved record did (input-similarity to output-similarity correlation near Pearson r≈1 in the synthetic agent), which is why a wrong stored record is replicated rather than ignored. [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2)
- ACE splits the loop into Generator (acts), Reflector (extracts lessons), Curator (merges them as small "delta" items) — "a modular process of generation, reflection, and curation" with "structured, incremental updates". Reported gains: +10.6% on agent benchmarks and +8.6% on finance over strong baselines. [fetched] — [Zhang et al., ACE, arXiv 2510.04618 (ICLR 2026)](https://arxiv.org/abs/2510.04618)
- ACE ablation on AppWorld (baseline ReAct 42.4 average): without Reflector or multi-epoch 55.1; with Reflector, no multi-epoch 56.8; full 59.4. So the separate Reflector is worth ~1.7 points and most of the gain comes from having an incremental playbook at all. [fetched] — [ACE full text](https://arxiv.org/html/2510.04618)
- ACE depends on feedback quality: without ground-truth labels, online adaptation on FiNER dropped 3.4 points, and Dynamic Cheatsheet online without labels averaged −3.7 vs baseline; the authors state the context "can be polluted by spurious or misleading signals" and that with a weak Reflector "the constructed context may become noisy or even harmful." [fetched] — [ACE full text](https://arxiv.org/html/2510.04618)
- Anthropic (Nov 6, 2026) on what to write: record verified facts, tested rules, and *how Claude knows a rule is true*; avoid storing state that is already observable. In its Pokémon study Sonnet 3.7 wrote 413 files and earned one badge; a later model wrote 9 files and earned four badges. [fetched] — [Anthropic, "The components of agent memory"](https://anthropic.com/research/components-of-agent-memory)
- Anthropic on over-specifying the write policy: tell Claude what memory is for "but not how to use it"; a fixed rule to record only failures **reduced** the memory gain by 0.234 (Opus 5), 0.150 (Opus 4.7), 0.020 (Sonnet 4.6) mean reward on CL-Bench. Older/smaller models needed more steering (Sonnet 4.6: 0.364 with memory, 0.641 with refined instructions to read memory and test its theories). [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- Claude Code auto memory's own write filter: it "skips anything it can derive from the codebase, such as architecture, file paths, or debugging fixes. It also skips anything your CLAUDE.md files already say", and "doesn't save something every session. It decides what's worth remembering based on whether the information would be useful in a future conversation." Its memory types are `user`, `feedback`, `project`, `reference`. [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Claude Code subagent memory guidance: "Write concise notes about what you learned and why it matters"; ask the subagent to consult memory before work and update it after. [fetched] — [Claude Code docs, sub-agents](https://code.claude.com/docs/en/sub-agents)
- Human-approved writes as a product pattern: Devin *suggests* knowledge from chat feedback and the user can "Edit the suggested Knowledge before saving, or dismiss the Knowledge if it's not helpful"; items should be "a handful of sentences", "targeted at one workflow or action". (Vendor docs; page notes Knowledge is deprecated in favour of Skills.) [fetched] — [Devin docs, Knowledge](https://docs.devin.ai/product-guides/knowledge)
- Reflexion stores short verbal self-reflections after failed trials, bounded to the last few (1–3) reflections, and reported 91% pass@1 on HumanEval vs 80% for GPT-4 at the time. [recalled] — [Shinn et al., arXiv 2303.11366](https://arxiv.org/abs/2303.11366)
- Generative Agents gate reflection by a threshold (sum of importance scores of recent events exceeding 150) rather than reflecting after every event, and synthesise higher-level statements citing the memories they came from. [recalled] — [Park et al., arXiv 2304.03442](https://arxiv.org/abs/2304.03442)

### Inferences
- "Append a lesson after every task" is structurally the add-all policy that the controlled study found worse than a fixed memory. The remedy the evidence supports is a gate (the agent may write nothing) plus an evaluator signal (gate/test/review outcome) rather than a mandatory write.
- Requiring a "why" and a "how to apply" is consistent with Anthropic's "how Claude knows a rule is true" and with Claude Code's "why it matters", but **I found no experiment isolating a why/how-to-apply field**. It is practice guidance, not a measured effect.
- Two findings pull in opposite directions and should both be reported: a separate reflector/curator helps (ACE, modestly: ~1.7 points for the Reflector), while rigid write rules hurt strong models (Anthropic). Reconciliation: constrain *structure and admission* (small items, evidence, gate), not *topic* (failures only).
- In this repo the acting agents have unusually good ground truth (a lint/test gate, reviewer and tester findings). ACE's label-sensitivity result implies lessons should be tied to those signals rather than to the agent's own impression of what went well.

### Gaps
- No controlled comparison of acting-agent-writes vs separate-reflector-writes vs human-approved writes in a *coding* setting was found. ACE's ablation is AppWorld/finance.
- Mem0, A-MEM, MemGPT/Letta memory blocks, LangMem and Dynamic Cheatsheet write policies were not fetched this session; no claims about them are made here beyond ACE's use of Dynamic Cheatsheet as a baseline.

## 2. Failure modes and the quantitative evidence for each

### Takeaway
Every failure mode named in the brief has at least one measured instance, but the evidence is uneven: bloat/context rot, collapse-on-rewrite, error compounding and concurrent-write loss are quantified; contradiction and "never retrieved" are documented qualitatively only.

### Cited Findings
- **Context collapse from monolithic rewriting:** in ACE's AppWorld case study a Dynamic-Cheatsheet-style context held 18,282 tokens at 66.7 accuracy at step 60, then "collapsed to just 122 tokens" on the next rewrite and accuracy fell to 57.1 — below the 63.7 no-adaptation baseline. [fetched] — [ACE full text](https://arxiv.org/html/2510.04618)
- **Brevity bias:** prior prompt-optimisation approaches "often suffer from brevity bias, which drops domain insights for concise summaries"; context collapse is where "iterative rewriting erodes details over time." [fetched] — [ACE abstract](https://arxiv.org/abs/2510.04618)
- **Error compounding:** erroneous records retrieved as demonstrations are replicated, stored and re-retrieved; add-all and coarse-selective policies widen the gap to an error-free variant over time. "Misaligned experience replay": records that pass the filter but consistently yield poor executions when retrieved. [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2)
- **Wrong note carried forward (anecdote, vendor):** a mistaken landmark note sent Claude looping over a one-way ledge until it said "I'm going to stop rather than keep looping." [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- **Memory maintenance displacing work:** Sonnet 3.7, in 17 steps, made six files, deleted nine, and took no task actions. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- **Context rot (general):** Chroma tested 18 models (July 14, 2025) and found "model performance varies significantly as input length changes, even on simple tasks"; "Even a single distractor reduces performance relative to the baseline"; on LongMemEval (306 prompts) focused ~300-token prompts scored significantly higher than ~113k-token full prompts. Vendor report (Chroma sells retrieval), methods published. [fetched] — [Chroma, Context Rot](https://www.trychroma.com/research/context-rot)
- **Always-loaded instruction files have a cost and no measured success benefit:** LLM-generated context files changed success by about −0.5% (SWE-bench Lite) and −2% (the paper's own benchmark), neither significant (p=0.87, p=0.37), while raising steps by 2.45/3.92 and cost by ~20%/23% (significant). Developer-written files: +2.4% average (p=0.21, not significant), up to 19% more cost, and significantly better than LLM-generated ones (p=0.038). Agents *did* follow the files (a mentioned tool was used ~1.6 times per instance vs <0.01 unmentioned). When all other documentation was removed, LLM-generated files helped by ~2.7%. [fetched] — [Gloaguen et al., arXiv 2602.11988 (ICLR 2026)](https://arxiv.org/html/2602.11988)
- Conflict to flag on that paper: the first arXiv abstract says context files "tend to reduce task success rates"; the ICLR version says "no improvement"; and the benchmark is named AGENTbench in search listings but CTXbench in the version fetched. Cite the version used. — [arXiv 2602.11988](https://arxiv.org/abs/2602.11988); [ICLR 2026 listing](https://iclr.cc/virtual/2026/10018749)
- **Contradictions:** "if two instructions contradict each other, Claude may pick one arbitrarily"; a user rule and a project rule in conflict — "Claude may follow either one". No rate is given. [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- **Adherence falls with length:** "target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence." Stated as guidance, no published measurement. [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- **Silent truncation = lessons never retrieved:** only the first 200 lines or 25KB of `MEMORY.md` load; "everything past the limit is dropped on the next load." [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- **Concurrent-writer loss:** several agents writing one shared table overwrote each other, leaving 41 of 57 facts (72%); one agent per page preserved 57 of 57. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- **Bloated derived memory:** one generated wiki reached 203 KB from a 115 KB corpus, with unlinked pages and links to pages that did not exist. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- **Memory poisoning:** MINJA shows an attacker can plant malicious records in an agent's memory bank "by only interacting with the agent via queries", with no write access. Success-rate figures were not on the page fetched. [fetched] — [Dong et al., arXiv 2503.03704](https://arxiv.org/abs/2503.03704)
- Anthropic's memory tool docs list the operator's responsibilities: cap file sizes, "Periodically delete memory files that haven't been accessed in a long time", validate paths, strip sensitive data. [fetched] — [Claude memory tool docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)

### Inferences
- The AGENTS.md result is the most directly relevant caution: agents *obey* what is loaded, so a low-value lesson is not inert — it buys extra steps and cost. The paper's own recommendation (keep only what is not already documented elsewhere) generalises to memory: a lesson restating CLAUDE.md or a lint rule is pure cost.
- Collapse is a risk of "rewrite the whole file to tidy it", not of appending. Consolidation should edit items, not regenerate the file.
- External poisoning is a low risk for a single-developer local repo; the realistic analogue is *self*-poisoning — an agent recording a wrong inference as a rule, which the error-propagation result says will then be followed.

### Gaps
- No published rate for how often a stored lesson is wrong or goes stale in coding-agent memory.
- No measurement of "lessons written but never read" in file-based systems; only the truncation mechanism is documented.
- MINJA injection/attack success rates not retrieved.

## 3. Retrieval: index + on-demand files, index-line quality, scoping, size budgets

### Takeaway
The vendor-endorsed design is a small always-loaded index with one line per memory and topic files read on demand, plus path/task scoping so irrelevant rules never load. Hard numbers exist for the budget (200 lines / 25KB) and for the benefit of a navigable map over raw search, but not for what makes an index line good.

### Cited Findings
- Claude Code auto memory: `MEMORY.md` is "Index, one line per memory, loaded at session start"; topic files are not loaded at startup — "Claude reads them on demand using its standard file tools when it needs the information." [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- The budget is enforced at write time: near the limit Claude Code "reminds Claude to shorten it: keep one line per entry, move detail into topic files, and merge or drop stale entries"; over it, the write returns an error asking for a rewrite of the index. [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Subagent memory uses the same mechanism: the subagent's system prompt includes "the first 200 lines or 25KB of `MEMORY.md` in the memory directory, whichever comes first, with instructions to curate `MEMORY.md` if it exceeds that limit"; main-conversation auto memory is not loaded into subagents. [fetched] — [Claude Code docs, sub-agents](https://code.claude.com/docs/en/sub-agents)
- Path scoping: `.claude/rules/` files with `paths` frontmatter "only load into context when Claude works with matching files, reducing noise and saving context space"; `@` imports "don't reduce its context cost". Task-specific procedures belong in skills, "which only load when you invoke them or when Claude determines they're relevant". [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Anthropic's context-engineering framing: aim for "the smallest possible set of high-signal tokens that maximize the likelihood of some desired outcome"; just-in-time agents "maintain lightweight identifiers (file paths, stored queries, web links, etc.)"; Claude Code is hybrid — "CLAUDE.md files are naively dropped into context up front" while glob/grep retrieve the rest. [fetched] — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- A map beats search alone: on 25 questions over 128 sessions, a linked wiki plus search reached 61% vs 53% for search alone and saved about 20,000 tokens per question; on Harvey's 24 merger questions, 87% with the wiki vs 73% search alone. Vendor-reported, small n. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- Trigger-based retrieval as a product pattern: Devin retrieves an item "when its current work is related to the specified triggers", "not all at once or all at the beginning"; advice: "Make your retrieval trigger highly relevant to the contents." [fetched] — [Devin docs, Knowledge](https://docs.devin.ai/product-guides/knowledge)
- Retrieval degrades as the semantic match between query and stored text weakens: "Lower similarity needle-question pairs increases the rate of performance degradation." [fetched] — [Chroma, Context Rot](https://www.trychroma.com/research/context-rot)
- Overviews did not speed discovery: in the AGENTS.md study, repository overviews in context files did not help agents find relevant files faster. [fetched] — [arXiv 2602.11988](https://arxiv.org/html/2602.11988)

### Inferences
- An index line functions as a retrieval trigger (Devin's term): it should state *when the lesson applies* in the vocabulary the task will use, not what the file is about. Chroma's similarity result supports this indirectly; nobody has measured index-line wording directly.
- With ~15 agents each holding their own 200-line index, the per-agent budget is not the constraint; the constraint is whether a lesson reaches the agent that needs it (see section 6).
- A lesson that applies only to one module or one file type is better scoped by path than held in an always-loaded index.

### Gaps
- No study of index-line quality (length, phrasing, trigger vs description) for file-based memory.
- No published data on how reliably agents actually open a topic file after reading its index line.

## 4. Maintenance: consolidation, dedup, decay, counters, verification, human review

### Takeaway
Deletion is as well supported as addition: utility-based and periodic pruning shrank memory by 60–80% while holding or improving performance — but only when the admission evaluator was good. Offline consolidation ("dreaming") is now a first-party Anthropic pattern with promising but self-reported results; per-entry helpful/harmful counters come from ACE and have no isolated ablation.

### Cited Findings
- History-based (utility) deletion with a strict evaluator: EHRAgent 38.67 → 42.06 with memory 1012 → 784; CIC-IoT 85.40 → 89.60 (904 → 788); AgentDriver 51.00 → 51.81 (1178 → 846). With a noisy evaluator it could hurt (AgentDriver 36.92 → 34.00). [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2)
- Combined periodic + history-based deletion gave the smallest memory: EHRAgent 42.34 with 248 records; CIC-IoT 85.50 with 188 records. Recommendation: "Use future task evaluations as free quality labels for stored records". [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2)
- ACE item structure: each bullet carries a unique id and counters for how often it was marked helpful or harmful; new bullets are appended, existing ones updated in place; a dedup step compares bullets by semantic embedding, run after each delta or lazily when the context limit is exceeded ("grow-and-refine"). [fetched] — [ACE full text](https://arxiv.org/html/2510.04618)
- ACE's incremental updates were also cheaper: −82.3% adaptation latency and −75.1% rollouts vs GEPA offline; −91.5% latency and −83.6% token cost vs Dynamic Cheatsheet online. [fetched] — [ACE full text](https://arxiv.org/html/2510.04618)
- Anthropic's "dreaming": an offline pass, based on sleep-time compute, that moves information between layers (transcripts → notes → wiki → injected context) and keeps the injected top layer small "by moving details down and leaving links behind". Dreaming checks notes against the original transcripts; in the Mt. Moon test the dreaming agent reached the goal at action 1,935 while raw-memory and no-memory runs never did. Cadence can be tuned to how often memories are accessed and focused on information likely to change. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- Provenance marking: some models marked facts as checked vs unconfirmed, and answers as confirmed after a grader's check. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- Sleep-time compute (Letta/Berkeley): offline reasoning over context before queries arrive cut test-time compute ~5x at equal accuracy, raised accuracy up to 13% and 18% on two benchmarks, and cut per-query cost 2.5x when queries share context; benefit correlates with how predictable the queries are. This is a reasoning benchmark, not memory curation. [fetched] — [Lin et al., arXiv 2504.13171](https://arxiv.org/abs/2504.13171)
- Reference verification is built into Claude Code's audit: `/doctor prompt-audit` looks for "instructions written for older models, references to files or commands that don't exist, and files that contradict each other", proposing edits without applying them. Docs advise reviewing instruction files "periodically to remove outdated or conflicting instructions". [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- No automatic expiry: memory files are excluded from transcript retention sweeps and "stay until you or Claude edits or deletes them." [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Claude Code "Auto Dream"/`/dream` (prune stale notes, merge duplicates, resolve contradictions between sessions; reported triggers of ≥24 hours and ≥5 sessions) is described **only in third-party write-ups**; I found no official documentation. Treat as unverified. The Managed Agents "dreaming" research preview (announced May 6, 2026) and a "6x task completion" figure attributed to Harvey are likewise from news coverage, with one author noting it was not independently verified. — [tessl.io](https://tessl.io/blog/anthropic-tests-auto-dream-to-clean-up-claudes-memory/); [The New Stack](https://thenewstack.io/anthropic-agent-memory-dreaming/)

### Inferences
- A helpful/harmful counter needs an outcome signal to increment it. This repo has one (gate result, reviewer/tester findings, repeat defects), which is exactly the "future task evaluations as free quality labels" recommendation.
- Consolidation should run as a separate pass with access to evidence (transcripts, the diff, the gate log), not as the acting agent tidying its own file mid-task — both the collapse result and the Sonnet 3.7 reorganising anecdote argue against in-task rewrites.
- Because nothing expires by default, staleness is handled only by review. A check that every file/function/script a memory names still exists is cheap, deterministic, and precedented by `/doctor prompt-audit`.

### Gaps
- No ablation isolating ACE's helpful/harmful counters or dedup step.
- No evidence on TTL/decay schedules for coding-agent memory; the deletion results are from non-coding agents with record-level stores.
- No data on how often human review of agent memory happens or what it catches.

## 5. Promotion ladder: memory → shared instructions → deterministic control

### Takeaway
Vendor guidance is explicit that memory and CLAUDE.md are advisory context and that anything that must always hold belongs in a hook or other deterministic control; it also gives a concrete trigger for promoting to shared instructions (the same mistake twice). There is no empirical study of promotion policies.

### Cited Findings
- "Claude treats CLAUDE.md files and auto memory as context. They aren't enforced configuration. To block an action regardless of what Claude decides, use a PreToolUse hook instead." [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- "If the instruction is something that must run at a specific point, such as before every commit or after each file edit, write it as a hook instead. Hooks execute as shell commands at fixed lifecycle events and apply regardless of what Claude decides to do." [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Triggers for adding to CLAUDE.md: "Claude makes the same mistake a second time"; "A code review catches something Claude should have known about this codebase"; you repeat a correction from last session. Keep it to "facts Claude should hold in every session"; multi-step procedures or part-of-codebase rules go to a skill or path-scoped rule. [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Against duplication: auto memory "skips anything your CLAUDE.md files already say". [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Instructions should be "concrete enough to verify" ("Run `npm test` before committing" rather than "Test your changes"). [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Redundant context is where the cost without benefit shows up: LLM-generated context files helped only once the repo's other documentation was removed (+2.7%); the authors recommend limiting files to what is not already documented and evaluating any context file before adopting it. [fetched] — [arXiv 2602.11988](https://arxiv.org/html/2602.11988)
- Devin: good knowledge candidates are "the aspects of your prompts or playbooks you find yourself repeating regularly." [fetched] — [Devin docs, Knowledge](https://docs.devin.ai/product-guides/knowledge)

### Inferences
- A defensible ladder from these sources: (1) one occurrence → per-agent memory, if it passes the write gate; (2) recurrence, or relevance to more than one agent → shared instructions or a path-scoped rule; (3) mechanically checkable and costly when violated → lint rule, hook or test — and at each promotion the lower-rung copy is deleted, since duplicates cost tokens and create contradiction risk when one copy is later edited.
- "Concrete enough to verify" doubles as the promotion test: if a lesson can be stated as a check, it is a candidate for a deterministic control.
- This repo already practises rung 3 (`/human-review-loop`, `lint:doc-claims`); the gap the literature points at is the reverse step — retiring the memory entry once the control exists.

### Gaps
- No study comparing advisory memory vs deterministic controls on repeat-defect rates.
- OpenAI Codex AGENTS.md guidance, Cursor rules/memories and Windsurf memories docs were not fetched this session; no claims are made about them.

## 6. Shared vs per-agent memory in multi-agent systems

### Takeaway
Claude Code's design isolates memory per subagent by default, and Anthropic's one measured result on shared stores shows concurrent writers losing 28% of facts until each agent was given its own page. Evidence on cross-agent lesson *sharing* is thin: the isolation is well specified, the propagation path is not.

### Cited Findings
- Each subagent with `memory` set gets its own directory (`.claude/agent-memory/<name-of-agent>/` for `project` scope); "`project` is the recommended default scope. It makes subagent knowledge shareable via version control." [fetched] — [Claude Code docs, sub-agents](https://code.claude.com/docs/en/sub-agents)
- "The main conversation's auto memory isn't loaded into subagents" (a fork is the exception); a subagent's own memory "is a separate directory." [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)
- Enabling memory adds Read, Write and Edit to the subagent's tools, "and they work outside the memory directory too" — relevant for read-only reviewer/tester agents. [fetched] — [Claude Code docs, sub-agents](https://code.claude.com/docs/en/sub-agents)
- Shared-store write conflict: several agents writing one shared table left 41 of 57 facts (72%); one agent per page, quoting terms verbatim, kept 57 of 57 (100%). Parallel sessions used a shared log to coordinate. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- Sub-agents return "only a condensed, distilled summary of its work (often 1,000-2,000 tokens)" to the orchestrator. [fetched] — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Scoping tiers as a product pattern: Devin scopes knowledge to no repo / a specific repo / all repos, and org items can be promoted to enterprise scope. [fetched] — [Devin docs, Knowledge](https://docs.devin.ai/product-guides/knowledge)

### Inferences
- Per-agent folders avoid write conflicts but create silos: a lesson the reviewer learns about the implementer's recurring mistake sits in the reviewer's memory, where the implementer never reads it. The sources imply the fix is routing by *who must act on it* — a cross-agent lesson belongs in shared instructions (which every agent loads) or in the acting agent's memory, written by a single curator rather than by many agents concurrently.
- One-writer-per-file is the measured safe pattern; a shared lessons file appended by ~15 agents is the pattern that lost data.
- Memory-enabled reviewers and testers silently gain Write/Edit; if "read-only" is a role guarantee, it needs enforcing separately.

### Gaps
- No evidence on whether cross-agent lesson sharing improves outcomes, or on how to detect that the same lesson has been recorded independently in several agents' folders.
- Anthropic's multi-agent research system post was not fetched; nothing here relies on it.

## 7. Measuring whether memory helps

### Takeaway
The credible method in every source is an ablation — same tasks, memory on vs off — and where it has been run, results range from large gains to net harm depending on write quality. No source measures repeat-defect rate for coding-agent memory; that metric would have to be built locally.

### Cited Findings
- Memory on vs stateless (CL-Bench database task, mean reward): Opus 5.5 0.655 → 0.838; Opus 5 0.564 → 0.828; Opus 4.7 0.383 → 0.700; Sonnet 4.6 0.330 → 0.364. Gains are model-dependent. Vendor-reported. [fetched] — [Anthropic, components of agent memory](https://anthropic.com/research/components-of-agent-memory)
- Memory can be net negative vs no memory: add-all underperformed a fixed 100-record memory on all four agents; a collapsed context scored 57.1 vs a 63.7 no-adaptation baseline; Dynamic Cheatsheet online without labels averaged −3.7. [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2); [ACE full text](https://arxiv.org/html/2510.04618)
- Measure cost as well as success: context files raised cost ~20% with no significant success change; the authors recommend rigorously evaluating any context file before adopting it. [fetched] — [arXiv 2602.11988](https://arxiv.org/html/2602.11988)
- The error-free-variant comparison (memory built from ground-truth trajectories vs self-generated ones) is a way to measure how much stored error is costing. [fetched] — [arXiv 2505.16067v2](https://arxiv.org/html/2505.16067v2)
- Debugging what actually loaded: the `InstructionsLoaded` hook logs which instruction files load, when and why; `/context all` lists loaded memory files. [fetched] — [Claude Code docs, memory](https://code.claude.com/docs/en/memory)

### Inferences
- A practical local eval: replay a fixed set of past stories with an agent's memory folder present vs empty, and compare gate-pass-first-time, steps/tokens and reviewer findings. Subagent memory can be switched off per agent (remove the `memory` field) or globally (`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`).
- A repeat-defect rate — a reviewer/tester finding of a class that an existing memory entry already covers — measures both "lesson not retrieved" and "lesson retrieved but ignored", and supplies the harmful/helpful signal section 4 needs.
- Results will not transfer across model versions: Anthropic's numbers show the same memory setup worth +0.03 on one model and +0.32 on another, so a memory process tuned for an older model should be re-evaluated after a model change.

### Gaps
- No published repeat-defect-rate or A/B study of per-subagent markdown memory in a real repository.
- CL-Bench and the Anthropic Pokémon/wiki evaluations are internal; methodology detail is limited to the post.
