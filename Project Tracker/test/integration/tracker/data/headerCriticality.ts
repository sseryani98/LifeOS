import { SPRINT } from "../../migration/data/financialPlannerSnapshot.js";
import { STORY_REFERENCE } from "../../../shared/data/world.js";

/** The header values that render as a status, each the Value of a DataPoint. */
export const HEADER_STATUS_VALUE = {
  HEALTH: "health",
  INITIATIVE_STATUS: "currentInitiativeStatus",
} as const;

/** The entity the page's header reads its one context from. */
export const HEADER_ENTITY = "ProjectView";

/** The reason walk as one multi-line cell. */
export const HEALTH_REASONS_TEXT = "healthReasonsText";

/**
 * The gate form's fields, sorted: passed, total, both coverage figures, the
 * sprint the run belongs to and when it executed. The failed count is the
 * KPI tag's, not the form's.
 */
export const GATE_FORM_FIELDS = [
  "gateBranchesPct",
  "gateExecutedAt",
  "gateInitiativeName",
  "gateLinesPct",
  "gatePassed",
  "gateTotal",
] as const;

/** The gate KPI tag's value and the criticality it colours with. */
export const GATE_STATUS_SELECT = "gateFailed,gateCriticality";

/** A field the gate form must hold, used to find that form among the view's. */
export const GATE_FORM_ANCHOR = "gatePassed";

/**
 * The walk a High defect on the backlog story produces, outermost first: the
 * sprint, the story under it, then the defect on that story.
 */
export const STRUGGLING_REASON_TARGETS = [
  SPRINT.W1_S3,
  STORY_REFERENCE,
  STORY_REFERENCE,
] as const;
