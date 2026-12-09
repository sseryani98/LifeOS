export const meta = {
  name: 'test-quality',
  description: 'Isolated-agent test quality review. action "review": gate, per-module reviewers, one adversary triage pass per module, report. action "apply": write the findings Sandro picked, then verify.',
  whenToUse:
    'After a build (review the tests that cover the changeset), or ad hoc against a module or "all". Twin of code-quality, pointed at test/ (Jest) and app/**/test/ (UI5) instead of srv/. Re-checks the judgment of build\'s test-author and ui5-test-author, which nothing else does. Invoked by /test-quality.',
  phases: [
    { title: 'Gate', detail: 'run the suite so reviewers read real coverage numbers, not guesses' },
    { title: 'Review', detail: 'isolated reviewers: one per module, plus integration/mocks and functional-coverage lenses' },
    { title: 'Triage', detail: 'one Sonnet adversary per module flags unproductive tests and folds duplicates. No rebuttal round. Review action stops here.' },
    { title: 'Implement', detail: 'apply action only: one test-author per module writes the items Sandro picked' },
    { title: 'Verify', detail: 'apply action only: gate reports, test-author repairs, gate confirms' },
  ],
}

const CATEGORIES = [
  'meaningfulness',
  'assertion-quality',
  'behavior-vs-framework',
  'edge-case',
  'flakiness',
  'fixture-safety',
  'missing-test',
  'integration',
  'mocking',
  'functional-coverage',
]

const GATE_SCHEMA = {
  type: 'object',
  properties: {
    passed: { type: 'boolean', description: 'True only if every check exited zero' },
    failures: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          check: { type: 'string', enum: ['tsc', 'lint', 'test', 'test-ui5', 'cds-build'] },
          kind: { type: 'string', enum: ['mechanical', 'logic', 'coverage'] },
          detail: { type: 'string', description: 'Raw output including file:line. Quoted, not summarized, not diagnosed' },
        },
        required: ['check', 'kind', 'detail'],
        additionalProperties: false,
      },
    },
    coverageTable: {
      type: 'string',
      description: 'The per-file statements/branches coverage table from the jest run, verbatim. This is the payload — reviewers argue from these numbers.',
    },
    overall: { type: 'string', description: 'Overall statements/branches percentages as printed' },
    ui5CoverageTable: {
      type: 'string',
      description: "The per-file table npm run test:ui5 printed, verbatim, plus its threshold ERROR lines. Empty string when the UI5 leg was not run.",
    },
    ui5Overall: { type: 'string', description: "The UI5 leg's 'All files' row as printed. Empty string when not run" },
  },
  required: ['passed', 'failures', 'coverageTable', 'overall', 'ui5CoverageTable', 'ui5Overall'],
  additionalProperties: false,
}

const FINDINGS_SCHEMA = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          file: { type: 'string', description: 'Repo-relative path of the spec that is wrong, or the spec that should hold the missing test' },
          line: { type: 'number', description: '1-indexed line the finding anchors to; the describe block line for a missing test' },
          category: { type: 'string', enum: CATEGORIES },
          summary: { type: 'string', description: 'One sentence stating the defect or gap' },
          argument: { type: 'string', description: 'Why this matters, argued from the code — name the regression that would ship undetected' },
          fix: { type: 'string', description: 'The smallest concrete change: the test to write, or the assertion to strengthen. Name the data/ constants it needs.' },
          severity: { type: 'string', enum: ['high', 'medium', 'low'] },
          needsSourceChange: {
            type: 'boolean',
            description:
              'True when the fix cannot be written in a test tree alone (test/, or an app/**/test/ tree) — it needs new or changed code in srv/, app/ or db/ first. False for a test that is merely red today because the source is wrong: that test is still writable.',
          },
        },
        required: ['file', 'line', 'category', 'summary', 'argument', 'fix', 'severity', 'needsSourceChange'],
        additionalProperties: false,
      },
    },
  },
  required: ['findings'],
  additionalProperties: false,
}

// Batched per module: the adversary rules on every finding for one module in a single pass, so it
// reads that tree once and can see across findings. `duplicates` is what per-finding could not do.
const CHALLENGE_SCHEMA = {
  type: 'object',
  properties: {
    verdicts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The finding id exactly as given to you' },
          challenged: { type: 'boolean', description: 'True ONLY if unproductive on one of the five named grounds' },
          ground: { type: 'string', enum: ['framework-test', 'coverage-theatre', 'already-covered', 'wrong-tier', 'fixture-cost', 'none'] },
          argument: { type: 'string', description: 'The unproductiveness case, or why you have no objection' },
        },
        required: ['id', 'challenged', 'ground', 'argument'],
        additionalProperties: false,
      },
    },
    duplicates: {
      type: 'array',
      description: 'Findings that are the same gap said twice. You can see this because you hold them all at once — nobody else in this workflow can.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The finding to fold away' },
          duplicateOf: { type: 'string', description: 'The finding id it duplicates — this one survives' },
          argument: { type: 'string', description: 'Why one test closes both gaps' },
        },
        required: ['id', 'duplicateOf', 'argument'],
        additionalProperties: false,
      },
    },
  },
  required: ['verdicts', 'duplicates'],
  additionalProperties: false,
}

const IMPLEMENT_SCHEMA = {
  type: 'object',
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The finding id this result answers' },
          status: { type: 'string', enum: ['implemented', 'deferred', 'sourceBug'] },
          what: { type: 'string', description: 'What you wrote; why you deferred; or the source bug the test caught, quoted' },
          filesTouched: { type: 'array', items: { type: 'string' } },
        },
        required: ['id', 'status', 'what', 'filesTouched'],
        additionalProperties: false,
      },
    },
  },
  required: ['results'],
  additionalProperties: false,
}

const REPAIR_SCHEMA = {
  type: 'object',
  properties: {
    fixes: { type: 'array', items: { type: 'string', description: 'file — what you changed — why' } },
    sourceBugs: { type: 'array', items: { type: 'string', description: 'A test correctly caught a real bug in srv/. Quote the failure.' } },
    unfixed: { type: 'array', items: { type: 'string', description: 'What you could not fix, and why' } },
  },
  required: ['fixes', 'sourceBugs', 'unfixed'],
  additionalProperties: false,
}

// args should arrive as an object, but a stringified payload is an easy caller mistake and
// silently yields an empty scope — parse rather than review nothing.
const scope = (typeof args === 'string' ? JSON.parse(args) : args) ?? {}
const moduleDir = scope.moduleDir
if (!moduleDir) throw new Error('test-quality needs args.moduleDir — the command resolves it; nothing defaults to a module')
const lenses = scope.lenses ?? []
// A UI5 lens (`tier: 'ui5'`, named `ui5:<app>`) reviews one app's QUnit/OPA5 tree under app/**/test/.
// It runs under test:ui5, never Jest, and its author is ui5-test-author (FP D-330, D-331).
const isUi5Lens = lens => lens.tier === 'ui5'
const jestLenses = lenses.filter(lens => !isUi5Lens(lens))
const ui5Lenses = lenses.filter(isUi5Lens)
const changedFiles = scope.changedFiles ?? []
const mode = scope.mode ?? 'adhoc'
const label = scope.label ?? 'target'
// review (default) reports and writes nothing. apply writes scope.items — the findings Sandro picked
// from a review's tables — reusing that review's gate result as scope.baseline so it is not re-run.
const action = scope.action === 'apply' ? 'apply' : 'review'


if (!lenses.length) {
  log('No lenses in scope — nothing to review.')
  return { consensus: [], contested: [], dropped: [], defects: [], implemented: [], scope: label, note: 'empty scope' }
}

// The ingestion review proposed an app/ model class and a server re-decode method as test findings.
// Apply authors may write only under test/, so those rows could never land — they are defects, and
// they reach Sandro on their own list instead of competing with writable tests.
const testScope = `## A finding is a test you can write today
This workflow writes under \`test/\` and the app test trees (\`app/<app>/webapp/test/\`, \`app/<app>/test/\`) and nothing else. If closing a gap needs new or changed code in \`srv/\`, \`app/\` or \`db/\` first — a method that does not exist, a redesign, a new model class — set \`needsSourceChange: true\`. It goes to Sandro as a **defect**, not a test. Keep the argument; that bug report is still valuable.
A test that is simply **red today because the source is wrong** is \`needsSourceChange: false\` — it can be written now, and it is the best evidence of the bug.`

const diffFocus =
  mode === 'diff' && changedFiles.length
    ? `\n## This is a post-build review\n\nThe build changed these files:\n\n${changedFiles.join('\n')}\n\n**Judge the tests that cover this changeset.** A gap unrelated to what moved is real but is not what this run is for, and reporting it buries the gaps that are. Ask: does the changed behavior have a test that would fail if the change were wrong?\n\nThese tests were likely written by the build workflow's \`test-author\` from the spec's business rules. **Nothing else re-checks its judgment — you are the only thing that does.** It wrote tests the implementer then made pass; if it aimed at the wrong behavior, every phase after it agreed.\n`
    : ''

// Scope jest to the lenses under review and clear the threshold, so unrun modules don't emit
// phantom "coverage not met" failures. Without the caller's full lens list, assume these are all
// of them: the whole suite runs, slower but never under-scoped.
const ALL_MODULES = (scope.allModules ?? jestLenses.map(lens => lens.name)).filter(name => !name.startsWith('ui5:'))

// `npm test` chains test:ui5 from posttest, so a full Jest run here would also run the UI5 leg; the
// UI5 leg is run explicitly instead, so the Jest leg is always `npx jest`. Null when no Jest lens.
const jestCommandFor = names => {
  const modules = [...new Set(names)].filter(name => ALL_MODULES.includes(name))
  if (!modules.length) return null
  const isFull = ALL_MODULES.every(module => modules.includes(module))
  // jest 29: --testPathPattern is singular. --coverageThreshold="{}" clears the config gate so unrun
  // modules do not emit phantom "threshold not met" failures.
  return isFull ? 'npx jest --coverage' : `npx jest --coverage --coverageThreshold="{}" --testPathPattern="(${modules.join('|')})"`
}

const gateTestCommand = jestCommandFor(jestLenses.map(lens => lens.name))
const gateIsScoped = gateTestCommand !== null && gateTestCommand !== 'npx jest --coverage'
const ui5Command = 'npm run test:ui5'

phase('Gate')

const RULES_SCHEMA = {
  type: 'object',
  properties: { rules: { type: 'string', description: 'The digest, as markdown bullets, each citing its source section' } },
  required: ['rules'],
  additionalProperties: false,
}

const extractRules = () =>
  agent(
    `Read the test rules for the \`${moduleDir}\` module and return a digest other agents will review tests against.

Read: \`${moduleDir}/design/TEST_STRATEGY.md\` (skip its change history) and \`${moduleDir}/CLAUDE.md\` (its standards, carve-outs and any test section). The shared rules in \`Standards (Documents)/CODING_STANDARDS.md\` §Test Rules are already given to the reviewers — include only where this module **differs** from them.

Return at most 40 bullets, each ending with its source as \`(FILE §heading)\`. Cover, where the documents say:

1. Tiers and their runner / assertion library / harness (how a service or entry point is loaded under test).
2. Unit mocking policy — what is mocked, what is deliberately called through, what is never unit tested.
3. Integration standards — what each integration test must cover, isolation and seeding rules.
4. Collaborators and external systems that must always be mocked (clock, network, schedulers, named APIs).
5. Sensitive data — fields that must never be returned or committed.
6. Coverage targets per layer, and what is excluded.
7. Planned-but-unbuilt tests or scenarios, and known gaps the documents admit.
8. The spec(s) the documents name as the house pattern to imitate.
9. What a test may assert as contract versus must not assert.

Quote values exactly. Write "not stated" for an item the documents do not cover — never fill it from another module.`,
    { label: 'rules', phase: 'Gate', model: 'sonnet', agentType: 'quality-reviewer', schema: RULES_SCHEMA },
  ).then(result => result?.rules ?? null)

const [gateResult, moduleRules] = await Promise.all([
  scope.baseline ? Promise.resolve(scope.baseline) : agent(
    `Run the checks for \`${moduleDir}\` and report what happened, **plus the coverage table${ui5Lenses.length ? 's' : ''}**.

## Run these

\`\`\`
cd "${moduleDir}" && npx tsc --noEmit
cd "${moduleDir}" && npm run lint
${gateTestCommand ? `cd "${moduleDir}" && ${gateTestCommand}\n` : ''}${ui5Lenses.length ? `cd "${moduleDir}" && ${ui5Command}\n` : ''}\`\`\`

Run every one even if an early one fails — one failure must not mask the others.
${ui5Lenses.length ? `
**\`${ui5Command}\` is the UI5 leg** — a headless browser runs each app's QUnit testsuite against a server it spawns, then checks the UI5 coverage rows. Report its failures with \`check: "test-ui5"\`: a page whose result box shows 🐞 and fewer passed than total is \`logic\`; nyc's \`"Coverage for … does not meet global threshold"\` lines are \`coverage\`. Put its per-file table **and** those threshold lines in \`ui5CoverageTable\`, verbatim, and its \`All files\` row in \`ui5Overall\`.
` : 'No UI5 lens is in scope: set `ui5CoverageTable` and `ui5Overall` to empty strings.'}

**\`tsc --noEmit\` is the ONLY authority on type errors.** ${gateIsScoped ? 'The test command below runs a scoped subset through ts-jest, whose per-file diagnostics can disagree with a full compile (it may flag a method as missing that exists, or miss a real error). Take every \`mechanical\`/type failure from `tsc`, never from the jest output — a TS line printed by jest is noise unless \`tsc\` also reports it.' : 'Report type errors from its output.'}

\`npm run lint\` is ESLint plus the module's \`lint:*\` scripts chained with \`&&\`, so it halts at the first failing linter. Expected. Report what you got.

${gateIsScoped
      ? `The test command is **scoped to the modules under review** (\`${gateTestCommand}\`) — it runs only their tests, not the full ~266, and clears the coverage threshold so unrun modules do not raise phantom failures. The coverage table it prints therefore covers the target modules and whatever they exercise; that is the scope you are reviewing, so it is complete for this run. Report a \`coverage\` failure only by reading a target file's numbers against the targets below — jest will not exit non-zero on coverage here.`
      : 'The Jest command runs the whole suite with coverage. If the console table is truncated, re-run it piped to a file and read that.'
    }

## The coverage table is the payload

This workflow's reviewers argue about what is untested. **They need real numbers, or they guess.** Put the Jest per-file statements/branches table in \`coverageTable\` **verbatim** — every file under \`srv/\`, numbers exact, including the uncovered-line column${gateTestCommand ? '' : ' (no Jest lens is in scope this run: set it and `overall` to empty strings)'}. Do not summarize it, do not round, do not drop rows you think are boring. A file at 0% is the most interesting row on the table and the easiest to omit by accident.

No test file hashing on this run — you were given no test list, so skip that step.

## Classify each failure

- \`mechanical\` — a rule was broken and the message says how: any \`lint:*\` violation, an ESLint rule, a \`tsc\` type error.
- \`logic\` — a failing Jest assertion (expected X, received Y), or a failed UI5 page.
- \`coverage\` — Jest's \`"coverage threshold ... not met"\`, or the UI5 leg's nyc threshold lines.

Put the **raw output** in \`detail\`, with \`file:line\`. Do not diagnose, do not suggest a fix.`,
    { label: 'gate', phase: 'Gate', model: 'haiku', effort: 'low', agentType: 'gate-runner', schema: GATE_SCHEMA },
  ),
  scope.baselineRules ? Promise.resolve(scope.baselineRules) : extractRules(),
])

// Shared rules (Standards (Documents)/CODING_STANDARDS.md §Test Rules applies to every module) stay inline. What
// differs per module — runner, harness, mocking policy, coverage targets, sensitive data, planned
// scenarios, the exemplar spec — comes from the extractor that read the module's own documents.
const standards = `## The rules you review against

**Shared, every module** (\`Standards (Documents)/CODING_STANDARDS.md\` §Test Rules; \`${moduleDir}/CLAUDE.md\` carve-outs win):

- **Never test CAP CRUD/draft machinery or \`@readonly\` enforcement.** Framework behaviour is banned outright. Annotation constraints (\`@assert.unique\`, \`@mandatory\`, \`@assert.range\`) ARE fair game as contract documentation. There is no cross-field \`@assert\` at the pinned CAP version — a cross-field rule is a handler, tested as logic.
- Test tree is \`{test-type}/{module}/{data,support,tests}\`. A \`*.test.ts\` is imports + AAA. Payloads/UUIDs are named UPPER_SNAKE constants from \`data/\`. Assertions may hold inline expected values. No CQL in specs — it lives in \`support/\` helpers. No FRICEW IDs under \`test/\` outside \`integration/scenarios/\` data.
- No real secrets, card or account numbers, or PII in committed fixtures — semantic placeholders only.
${ui5Lenses.length ? `- **UI5 tests** (\`app/**/test/\`; \`CODING_STANDARDS.md\` §Test Rules UI5 bullets): QUnit on one logic class at a time — never FE or UI5 framework behaviour (sorting, paging, drafts, variants). An OPA5 journey asserts an app's **annotation contract** (declared columns, filters, actions render as declared); that is contract, not framework. Layout is \`testsuite.qunit.ts\` at the root, \`*.qunit.ts\` under \`unit/\`/\`integration/\`, page objects in \`integration/pages/\`, fixtures in \`data/\`, builders in \`support/\`. Collaborators are stubbed by patching their \`prototype\` and restoring it (no sinon types). The runtime is **QUnit 2.3.2** — there is no \`assert.rejects\`, though \`tsc\` accepts it. Excluded from UI5 coverage: thin \`ext/\` handler modules, lifecycle \`ControllerExtension\`s, \`*.gen.d.ts\`.` : ''}

Sandro's standing corrections are \`feedback_*.md\` in \`~/.claude/projects/c--Projects-Life-OS/memory/\`.

**This module — \`${moduleDir}\`** (extracted from its TEST_STRATEGY.md and CLAUDE.md; cite those, not this digest):

${moduleRules ?? `(The rules digest is unavailable. Read \`${moduleDir}/design/TEST_STRATEGY.md\` — boundaries, unit and integration standards, test data, coverage targets — before judging, and do not assume another module's rules.)`}`

const gate = `## Machine-checked already — do NOT re-report any of this

${gateResult
    ? gateResult.passed
      ? 'The suite passed clean: tsc, lint and test are all green.'
      : `The suite is not clean. Failures:\n\n${gateResult.failures.map(failure => `- **${failure.check}** (${failure.kind}): ${failure.detail}`).join('\n')}`
    : 'The gate could not be run; rely on your own judgment but stay off mechanical rules and do not invent coverage numbers.'
  }

\`lint:test-data\` (inline literals + missing JSDoc), \`lint:test-structure\` (data/support/tests roles), \`lint:test-cql\` (CQL in specs), \`lint:comment-length\` and \`lint:tracking-ids\` run on every commit. **Do not spend a finding on anything they cover.** "Add a JSDoc to this test" is not a finding — it is a lint failure, and reporting it costs Sandro a row to learn what CI already told him.

Your value is the judgment layer no script reaches: does this test assert something that could actually fail, is it testing behavior or the framework, which edge case is missing.

## Coverage — real numbers. Argue from these, never guess.

${gateTestCommand ? `**Jest** — overall: ${gateResult?.overall || '(unavailable)'}

${gateResult?.coverageTable || '(no coverage table — say so in any finding that depends on coverage rather than inventing a number)'}` : ''}
${ui5Lenses.length ? `
**UI5 leg** (\`${ui5Command}\`, a separate gate — never merged with Jest's numbers) — overall: ${gateResult?.ui5Overall || '(unavailable)'}

${gateResult?.ui5CoverageTable || '(no UI5 coverage table — say so in any finding that depends on it rather than inventing a number)'}` : ''}`

// Picks both the adversary and the author for a finding: the module that owns the file. Source
// paths match too, since "this branch is uncovered" cites `srv/`; test-only matching would dump
// those into `shared`.
const OWNER_PATTERNS = [
  [/app[/\\]([^/\\]+)[/\\]/, 'ui5:'], //                                   app/transactions/... — a UI5 lens
  [/(?:^|[/\\])test[/\\](?:unit|integration)[/\\]([^/\\]+)[/\\]/, ''], // test/unit/transaction/...
  [/srv[/\\]modules[/\\]([^/\\]+)[/\\]/, ''], //                          srv/modules/transaction/...
  [/srv[/\\]([^/\\]+)-service\.(?:ts|cds)$/, ''], //                      srv/admin-service.ts — the non-1:1 lens
]

const ownerOf = finding => {
  for (const [pattern, prefix] of OWNER_PATTERNS) {
    const captured = pattern.exec(finding.file)?.[1]
    const owner = captured && `${prefix}${captured}`
    // An app/ finding always goes to a UI5 author: the Jest `shared` bucket cannot write app test trees.
    if (owner && (prefix === 'ui5:' || (captured !== 'scenarios' && lenses.some(lens => lens.name === owner)))) return owner
  }
  return 'shared'
}

const groupBy = items => {
  const groups = new Map()
  for (const item of items) {
    const owner = ownerOf(item.finding ?? item)
    if (!groups.has(owner)) groups.set(owner, [])
    groups.get(owner).push(item)
  }
  return groups
}

// Review and Triage run only for the review action; apply skips straight to Implement.
if (action === 'review') {

  phase('Review')

  const reviewers = []

  for (const lens of lenses) {
    const testFiles = (lens.testFiles ?? []).join('\n') || '(none — this module has no tests yet)'
    const sourceFiles = (lens.sourceFiles ?? []).join('\n') || '(none resolved)'

    reviewers.push(() =>
      agent(
        `You are the **test reviewer** for the \`${lens.name}\` ${isUi5Lens(lens) ? 'UI5 app test tree' : 'module'}. You are the only agent looking at it — nobody else will catch what you miss.
${isUi5Lens(lens) ? `
**This is a UI5 lens.** The tests are QUnit (\`QUnit.module\`/\`QUnit.test\`, \`assert.*\`) and OPA5, run in a headless browser by \`${ui5Command}\`, not Jest. Read the UI5 coverage table, not Jest's. In question 3 the banned framework is Fiori Elements / UI5 behaviour (sorting, paging, draft, variants, a control rendering itself); a journey asserting the app's **declared annotation contract** is the deliberate exception. An app with sources but an empty test list is not an empty review: say which logic classes owe QUnit first (\`model/*Service.ts\`, \`ext/\` logic classes, formatters, controls, \`shared/util\`).
` : ''}
## Your scope — read these and nothing else

Tests:
${testFiles}

The source they cover:
${sourceFiles}

${diffFocus}
${gate}

${standards}

${testScope}

## Six questions. Report a finding only where the answer is genuinely bad.

1. **Are the tests meaningful?** Do not answer this in the abstract. For each test, answer the concrete form: **name a change I could make to the source that this test would not catch.** If you can name an obvious one — flip a comparison, drop a branch, return the input unchanged — the test is not protecting the behavior it claims to. The classic failure: a test that asserts the mock returned what the mock was told to return. That passes forever and protects nothing. If you cannot name any surviving mutation, the test is good — say nothing.

2. **Are the assertions any good?** Three distinct failure modes, all worth a finding:
   - **Weak** — \`expect(result).toBeTruthy()\`, \`expect(fn).not.toThrow()\`, asserting a call happened but not with what. Passes for the wrong reasons.
   - **Brittle** — \`toEqual\` on a whole object including \`createdAt\`/\`ID\`/computed fields, so an unrelated change reddens it. **Brittle tests get deleted, not fixed** — that is why this matters.
   - **Undiagnosable** — fails with "expected true, received false" and tells you nothing. The house standard is the opposite: an assertion on a specific key or value that names the defect in the failure message. Read the exemplar spec the module rules name for the bar, or the strongest neighbouring spec if none is named.

3. **Do they test behavior, not the framework?** The shared rules ban testing CAP CRUD/draft machinery and \`@readonly\` — if you find one, the finding is to **delete** it, not strengthen it. Annotation constraints (\`@assert.unique\`, \`@mandatory\`, \`@assert.range\`) are the deliberate exception: those ARE tested, as contract documentation. Know the difference before reporting.

4. **Are the edge cases covered?** Read the **source**, not the tests, to find them — the tests cannot tell you what they forgot. Boundaries (zero, negative, empty array, single element), the error paths, the branches the coverage table above says are cold.

5. **Will these tests still pass next Tuesday?** Flakiness is a slow poison: it trains the reader to re-run rather than believe. Flag a spec that depends on **the real clock** (\`new Date()\`, \`Date.now()\`, real timers — check the module rules for the utility meant to be mocked instead), **real randomness**, **the network** (any external system the module rules say is always mocked — a test reaching out is a finding whether or not it passes today), or **execution order** (tests that share seed data must not depend on position; a test that only passes in place is a latent flake).

6. **Is anything in \`data/\` unsafe?** Scan the module's fixtures. **No real secrets, card or account numbers, or PII** — semantic names only, and the module rules may name further sensitive fields. A real secret or PAN in a committed fixture is a **git leak, not a test smell**: report it \`high\`, always. UUIDs should be semantic placeholders (\`ca5e0001-…\`), never real values.

Then: **what test cases would you recommend?** Concrete ones. Name the \`data/\` constants each needs and whether it extends an existing spec or needs a new one. "More coverage" is not a recommendation.

## Report honestly

Cite a real \`file:line\` — read the file, never infer a location. State the argument, not the label: name **the regression that would ship undetected**, not "insufficient coverage". One concrete fix each, the smallest that closes the gap.

**Zero findings is a valid, respectable result.** A short list you are sure of beats a long list you are not. Every finding you invent costs an adversary's time and may get written into a suite that runs forever.`,
        { label: `review:${lens.name}`, phase: 'Review', agentType: 'quality-reviewer', schema: FINDINGS_SCHEMA },
      ),
    )
  }

  reviewers.push(() =>
    agent(
      `You are the **integration and mocking reviewer**, working across the target (${label}). The per-module reviewers each see one tree; you see the seams between them.

**Your scope is the modules under review: ${lenses.map(lens => lens.name).join(', ')}.** Read their integration tests (\`${moduleDir}/test/integration/{module}/\`) and their unit mocks (\`${moduleDir}/test/unit/{module}/support/*Mocks.ts\`)${ui5Lenses.length ? ', and for each UI5 lens its fakes (`app/<app>/**/test/support/*.ts`) — a UI5 fake that has drifted from the real class or ExtensionAPI it stands in for passes forever' : ''} — not every module's. Leave that tree only to check a mock against the real class it stands in for, or to confirm whether another module's test already covers a seam. Reading unreviewed modules is the slowest thing in this workflow and finds gaps that are not this run's job.

${diffFocus}
${gate}

${standards}

${testScope}

## Two questions

1. **Are the integrations tested well?** Judge against the module rules' integration standards: what each integration test must cover (custom actions, the query options that matter, the error responses), and **sensitive-field exclusion** for any field the module rules name — that is a security property; if no test asserts it, that is a \`high\` finding. Tests that share seed data must not depend on execution order.

2. **Are mocks and stubs used correctly?** The module rules state the mocking policy — what is mocked, what is deliberately called through, what is never unit tested. It is specific and easy to get backwards:
   - Mocking something the policy says is **called through on purpose** is a finding, and a common one.
   - External systems the policy says are **always** mocked must be. A test reaching the network is a finding regardless of whether it passes today.
   - **Over-mocking is the quieter failure**: a test where every collaborator is a stub asserts only that you wired your own stubs together. It is indistinguishable from a passing test and it protects nothing. Name those.
   - A mock that has **drifted from the real collaborator's signature** is the worst case — the test passes, the production call fails. Check the \`buildXxxMocks\` builders against the real classes.

Read the mock builders before judging their callers. Use category \`integration\` or \`mocking\`.`,
      { label: 'holistic:integration-and-mocks', phase: 'Review', agentType: 'quality-reviewer', schema: FINDINGS_SCHEMA },
    ),
  )

  reviewers.push(() =>
    agent(
      `You are the **functional coverage reviewer**, working holistically across the whole target (${label}). You answer one question: **are the core functional unit tests covered?**

This is a spec-to-test mapping job, and you are the only agent doing it.

## Method

1. Read the functional specs — **but only for the modules under review this run: ${lenses.map(lens => lens.name).join(', ')}.** Glob \`${moduleDir}/design/specs/SPEC-*.md\` and read the ones whose subject is a module in that list; skip the rest. Reading every spec on a single-module run is wasted effort — the gaps you would find in an unreviewed module are not this run's job and will bury the ones that are. Open another module's spec only if a rule you are tracing for an in-scope module explicitly reaches into it. **§5 of each spec holds the business rules**; the specs also enumerate functional unit tests (FUTs). Those are the contract.
2. Map each rule and FUT to the test that protects it. Grep the test tree${ui5Lenses.length ? 's — `test/` and every `app/**/test/`' : ''} for the **behavior**, not the ID. A browser FUT observable on SQLite owes an OPA5 journey; one that depends on Postgres or crosses modules owes an E2E spec under \`test/e2e/\` (module TEST_STRATEGY.md browser-FUT routing).
3. Report the ones with **no test**, ranked by what breaks if the rule silently stops holding.

## Known gaps — confirm before reporting, they may have moved

- The module rules list planned-but-unbuilt tests and scenarios, and gaps the documents admit. Check whether each is still unbuilt before reporting it. Multi-step FUT scenarios nest under \`${moduleDir}/test/integration/scenarios/\` — not a new top-level folder.
- A documented pattern the suite does not follow (factories, a helper style) is reportable only when a *specific* missing test needs it — "adopt the pattern" is a refactor, not a coverage gap.

${gate}

${standards}

${testScope}

## Constraints

**Never write a FRICEW ID into a test file** — \`lint:tracking-ids\` bans them from \`test/\`; they belong in design docs and commit bodies. Cite the ID in your *finding*; the fix must name the behavior instead.

Rank by consequence. An untested business rule that **silently produces wrong data** — a wrong amount, a wrong status, a lost record — is high: a rule that fails loudly is far cheaper than one that quietly corrupts. An untested rule whose breakage is immediate and obvious is not high.

The planned-but-unbuilt scenarios the module rules list are a known, deliberate backlog: one finding each is honest; "no functional tests exist" as a single finding is not useful. If the specs are thin or absent for a module, **say so plainly rather than inventing rules to test against** — a test traced to a rule you made up is worse than the gap.

Use category \`functional-coverage\`.`,
      { label: 'holistic:functional-coverage', phase: 'Review', agentType: 'quality-reviewer', schema: FINDINGS_SCHEMA },
    ),
  )

  // Barrier: the holistic lenses independently surface what a module reviewer found, and triaging one
  // gap twice costs two adversaries and can write the same test twice. Dedup needs every lens in.
  const reviewResults = await parallel(reviewers)

  const merged = new Map()
  for (const result of reviewResults.filter(Boolean)) {
    for (const finding of result.findings ?? []) {
      const key = `${finding.file}:${finding.line}:${finding.category}`
      const seen = merged.get(key)
      if (!seen) {
        merged.set(key, { ...finding, foundBy: 1 })
        continue
      }
      // Two lenses agreeing is signal. Keep the longer argument, raise severity to the higher.
      // A defect skips triage, so it takes both lenses agreeing; a disputed one stays for the adversary.
      seen.foundBy += 1
      seen.needsSourceChange = seen.needsSourceChange && finding.needsSourceChange
      if (finding.argument.length > seen.argument.length) seen.argument = finding.argument
      const rank = { low: 0, medium: 1, high: 2 }
      if (rank[finding.severity] > rank[seen.severity]) seen.severity = finding.severity
    }
  }

  const allFindings = [...merged.values()].map((finding, index) => ({ ...finding, id: `F${index + 1}` }))
  const proposed = reviewResults.filter(Boolean).reduce((sum, result) => sum + (result.findings?.length ?? 0), 0)
  const duplicatesCollapsed = proposed - allFindings.length
  // Defects skip triage: the adversary judges whether a test is worth having, and these are not tests.
  const defects = allFindings.filter(finding => finding.needsSourceChange)
  const findings = allFindings.filter(finding => !finding.needsSourceChange)

  log(`${allFindings.length} distinct findings after dedup (${duplicatesCollapsed} collapsed), ${defects.length} routed to defects. Entering triage.`)
  // The journal is the only thing that survives a killed run — put the findings in it now.
  log(`Findings: ${JSON.stringify(allFindings.map(finding => ({ id: finding.id, file: finding.file, line: finding.line, severity: finding.severity, category: finding.category, summary: finding.summary, needsSourceChange: finding.needsSourceChange })))}`)

  if (!findings.length) {
    return {
      scope: label,
      gate: gateResult,
      rules: moduleRules,
      consensus: [],
      contested: [],
      dropped: [],
      defects,
      implemented: [],
      counts: { proposed, deduped: duplicatesCollapsed, consensus: 0, contested: 0, dropped: 0, defects: defects.length },
      note: defects.length ? 'Every finding needs a source change first — see defects.' : 'Reviewers found no test-quality gaps.',
    }
  }

  phase('Triage')

  const renderFindings = items =>
    items
      .map(
        finding =>
          `### ${finding.id} — ${finding.file}:${finding.line} (${finding.category}, claimed ${finding.severity}${finding.foundBy > 1 ? `, found independently by ${finding.foundBy} reviewers` : ''})\n\n**Gap:** ${finding.summary}\n\n**Reviewer's argument:** ${finding.argument}\n\n**Proposed fix:** ${finding.fix}`,
      )
      .join('\n\n')

  // One adversary per module, not per finding: it reads the tree once, and holding every finding at
  // once is what lets it see that two of them are the same gap.
  const triaged = await pipeline(
    [...groupBy(findings).entries()],

    ([owner, items]) =>
      agent(
        `You are the **adversary** for the \`${owner}\` module. Reviewers want to add or change ${items.length} test(s). Your job is to stop the ones that are not worth having.

A bad test is not free. It runs forever, it is maintained forever, and it fails for reasons unrelated to the bug it was meant to catch. A suite full of tests nobody trusts is worse than a smaller suite that is believed.

## The findings

${renderFindings(items)}

## Rule on every one — and look across them

You hold all ${items.length} at once, which no other agent in this workflow does. Use that:

- **Rule on each** in \`verdicts\`. Every id gets exactly one verdict.
- **Fold duplicates** in \`duplicates\`. Two reviewers describing the same gap from different angles is common, and one test closes both. Nobody else can see this — the reviewers each saw one lens, and the authors will each write one finding. If you miss a duplicate here, the same test gets written twice.

## Challenge on exactly these five grounds, and no others

Read the actual test and the source it covers first. Name the ground in \`ground\`:

1. \`framework-test\` — it tests CAP CRUD/draft machinery or \`@readonly\`. The shared rules ban this outright, so this ground is decisive. **But check the exception:** annotation constraints (\`@assert.unique\`, \`@mandatory\`, \`@assert.range\`) are tested deliberately as contract documentation. That is not a framework test.
2. \`coverage-theatre\` — the test cannot fail for a real reason. It asserts a mock returned what the mock was told to return, or restates the implementation. It moves a number and protects nothing.
3. \`already-covered\` — an existing test already fails when this breaks. **Grep and name it.** "Probably covered somewhere" is not a challenge.
4. \`wrong-tier\` — an integration test for logic that is pure (belongs in unit), or a unit test for wiring only integration can prove. The fix here is usually to **move** it, not drop it — say so.
5. \`fixture-cost\` — the fixture apparatus is disproportionate to the risk retired. A new seed harness and three \`data/\` files to prove a getter returns a field.

## What is NOT yours to challenge

- **Whether the gap is real** — the reviewer's call.
- **Whether it is worth the effort** — Sandro's call.
- **Whether you would have written it differently** — irrelevant.

"This is minor" is not a challenge. Return \`challenged: false, ground: "none"\`.

## Default to not challenging

Nothing is written on this run. **Unchallenged findings go to Sandro as recommended; challenged ones go to him as contested, with your argument beside the reviewer's.** There is no rebuttal round, so state your case completely. That cuts both ways: do not rubber-stamp, but do not challenge what you cannot argue. Most findings are fine. A finding found by more than one reviewer is not proven, but it should raise your bar.

${gate}

${standards}`,
        { label: `adversary:${owner}`, phase: 'Triage', model: 'sonnet', agentType: 'quality-reviewer', schema: CHALLENGE_SCHEMA },
      ).then(challenge => ({ owner, items, challenge })),

    async ({ owner, items, challenge }) => {
      // Batching made silence dangerous. Per finding, a dead adversary cost one finding; per module
      // it would auto-write every finding nobody ruled on. Unreviewed goes to Sandro, never to disk.
      if (!challenge) return items.map(finding => ({ finding, verdict: 'contested', ground: 'none', adversary: '(adversary failed — nothing triaged this module)' }))

      const verdictOf = new Map((challenge.verdicts ?? []).map(verdict => [verdict.id, verdict]))

      // Only fold into a survivor. A→B and B→A would otherwise fold both and write neither.
      const foldedInto = new Map(
        (challenge.duplicates ?? [])
          .filter(dupe => dupe.id !== dupe.duplicateOf)
          .filter((dupe, _index, all) => !all.some(other => other.id === dupe.duplicateOf))
          .map(dupe => [dupe.id, dupe]),
      )

      const folded = items
        .filter(finding => foldedInto.has(finding.id))
        .map(finding => ({ finding, verdict: 'folded', adversary: foldedInto.get(finding.id).argument, duplicateOf: foldedInto.get(finding.id).duplicateOf }))

      const live = items.filter(finding => !foldedInto.has(finding.id))

      // An omitted id is not an endorsement. Consensus requires an actual verdict.
      const unruled = live
        .filter(finding => !verdictOf.has(finding.id))
        .map(finding => ({ finding, verdict: 'contested', ground: 'none', adversary: '(adversary returned no verdict on this finding)' }))

      const ruled = live.filter(finding => verdictOf.has(finding.id))
      const contestedItems = ruled
        .filter(finding => verdictOf.get(finding.id).challenged)
        .map(finding => ({ finding, verdict: 'contested', ground: verdictOf.get(finding.id).ground, adversary: verdictOf.get(finding.id).argument }))
      const unchallenged = ruled
        .filter(finding => !verdictOf.get(finding.id).challenged)
        .map(finding => ({ finding, verdict: 'consensus', adversary: verdictOf.get(finding.id).argument }))

      return [...unchallenged, ...contestedItems, ...folded, ...unruled]
    },
  )

  const settled = triaged.filter(Boolean).flat()
  const rank = { high: 0, medium: 1, low: 2 }
  const bySeverity = (left, right) => rank[left.finding.severity] - rank[right.finding.severity] || right.finding.foundBy - left.finding.foundBy

  const consensus = settled.filter(item => item.verdict === 'consensus').sort(bySeverity)
  const contested = settled.filter(item => item.verdict === 'contested').sort(bySeverity)
  const dropped = settled.filter(item => item.verdict === 'dropped')
  const folded = settled.filter(item => item.verdict === 'folded')

  log(`${consensus.length} consensus · ${contested.length} contested · ${dropped.length} dropped · ${folded.length} folded as duplicates.`)

  const report = {
    scope: label,
    gate: gateResult,
    counts: { proposed, deduped: duplicatesCollapsed, folded: folded.length, consensus: consensus.length, contested: contested.length, dropped: dropped.length, defects: defects.length },
    contested: contested.map(item => ({ ...item.finding, ground: item.ground, adversary: item.adversary })),
    defects,
    dropped: dropped.map(item => ({ file: item.finding.file, line: item.finding.line, summary: item.finding.summary, ground: item.ground, why: item.adversary })),
    folded: folded.map(item => ({ id: item.finding.id, duplicateOf: item.duplicateOf, summary: item.finding.summary, why: item.adversary })),
  }

  return { ...report, rules: moduleRules, consensus: consensus.map(item => ({ ...item.finding, adversary: item.adversary })) }
}

// A defect that reaches apply would be deferred by an author after a full read of the tree — refuse
// it here for free and hand it back.
const refusedDefects = (scope.items ?? []).filter(finding => finding.needsSourceChange)
const consensus = (scope.items ?? []).filter(finding => !finding.needsSourceChange).map(finding => ({ finding }))
if (!consensus.length) {
  return { scope: label, implemented: [], refusedDefects, verification: null, note: 'No writable items selected — nothing was written.' }
}
const report = { scope: label, gate: gateResult, refusedDefects, counts: { selected: consensus.length, refusedDefects: refusedDefects.length } }

phase('Implement')

const buckets = groupBy(consensus)

const implementPrompt = (owner, items) =>
  `You are writing tests for the \`${owner}\` module in the **test-quality** workflow — not the build workflow.

**Your usual rule does not apply here.** You normally write from a brief's business rules and FUTs, and refuse anything you cannot trace to a BR-nn or FUT-nnn. There is no brief on this run. **Each finding below IS your justification** — it was proposed by a reviewer, triaged by an adversary, and Sandro selected it. The argument is over. Write them.

If an item turns out to be wrong once you read the code, return it \`deferred\` with the reason — do not relitigate it, and do not write a test you do not believe in.

## Your write scope — a hard boundary

${owner.startsWith('ui5:')
    ? `You may write **only** under \`${moduleDir}/app/${owner.slice(4)}/webapp/test/**\` (or \`${moduleDir}/app/${owner.slice(4)}/test/**\` for an app with no \`webapp/\`), plus that suite's \`url\` entry in \`${moduleDir}/ui5-test-runner.json\` if you create a new testsuite — the gate never runs a suite that is not listed. Other authors are writing other trees **right now**; stay inside yours. Run \`cd "${moduleDir}" && ${ui5Command}\` once at the end.`
    : owner === 'shared'
      ? `You own \`${moduleDir}/test/shared/**\` and any test path the module authors could not claim. You are running **alone** — every module author has already finished, so nothing is racing you.`
      : `You may write **only** under:
- \`${moduleDir}/test/unit/${owner}/**\`
- \`${moduleDir}/test/integration/${owner}/**\`

Other authors are writing other modules **right now**. A write outside those two trees races them and corrupts a file neither of you can see the other editing. If an item needs \`${moduleDir}/test/shared/**\`, return it \`deferred\` — a later sequential stage owns that path.`
  }

**Never edit \`srv/\` or app source** (anything under \`app/\` outside a \`test/\` tree) — you have no mandate to, and this workflow exists to judge the tests, not change the code. If a test fails because **the source is wrong**, that is the most valuable thing this run can produce: return it \`sourceBug\` with the failure quoted, and leave both the test and the source alone. Greening your own test by editing the code under test destroys the only signal it was worth writing.

## The items

${items.map(item => item.finding).map(finding => `### ${finding.id} — ${finding.file}:${finding.line} (${finding.category})\n\n**Gap:** ${finding.summary}\n\n**Why it matters:** ${finding.argument}\n\n**Write this:** ${finding.fix}`).join('\n\n')}

${gate}

${standards}

## Before you write

**Read a neighbouring spec and its \`data/\` file first** — the exemplar the module rules name, or the spec you are extending. The house pattern is named imports from \`data/\`, zero inline literals, and a one-line why-JSDoc over every \`it\`. Match the files you are extending, not this description of them.

Prefer extending over creating: a new constant beside the existing ones beats a new file; a new \`it\` in the right \`describe\` beats a new spec. **Reuse the canonical constant when one exists** — re-declaring it is itself a \`lint:test-data\` violation.

## Batch your verification — do not run the suite between findings

Write **all** the tests first, then run the suite **once** at the end to confirm they compile, pass, and lint clean. **Do not re-run after each finding** — a full run per finding is the single most expensive habit here, and it buys nothing a final run does not. Reserve a re-run for a specific test your one check flagged. A dedicated **Verify phase runs the whole gate again after you**, independently — so you do not need to prove green exhaustively; you need to write correct tests and sanity-check them once. For a sourceBug, confirm the test fails for the reason you claim, then stop — it is *meant* to stay red.

Report each item as \`implemented\`, \`deferred\`, or \`sourceBug\`. **Deferred is respectable.** Do not invent a passing test to close a row — a test that cannot fail is worse than the gap it replaced, and it will outlive both of us in the suite.`

log(`Implementing ${consensus.length} selected items across ${buckets.size} bucket(s): ${[...buckets.keys()].join(', ')}.`)

const moduleBuckets = [...buckets.entries()].filter(([owner]) => owner !== 'shared')

// Barrier: the shared bucket owns paths a module author might otherwise collide with, so it must
// not start until every module author has put its tools down.
const authorFor = owner => (owner.startsWith('ui5:') ? 'ui5-test-author' : 'test-author')
const moduleResults = await parallel(
  moduleBuckets.map(([owner, items]) => () => agent(implementPrompt(owner, items), { label: `author:${owner}`, phase: 'Implement', agentType: authorFor(owner), schema: IMPLEMENT_SCHEMA })),
)

const sharedItems = buckets.get('shared')
const sharedResult = sharedItems ? await agent(implementPrompt('shared', sharedItems), { label: 'author:shared', phase: 'Implement', agentType: 'test-author', schema: IMPLEMENT_SCHEMA }) : null

const implemented = [...moduleResults, sharedResult].filter(Boolean).flatMap(result => result.results ?? [])
const wrote = implemented.filter(item => item.status === 'implemented')
const deferred = implemented.filter(item => item.status === 'deferred')
const authorSourceBugs = implemented.filter(item => item.status === 'sourceBug')
log(`${wrote.length} written · ${deferred.length} deferred · ${authorSourceBugs.length} source bug(s) found. Verifying.`)

phase('Verify')

// Verify only what changed. A module author touches one tree, so its writes can only break its own
// tests — scope the confirm run to the buckets that were written. The shared bucket is the
// exception: it edits cross-module fixtures, so any shared write forces a full run.
const writtenBuckets = [...buckets.keys()]
const verifyTestCommand = writtenBuckets.includes('shared') ? jestCommandFor(ALL_MODULES) : jestCommandFor(writtenBuckets)
const verifyUi5 = writtenBuckets.some(owner => owner.startsWith('ui5:'))

const verifyPrompt = `Run the checks for \`${moduleDir}\` after new tests were just written into it.

\`\`\`
cd "${moduleDir}" && npx tsc --noEmit
cd "${moduleDir}" && npm run lint
${verifyTestCommand ? `cd "${moduleDir}" && ${verifyTestCommand}\n` : ''}${verifyUi5 ? `cd "${moduleDir}" && ${ui5Command}\n` : ''}\`\`\`

Run every one even if an early one fails. Report the Jest coverage table verbatim in \`coverageTable\` as before${verifyUi5 ? `, and the UI5 leg's table plus its threshold lines in \`ui5CoverageTable\` (its failures as \`check: "test-ui5"\`)` : ' (set `ui5CoverageTable`/`ui5Overall` to empty strings)'}${verifyTestCommand ? '' : '; no Jest command runs, so set `coverageTable`/`overall` to empty strings'}. No hashing on this run.

**\`tsc --noEmit\` is the only authority on type errors** — ${!verifyTestCommand || verifyTestCommand === 'npx jest --coverage' ? 'report them from its output.' : "the scoped ts-jest run's per-file type diagnostics can disagree with a full compile, so take type/`mechanical` failures from `tsc`, not from jest's printed TS lines."} A pre-existing \`tsc\` error in a file no author touched is not this run's doing — check it against the baseline below before calling it a new failure.

Classify each failure: \`mechanical\` (a lint/ESLint/tsc rule — the message says the fix), \`logic\` (a failing Jest assertion), \`coverage\` (threshold not met). Put the **raw output** in \`detail\`. Do not diagnose and do not suggest fixes — the agent reading this needs the real text.`

// A UI5 coverage shortfall the baseline already had (FP D-333: red until the backfill lands) is not
// this run's doing. It must not send repair chasing a whole-module backfill, nor mark a clean run red.
const baselineUi5Coverage = (gateResult?.failures ?? []).some(failure => failure.check === 'test-ui5' && failure.kind === 'coverage')
const newFailuresOf = result => (result?.failures ?? []).filter(failure => !(baselineUi5Coverage && failure.check === 'test-ui5' && failure.kind === 'coverage'))

const postGate = await agent(verifyPrompt, { label: 'verify:gate', phase: 'Verify', model: 'haiku', effort: 'low', agentType: 'gate-runner', schema: GATE_SCHEMA })

let repair = null
let finalGate = postGate

// Red only from sourceBug tests left failing on purpose means nothing to repair. Every failure
// must be a `logic` failure in a file a sourceBug item touched; anything else still goes to repair.
const sourceBugFiles = authorSourceBugs.flatMap(item => item.filesTouched ?? []).map(path => path.split(/[/\\]/).pop()).filter(Boolean)
const postNew = newFailuresOf(postGate)
const onlyKnownRed =
  Boolean(postGate) &&
  !postGate.passed &&
  sourceBugFiles.length > 0 &&
  postNew.length > 0 &&
  postNew.every(failure => failure.kind === 'logic' && sourceBugFiles.some(name => failure.detail.includes(name)))
if (onlyKnownRed) log('Only the planted sourceBug tests are red — skipping repair and confirm.')

// The gate reports and the author repairs — never the same agent. An agent that grades its own
// repair work has every incentive to call a red tree green, and Sandro merges on that word.
if (postGate && !postGate.passed && postNew.length > 0 && !onlyKnownRed) {
  repair = await agent(
    `New tests were just written into \`${moduleDir}\` and the suite is not clean. Repair it.

## What the gate found

${postNew.map(failure => `- **${failure.check}** (${failure.kind}): ${failure.detail}`).join('\n')}
${baselineUi5Coverage ? '\nThe UI5 coverage rows were already short before this run; that shortfall is not yours and is left out above. Do not chase it.\n' : ''}
## What was just written

${wrote.map(item => `- ${item.id}: ${item.what}\n  ${(item.filesTouched ?? []).join(', ')}`).join('\n') || '(nothing reported — check `git status`)'}

## Fix within these limits

**\`mechanical\` failures are yours.** Expect them: freshly written tests trip \`lint:test-data\` (an inline literal, a missing why-JSDoc) more often than not. Move the literal into the module's \`data/\` folder as a named UPPER_SNAKE constant; add the one-line JSDoc stating the rule it protects; move CQL into a \`support/\` helper.

**\`logic\` failures need a decision before you touch anything:**
- The **test is wrong** — it asserts the wrong thing, or the fixture is off. Fix the test.
- The **source is wrong** — the test correctly caught a real bug. **Do not fix the source. Do not weaken the test to make it pass.** Report it in \`sourceBugs\` with the failure quoted. That test is the most valuable thing this entire workflow produced, and deleting it to get a green run is the worst available outcome here.

**Never touch a pre-existing failure.** Compare against the baseline below — if a test was already failing before this run, it is not yours. Say so in \`unfixed\`.

**Never edit \`srv/\` or app source.** A UI5 test file under \`app/**/test/\` is yours to repair like any other test.

## The baseline, from before any tests were written

${gateResult ? (gateResult.passed ? 'The suite was clean before this run — every failure above is new and is yours.' : `The suite was ALREADY not clean:\n\n${gateResult.failures.map(failure => `- **${failure.check}** (${failure.kind}): ${failure.detail}`).join('\n')}`) : '(no baseline — the pre-run gate failed. Be conservative about claiming a failure is new.)'}

${standards}`,
    { label: 'verify:repair', phase: 'Verify', agentType: postNew.every(failure => failure.check === 'test-ui5') ? 'ui5-test-author' : 'test-author', schema: REPAIR_SCHEMA },
  )

  finalGate = await agent(verifyPrompt, { label: 'verify:confirm', phase: 'Verify', model: 'haiku', effort: 'low', agentType: 'gate-runner', schema: GATE_SCHEMA })
}

const sourceBugs = [...authorSourceBugs.map(item => `${item.id} — ${item.what}`), ...(repair?.sourceBugs ?? [])]

// A null gate is UNVERIFIED, not "failed": the gate can die, and passed:false hid that nothing
// checked the tree. A run that plants a sourceBug test is supposed to end red, so that red is kept
// apart from a real repair failure.
const verdictOf = () => {
  if (!finalGate) return 'unverified'
  const failures = newFailuresOf(finalGate)
  if (finalGate.passed || !failures.length) return 'clean'
  // mechanical/coverage failures are never expected: the author's tests must lint-clean and must not
  // drop coverage. Only a `logic` failure can be a planted sourceBug left deliberately red.
  const allLogic = failures.length > 0 && failures.every(failure => failure.kind === 'logic')
  return sourceBugs.length && allLogic ? 'red-known' : 'red-unexpected'
}

const status = verdictOf()

return {
  ...report,
  consensus: consensus.map(item => ({ ...item.finding, adversary: item.adversary })),
  implemented,
  buckets: [...buckets.keys()],
  sourceBugs,
  verification: {
    status, // clean | red-known (only sourceBugs remain) | red-unexpected | unverified (gate never ran)
    passed: status === 'clean',
    ranRepair: repair !== null,
    failures: finalGate?.failures ?? [],
    repaired: repair?.fixes ?? [],
    unfixed: repair?.unfixed ?? [],
    coverage: finalGate?.overall ?? null,
  },
  counts: { ...report.counts, written: wrote.length, deferred: deferred.length, sourceBugs: sourceBugs.length },
}
