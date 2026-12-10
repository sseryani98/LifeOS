/**
 * The workspace header's vocabulary — health bands, reason signals, the form's
 * keys and inputs — shared by the unit and integration tiers, so a code the
 * engine, the validator and the OData read all answer in is spelled once.
 */

/** The three health bands, worst last. */
export const HEALTH = {
  HEALTHY: "Healthy",
  NEEDS_ATTENTION: "NeedsAttention",
  STRUGGLING: "Struggling",
} as const;

/** What produced a reason item. */
export const HEALTH_SIGNAL = {
  OPEN_DEFECT: "openDefect",
  GATE_FAILED: "gateFailed",
  STALLED: "stalled",
  CHILD_BAND: "childBand",
} as const;

/** The two kinds of node a reason item can name. */
export const REASON_TARGET_KIND = {
  INITIATIVE: "initiative",
  MILESTONE: "milestone",
} as const;

/** The stall threshold, and an advance that crosses it by one day. */
export const STALL = {
  THRESHOLD_DAYS: 7,
  ADVANCE_DAYS: 8,
} as const;

/** The milliseconds in one day, for moving a clock by whole days. */
export const DAY_MS = 86_400_000;

/** The defect severities, worst first. */
export const SEVERITY = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
} as const;

/** The defect statuses. */
export const DEFECT_STATUS = {
  OPEN: "Open",
  CLOSED: "Closed",
} as const;

/** The sprint statuses the form moves between. */
export const INITIATIVE_STATUS = {
  ACTIVE: "Active",
  COMPLETE: "Complete",
} as const;

/** The activity kinds the header form writes, and the machine kind it must refuse. */
export const HEADER_ACTIVITY_KIND = {
  FOCUS_CHANGE: "focusChange",
  INITIATIVE_STATUS: "initiativeStatus",
  STATUS_UPDATE: "statusUpdate",
  CHECKPOINT: "checkpoint",
  LESSON: "lesson",
  MIGRATION: "migration",
  STAGE_STARTED: "stageStarted",
} as const;

/** The three narrative kinds the form accepts, in the order the refusal names them. */
export const NARRATIVE_KINDS = [
  HEADER_ACTIVITY_KIND.STATUS_UPDATE,
  HEADER_ACTIVITY_KIND.CHECKPOINT,
  HEADER_ACTIVITY_KIND.LESSON,
] as const;

/** The keys the header form refuses or warns under. */
export const FRM_KEY = {
  MERGE_COMMIT_REQUIRED: "frm.initiative.mergeCommitRequired",
  TAG_REQUIRED: "frm.initiative.tagRequired",
  ALREADY_COMPLETE: "frm.initiative.alreadyComplete",
  INCOMPLETE_WORK: "frm.initiative.incompleteWork",
  /** Text is a mandatory parameter, so its absence is refused under CAP's own key. */
  MANDATORY: "ASSERT_MANDATORY",
  KIND_NOT_PERMITTED: "frm.activity.kindNotPermitted",
  WORKSPACE_NOT_FOUND: "frm.workspace.notFound",
  INITIATIVE_NOT_FOUND: "frm.initiative.notFound",
} as const;

/** The keys a machine-kind refusal must never come back as. */
export const WRONG_KIND_KEYS = {
  NOT_IN_CODE_LIST: "verb.value.notInCodeList",
  ASSERT_ENUM: "ASSERT_ENUM",
} as const;

/** The HTTP statuses the form answers with. */
export const FORM_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
} as const;

/** What the focus is set to, and the empty values that clear it. */
export const FOCUS_INPUT = {
  TEXT: "Close the transaction list's spec gaps before vendor merge",
  REPLACEMENT: "Vendor merge, then the weekly review surface",
  EMPTY: "",
  BLANK: "   ",
} as const;

/** A narrative entry's text, and the empty values that refuse it. */
export const NARRATIVE_INPUT = {
  TEXT: "Spec gaps triaged; the seven open defects stay on the sprint.",
  EMPTY: "",
  BLANK: "   ",
} as const;

/** The git facts a sprint is completed with. */
export const COMPLETION_FACTS = {
  mergeCommit: "4f9c2e1",
  tag: "v1.3",
} as const;

/** The completion with its merge commit left out, and with its tag left out. */
export const PARTIAL_COMPLETION_FACTS = {
  WITHOUT_MERGE_COMMIT: { tag: COMPLETION_FACTS.tag },
  WITHOUT_TAG: { mergeCommit: COMPLETION_FACTS.mergeCommit },
  BLANK_MERGE_COMMIT: { mergeCommit: "   ", tag: COMPLETION_FACTS.tag },
  BLANK_TAG: { mergeCommit: COMPLETION_FACTS.mergeCommit, tag: "   " },
} as const;
