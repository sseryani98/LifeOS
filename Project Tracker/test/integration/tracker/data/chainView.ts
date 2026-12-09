import { NEXT_SPRINT_STORIES } from "../../../shared/data/sprintPlanning.js";
import { ACTORS, WORLD } from "../../../shared/data/world.js";

import type { ChainScriptStep } from "./chainScripts.js";
import { STAGE, STEP } from "./chainStates.js";

/** No UI, so its chain is the eight stages without UX Test. */
export const PLANNED_BACKEND_STORY = `${WORLD.WORKSPACE.slug}/${NEXT_SPRINT_STORIES[0].storyId}`;

export const BACKEND_BUILD_STEPS = [
  STEP.BRIEF,
  STEP.RED,
  STEP.IMPLEMENT,
  STEP.GATE,
  STEP.COVERAGE,
  STEP.HANDOFF,
] as const;

/** Recommended, run to Complete though no blocking rule demands it. */
export const DOCUMENTATION_SCRIPT: ChainScriptStep[] = [
  { verb: "start", stage: STAGE.DOCUMENTATION, actor: ACTORS.IMPLEMENTER },
  { verb: "complete", stage: STAGE.DOCUMENTATION, actor: ACTORS.IMPLEMENTER },
];

/** Closed through the verbs, so a reopen has a real completion to undo. */
export const BUILD_RUN_SCRIPT: ChainScriptStep[] = [
  { verb: "start", stage: STAGE.BUILD, actor: ACTORS.IMPLEMENTER },
  { verb: "complete", stage: STAGE.BUILD, actor: ACTORS.IMPLEMENTER },
];

export const CHAIN_CODE = {
  COMPLETE: "complete",
  IN_PROGRESS: "inProgress",
  NOT_STARTED: "notStarted",
  DONE: "done",
  RECOMMENDED: "Recommended",
  REOPENED_KIND: "stageReopened",
} as const;
