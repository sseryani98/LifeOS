import {
  DUPLICATE_STORY_ROW,
  EXPECTED_CHAIN,
  EXPECTED_POSITION,
  SPRINT_PLANNING_KIND,
} from "../../integration/tracker/data/sprintPlanning.js";
import { NEXT_SPRINT_STORIES } from "../../shared/data/sprintPlanning.js";
import { ACTORS, SECOND_WORKSPACE, WORLD } from "../../shared/data/world.js";

/** The tool under test, as the client calls it. */
export const PLAN_SPRINT_TOOL = "plan_sprint";

/** The two inputs the amended signature added: the scoping workspace, and each story's Ships UI. */
export const AMENDED_INPUT = {
  WORKSPACE: "workspace",
  STORIES: "stories",
  SHIPS_UI: "shipsUi",
  SHIPS_UI_TYPE: "boolean",
} as const;

/** The workspace the migrated world plans into, and the empty one that proves the scope. */
export const PLANNING_WORKSPACE = {
  MIGRATED: WORLD.WORKSPACE.slug,
  EMPTY: SECOND_WORKSPACE.slug,
} as const;

/** The one event a whole planned sprint leaves, and who it is recorded under. */
export const EXPECTED_PLAN_EVENT = {
  kind_code: SPRINT_PLANNING_KIND.SPRINT_PLANNED,
  actor: ACTORS.IMPLEMENTER,
} as const;

/** Every planned story in entry order, its position from its index and its chain from its Ships UI. */
export const EXPECTED_PLANNED_STORIES = [
  {
    storyId: NEXT_SPRINT_STORIES[0].storyId,
    position: EXPECTED_POSITION.PLANNED_STORIES[0],
    ...EXPECTED_CHAIN.NO_UI,
  },
  {
    storyId: NEXT_SPRINT_STORIES[1].storyId,
    position: EXPECTED_POSITION.PLANNED_STORIES[1],
    ...EXPECTED_CHAIN.SHIPS_UI,
  },
  {
    storyId: NEXT_SPRINT_STORIES[2].storyId,
    position: EXPECTED_POSITION.PLANNED_STORIES[2],
    ...EXPECTED_CHAIN.NO_UI,
  },
] as const;

/** One row reusing the migrated backlog story identifier, live in one workspace and free in the other. */
export const SCOPING_PLAN = [DUPLICATE_STORY_ROW] as const;
