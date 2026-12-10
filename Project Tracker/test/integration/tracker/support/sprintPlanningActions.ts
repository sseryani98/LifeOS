import type cds from "@sap/cds";

import { PlanSprintVerb } from "../../../../mcp/verbs/planSprint.js";
import type { PlanSprintInput, VerbResult } from "../../../../mcp/verbs/shared/types.js";
import { WORLD } from "../../../shared/data/world.js";
import { trackerServer } from "../../../shared/support/trackerHarness.js";
import { WARNINGS_HEADER } from "../data/workspaceHealth.js";
import { PATHS } from "../data/writePayloads.js";
import { SPRINT_PLANNING_ACTION, VERB_ACTOR } from "../data/sprintPlanning.js";

import { readActionWarnings, type ActionWarning } from "./headerActions.js";
import { buildVerbContext } from "./verbHarness.js";
import { postExpectingRejection, type RejectedWrite } from "./odataHarness.js";

/**
 * One story as a dialog sends it. Loose on purpose: the refusal cases send one
 * with a key left out or set to null, which a strict shape could not carry.
 */
export type StoryRowInput = Readonly<Record<string, unknown>>;

/** The sprint facts Plan Sprint sends beside its first story; a key left out is not sent. */
export interface SprintFactsInput {
  name?: string;
  goal?: string | null;
  branch?: string | null;
}

/** What an accepted sprint-planning action hands back to an assertion. */
export interface CreateOutcome {
  status: number;
  /** The created Initiative or Milestone, as the action returned it. */
  created: Record<string, unknown>;
  warnings: ActionWarning[];
}

/**
 * Builds the path of Plan Sprint on one project view. Bound to the view, so the
 * page's side effects can refresh the header and tables it changes.
 * @param workspaceId The workspace the sprint is planned into, the view's key.
 * @returns The action path.
 */
export const planSprintPath = (workspaceId: string): string => {
  return `${PATHS.PROJECT_VIEW}(${workspaceId})/${SPRINT_PLANNING_ACTION.PLAN_SPRINT}`;
};

/**
 * Builds the path of Add Story on one sprint.
 * @param initiativeId The sprint the story is added to.
 * @returns The action path.
 */
export const addStoryPath = (initiativeId: string): string => {
  return `${PATHS.INITIATIVES}(${initiativeId})/${SPRINT_PLANNING_ACTION.ADD_STORY}`;
};

/**
 * Plans a sprint with its first story through the dialog's action, expecting
 * it to be accepted. The story's keys travel as the action's own parameters.
 * @param workspaceId The workspace the sprint is planned into.
 * @param facts The sprint's name, goal and branch.
 * @param firstStory The story the sprint is born with.
 * @returns The status, the created Initiative and the warnings it carried.
 */
export const planSprint = async (
  workspaceId: string,
  facts: SprintFactsInput,
  firstStory: StoryRowInput,
): Promise<CreateOutcome> => {
  return _postCreate(planSprintPath(workspaceId), { ...facts, ...firstStory });
};

/**
 * Plans a sprint as the page does when it holds several stories: Plan Sprint
 * with the first, then one Add Story per later story on the sprint it created.
 * @param workspaceId The workspace the sprint is planned into.
 * @param facts The sprint's name, goal and branch.
 * @param stories The stories in entry order; the first is the one it is born with.
 * @returns The Plan Sprint outcome, which carries the created Initiative.
 */
export const planSprintWithStories = async (
  workspaceId: string,
  facts: SprintFactsInput,
  stories: readonly StoryRowInput[],
): Promise<CreateOutcome> => {
  const [firstStory, ...laterStories] = stories;
  const planned = await planSprint(workspaceId, facts, firstStory);
  for (const story of laterStories)
    await addStory(String(planned.created.ID), story);
  return planned;
};

/**
 * Plans a sprint through the dialog's action, expecting a refusal.
 * @param workspaceId The workspace the sprint is planned into.
 * @param facts The sprint's name, goal and branch.
 * @param firstStory The first story sent; an empty object sends none of its keys.
 * @returns The status and key the action refused under.
 */
export const planSprintExpectingRejection = async (
  workspaceId: string,
  facts: SprintFactsInput,
  firstStory: StoryRowInput,
): Promise<RejectedWrite> => {
  return postExpectingRejection(planSprintPath(workspaceId), {
    ...facts,
    ...firstStory,
  });
};

/**
 * Adds one story to a sprint through the dialog's action, expecting it to be accepted.
 * @param initiativeId The sprint the story is added to.
 * @param story The story row.
 * @returns The status, the created Milestone and the warnings it carried.
 */
export const addStory = async (
  initiativeId: string,
  story: StoryRowInput,
): Promise<CreateOutcome> => {
  return _postCreate(addStoryPath(initiativeId), { ...story });
};

/**
 * Adds one story through the dialog's action, expecting a refusal.
 * @param initiativeId The sprint targeted.
 * @param story The story row sent.
 * @returns The status and key the action refused under.
 */
export const addStoryExpectingRejection = async (
  initiativeId: string,
  story: StoryRowInput,
): Promise<RejectedWrite> => {
  return postExpectingRejection(addStoryPath(initiativeId), { ...story });
};

/**
 * Plans the same sprint through plan_sprint in-process, over the server the
 * dialog's action runs on. No schema parse runs, so a row the tool's schema would
 * refuse reaches the shared create-handlers. Rows are given in the dialog's
 * shape and renamed key by key, so a key left out stays left out.
 * @param service The connected service.
 * @param facts The sprint's name, goal and branch.
 * @param stories The story rows, in the dialog's shape.
 * @returns The verb's envelope, success or failure.
 */
export const planSprintThroughVerb = async (
  service: cds.Service,
  facts: SprintFactsInput,
  stories: readonly StoryRowInput[],
): Promise<VerbResult> => {
  const input = {
    workspace: WORLD.WORKSPACE.slug,
    ...facts,
    stories: stories.map(row => _toVerbStory(row)),
  } as unknown as PlanSprintInput;
  return new PlanSprintVerb().run(buildVerbContext(service, VERB_ACTOR), input);
};

/**
 * Posts one creating action and unwraps the response. An action returning an
 * entity answers the entity itself, not a `value` wrapper.
 * @param path The action path.
 * @param payload The action's parameters.
 * @returns The status, the created row and the warnings.
 */
const _postCreate = async (
  path: string,
  payload: Record<string, unknown>,
): Promise<CreateOutcome> => {
  const response = await trackerServer.POST(path, payload);
  return {
    status: response.status,
    created: response.data as Record<string, unknown>,
    warnings: readActionWarnings(response.headers[WARNINGS_HEADER] as string | undefined),
  };
};

/**
 * Renames a dialog row to the verb's story keys, carrying every other key as it is.
 * @param row The row in the dialog's shape.
 * @returns The row in the verb's shape.
 */
const _toVerbStory = (row: StoryRowInput): Record<string, unknown> => {
  const { storyId, fricewType, ...rest } = row;
  return { id: storyId, type: fricewType, ...rest };
};
