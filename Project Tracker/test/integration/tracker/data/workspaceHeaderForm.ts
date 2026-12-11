import { WORLD } from "../../../shared/data/world.js";
import {
  FOCUS_INPUT,
  FRM_KEY,
  HEADER_ACTIVITY_KIND,
  NARRATIVE_INPUT,
  PARTIAL_COMPLETION_FACTS,
} from "../../../shared/data/workspaceHeader.js";
import type { CompletionInput } from "../support/headerActions.js";

/** The two values that clear the focus, which is legal and still logged. */
export const CLEARING_FOCUS_VALUES = [FOCUS_INPUT.EMPTY, null] as const;

/** Each pair is a stored focus and a resend that leaves it as it is, which is no change to log. */
export const UNCHANGED_FOCUS_RESENDS = [
  [FOCUS_INPUT.TEXT, FOCUS_INPUT.TEXT],
  [null, FOCUS_INPUT.EMPTY],
  [FOCUS_INPUT.EMPTY, null],
  [null, FOCUS_INPUT.BLANK],
] as const;

/** A key no workspace or sprint holds, so a write against it targets nothing. */
export const UNKNOWN_TARGET_ID = "00000000-0000-4000-8000-0000000000ff";

/** Narrative text the form must refuse as empty. */
export const EMPTY_NARRATIVE_TEXTS = [NARRATIVE_INPUT.EMPTY, NARRATIVE_INPUT.BLANK] as const;

/** Kinds outside the narrative partition besides migration: one a verb emits, one the form writes itself. */
export const NON_NARRATIVE_KINDS = [
  HEADER_ACTIVITY_KIND.STAGE_STARTED,
  HEADER_ACTIVITY_KIND.INITIATIVE_STATUS,
] as const;

/** The completion dialog's field each refusal must name, so the page can mark the right input. */
export const COMPLETION_TARGET = {
  MERGE_COMMIT: "mergeCommit",
  TAG: "tag",
} as const;

/** Completions missing one git fact, each with the key it must be refused under and the field it names. */
export const REFUSED_COMPLETIONS: [CompletionInput, string, string][] = [
  [
    PARTIAL_COMPLETION_FACTS.BLANK_MERGE_COMMIT,
    FRM_KEY.MERGE_COMMIT_REQUIRED,
    COMPLETION_TARGET.MERGE_COMMIT,
  ],
  [PARTIAL_COMPLETION_FACTS.WITHOUT_TAG, FRM_KEY.TAG_REQUIRED, COMPLETION_TARGET.TAG],
  [PARTIAL_COMPLETION_FACTS.BLANK_TAG, FRM_KEY.TAG_REQUIRED, COMPLETION_TARGET.TAG],
];

/** A completion with both git facts blank, which must be refused for each field at once. */
export const BOTH_FACTS_BLANK: CompletionInput = { mergeCommit: "   ", tag: "   " };

/** A second open story planned into the Active sprint, so a completion has two to name. */
export const SECOND_OPEN_STORY = {
  storyId: "ENH-050",
  fricewType_code: "Enhancement",
  description: "Weekly review surface",
  shipsUi: false,
  position: 50,
} as const;

/** The qualified reference that story is named by. */
export const SECOND_OPEN_STORY_REFERENCE = `${WORLD.WORKSPACE.slug}/${SECOND_OPEN_STORY.storyId}`;
