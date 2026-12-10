/**
 * The OData criticality values a status renders with. None carries no icon, so
 * a neutral code must answer 0, never null.
 */
export const CRITICALITY = {
  NONE: 0,
  ERROR: 1,
  WARNING: 2,
  SUCCESS: 3,
  INFORMATION: 5,
} as const;

/** Every code's criticality, by domain, as the page's statuses colour them. */
export const CRITICALITY_BY_CODE = {
  HEALTH: {
    Healthy: CRITICALITY.SUCCESS,
    NeedsAttention: CRITICALITY.WARNING,
    Struggling: CRITICALITY.ERROR,
  },
  TASK_STATUS: {
    complete: CRITICALITY.SUCCESS,
    inProgress: CRITICALITY.INFORMATION,
    notStarted: CRITICALITY.NONE,
  },
  SUBTASK_STATUS: {
    complete: CRITICALITY.SUCCESS,
    notStarted: CRITICALITY.NONE,
  },
  STEP_KIND: {
    Recommended: CRITICALITY.INFORMATION,
    Required: CRITICALITY.NONE,
    Conditional: CRITICALITY.NONE,
  },
  DEFECT_SEVERITY: {
    Critical: CRITICALITY.ERROR,
    High: CRITICALITY.ERROR,
    Medium: CRITICALITY.WARNING,
    Low: CRITICALITY.WARNING,
  },
  DEFECT_STATUS: {
    Open: CRITICALITY.INFORMATION,
    Closed: CRITICALITY.NONE,
  },
  INITIATIVE_STATUS: {
    Active: CRITICALITY.INFORMATION,
    Complete: CRITICALITY.SUCCESS,
  },
  ACTOR_KIND: {
    human: CRITICALITY.INFORMATION,
    agent: CRITICALITY.NONE,
    system: CRITICALITY.NONE,
  },
  MILESTONE_STATUS: {
    done: CRITICALITY.SUCCESS,
    inProgress: CRITICALITY.INFORMATION,
    backlog: CRITICALITY.NONE,
  },
} as const;

/**
 * Each table's default sort, as its PresentationVariant declares it and as the
 * page therefore sends it. The queue has none: its read handler orders it.
 */
export const TABLE_SORT_ORDER = {
  RECENT_COMPLETIONS: [{ property: "completedAt", descending: true }],
  STORIES: [
    { property: "sprintPosition", descending: false },
    { property: "position", descending: false },
  ],
  TASKS: [{ property: "position", descending: false }],
  SUBTASKS: [{ property: "position", descending: false }],
  DEFECTS: [
    { property: "statusRank", descending: false },
    { property: "severityRank", descending: false },
    { property: "number", descending: false },
  ],
  DECISIONS: [
    { property: "decidedAt", descending: true },
    { property: "ID", descending: false },
  ],
  ACTIVITIES: [{ property: "occurredAt", descending: true }],
} as const;

/** The columns each table must refuse to sort and filter on, virtuals first among them. */
export const NON_SORTABLE_COLUMNS = {
  TASK_QUEUE: ["tier", "blockerStepCode"],
  RECENT_COMPLETIONS: ["completedBy"],
  STORIES: ["status", "statusCriticality"],
  DEFECTS: ["numberText", "scope"],
  DECISIONS: ["rationaleText", "targetText"],
} as const;

/**
 * The page size a table read carries. FE pages every table read, so a read
 * without `$top` is not the request the page sends; this one is large enough
 * that no seeded register is cut short.
 */
export const TABLE_PAGE_SIZE = 1000;

/** The service's annotation targets are qualified by its name. */
export const SERVICE_NAMESPACE = "TrackerService";

/** The container segment entity-set-level annotations hang under. */
export const ENTITY_CONTAINER = "EntityContainer";
