import { CODES } from "../shared/constants.js";

/**
 * The next-action engine's fixed values. A tier names why one story outranks
 * another: resuming started work, starting fresh, mopping up an optional step.
 * The stage columns are every fact the project-view sections read, the story's
 * and sprint's positions and the workspace flattened on.
 */
export const NEXT_ACTION = {
  TIER: { RESUMING: 1, FRESH: 2, OPTIONAL_ONLY: 3 },
  RECENT_COMPLETIONS_CAP: 5,
  STAGE_FACT_COLUMNS: [
    "ID",
    "milestone_ID",
    "step_code",
    "status_code",
    "status.name as statusName",
    "kind_code as stepKind",
    "position as stepPosition",
    "requiresHuman",
    "completedAt",
    "step.name as stepName",
    "step.description as stepDescription",
    "step.driver as driver",
    "milestone.storyId as storyId",
    "milestone.position as milestonePosition",
    "milestone.initiative.position as initiativePosition",
    "milestone.initiative.workspace.ID as workspaceId",
    "milestone.initiative.workspace.slug as workspaceSlug",
    "statusCriticality",
    "kindCriticality",
  ],
} as const;

/** How a bare `$count` read names its one column. */
export const SECTION_COUNT = {
  ALIAS: "$count",
} as const;

/**
 * The health engine's vocabulary and fixed values. One stall threshold for the
 * whole workspace, and no roll-up weights: worst child wins, by rank.
 */
export const HEALTH = {
  BAND: {
    HEALTHY: "Healthy",
    NEEDS_ATTENTION: "NeedsAttention",
    STRUGGLING: "Struggling",
  },
  RANK: { Healthy: 0, NeedsAttention: 1, Struggling: 2 } as Record<
    string,
    number
  >,
  SIGNAL: {
    OPEN_DEFECT: "openDefect",
    GATE_FAILED: "gateFailed",
    STALLED: "stalled",
    CHILD_BAND: "childBand",
  },
  TARGET_KIND: { INITIATIVE: "initiative", MILESTONE: "milestone" },
  COLUMN: "health",
  SEVERITY_ORDER: CODES.DEFECT_SEVERITIES as readonly string[],
  STRUGGLING_SEVERITIES: [
    CODES.DEFECT_SEVERITIES[0],
    CODES.DEFECT_SEVERITIES[1],
  ] as readonly string[],
  BLOCKING_KINDS: [
    CODES.STEP_KIND.REQUIRED,
    CODES.STEP_KIND.CONDITIONAL,
  ] as readonly string[],
  STALL_THRESHOLD_DAYS: 7,
  DAY_MS: 86_400_000,
  LINE_MAX_LENGTH: 200,
  MESSAGE: {
    OPEN_DEFECT: "health.detail.openDefect",
    GATE_FAILED: "health.detail.gateFailed",
    STALLED: "health.detail.stalled",
    SUMMARY_DEFECT: "health.summary.defect",
    SUMMARY_DEFECTS: "health.summary.defects",
    SUMMARY_GATE: "health.summary.gateFailed",
    SUMMARY_STALLED: "health.summary.stalled",
  },
} as const;

/**
 * The header form's fixed values: the one human it writes as, the narrative
 * kinds it accepts, the kinds it writes on its own paths, and its keys.
 */
export const HEADER_FORM = {
  ACTOR: "sandro",
  NOT_FOUND_STATUS: 404,
  NARRATIVE_KINDS: [
    "statusUpdate",
    "checkpoint",
    "lesson",
  ] as readonly string[],
  KIND: {
    FOCUS_CHANGE: "focusChange",
    INITIATIVE_STATUS: "initiativeStatus",
  },
  KEYS: {
    MERGE_COMMIT_REQUIRED: "frm.initiative.mergeCommitRequired",
    TAG_REQUIRED: "frm.initiative.tagRequired",
    ALREADY_COMPLETE: "frm.initiative.alreadyComplete",
    INCOMPLETE_WORK: "frm.initiative.incompleteWork",
    KIND_NOT_PERMITTED: "frm.activity.kindNotPermitted",
    WORKSPACE_NOT_FOUND: "frm.workspace.notFound",
    INITIATIVE_NOT_FOUND: "frm.initiative.notFound",
  },
} as const;

/** The header form's bound actions, by the names the service declares them under. */
export const HEADER_ACTIONS = {
  SAVE_FOCUS: "saveFocus",
  ADD_NARRATIVE_ENTRY: "addNarrativeEntry",
  COMPLETE: "complete",
} as const;

/** The header sections' fixed values: how much of an ISO timestamp a DateTime element keeps. */
export const HEADER_SECTIONS = {
  SECOND_PRECISION_LENGTH: 19,
} as const;

/**
 * The planning dialog's fixed values: the gap positions step by, the kinds
 * it writes, its own keys, and its bound actions as the service names them.
 */
export const SPRINT_PLANNING = {
  POSITION_GAP: 10,
  BAD_REQUEST_STATUS: 400,
  KIND: {
    SPRINT_PLANNED: CODES.ACTIVITY_KINDS.SPRINT_PLANNED,
    STORY_ADDED: CODES.ACTIVITY_KINDS.STORY_ADDED,
  },
  KEYS: {
    PRIOR_INITIATIVE_OPEN: "frm.sprint.priorInitiativeOpen",
    INITIATIVE_NOT_ACTIVE: "frm.story.initiativeNotActive",
  },
  ACTIONS: {
    PLAN_SPRINT: "planSprint",
    ADD_STORY: "addStory",
    PLAN_SPRINT_DEFAULTS: "planSprintDefaults",
  },
  BRANCH_PREFIX: "sprint/",
  FIRST_STORY_POSITION: 10,
  LIST_SEPARATOR: ", ",
} as const;

/**
 * OData criticality per value the store holds no column for, as the page
 * colours a status: Error 1, Warning 2, Success 3, Information 5. A code missing
 * from its map is neutral, 0, never null, so it still reads as no status.
 * Stored codes are coloured in srv/tracker/calculations.cds instead.
 */
export const CRITICALITY = {
  NONE: 0,
  HEALTH: { Healthy: 3, NeedsAttention: 2, Struggling: 1 } as Record<string, number>,
  MILESTONE_STATUS: { done: 3, inProgress: 5 } as Record<string, number>,
  GATE: { FAILED: 1, PASSED: 3 },
} as const;

/** How the registers' and header's text cells are composed on read. */
export const DISPLAY_TEXT = {
  DEFECT_PREFIX: "D-",
  DEFECT_DIGITS: 3,
  DEFECT_PAD: "0",
  REASON_INDENT: "    ",
  REASON_SEPARATOR: " — ",
  LINE_BREAK: "\n",
  RATIONALE_NOT_RECORDED: "tracker.decision.rationaleNotRecorded",
} as const;
