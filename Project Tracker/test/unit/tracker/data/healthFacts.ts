import {
  DAY_MS,
  DEFECT_STATUS,
  SEVERITY,
} from "../../../shared/data/workspaceHeader.js";
import type {
  HealthActivityFact,
  HealthDefectFact,
  HealthFacts,
  HealthTaskFact,
  HealthTestRunFact,
} from "../../../../srv/modules/tracker/types.js";

/** The stage status codes a chain carries. */
export const TASK_STATUS = {
  NOT_STARTED: "notStarted",
  IN_PROGRESS: "inProgress",
  COMPLETE: "complete",
} as const;

/** The step kind codes a chain carries. */
export const STEP_KIND = {
  REQUIRED: "Required",
  CONDITIONAL: "Conditional",
  RECOMMENDED: "Recommended",
} as const;

/** The stage codes the facts use, one per kind. */
export const STAGE_CODE = {
  BUILD: "sprint-build",
  UX_TEST: "ux-test",
  DOCUMENTATION: "documentation",
} as const;

/** The workspace the facts belong to. */
export const HEALTH_SLUG = "financial-planner";

/** The instant every evaluation is judged at: years from the wall clock, so an engine reading the wall clock misjudges every stall. */
export const HEALTH_NOW = new Date("2031-03-14T12:00:00.000Z");

/** The two sprints: the earlier one is listed first and keyed lower, so neither order fakes position-descending. */
export const SPRINT = {
  EARLY: {
    ID: "a1000000-0000-4000-8000-000000000001",
    name: "W1-S3 — Transaction Processing",
    position: 10,
  },
  LATE: {
    ID: "a1000000-0000-4000-8000-000000000002",
    name: "W1-S4 — Points Valuation",
    position: 20,
  },
} as const;

/** The stories. ALPHA is listed and keyed before BETA, but BETA's storyId sorts first. */
export const STORY = {
  ALPHA: {
    ID: "b2000000-0000-4000-8000-000000000001",
    storyId: "FRM-001",
    initiative_ID: SPRINT.EARLY.ID,
  },
  BETA: {
    ID: "b2000000-0000-4000-8000-000000000002",
    storyId: "ENH-001",
    initiative_ID: SPRINT.EARLY.ID,
  },
  GAMMA: {
    ID: "b2000000-0000-4000-8000-000000000003",
    storyId: "ENH-020",
    initiative_ID: SPRINT.LATE.ID,
  },
} as const;

/** Each story's stage identifiers, one per kind. */
export const TASK_ID = {
  ALPHA_BUILD: "c3000000-0000-4000-8000-000000000001",
  ALPHA_UX: "c3000000-0000-4000-8000-000000000002",
  ALPHA_DOCS: "c3000000-0000-4000-8000-000000000003",
  BETA_BUILD: "c3000000-0000-4000-8000-000000000004",
  GAMMA_BUILD: "c3000000-0000-4000-8000-000000000005",
} as const;

/** Defect identifiers, numbered so "then by ID" has one right answer. */
export const DEFECT_ID = {
  FIRST: "d4000000-0000-4000-8000-000000000001",
  SECOND: "d4000000-0000-4000-8000-000000000002",
  THIRD: "d4000000-0000-4000-8000-000000000003",
  FOURTH: "d4000000-0000-4000-8000-000000000004",
  FIFTH: "d4000000-0000-4000-8000-000000000005",
} as const;

/** TestRun identifiers: the gate run, and a re-run of the same stage. */
export const RUN_ID = {
  GATE: "e5000000-0000-4000-8000-000000000001",
  RERUN: "e5000000-0000-4000-8000-000000000002",
} as const;

/** Defect titles, which a reason line must carry so the walk ends at a recognisable row. */
export const DEFECT_TITLE = {
  SPLIT_CATEGORY: "Split rows lose their category",
  DOUBLE_COUNT: "Valuation engine double-counts transferred points",
  FILTER_DEFAULT: "List opens with no default filter",
  HEADER_TITLE: "Object-page header title is the raw description",
} as const;

/** Run failure counts and coverage figures. */
export const RUN_FIGURES = {
  FAILING: { failed: 3, linesPct: 92.4, branchesPct: 84.1 },
  POOR_COVERAGE: { failed: 0, linesPct: 41.0, branchesPct: 33.5 },
  PASSING: { failed: 0, linesPct: 93.0, branchesPct: 85.2 },
} as const;

/** How old an activity is, in days, around the seven-day threshold. */
export const ACTIVITY_AGE_DAYS = {
  FRESH: 2,
  JUST_UNDER_THRESHOLD: 7 - 1 / 24,
  AT_THRESHOLD: 7,
  STALLED: 8,
  LONG_STALLED: 10,
} as const;

/**
 * Builds a stage fact.
 * @param identifier The stage's identifier.
 * @param milestoneId The story it belongs to.
 * @param stepCode The stage code.
 * @param stepKind The kind frozen onto it.
 * @param statusCode Its status.
 * @returns The stage fact.
 */
export const buildTask = (
  identifier: string,
  milestoneId: string,
  stepCode: string,
  stepKind: string,
  statusCode: string = TASK_STATUS.NOT_STARTED,
): HealthTaskFact => ({
  ID: identifier,
  milestone_ID: milestoneId,
  step_code: stepCode,
  status_code: statusCode,
  stepKind,
});

/**
 * Builds a defect linked to a story.
 * @param identifier The defect's identifier.
 * @param milestoneId The story it is logged against.
 * @param severity Its severity.
 * @param title Its title.
 * @param status Open or Closed.
 * @returns The defect fact.
 */
export const buildStoryDefect = (
  identifier: string,
  milestoneId: string,
  severity: string,
  title: string,
  status: string = DEFECT_STATUS.OPEN,
): HealthDefectFact => ({
  ID: identifier,
  title,
  severity_code: severity,
  status_code: status,
  milestone_ID: milestoneId,
  initiative_ID: null,
});

/**
 * Builds a defect linked to a sprint.
 * @param identifier The defect's identifier.
 * @param initiativeId The sprint it is logged against.
 * @param severity Its severity.
 * @param title Its title.
 * @returns The defect fact.
 */
export const buildSprintDefect = (
  identifier: string,
  initiativeId: string,
  severity: string,
  title: string,
): HealthDefectFact => ({
  ID: identifier,
  title,
  severity_code: severity,
  status_code: DEFECT_STATUS.OPEN,
  milestone_ID: null,
  initiative_ID: initiativeId,
});

/**
 * Builds a test run.
 * @param taskId The stage it is linked to, or null for a bare run.
 * @param figures Its failures and coverage.
 * @param figures.failed How many tests failed.
 * @param figures.linesPct Line coverage.
 * @param figures.branchesPct Branch coverage.
 * @param identifier The run's identifier.
 * @returns The run fact.
 */
export const buildRun = (
  taskId: string | null,
  figures: { failed: number; linesPct: number; branchesPct: number },
  identifier: string = RUN_ID.GATE,
): HealthTestRunFact => ({ ID: identifier, task_ID: taskId, ...figures });

/**
 * Builds an activity against one stage of a story, a number of days before now.
 * @param storyId The story's bare identifier.
 * @param stepCode The stage code.
 * @param daysAgo How long before HEALTH_NOW it occurred.
 * @returns The activity fact.
 */
export const buildStageActivity = (
  storyId: string,
  stepCode: string,
  daysAgo: number,
): HealthActivityFact => ({
  target: `${HEALTH_SLUG}/${storyId}#${stepCode}`,
  occurredAt: new Date(HEALTH_NOW.getTime() - daysAgo * DAY_MS).toISOString(),
});

/**
 * Builds the quiet workspace — two sprints, three stories, nothing adverse —
 * with any register or chain replaced.
 * @param changes The parts of the world a spec sets.
 * @returns A fresh copy of the facts.
 */
export const buildHealthFacts = (
  changes: Partial<HealthFacts> = {},
): HealthFacts => ({
  slug: HEALTH_SLUG,
  initiatives: [{ ...SPRINT.EARLY }, { ...SPRINT.LATE }],
  milestones: [{ ...STORY.ALPHA }, { ...STORY.BETA }, { ...STORY.GAMMA }],
  tasks: [
    buildTask(
      TASK_ID.ALPHA_BUILD,
      STORY.ALPHA.ID,
      STAGE_CODE.BUILD,
      STEP_KIND.REQUIRED,
    ),
    buildTask(
      TASK_ID.ALPHA_UX,
      STORY.ALPHA.ID,
      STAGE_CODE.UX_TEST,
      STEP_KIND.CONDITIONAL,
    ),
    buildTask(
      TASK_ID.ALPHA_DOCS,
      STORY.ALPHA.ID,
      STAGE_CODE.DOCUMENTATION,
      STEP_KIND.RECOMMENDED,
    ),
    buildTask(
      TASK_ID.BETA_BUILD,
      STORY.BETA.ID,
      STAGE_CODE.BUILD,
      STEP_KIND.REQUIRED,
    ),
    buildTask(
      TASK_ID.GAMMA_BUILD,
      STORY.GAMMA.ID,
      STAGE_CODE.BUILD,
      STEP_KIND.REQUIRED,
    ),
  ],
  defects: [],
  testRuns: [],
  activities: [],
  ...changes,
});

/**
 * Builds story ALPHA's chain with each stage at the status given.
 * @param build The Required stage's status.
 * @param uxTest The Conditional stage's status.
 * @param docs The Recommended stage's status.
 * @param betaBuild The status of BETA's one stage.
 * @returns ALPHA's three stages, BETA's at the status given, and GAMMA's untouched.
 */
export const buildAlphaChain = (
  build: string,
  uxTest: string,
  docs: string,
  betaBuild: string = TASK_STATUS.NOT_STARTED,
): HealthTaskFact[] => [
  buildTask(
    TASK_ID.ALPHA_BUILD,
    STORY.ALPHA.ID,
    STAGE_CODE.BUILD,
    STEP_KIND.REQUIRED,
    build,
  ),
  buildTask(
    TASK_ID.ALPHA_UX,
    STORY.ALPHA.ID,
    STAGE_CODE.UX_TEST,
    STEP_KIND.CONDITIONAL,
    uxTest,
  ),
  buildTask(
    TASK_ID.ALPHA_DOCS,
    STORY.ALPHA.ID,
    STAGE_CODE.DOCUMENTATION,
    STEP_KIND.RECOMMENDED,
    docs,
  ),
  buildTask(
    TASK_ID.BETA_BUILD,
    STORY.BETA.ID,
    STAGE_CODE.BUILD,
    STEP_KIND.REQUIRED,
    betaBuild,
  ),
  buildTask(
    TASK_ID.GAMMA_BUILD,
    STORY.GAMMA.ID,
    STAGE_CODE.BUILD,
    STEP_KIND.REQUIRED,
  ),
];

/** Each story as a reason line names it. */
export const STORY_REFERENCE_OF = {
  ALPHA: `${HEALTH_SLUG}/${STORY.ALPHA.storyId}`,
  BETA: `${HEALTH_SLUG}/${STORY.BETA.storyId}`,
  GAMMA: `${HEALTH_SLUG}/${STORY.GAMMA.storyId}`,
} as const;

/** ALPHA building, touched two days ago, with a failing run against its build stage. */
export const LIVE_FAILING_RUN_WORLD = buildHealthFacts({
  tasks: buildAlphaChain(
    TASK_STATUS.IN_PROGRESS,
    TASK_STATUS.NOT_STARTED,
    TASK_STATUS.NOT_STARTED,
  ),
  testRuns: [buildRun(TASK_ID.ALPHA_BUILD, RUN_FIGURES.FAILING)],
  activities: [
    buildStageActivity(
      STORY.ALPHA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.FRESH,
    ),
  ],
});

/** ALPHA and BETA both building, each with an old and a fresh event, listed in opposite orders. */
export const OUT_OF_ORDER_ACTIVITY_WORLD = buildHealthFacts({
  tasks: buildAlphaChain(
    TASK_STATUS.IN_PROGRESS,
    TASK_STATUS.NOT_STARTED,
    TASK_STATUS.NOT_STARTED,
    TASK_STATUS.IN_PROGRESS,
  ),
  activities: [
    buildStageActivity(
      STORY.ALPHA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.FRESH,
    ),
    buildStageActivity(
      STORY.ALPHA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.LONG_STALLED,
    ),
    buildStageActivity(
      STORY.BETA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.LONG_STALLED,
    ),
    buildStageActivity(
      STORY.BETA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.FRESH,
    ),
  ],
});

/** ALPHA's build quiet for eight days, while its own docs stage and BETA's build were touched recently. */
export const ACTIVITY_ELSEWHERE_WORLD = buildHealthFacts({
  tasks: buildAlphaChain(
    TASK_STATUS.IN_PROGRESS,
    TASK_STATUS.NOT_STARTED,
    TASK_STATUS.NOT_STARTED,
  ),
  activities: [
    buildStageActivity(
      STORY.ALPHA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.STALLED,
    ),
    buildStageActivity(
      STORY.ALPHA.storyId,
      STAGE_CODE.DOCUMENTATION,
      ACTIVITY_AGE_DAYS.FRESH,
    ),
    buildStageActivity(
      STORY.BETA.storyId,
      STAGE_CODE.BUILD,
      ACTIVITY_AGE_DAYS.FRESH,
    ),
  ],
});

/** Four Open defects on ALPHA, listed neither by severity nor by identifier. */
export const MIXED_SEVERITY_WORLD = buildHealthFacts({
  defects: [
    buildStoryDefect(
      DEFECT_ID.FOURTH,
      STORY.ALPHA.ID,
      SEVERITY.HIGH,
      DEFECT_TITLE.HEADER_TITLE,
    ),
    buildStoryDefect(
      DEFECT_ID.SECOND,
      STORY.ALPHA.ID,
      SEVERITY.CRITICAL,
      DEFECT_TITLE.DOUBLE_COUNT,
    ),
    buildStoryDefect(
      DEFECT_ID.THIRD,
      STORY.ALPHA.ID,
      SEVERITY.HIGH,
      DEFECT_TITLE.SPLIT_CATEGORY,
    ),
    buildStoryDefect(
      DEFECT_ID.FIRST,
      STORY.ALPHA.ID,
      SEVERITY.MEDIUM,
      DEFECT_TITLE.FILTER_DEFAULT,
    ),
  ],
});

/** Every input kind in play at once: a Critical defect and a live failing run on ALPHA. */
export const EVERY_SIGNAL_WORLD = buildHealthFacts({
  defects: [
    buildStoryDefect(
      DEFECT_ID.FIRST,
      STORY.ALPHA.ID,
      SEVERITY.CRITICAL,
      DEFECT_TITLE.DOUBLE_COUNT,
    ),
  ],
  tasks: buildAlphaChain(
    TASK_STATUS.COMPLETE,
    TASK_STATUS.NOT_STARTED,
    TASK_STATUS.NOT_STARTED,
  ),
  testRuns: [buildRun(TASK_ID.ALPHA_BUILD, RUN_FIGURES.FAILING)],
});

/**
 * ALPHA building and touched recently, with two runs on its build stage listed
 * newest first, as the store reads them.
 * @param newest The figures of the most recent run.
 * @param older The figures of the run before it.
 * @returns The facts.
 */
export const buildRerunWorld = (
  newest: { failed: number; linesPct: number; branchesPct: number },
  older: { failed: number; linesPct: number; branchesPct: number },
): HealthFacts =>
  buildHealthFacts({
    tasks: buildAlphaChain(
      TASK_STATUS.IN_PROGRESS,
      TASK_STATUS.NOT_STARTED,
      TASK_STATUS.NOT_STARTED,
    ),
    testRuns: [
      buildRun(TASK_ID.ALPHA_BUILD, newest, RUN_ID.RERUN),
      buildRun(TASK_ID.ALPHA_BUILD, older, RUN_ID.GATE),
    ],
    activities: [
      buildStageActivity(
        STORY.ALPHA.storyId,
        STAGE_CODE.BUILD,
        ACTIVITY_AGE_DAYS.FRESH,
      ),
    ],
  });

/** A Medium defect on both sprints and all three stories: five summary clauses, more than one line can hold. */
export const OVERFLOWING_SUMMARY_WORLD = buildHealthFacts({
  defects: [
    buildSprintDefect(
      DEFECT_ID.FIRST,
      SPRINT.EARLY.ID,
      SEVERITY.MEDIUM,
      DEFECT_TITLE.FILTER_DEFAULT,
    ),
    buildSprintDefect(
      DEFECT_ID.SECOND,
      SPRINT.LATE.ID,
      SEVERITY.MEDIUM,
      DEFECT_TITLE.FILTER_DEFAULT,
    ),
    buildStoryDefect(
      DEFECT_ID.THIRD,
      STORY.ALPHA.ID,
      SEVERITY.MEDIUM,
      DEFECT_TITLE.SPLIT_CATEGORY,
    ),
    buildStoryDefect(
      DEFECT_ID.FOURTH,
      STORY.BETA.ID,
      SEVERITY.MEDIUM,
      DEFECT_TITLE.HEADER_TITLE,
    ),
    buildStoryDefect(
      DEFECT_ID.FIFTH,
      STORY.GAMMA.ID,
      SEVERITY.MEDIUM,
      DEFECT_TITLE.DOUBLE_COUNT,
    ),
  ],
});
