/** A plan's story list sent as null or left out of the body; both mean no stories. */
export const ABSENT_STORY_LISTS = [
  { label: "sent as null", stories: null },
  { label: "left out", stories: undefined },
] as const;

/** The text the empty-plan refusal reads, as the runtime messages word it. */
export const NO_STORIES_MESSAGE = "A sprint needs at least one story.";
