/** One stage's address parts: its workspace, its story and its step. */
export const STAGE_ADDRESS = {
  workspaceSlug: "journey-board",
  storyId: "STORY-2",
  step_code: "build",
} as const;

/** The references that stage's events and its story are filed under. */
export const STAGE_REFERENCES = {
  STORY: "journey-board/STORY-2",
  STAGE: "journey-board/STORY-2#build",
} as const;

/** A health code no colour map knows, and the codes that mean "nothing to colour". */
export const CRITICALITY_CODES = {
  UNMAPPED: "Retired",
  MAPPED: "Struggling",
  ABSENT: [null, undefined],
} as const;
