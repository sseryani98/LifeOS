import {
  CHECKPOINT_DATE,
  SPRINT,
} from "../../migration/data/financialPlannerSnapshot.js";
import { ACTORS } from "../../../shared/data/world.js";
import {
  DEFECT_STATUS,
  HEADER_ACTIVITY_KIND,
  SEVERITY,
} from "../../../shared/data/workspaceHeader.js";

import { SPRINT_PLANNING_KIND, VERB_ACTOR } from "./sprintPlanning.js";

/**
 * Open before Closed, then worst severity. Inside a block, log order: the
 * stored number breaks every tie.
 */
export const EXPECTED_DEFECT_BLOCKS = [
  {
    status: DEFECT_STATUS.OPEN,
    severity: SEVERITY.MEDIUM,
    logIds: ["D-021", "D-022", "D-024", "D-026", "D-027"],
  },
  {
    status: DEFECT_STATUS.OPEN,
    severity: SEVERITY.LOW,
    logIds: ["D-023", "D-025"],
  },
  {
    status: DEFECT_STATUS.CLOSED,
    severity: SEVERITY.HIGH,
    logIds: ["D-001", "D-003"],
  },
  {
    status: DEFECT_STATUS.CLOSED,
    severity: SEVERITY.MEDIUM,
    logIds: ["D-002", "D-004", "D-005", "D-006", "D-007", "D-008", "D-015", "D-017"],
  },
  {
    status: DEFECT_STATUS.CLOSED,
    severity: SEVERITY.LOW,
    logIds: [
      "D-009",
      "D-010",
      "D-011",
      "D-012",
      "D-013",
      "D-014",
      "D-016",
      "D-018",
      "D-019",
      "D-020",
    ],
  },
] as const;

/** Sorted: the register must carry each exactly once. */
export const ALL_DEFECT_LOG_IDS = Array.from(
  { length: 27 },
  (_unused, index) => `D-${String(index + 1).padStart(3, "0")}`,
);

/** The seven Open rows lead. */
export const EXPECTED_DEFECT_STATUS_RUN = [
  ...Array.from({ length: 7 }, () => DEFECT_STATUS.OPEN),
  ...Array.from({ length: 20 }, () => DEFECT_STATUS.CLOSED),
];

/** No resolution on the Open block. */
export const EXPECTED_RESOLUTION_PRESENCE = [
  ...Array.from({ length: 7 }, () => false),
  ...Array.from({ length: 20 }, () => true),
];

/** Worked example: an Open Medium above Closed Highs and a Closed Medium. */
export const ORDER_EXAMPLE = {
  OPEN_MEDIUM: "D-021",
  CLOSED_HIGH_FIRST: "D-001",
  CLOSED_HIGH_SECOND: "D-003",
  CLOSED_MEDIUM: "D-002",
} as const;

/** Critical: the one severity the migrated log never used. */
export const CRITICAL_DEFECT_INPUT = {
  severity: SEVERITY.CRITICAL,
  title: "Imported statements double-count every refund",
  description: "A refund row is written once as a credit and again as a reversal.",
  references: "srv/modules/ingestion/csvImportService.ts:88",
} as const;

/** The first post-cutover number: one past the migrated D-027. */
export const FIRST_POST_CUTOVER_NUMBER = 28;

/** The Critical block must lead. */
export const CRITICAL_BLOCK = {
  status: DEFECT_STATUS.OPEN,
  severity: SEVERITY.CRITICAL,
  logIds: [CRITICAL_DEFECT_INPUT.title],
} as const;

/** Shared by every migrated Decision, whatever its place in the tie. */
export const EXPECTED_DECISION_FACTS = {
  decidedOn: CHECKPOINT_DATE,
  sprint: SPRINT.W1_S2,
} as const;

/** Empty on every migrated Decision; the register leaves both out. */
export const EXPECTED_UNRENDERED_DECISION_COLUMNS = {
  context: null,
  options: null,
} as const;

/**
 * Same instant, IDs written descending, so only the ID tiebreak lists them
 * ascending.
 */
export const TIED_ACTIVITIES = {
  ids: [
    "7e1d0000-0000-4000-8000-000000000003",
    "7e1d0000-0000-4000-8000-000000000002",
    "7e1d0000-0000-4000-8000-000000000001",
  ],
  kind: HEADER_ACTIVITY_KIND.STATUS_UPDATE,
  target: "financial-planner",
  occurredAt: "2026-09-01T12:00:00.000Z",
} as const;

/** Newer than all five, so it must lead. */
export const LATER_DECISION_INPUT = {
  context: "Two ways to read the historical statements",
  decision: "Backfill reuses the CSV parsing path",
  rationale: "One parser keeps the backfill and the weekly import in step",
} as const;

/** After Sandro writes one status update, newest first. */
export const HUMAN_ENTRY_TIMELINE = [
  { kind: HEADER_ACTIVITY_KIND.STATUS_UPDATE, actor: ACTORS.SANDRO },
  { kind: HEADER_ACTIVITY_KIND.MIGRATION, actor: HEADER_ACTIVITY_KIND.MIGRATION },
  { kind: HEADER_ACTIVITY_KIND.CHECKPOINT, actor: HEADER_ACTIVITY_KIND.MIGRATION },
] as const;

/** After an agent plans one sprint and Sandro the next, newest first. */
export const TWO_WRITER_TIMELINE = [
  { kind: SPRINT_PLANNING_KIND.SPRINT_PLANNED, actor: ACTORS.SANDRO },
  { kind: SPRINT_PLANNING_KIND.SPRINT_PLANNED, actor: VERB_ACTOR },
  { kind: HEADER_ACTIVITY_KIND.MIGRATION, actor: HEADER_ACTIVITY_KIND.MIGRATION },
  { kind: HEADER_ACTIVITY_KIND.CHECKPOINT, actor: HEADER_ACTIVITY_KIND.MIGRATION },
] as const;

/** A commit on an untouched chain is refused, inside the verb envelope. */
export const BLOCKED_COMMIT = {
  STATUS: 409,
  CODE: "verb.stage.blocked",
  RULE: "wfl.stage.predecessorOpen",
} as const;
