# Spec-driven development and human-in-the-loop patterns for the Life OS harness

Scope note: Life OS already has spec interviews (`/workshop`), SPEC files with BR and FUT IDs, frozen red tests (hashed by the gate, H-13), a DECISIONS_LOG, `/human-review-loop`, and backlog items H-01..H-22. Repo facts below come from `HARNESS_CONTEXT.md` and `HARNESS_BACKLOG.md`. Where a gap depends on something those files do not state (for example what `/workshop` checks), it is marked _verify_.

## Q1. Mechanisms in Spec Kit, Kiro, BMAD, Tessl, superpowers that a mature spec-driven setup might lack

### Takeaway
The one mechanism the tools share that Life OS does not visibly have is a **read-only cross-artifact analysis pass** run before implementation: requirement-to-task/test coverage table, ambiguity scan, duplicate/conflict scan. Spec Kit's `analyze` and Kiro's "Analyze Requirements" both do it. In Life OS the code-only half (BR/FUT ID to red-test coverage) is cheap and fits the existing linter suite. Constitutions/steering files, phase approvals and task decomposition are already covered by CLAUDE.md, CODING_STANDARDS.md, `/workshop` and `build-briefer`.

### Cited Findings
- Spec Kit's analyze skill is "STRICTLY READ-ONLY", requires constitution, spec, plan and tasks, and runs detection passes for duplication, ambiguity (vague adjectives such as fast/scalable/secure/intuitive/robust without measurable criteria; unresolved TODO/TKTK/??? placeholders), underspecification (stories without aligned acceptance criteria; tasks referencing undefined files), constitution alignment, phase separation, coverage gaps (requirements with no task, tasks with no requirement), and inconsistency (terminology drift, entities in one artifact but not another) — [Tessl registry copy of speckit-07-analyze SKILL.md](https://tessl.io/registry/tessl-labs/spec-kit/0.6.4/files/skills/speckit-07-analyze/SKILL.md)
- It outputs a coverage table (each requirement key, "Has Task?", task IDs) and a coverage % metric, severities CRITICAL/HIGH/MEDIUM/LOW, caps at 50 findings, and says CRITICAL issues must be resolved before implementation; remediation runs only on explicit user approval — [same](https://tessl.io/registry/tessl-labs/spec-kit/0.6.4/files/skills/speckit-07-analyze/SKILL.md)
- Spec Kit templates require "[NEEDS CLARIFICATION: specific question]" markers instead of guessing, and template checklists act as "unit tests" for the spec, including "No [NEEDS CLARIFICATION] markers remain" — [spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md)
- Spec Kit constitution: Article III test-first is "NON-NEGOTIABLE" (tests written, approved and failing before implementation); Phase -1 gates for simplicity, anti-abstraction and integration-first ("Prefer real databases over mocks"); failed gates need justification in a "Complexity Tracking" section — [spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md)
- Current Spec Kit README lists `/speckit-constitution`, `-specify`, `-plan`, `-tasks`, `-implement`, `-converge`; `/speckit-converge` is repeated with `/speckit-implement` until it reports "Converged"; an assess extension yields a `go` / `needs-clarification` / `kill` decision — [github/spec-kit README](https://github.com/github/spec-kit)
- Kiro `requirements.md` uses EARS ("WHEN [condition/event] THE SYSTEM SHALL [expected behavior]"); "Analyze Requirements" checks for logical inconsistencies, ambiguities, conflicting constraints and gaps before design; Quick Spec runs the three phases "without approval gates" — [Kiro feature specs](https://kiro.dev/docs/specs/feature-specs/)
- Kiro has a Markdown Review mode: comment on specific passages and send the comments to Kiro together; tasks run in dependency "waves" — [Kiro specs](https://kiro.dev/docs/specs/)
- obra/superpowers: brainstorming shows the spec "in chunks short enough to actually read and digest"; human checkpoints are design sign-off, "go" to execute, and a merge/PR/keep/discard finish choice; subagent-driven development uses a "two-stage review (spec compliance, then code quality)" run by agents, and "Critical issues block progress" — [obra/superpowers](https://github.com/obra/superpowers)
- BMAD adversarial review: the reviewer "must find issues"; zero findings triggers a halt (re-analyze or explain); best results come without the author's reasoning; the human triages each finding as Dismiss, Fix, Note or Investigate; one pass for normal work, two for critical, stop when findings become mostly nitpicks — [BMAD adversarial review docs](https://www.mintlify.com/bmad-code-org/BMAD-METHOD/advanced/adversarial-review)
- BMAD also has an "implementation readiness" check to "validate specs before building" (details not on that page) — [BMAD adversarial review docs](https://www.mintlify.com/bmad-code-org/BMAD-METHOD/advanced/adversarial-review); [skills.sh listing](https://skills.sh/bmad-code-org/bmad-method/bmad-check-implementation-readiness)
- HumanLayer's talk: frontier models reliably follow about 150-200 instructions; an 85+ instruction planning prompt plus system prompt, tools and MCP config exceeded it, so prompts were split to under 40 instructions each; interaction steps were skipped in about 50% of planning runs — [ZenML LLMOps summary of HumanLayer CRISPY talk](https://www.zenml.io/llmops-database/evolving-ai-coding-agent-workflows-from-research-plan-implement-to-crispy.md) (secondary summary of a talk; numbers are the presenter's claims)

### Inferences
Candidates, each with pattern / evidence / Life OS gap / cost / duplicate check:

- **C1. BR/FUT traceability check after Red (recommended).**
  - Pattern: a code-only matrix that greps literal BR/FUT IDs in the SPEC and in the frozen red tests; flags "Gap" (BR or FUT with no test) and "Orphan" (test citing no ID). Spec Kit's coverage table and the REQ-ID grep pattern (Q3) are the same idea.
  - Life OS gap: the escapes on record include "a rule with no test" (H-06 A text). H-10's "brief fidelity" eval compares the briefer's BR/FUT IDs against a hand list for golden stories only; it is an eval, not a per-story gate. Nothing in the context files says Red is checked for coverage of every BR. _verify_ whether test names or JSDoc already carry BR IDs (`lint:test-data` already requires a why in test JSDoc, H-21).
  - Cost: low, one more linter in the shared suite, run as a code step after the Red freeze (fits H-13/H-14's code steps; until then a `build.js` check via the gate). Needs H-20 fixtures like any linter.
  - Duplicate? No. Changes H-06: gives a deterministic answer to the "rule with no test" escape class that the parked holdout would not have caught. Also cheapens H-10 brief fidelity (the same matrix can score the brief).
- **C2. Pre-build spec lint (ambiguity / placeholder / conflict scan).**
  - Pattern: Spec Kit analyze passes B/C/H and Kiro Analyze Requirements, run on the SPEC before `/build`. Code part: unresolved TODO/??? or NEEDS-CLARIFICATION markers, BR without a FUT, vague adjectives with no number. Optional agent part: conflicting BRs.
  - Life OS gap: _verify_ whether `/workshop` already ends with such a pass. H-15 decided "behaviour the spec leaves open is never fixed", so open behaviour reaches Human Review as an unfixed hole; a pre-build scan moves that question to Sandro before build.
  - Cost: code part low; the agent part adds one review read, and BMAD's own docs warn of false positives needing human triage.
  - Duplicate? No. Not in H-01..H-22.
- **C3. Constitution/steering files, EARS, phase approvals, task decomposition.** Already present in Life OS form (CLAUDE.md + CODING_STANDARDS.md, BR/FUT structure, `/workshop`, `build-briefer`). Not a finding. EARS rewording of BRs adds little given FUTs already carry the WHEN/THEN; drop for a solo developer.
- **C4. Superpowers' spec-compliance review stage.** Life OS covers spec compliance by frozen red tests plus H-16 (FUTs block Done). Drop as duplicate of H-16.
- **C5. BMAD "must find issues" rule: reject.** It conflicts with H-10's clean-tree control, which scores a reviewer that flags nothing on a clean tree as correct. The BMAD docs themselves concede false positives. The useful bit is the human triage labels (see Q5).
- **Instruction-budget evidence bears on H-12:** a 27.4 KB `CODING_STANDARDS.md` plus 17.6 KB root `CLAUDE.md` in every agent is the shape HumanLayer reports failing (instructions skipped). That supports H-12's chosen X (pointer to layer sections) on quality grounds, not only tokens. Evidence is one practitioner's talk via a secondary summary; treat as supportive, not proof.

### Gaps
- Spec Kit's current `clarify` and `checklist` commands: the README page fetched does not describe them, and the current README lists `converge` instead. I could not confirm what `/speckit-converge` checks.
- Kiro steering and hooks pages were not fetched; Kiro's "Correctness" (property-based tests from requirements) page was linked but not read. No claim is made on them.
- Tessl's own product was not researched beyond Böckeler's description (Q4).
- No source measured whether an analyze pass reduces escapes; evidence is tool design, not outcomes.

## Q2. Where human review adds most value (plan vs diff) and how to make it cheap

### Takeaway
Evidence points two ways that fit together: review **short intent documents early** (a ~200-line design, not a 1,000-line plan) and review **code with evidence attached** (intent, test output, test changes first), tiered by risk. Long plan review was abandoned by the team that popularised it. For Life OS this mostly changes H-15's open "review packet" item rather than adding a new one.

### Cited Findings
- HumanLayer's original Research-Plan-Implement had engineers review generated plans; plans ran about 1,000 lines for about 1,000 lines of code, reviewing took nearly as much effort as the code, implementation diverged from the plan, and reviewers became attached to stale plans. After about six months they moved to a ~200-line design discussion (current state, end state, patterns, resolved decisions, open questions) and a ~2-page structure outline, then spot-check the plan and read the actual code; the presenter claims ~5x leverage over reviewing a 1,000-line plan — [ZenML summary of HumanLayer talk](https://www.zenml.io/llmops-database/evolving-ai-coding-agent-workflows-from-research-plan-implement-to-crispy.md)
- Böckeler: Spec Kit's markdown was "verbose" and "tedious to review"; "I'd rather review code than all these markdown files"; Kiro was easier because it produces three files — [martinfowler.com, Oct 2025](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- Osmani (June 2026): tier review by risk, not author; require evidence before review (purpose statement, test output, proof tests ran, a readable diff); read test changes before code because agents may rewrite assertions to match broken behaviour; capture intent and what was ruled out as a decision log on the PR; a human owns the merge — [addyosmani.com](https://addyosmani.com/blog/agentic-code-review/)
- Osmani cites: Anthropic Code Review raised PRs receiving substantive review from 16% to 54% with under 1% of findings marked incorrect; four parallel AI reviewers on 146 PRs flagged 617 locations, 93.4% caught by exactly one tool; arXiv 2604.16754 says review "wasn't built to recover missing intent". He notes vendor sources are not disinterested and he works at Anthropic — [addyosmani.com](https://addyosmani.com/blog/agentic-code-review/)
- He et al. (CMU/Stanford, data Jan 2024-Apr 2026): after a 2x AI mandate, PR volume grew 3.1x vs reviewer pool 1.5x; substantive human reviews fell from ~39% to ~21% of PRs while silent approvals per reviewer roughly doubled; AI-authored PRs ~56% larger and ~22% longer cycle time. Recommendations: plan review capacity, set review coverage and depth targets, decide in advance which PRs may skip human review, monitor which code humans no longer review — [arXiv 2607.01904](https://arxiv.org/pdf/2607.01904)
- SDD practice study: most tool users read specs only partially or had other agents review them; code was verified mainly by agent-written tests, which the authors call "verification debt" — [Agarwal et al., arXiv 2608.25202](https://arxiv.org/pdf/2608.25202)

### Inferences
- **C6. Review packet shape (changes H-15 open item "review packet's content").** Evidence-backed order for the packet: (1) intent in a short form: the story's BR/FUT IDs and the D-nn entries added during the run, (2) any test-file change after the Red freeze, first, since the gate's hash makes this a code fact (Osmani's "read test changes first"), (3) behaviour the spec left open that the run met (H-15 says it is never fixed, so it must surface here), (4) findings raised vs fixed vs dismissed, (5) diff grouped by stage, (6) metrics. Cost: low once H-15 exists; it is the content of an already-planned artifact. Duplicate? Extends H-15, not new.
- **C7. Risk tier in the packet.** Mark which files Sandro must read (MCP verbs, the only write path per D-05; anything under `db/`) and which he may skim (generated files, test data). Cheap and directly from Osmani/He. Extends H-15; aligns with H-09's point that verb loopholes matter most.
- **C8. Do not add a long plan/brief review.** If Sandro reviews anything before build, keep it to the briefer's open questions and decisions (the CRISPY "design discussion" content), not the full brief. _verify_ whether Sandro reads `build-briefer`'s brief today. Low value if `/workshop` already resolves open questions; record as a guardrail, not a task.

### Gaps
- The HumanLayer numbers come through a secondary summary of a talk, not a paper; no controlled comparison of plan-review vs code-review defect catch was found.
- No source measured review value for a solo developer reviewing his own agent pipeline; all quantitative studies are team settings.

## Q3. Spec drift: keeping spec, tests and code consistent after implementation

### Takeaway
Drift is the norm in practice (81.5% of mined spec files have a single commit; practitioners describe "spec decay"), and home-built verify commands are unreliable. The workable mechanisms are literal-ID traceability (C1) plus a change-coupling warning at story close, which extends H-02 B from design docs to the SPEC.

### Cited Findings
- Practitioners keep specs three ways: living spec, accumulated change record, or discarded after implementation. Two divergences: implementation drift (agent departs from spec while coding) and spec decay (code changes later, spec goes stale): "the code part will be mutated, and the spec will be left alone" — [Agarwal et al., arXiv 2608.25202](https://arxiv.org/pdf/2608.25202)
- 81.5% of mined spec files have a single recorded commit (authors caution that renames and squashes hide revisions); one participant's verify command worked about half the time; 77.6% of judged spec files include implementation detail despite tool guidance — [same](https://arxiv.org/pdf/2608.25202)
- Böckeler: Spec Kit creates a branch per spec, so a spec lives for one change request (spec-first), not the feature's life (spec-anchored); only Tessl aims for spec-anchored/spec-as-source, and regenerating from the same spec produced different code — [martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- Mechanisms: stable IDs (REQ-014) in specs and test names; a script that greps literal IDs and flags "Gap" (changed code, no tests) and "Orphan" (tests with no requirement ID); CI fails when spec changes without code/test changes or the reverse; warn on specs untouched while linked files changed; agent spec-vs-diff comparison is "a reviewer's starting point, not ground truth" — [Rost, dev.to](https://dev.to/rosgluk/keeping-specs-tests-and-code-in-sync-in-ai-development-jm4) (practitioner blog, year not shown on page)
- Spec Kit's design doc claims plans "automatically flag affected technical decisions" when acceptance criteria change, without explaining the mechanism — [spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md)

### Inferences
- **C9. SPEC change-coupling at story close (extends H-02 B).** H-02 B flags a diff touching `db/` or `srv/` with no `design/` change. Add the SPEC: a Human Review fix or D-nn that changes behaviour must touch the story's SPEC BR, and a later story that edits code tied to an older story's BR IDs (found via C1's matrix) warns that the older SPEC may be stale. Cost: low once C1 exists. Duplicate? Extends H-02, cite it there.
- **Direction of sync** is undecided in the sources. For Life OS, the decisions log already records why; a rule "a D-nn that changes a BR names the SPEC line it changed" is a cheap convention. _verify_ whether METHODOLOGY_BLUEPRINT.md already says this.
- Agent-based spec-vs-code checks are unreliable per both the study (~half reliability) and the blog; consistent with H-10's "code measures" decision, prefer the ID grep.

### Gaps
- Specialised drift tools surfaced in search (spec-drift crate, specsync, notarai, a Claude SDD plugin's drift-introspection spec) were not read; no evaluation of them found.

## Q4. Criticism and limits of spec-driven development

### Takeaway
Credible critics (Böckeler at Thoughtworks, the CMU/Google practice study) agree on: review burden of verbose markdown, agents ignoring or over-applying specs ("false sense of control"), overkill for small changes, 2-3x token cost reported by one team, and few people using tools as published. Life OS already pays the SDD cost; the actionable lesson is a lighter path for small stories and keeping review on code plus short intent.

### Cited Findings
- Kiro turned a small bug into four user stories with 16 acceptance criteria; for a 3-5 point feature Spec Kit felt like "overkill"; the agent ignored research notes and regenerated existing classes, or over-applied a constitution article: a "false sense of control"; unclear functional/technical boundary and unclear target problem size; parallels to model-driven development — [Böckeler, martinfowler.com, 15 Oct 2025](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- Tool users applied SDD selectively for larger features (82.0% of repository specs describe new features); almost no participant used a tool as published; one Reddit team reported 2-3x tokens and about 2x time vs direct prompting; participants could not separate SDD's benefit from model improvements — [Agarwal et al., arXiv 2608.25202](https://arxiv.org/pdf/2608.25202)
- Kiro offers Quick Spec (all phases in one pass, no approval gates) and superpowers lets small changes be agreed in chat, both as escape hatches for small work — [Kiro specs](https://kiro.dev/docs/specs/feature-specs/); [obra/superpowers](https://github.com/obra/superpowers)

### Inferences
- **C10. Story-size path.** If every change goes through `/workshop` + full `/build` (_verify_), a "small change" path (no new SPEC, update an existing BR, red test, gate) would match practice in all three sources. Life OS context does not say whether one exists. Medium value; only worth it if H-10 data show small stories paying full-pipeline cost.
- The "agents ignore specs" critique is the reason Life OS's frozen red tests matter: they convert spec into an executable check, which the critics' tools lacked. That supports the current design rather than adding work.

### Gaps
- No controlled study of SDD vs non-SDD outcomes was found; the token-cost figure is a single anecdote.

## Q5. Measuring human review load and using it to tune the harness

### Takeaway
The research separates **substantive** review from **silent approval** and recommends tracking review coverage and depth alongside throughput. Life OS's H-08 counts escapes and H-10 counts agent metrics, but neither counts Sandro's review effort or depth, so a harness change that shifts work onto him would look like a win.

### Cited Findings
- He et al. measure review coverage (any human review), substantive review (human-written comment), silent approvals per reviewer, review lead time and PR size, and recommend targets for review coverage and depth and monitoring "which code humans no longer review" — [arXiv 2607.01904](https://arxiv.org/pdf/2607.01904)
- Osmani cites arXiv 2601.00753 (33,707 agent PRs): about 28% merge almost instantly, and a "circuit breaker" predicted high-maintenance PRs from file types and patch size; arXiv 2601.15195: reviewer abandonment accounted for 38% of rejected agent PRs — [addyosmani.com](https://addyosmani.com/blog/agentic-code-review/)
- BMAD's triage labels for each AI finding: Dismiss, Fix, Note, Investigate — [BMAD docs](https://www.mintlify.com/bmad-code-org/BMAD-METHOD/advanced/adversarial-review)

### Inferences
- **C11. Review-load metrics (extends H-08 A and H-10).** Per story, logged by code from `/human-review-loop`: wall-clock of the loop, packet size (diff lines, files), Sandro's findings by stage that should have caught them (already H-08 B), and fix rounds he triggered. Add "accepted with no finding" as the silent-approval analogue: a rising share alongside rising escapes signals shallow review. Cost: low if logged by the same hook as H-10. Duplicate? Extends H-08/H-10; cite both.
- **Agent-finding triage labels:** H-10 already plans "reviewer findings raised against confirmed". Using four labels (Dismiss/Fix/Note/Investigate) instead of a binary gives a false-positive rate per reviewer agent, which H-10's clean-tree control needs anyway. Minor extension of H-10.
- **Patch-size predictor:** the 2601.00753 circuit-breaker idea maps to a code check on diff size and file types (e.g. MCP verb files) to raise the risk tier in C7. Optional.

### Gaps
- No source gave a measured method for a solo developer's review time; the metrics are adapted from team studies.
- I did not find studies that tuned an agent pipeline using human review-load data; this is inference.

### Summary ranking for a solo developer (inference)
1. C1 BR/FUT traceability linter after Red (new; changes H-06 and H-10 brief fidelity). Low cost, targets a recorded escape class.
2. C6 + C7 review packet content and risk tier (extends H-15 open item).
3. C11 review-load metrics (extends H-08/H-10).
4. C9 SPEC change-coupling (extends H-02 B, needs C1).
5. C2 pre-build spec lint (new; _verify_ against `/workshop` first).
Dropped: EARS, constitution/steering, superpowers spec-compliance stage (dup H-16), BMAD must-find rule (conflicts with H-10 clean-tree control), long plan review (C8, guardrail only), story-size path (C10, wait for H-10 data).
