import {
  EXPECTED_MILESTONES,
  SPRINT,
} from "../../migration/data/financialPlannerSnapshot.js";
import { SPRINT_PLAN, WORLD } from "../../../shared/data/world.js";
import {
  HEALTH,
  HEALTH_SIGNAL,
  SEVERITY,
} from "../../../shared/data/workspaceHeader.js";

import { FULL_CHAIN_SCRIPT, type ChainScriptStep } from "./chainScripts.js";
import { SEEDED_OPEN_DEFECTS } from "./workspaceHealth.js";

/** The planned sprint's first story, the one the Critical defect is logged against. */
export const PLANNED_STORY_REFERENCE = `${WORLD.WORKSPACE.slug}/${SPRINT_PLAN.stories[0].id}`;

/** The rest of the backlog story's chain once test quality is under way: every blocking stage closed. */
export const AFTER_TEST_QUALITY_SCRIPT: ChainScriptStep[] =
  FULL_CHAIN_SCRIPT.slice(5);

/** The seeded Open Defects' log identifiers, per severity, in log order. */
export const SEEDED_OPEN_LOG_IDS = {
  MEDIUM: SEEDED_OPEN_DEFECTS.filter(
    row => row.severity === SEVERITY.MEDIUM,
  ).map(row => row.logId),
  LOW: SEEDED_OPEN_DEFECTS.filter(row => row.severity === SEVERITY.LOW).map(
    row => row.logId,
  ),
} as const;

/**
 * The day-one walk: the Active sprint at NeedsAttention, then one line per
 * seeded Open Defect beneath it, each pinned on the sprint it is logged against.
 */
export const DAY_ONE_REASON_KEYS = [
  {
    depth: 0,
    signal: HEALTH_SIGNAL.CHILD_BAND,
    band: HEALTH.NEEDS_ATTENTION,
    target: SPRINT.W1_S3,
  },
  ...SEEDED_OPEN_DEFECTS.map(() => ({
    depth: 1,
    signal: HEALTH_SIGNAL.OPEN_DEFECT,
    band: HEALTH.NEEDS_ATTENTION,
    target: SPRINT.W1_S3,
  })),
];

/** Every sprint's band on day one: only the sprint holding Open defects is off Healthy. */
export const DAY_ONE_INITIATIVE_BANDS = {
  [SPRINT.W1_S1]: HEALTH.HEALTHY,
  [SPRINT.W1_S2]: HEALTH.HEALTHY,
  [SPRINT.W1_S3]: HEALTH.NEEDS_ATTENTION,
};

/** Every story's band on day one: no defect is logged against a story, so all twelve are Healthy. */
export const DAY_ONE_MILESTONE_BANDS = Object.fromEntries(
  EXPECTED_MILESTONES.map(story => [story.reference, HEALTH.HEALTHY]),
);

/** Every sprint's band on a store holding the hierarchy and no register. */
export const HIERARCHY_ONLY_INITIATIVE_BANDS = {
  [SPRINT.W1_S1]: HEALTH.HEALTHY,
  [SPRINT.W1_S2]: HEALTH.HEALTHY,
  [SPRINT.W1_S3]: HEALTH.HEALTHY,
};

/** How many Closed Defects the register seed leaves on the earlier ingestion sprint. */
export const CLOSED_DEFECTS_ON_INGESTION_SPRINT = 3;
