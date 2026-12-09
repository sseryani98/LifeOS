import type cds from "@sap/cds";

import { CompleteSubtaskVerb } from "../../../../mcp/verbs/completeSubtask.js";
import { ReopenStageVerb } from "../../../../mcp/verbs/reopenStage.js";
import { ACTORS } from "../../../shared/data/world.js";
import { FULL_CHAIN_SCRIPT } from "../data/chainScripts.js";
import { STAGE } from "../data/chainStates.js";
import {
  BACKEND_BUILD_STEPS,
  BUILD_RUN_SCRIPT,
  DOCUMENTATION_SCRIPT,
} from "../data/chainView.js";

import type { ChainMilestone, ChainSubtaskRow } from "./chainViewHarness.js";
import { driveChainScript } from "./driveChain.js";
import { buildVerbContext, expectSuccess } from "./verbHarness.js";

/**
 * Runs every chain row to Complete through the verbs, the Recommended stage
 * too, so no Task is left incomplete.
 * @param service The connected service.
 * @param story The story reference to drive.
 * @returns Resolves once every call succeeded.
 */
export const completeEveryChainRow = async (
  service: cds.Service,
  story: string,
): Promise<void> => {
  const agent = buildVerbContext(service, ACTORS.IMPLEMENTER);
  await driveChainScript(service, story, BUILD_RUN_SCRIPT.slice(0, 1));
  for (const subtask of BACKEND_BUILD_STEPS) {
    expectSuccess(
      await new CompleteSubtaskVerb().run(agent, {
        story,
        stage: STAGE.BUILD,
        subtask,
      }),
    );
  }
  await driveChainScript(service, story, FULL_CHAIN_SCRIPT.slice(1));
  await driveChainScript(service, story, DOCUMENTATION_SCRIPT);
};

/**
 * Throws on a rejection, so an arrangement failure never passes as the
 * assertion's.
 * @param service The connected service.
 * @param story The story reference.
 * @param stage The stage's step code.
 * @param reason Why it is reopened.
 * @returns Resolves once the reopen succeeded.
 */
export const reopenStageThroughVerb = async (
  service: cds.Service,
  story: string,
  stage: string,
  reason: string,
): Promise<void> => {
  const agent = buildVerbContext(service, ACTORS.IMPLEMENTER);
  expectSuccess(
    await new ReopenStageVerb().run(agent, { story, stage, reason }),
  );
};

/**
 * Lists each status a story's chain rows read, stages and workflow steps alike.
 * @param story The story as read.
 * @returns Each status once, sorted.
 */
export const chainRowStatusesOf = (story: ChainMilestone): string[] => {
  const statuses = story.tasks.flatMap(task => [
    task.status_code,
    ...task.subtasks.map(subtask => subtask.status_code),
  ]);
  return [...new Set(statuses)].sort();
};

/**
 * Every stage status but one, so a suite can say the rest closed.
 * @param story The story as read.
 * @param stage The stage left out.
 * @returns Each remaining status once, sorted.
 */
export const otherStageStatusesOf = (
  story: ChainMilestone,
  stage: string,
): string[] => {
  const statuses = story.tasks
    .filter(task => task.step_code !== stage)
    .map(task => task.status_code);
  return [...new Set(statuses)].sort();
};

/**
 * Lists every completion time the chain renders, on any stage.
 * @param story The story as read.
 * @returns The non-empty completedAt values.
 */
export const stageCompletionTimesOf = (story: ChainMilestone): string[] => {
  return story.tasks
    .map(task => task.completedAt)
    .filter((completedAt): completedAt is string => completedAt !== null);
};

/**
 * Reduces a stage's workflow steps to their identity and state, for an
 * "unchanged" comparison across two reads.
 * @param subtasks The steps as read.
 * @returns ID, code, position and status of each.
 */
export const subtaskStatesOf = (
  subtasks: ChainSubtaskRow[],
): Pick<ChainSubtaskRow, "ID" | "step_code" | "position" | "status_code">[] => {
  return subtasks.map(subtask => ({
    ID: subtask.ID,
    step_code: subtask.step_code,
    position: subtask.position,
    status_code: subtask.status_code,
  }));
};

/**
 * Truncates an instant to the whole second a DateTime column stores.
 * @param instant An ISO timestamp.
 * @returns The same instant at second precision.
 */
export const toWholeSecond = (instant: string): string => {
  return `${new Date(instant).toISOString().slice(0, 19)}Z`;
};
