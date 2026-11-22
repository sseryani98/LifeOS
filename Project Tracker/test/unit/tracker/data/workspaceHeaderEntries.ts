import {
  COMPLETION_FACTS,
  HEADER_ACTIVITY_KIND,
  INITIATIVE_STATUS,
  NARRATIVE_INPUT,
  NARRATIVE_KINDS,
  PARTIAL_COMPLETION_FACTS,
} from "../../../shared/data/workspaceHeader.js";

/** One well-formed entry per narrative kind the form accepts. */
export const ACCEPTED_NARRATIVE_ENTRIES = NARRATIVE_KINDS.map(kind => ({
  kind,
  text: NARRATIVE_INPUT.TEXT,
}));

/**
 * Entries whose kind is outside the narrative partition: the migration kind, a
 * kind a verb emits, the two kinds the form writes on its own, and no kind.
 */
export const REFUSED_KIND_ENTRIES = [
  { kind: HEADER_ACTIVITY_KIND.MIGRATION, text: NARRATIVE_INPUT.TEXT },
  { kind: HEADER_ACTIVITY_KIND.STAGE_STARTED, text: NARRATIVE_INPUT.TEXT },
  { kind: HEADER_ACTIVITY_KIND.FOCUS_CHANGE, text: NARRATIVE_INPUT.TEXT },
  { kind: HEADER_ACTIVITY_KIND.INITIATIVE_STATUS, text: NARRATIVE_INPUT.TEXT },
  { kind: null, text: NARRATIVE_INPUT.TEXT },
] as const;

/** A legal kind carrying text that is empty, blank or absent. */
export const EMPTY_TEXT_ENTRIES = [
  { kind: HEADER_ACTIVITY_KIND.CHECKPOINT, text: NARRATIVE_INPUT.EMPTY },
  { kind: HEADER_ACTIVITY_KIND.CHECKPOINT, text: NARRATIVE_INPUT.BLANK },
  { kind: HEADER_ACTIVITY_KIND.CHECKPOINT, text: null },
] as const;

/** Completions missing the merge commit: left out, blank, and sent as null. */
export const MISSING_MERGE_COMMIT_FACTS = [
  PARTIAL_COMPLETION_FACTS.WITHOUT_MERGE_COMMIT,
  PARTIAL_COMPLETION_FACTS.BLANK_MERGE_COMMIT,
  { mergeCommit: null, tag: COMPLETION_FACTS.tag },
] as const;

/** Completions missing the tag: left out, blank, and sent as null. */
export const MISSING_TAG_FACTS = [
  PARTIAL_COMPLETION_FACTS.WITHOUT_TAG,
  PARTIAL_COMPLETION_FACTS.BLANK_TAG,
  { mergeCommit: COMPLETION_FACTS.mergeCommit, tag: null },
] as const;

/** A completion sent with neither git fact. */
export const NO_COMPLETION_FACTS = {} as const;

/** The sprint statuses a completion is judged against. */
export const CURRENT_STATUS = {
  ACTIVE: INITIATIVE_STATUS.ACTIVE,
  COMPLETE: INITIATIVE_STATUS.COMPLETE,
} as const;
