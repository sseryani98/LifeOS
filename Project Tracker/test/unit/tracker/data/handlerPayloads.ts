/** Writes carrying only one half of a two-column unique key. */
export const HALF_PAIR_WRITES = {
  INITIATIVE_NAME_ONLY: { name: "W1-S4" },
  INITIATIVE_RENAME: { ID: "initiative-gone", name: "W1-S4" },
  MILESTONE_DESCRIPTION_ONLY: {
    ID: "milestone-1",
    description: "Reworded, nothing else",
  },
  MILESTONE_SPRINT_ONLY: { initiative_ID: "initiative-1" },
  MILESTONE_RENAME: { ID: "milestone-gone", storyId: "ENH-009" },
} as const;

/** A sprint marked complete, with and without the facts a complete one records. */
export const COMPLETION_PAYLOADS = {
  ACTIVE: { status_code: "Active" },
  COMPLETE_WITH_BOTH: {
    status_code: "Complete",
    mergeCommit: "abc1234",
    tag: "v1.2",
  },
  COMPLETE_WITHOUT_TAG: { status_code: "Complete", mergeCommit: "abc1234" },
  COMPLETE_WITHOUT_COMMIT: { status_code: "Complete", tag: "v1.2" },
  COMPLETE_WITH_BLANK_TAG: {
    status_code: "Complete",
    mergeCommit: "abc1234",
    tag: "   ",
  },
  COMPLETE_WITH_BLANK_COMMIT: {
    status_code: "Complete",
    mergeCommit: "   ",
    tag: "v1.2",
  },
} as const;

/** A defect with each combination of the two links it may carry. */
export const DEFECT_SCOPES = {
  ON_STORY: { milestone_ID: "milestone-1", initiative_ID: null },
  ON_SPRINT: { milestone_ID: null, initiative_ID: "initiative-1" },
  ORPHAN: { milestone_ID: null, initiative_ID: null },
} as const;

/** A test run with each combination of the two links it may carry. */
export const TEST_RUN_SCOPES = {
  ON_STAGE: { task_ID: "task-1", initiative_ID: null },
  ON_SPRINT: { task_ID: null, initiative_ID: "initiative-1" },
  ORPHAN: { task_ID: null, initiative_ID: null },
} as const;

/** A test run's counts against its total: exactly at it, under it, and over it two ways. */
export const TEST_RUN_COUNTS = {
  AT_TOTAL_WITH_PENDING: { total: 4, passed: 2, failed: 1, pending: 1 },
  UNDER_TOTAL_WITHOUT_PENDING: { total: 3, passed: 2, failed: 0 },
  PASSED_OVER_TOTAL: { total: 1, passed: 5, failed: 0 },
  PENDING_OVER_TOTAL: { total: 3, passed: 2, failed: 1, pending: 1 },
  NO_COUNTS: { task_ID: "task-1" },
} as const;

/** The four numbers each over-total case must name, in message order. */
export const TEST_RUN_COUNT_ARGS = {
  PASSED_OVER_TOTAL: [5, 0, 0, 1],
  PENDING_OVER_TOTAL: [2, 1, 1, 3],
} as const;

/** Chains a story's status is derived from. */
export const DERIVATION_CHAINS = {
  EMPTY: [],
  ALL_NOT_STARTED: [
    { status_code: "notStarted", stepKind: "Required" },
    { status_code: "notStarted", stepKind: "Recommended" },
  ],
  ONE_IN_PROGRESS: [
    { status_code: "complete", stepKind: "Required" },
    { status_code: "inProgress", stepKind: "Required" },
  ],
  BLOCKING_ALL_COMPLETE: [
    { status_code: "complete", stepKind: "Required" },
    { status_code: "notStarted", stepKind: "Recommended" },
  ],
  ALL_RECOMMENDED_UNTOUCHED: [
    { status_code: "notStarted", stepKind: "Recommended" },
    { status_code: "notStarted", stepKind: "Recommended" },
  ],
  CONDITIONAL_OPEN: [
    { status_code: "complete", stepKind: "Required" },
    { status_code: "notStarted", stepKind: "Conditional" },
  ],
  CONDITIONAL_ALL_COMPLETE: [
    { status_code: "complete", stepKind: "Required" },
    { status_code: "complete", stepKind: "Conditional" },
  ],
  RECOMMENDED_STARTED_FIRST: [
    { status_code: "notStarted", stepKind: "Required" },
    { status_code: "inProgress", stepKind: "Recommended" },
  ],
} as const;

/** A read result with a tree hanging off it, and one with nothing. */
export const EXPANDED_READS = {
  WITH_TREE: [
    {
      ID: "workspace-1",
      initiatives: [
        { ID: "initiative-1", milestones: [{ ID: "milestone-1" }] },
        { ID: "initiative-2", milestones: [] },
      ],
    },
  ],
  WITHOUT_TREE: [
    { ID: "workspace-1" },
    { ID: "workspace-2", initiatives: [{}] },
  ],
} as const;

/** Chain rows spread across two stories, for the grouping. */
export const CHAIN_ROWS = [
  {
    ID: "task-1",
    milestone_ID: "milestone-1",
    status_code: "complete",
    stepKind: "Required",
  },
  {
    ID: "task-2",
    milestone_ID: "milestone-1",
    status_code: "notStarted",
    stepKind: "Required",
  },
  {
    ID: "task-3",
    milestone_ID: "milestone-2",
    status_code: "notStarted",
    stepKind: "Required",
  },
];
