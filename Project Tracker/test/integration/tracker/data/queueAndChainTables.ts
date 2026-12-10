import { EXPECTED_MILESTONES } from "../../migration/data/financialPlannerSnapshot.js";

import { STAGE, STEP } from "./chainStates.js";
import { CRITICALITY, CRITICALITY_BY_CODE } from "./projectViewMacros.js";
import { RECENT_FIVE } from "./projectViewSections.js";

/** The service entities the queue and chain tables read, unqualified. */
export const TABLE_ENTITY = {
  QUEUE: "TaskQueueItems",
  COMPLETIONS: "CompletedTaskItems",
  MILESTONES: "Milestones",
  TASKS: "Tasks",
  SUBTASKS: "Subtasks",
  PROJECT_VIEW: "ProjectView",
} as const;

/** The fixed entities the queue and chain tables read; the Stories target is resolved at run time. */
export const QUEUE_AND_CHAIN_ENTITIES = [
  TABLE_ENTITY.QUEUE,
  TABLE_ENTITY.COMPLETIONS,
  TABLE_ENTITY.TASKS,
  TABLE_ENTITY.SUBTASKS,
] as const;

/** The navigation the Stories table reads off the view row. */
export const STORIES_NAV = "stories";

/** The service paths the chain tables read from. */
export const CHAIN_PATH = {
  MILESTONES: "/service/trackerSvcs/Milestones",
  TASKS: "/service/trackerSvcs/Tasks",
  PROJECT_VIEW: "/service/trackerSvcs/ProjectView",
} as const;

/** Each table's declared columns, in the order its LineItem lists them. */
export const TABLE_COLUMNS = {
  QUEUE: ["story", "stepName", "kindCode", "statusCode", "driver", "blockerStepCode"],
  COMPLETIONS: ["story", "stepName", "completedAt", "completedBy"],
  STORIES: ["story", "description", "fricewType_code", "sprintName", "status"],
} as const;

/**
 * The Tasks and Subtasks tables carry step name, description and driver off
 * the step, whose path is the builder's to choose; their own columns are fixed.
 */
export const CHAIN_TABLE_SHAPE = {
  TASKS: {
    count: 8,
    owned: ["position", "kind_code", "status_code", "startedAt", "completedAt"],
  },
  SUBTASKS: { count: 4, owned: ["position", "status_code"] },
} as const;

/** The criticality path each status or kind column colours itself from. */
export const COLUMN_CRITICALITY = {
  QUEUE: { kindCode: "kindCriticality", statusCode: "statusCriticality" },
  TASKS: { kind_code: "kindCriticality", status_code: "statusCriticality" },
  SUBTASKS: { status_code: "statusCriticality" },
  STORIES: { status: "statusCriticality" },
} as const;

/** The criticality columns a reader must never see as a table column. */
export const CRITICALITY_COLUMNS = {
  QUEUE: ["statusCriticality", "kindCriticality"],
  TASKS: ["statusCriticality", "kindCriticality"],
  SUBTASKS: ["statusCriticality"],
  MILESTONES: ["statusCriticality"],
} as const;

/** The display text each persisted code column reads from its code list. */
export const CODE_TEXT = {
  TASKS: { kind_code: "kind/name", status_code: "status/name" },
  SUBTASKS: { status_code: "status/name" },
} as const;

/** What the chain header's form shows, in order, and nothing derived. */
export const CHAIN_HEADER_FIELDS = [
  "story",
  "fricewType_code",
  "description",
  "shipsUi",
  "taskCount",
] as const;

/** A user sort on a visible queue column, as a column header click sends it. */
export const QUEUE_USER_SORT = [{ property: "stepName", descending: false }] as const;

const [
  BACKLOG_FUNCTIONAL_TEST,
  PLANNED_TEST_QUALITY,
  BACKLOG_TEST_QUALITY,
  PLANNED_CODE_QUALITY,
  BACKLOG_CODE_QUALITY,
] = RECENT_FIVE;

/** Sorts a reader can pick on the recently completed table's sortable columns. */
export const COMPLETION_USER_SORT = {
  OLDEST_FIRST: [{ property: "completedAt", descending: false }],
  NEWEST_FIRST: [{ property: "completedAt", descending: true }],
  STEP_NAME_ASC: [{ property: "stepName", descending: false }],
  STEP_NAME_DESC: [{ property: "stepName", descending: true }],
  STORY_ASC: [
    { property: "story", descending: false },
    { property: "stepName", descending: false },
  ],
  STORY_DESC: [
    { property: "story", descending: true },
    { property: "stepName", descending: true },
  ],
} as const;

/**
 * The five newest of the seven spread completions under each sort: the cut is
 * always by recency, so the two oldest never appear, whatever the order.
 */
export const RECENT_FIVE_UNDER_SORT = {
  OLDEST_FIRST: [
    BACKLOG_CODE_QUALITY,
    PLANNED_CODE_QUALITY,
    BACKLOG_TEST_QUALITY,
    PLANNED_TEST_QUALITY,
    BACKLOG_FUNCTIONAL_TEST,
  ],
  NEWEST_FIRST: RECENT_FIVE,
  STORY_ASC: [
    BACKLOG_CODE_QUALITY,
    BACKLOG_FUNCTIONAL_TEST,
    BACKLOG_TEST_QUALITY,
    PLANNED_CODE_QUALITY,
    PLANNED_TEST_QUALITY,
  ],
  STORY_DESC: [
    PLANNED_TEST_QUALITY,
    PLANNED_CODE_QUALITY,
    BACKLOG_TEST_QUALITY,
    BACKLOG_FUNCTIONAL_TEST,
    BACKLOG_CODE_QUALITY,
  ],
} as const;

/** The five newest by step name, which ties two stages each; only their codes' order is fixed. */
export const RECENT_FIVE_STEPS_BY_NAME = {
  ASC: [
    STAGE.CODE_QUALITY,
    STAGE.CODE_QUALITY,
    STAGE.FUNCTIONAL_TEST,
    STAGE.TEST_QUALITY,
    STAGE.TEST_QUALITY,
  ],
  DESC: [
    STAGE.TEST_QUALITY,
    STAGE.TEST_QUALITY,
    STAGE.FUNCTIONAL_TEST,
    STAGE.CODE_QUALITY,
    STAGE.CODE_QUALITY,
  ],
} as const;

/** The open stages once the build closed and code quality runs, in chain order. */
export const QUEUE_IN_CHAIN_ORDER = [
  STAGE.CODE_QUALITY,
  STAGE.TEST_QUALITY,
  STAGE.FUNCTIONAL_TEST,
  STAGE.HUMAN_REVIEW,
  STAGE.DOCUMENTATION,
  STAGE.PM_UPDATE,
  STAGE.COMMIT,
] as const;

/** The same stages by step name, A to Z, which is not their chain order. */
export const QUEUE_BY_STEP_NAME = [
  STAGE.CODE_QUALITY,
  STAGE.COMMIT,
  STAGE.DOCUMENTATION,
  STAGE.FUNCTIONAL_TEST,
  STAGE.HUMAN_REVIEW,
  STAGE.PM_UPDATE,
  STAGE.TEST_QUALITY,
] as const;

const NEUTRAL_STAGE = {
  statusCriticality: CRITICALITY.NONE,
  kindCriticality: CRITICALITY.NONE,
} as const;

/** The open stages' colours: running is Information, Recommended is Information, the rest None. */
export const QUEUE_CRITICALITY = {
  [STAGE.CODE_QUALITY]: {
    statusCriticality: CRITICALITY_BY_CODE.TASK_STATUS.inProgress,
    kindCriticality: CRITICALITY_BY_CODE.STEP_KIND.Required,
  },
  [STAGE.TEST_QUALITY]: NEUTRAL_STAGE,
  [STAGE.FUNCTIONAL_TEST]: NEUTRAL_STAGE,
  [STAGE.HUMAN_REVIEW]: NEUTRAL_STAGE,
  [STAGE.DOCUMENTATION]: {
    statusCriticality: CRITICALITY_BY_CODE.TASK_STATUS.notStarted,
    kindCriticality: CRITICALITY_BY_CODE.STEP_KIND.Recommended,
  },
  [STAGE.PM_UPDATE]: NEUTRAL_STAGE,
  [STAGE.COMMIT]: NEUTRAL_STAGE,
} as const;

/** Every stage of the chain, the closed build among them, coloured. */
export const TASK_CRITICALITY = {
  [STAGE.BUILD]: {
    statusCriticality: CRITICALITY_BY_CODE.TASK_STATUS.complete,
    kindCriticality: CRITICALITY_BY_CODE.STEP_KIND.Required,
  },
  ...QUEUE_CRITICALITY,
} as const;

/** When the two closed workflow steps closed. */
export const CLOSED_STEP_TIMES = {
  [STEP.BRIEF]: "2026-08-10T08:00:00Z",
  [STEP.RED]: "2026-08-10T08:30:00Z",
} as const;

/** The build's workflow steps with two closed: Complete is Success, Not Started None. */
export const SUBTASK_CRITICALITY = {
  [STEP.BRIEF]: { statusCriticality: CRITICALITY_BY_CODE.SUBTASK_STATUS.complete },
  [STEP.RED]: { statusCriticality: CRITICALITY_BY_CODE.SUBTASK_STATUS.complete },
  [STEP.IMPLEMENT]: { statusCriticality: CRITICALITY_BY_CODE.SUBTASK_STATUS.notStarted },
  [STEP.GATE]: { statusCriticality: CRITICALITY_BY_CODE.SUBTASK_STATUS.notStarted },
  [STEP.COVERAGE]: { statusCriticality: CRITICALITY_BY_CODE.SUBTASK_STATUS.notStarted },
  [STEP.HANDOFF]: { statusCriticality: CRITICALITY_BY_CODE.SUBTASK_STATUS.notStarted },
} as const;

/** The migrated story the load left chainless, which FUT-level reads open cold. */
export const CHAINLESS_STORY_ID = "ENH-001";

/** The stage count of the one migrated chain. */
export const MIGRATED_TASK_COUNT = 8;

/**
 * The Stories table on the migrated workspace: every story, earlier sprint
 * first and board position within each, as the story selector lists them.
 */
export const EXPECTED_STORY_ROWS = EXPECTED_MILESTONES.map(milestone => ({
  story: milestone.reference,
  description: milestone.description,
  fricewType_code: milestone.fricewType_code,
  sprintName: milestone.initiative,
  status: milestone.derivedStatus,
  statusCriticality: CRITICALITY_BY_CODE.MILESTONE_STATUS[milestone.derivedStatus],
}));
