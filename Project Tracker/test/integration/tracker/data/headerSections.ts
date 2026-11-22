import {
  SECOND_WORKSPACE,
  SPRINT_PLAN,
  WORLD,
} from "../../../shared/data/world.js";

/**
 * When the arranged focus and narrative entries occurred, each on a whole
 * second, so a change date read at DateTime precision compares exactly.
 */
export const FOCUS_HISTORY = {
  EARLIER_FOCUS_CHANGE: "2026-07-20T08:00:00.000Z",
  LATER_FOCUS_CHANGE: "2026-08-03T08:00:00.000Z",
  NEWER_STATUS_UPDATE: "2026-09-01T08:00:00.000Z",
  OTHER_WORKSPACE_FOCUS_CHANGE: "2026-10-01T08:00:00.000Z",
} as const;

/** What the arranged Activity rows say they are about. */
export const HISTORY_TARGET = {
  WORKSPACE: WORLD.WORKSPACE.slug,
  OTHER_WORKSPACE: SECOND_WORKSPACE.slug,
} as const;

/**
 * A live run recorded after the cutover but executed before the seeded
 * checkpoint run, so the newest row by insert is not the newest by execution.
 */
export const STALE_RUN_EXECUTED_AT = "2026-07-01T09:00:00.000Z";

/** A run in another workspace, executed after every run the migrated one holds. */
export const OTHER_WORKSPACE_RUN = {
  total: 50,
  passed: 47,
  failed: 3,
  linesPct: 70.5,
  branchesPct: 61.25,
  executedAt: "2026-11-06T07:00:00.000Z",
} as const;

/** The sprint planned on top of the migrated one, which takes the next position. */
export const PLANNED_SPRINT_NAME = SPRINT_PLAN.name;
