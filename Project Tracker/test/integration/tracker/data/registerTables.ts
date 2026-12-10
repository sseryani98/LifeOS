import { STORY_REFERENCE, WORLD } from "../../../shared/data/world.js";
import {
  DEFECT_STATUS,
  SEVERITY,
} from "../../../shared/data/workspaceHeader.js";

/** The three register entities, each read by its own table. */
export const REGISTER_ENTITY = {
  DEFECTS: "Defects",
  DECISIONS: "Decisions",
  ACTIVITIES: "Activities",
} as const;

/** The Defect code columns a status cell renders, each with its code list's link. */
export const DEFECT_CODE_COLUMN = {
  SEVERITY: { column: "severity_code", association: "severity", text: "severity/name" },
  STATUS: { column: "status_code", association: "status", text: "status/name" },
} as const;

/** The hidden rank columns the Defect table's default order sorts by. */
export const DEFECT_RANK_COLUMNS = ["statusRank", "severityRank"] as const;

/** The Activity cell coloured by who wrote the row. */
export const ACTOR_CRITICALITY = "actorCriticality";

/** The long-text cells that preview a few lines and expand in place. */
export const MULTI_LINE_COLUMN = {
  DEFECT_DESCRIPTION: "description",
  ACTIVITY_PAYLOAD: "payload",
} as const;

/** The columns a Defect cell read carries beside the criticality columns it looks up. */
export const DEFECT_CELL_SELECT = "ID,numberText,title,scope,severity_code,status_code";

/** The columns a Decision cell read carries. */
export const DECISION_CELL_SELECT =
  "$select=ID,decision,rationale,rationaleText,targetText";

/** The Activity cells, with the writer's kind the colour is checked against. */
export const ACTIVITY_CELL_SELECT =
  "$select=ID,actorCriticality&$expand=actor($select=kind_code)";

/**
 * A Defect linking neither a story nor a sprint, which only a direct write
 * can leave behind: its scope falls back to the workspace itself.
 */
export const UNSCOPED_DEFECT = {
  ID: "d3f3c700-0000-4000-8000-000000000900",
  number: 900,
  severity: SEVERITY.LOW,
  status: DEFECT_STATUS.OPEN,
  title: "Export button label is truncated",
  description: "The label clips at narrow widths.",
} as const;

/** The display form of the unscoped Defect's number. */
export const UNSCOPED_DEFECT_NUMBER_TEXT = "D-900";

/** The first number past the migrated log, in its display form. */
export const FIRST_POST_CUTOVER_NUMBER_TEXT = "D-028";

/** The second post-cutover number, in its display form. */
export const SECOND_POST_CUTOVER_NUMBER_TEXT = "D-029";

/** A Defect an agent logs against one story; Critical, the severity the migrated log never used. */
export const STORY_DEFECT_INPUT = {
  severity: SEVERITY.CRITICAL,
  title: "Category picker forgets the last choice",
  description: "Reopening the picker resets it to the first category.",
} as const;

/** A Defect an agent logs against the sprint rather than a story. */
export const SPRINT_DEFECT_INPUT = {
  severity: SEVERITY.LOW,
  title: "Sprint board legend overlaps the first lane",
  description: "The legend draws over the lane header at narrow widths.",
} as const;

/** A decision recorded against the workspace itself, so it links neither story nor sprint. */
export const WORKSPACE_DECISION_INPUT = {
  target: WORLD.WORKSPACE.slug,
  context: "Where the shared formatters live",
  decision: "Formatters stay in each app until a third module needs them",
  rationale: "Two consumers do not justify a shared package yet",
} as const;

/** The workspace slug a workspace-wide row's scope or target reads as. */
export const WORKSPACE_SCOPE = WORLD.WORKSPACE.slug;

/** A decision recorded against one story. */
export const STORY_DECISION_INPUT = {
  target: STORY_REFERENCE,
  context: "Two places could own the import retry",
  decision: "The import job owns its own retry",
  rationale: "The job alone knows which rows were already written",
} as const;

/** The annotation terms the register and header columns are checked for. */
export const ANNOTATION_TERM = {
  HIDDEN: "@UI.Hidden",
  MULTI_LINE_TEXT: "@UI.MultiLineText",
} as const;
