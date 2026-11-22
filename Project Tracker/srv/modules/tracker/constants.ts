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
 * kinds it accepts, the two kinds it writes on its own paths, and its keys.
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
    TEXT_REQUIRED: "frm.activity.textRequired",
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
