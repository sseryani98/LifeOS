import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import {
  NEXT_SPRINT,
  NEXT_SPRINT_STORIES,
} from "../../../shared/data/sprintPlanning.js";
import { INITIATIVE_STATUS } from "../../../shared/data/workspaceHeader.js";

import {
  EMPTY_BRANCH,
  REUSED_SPRINT_NAME,
  ROW_WITH_NULL_SHIPS_UI,
  ROW_WITHOUT_SHIPS_UI,
} from "./sprintPlanning.js";

/** The next sprint planned with its goal left out, and with it sent as null. */
export const GOALLESS_SPRINTS = [
  {
    label: "left out",
    facts: { name: NEXT_SPRINT.name, branch: NEXT_SPRINT.branch },
  },
  {
    label: "sent as null",
    facts: { name: NEXT_SPRINT.name, branch: NEXT_SPRINT.branch, goal: null },
  },
] as const;

/** A branch outside the planner's sprint/W{n}-S{n} convention, which this module does not own. */
export const UNCONVENTIONAL_BRANCH = "points-valuation";

/** The next sprint with its branch left out, sent as null and sent empty: all three are missing. */
export const MISSING_BRANCH_SPRINTS = [
  {
    label: "left out",
    facts: { name: NEXT_SPRINT.name, goal: NEXT_SPRINT.goal },
  },
  {
    label: "sent as null",
    facts: { name: NEXT_SPRINT.name, goal: NEXT_SPRINT.goal, branch: null },
  },
  {
    label: "sent empty",
    facts: {
      name: NEXT_SPRINT.name,
      goal: NEXT_SPRINT.goal,
      branch: EMPTY_BRANCH,
    },
  },
] as const;

/** A sprint named exactly as a migrated one, with a valid branch. */
export const REUSED_NAME_SPRINT = {
  ...NEXT_SPRINT,
  name: REUSED_SPRINT_NAME,
} as const;

/** Two new rows sharing one story ID inside the same plan. */
export const STORIES_REPEATING_AN_ID = [
  NEXT_SPRINT_STORIES[0],
  { ...NEXT_SPRINT_STORIES[1], storyId: NEXT_SPRINT_STORIES[0].storyId },
] as const;

/** A story row whose Ships UI was never answered, left out and sent as null. */
export const MISSING_SHIPS_UI_ROWS = [
  { label: "left out", row: ROW_WITHOUT_SHIPS_UI },
  { label: "sent as null", row: ROW_WITH_NULL_SHIPS_UI },
] as const;

/**
 * A Complete sprint seeded well past the migrated three, so the workspace's
 * highest position (70) and its sprint count (four) predict different next positions.
 */
export const GAPPED_SPRINT = {
  name: "W0-S9 — Archived Spike",
  goal: null,
  branch: "sprint/W0-S9",
  status_code: INITIATIVE_STATUS.COMPLETE,
  mergeCommit: "0f0f0f0",
  tag: "v0.9",
  position: 70,
} as const;

/** A story seeded on the live sprint well past its last one, for the same reason. */
export const GAPPED_STORY = {
  storyId: "ENH-031",
  fricewType_code: "Enhancement",
  description: "Placed well past the sprint's last story",
  shipsUi: false,
  position: 70,
} as const;

/** Where the next sprint and the next added story land once a gap is in front of them. */
export const EXPECTED_GAPPED_POSITION = {
  NEXT_SPRINT: 80,
  ADDED_STORY: 80,
} as const;

/** The tables a sprint-planning write may touch, sorted as the footprint diff names them. */
export const PLANNING_WRITE_TABLES = {
  PLAN_SPRINT: [
    STORE_TABLES.ENTITY.Activity,
    STORE_TABLES.ENTITY.Initiative,
    STORE_TABLES.ENTITY.Milestone,
    STORE_TABLES.ENTITY.Subtask,
    STORE_TABLES.ENTITY.Task,
  ],
  ADD_STORY: [
    STORE_TABLES.ENTITY.Activity,
    STORE_TABLES.ENTITY.Milestone,
    STORE_TABLES.ENTITY.Subtask,
    STORE_TABLES.ENTITY.Task,
  ],
} as const;

/** A fresh dialog row: Type never picked and Ships UI never answered, so two rules fail at once. */
export const FRESH_UNTOUCHED_ROW = {
  ...ROW_WITH_NULL_SHIPS_UI,
  fricewType: "",
} as const;

/** The plan's reads that bear on the lock: the workspace it locks, and the alias of the highest-position read it guards. */
export const LOCK_READ = {
  WORKSPACE_ENTITY: "TrackerService.Workspaces",
  POSITION_ALIAS: "highest",
} as const;
