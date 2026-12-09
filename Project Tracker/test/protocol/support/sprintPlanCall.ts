import type { StoryRowInput, SprintFactsInput } from "../../integration/tracker/support/sprintPlanningActions.js";
import {
  readChainStatusesOf,
  readStoriesOfSprint,
} from "../../integration/tracker/support/seedSprintPlanning.js";

/** One planned story as an assertion reads it: where it sits and how big its chain is. */
export interface PlannedStoryChain {
  storyId: string;
  position: number;
  tasks: number;
  subtasks: number;
}

/**
 * Builds plan_sprint's arguments from rows in the dialog's shape, renaming each
 * row's keys to the tool's, so the protocol call and the form plan the same rows.
 * @param workspace The workspace slug the sprint is planned in.
 * @param facts The sprint's name, goal and branch.
 * @param stories The story rows, in entry order.
 * @returns The tool's arguments.
 */
export const buildPlanSprintArguments = (
  workspace: string,
  facts: SprintFactsInput,
  stories: readonly StoryRowInput[],
): Record<string, unknown> => {
  return {
    workspace,
    ...facts,
    stories: stories.map(({ storyId, fricewType, ...rest }) => ({
      id: storyId,
      type: fricewType,
      ...rest,
    })),
  };
};

/**
 * Reads every story of one sprint in position order, with its chain's size.
 * @param initiativeId The sprint to read.
 * @returns Each story's identifier, position and stage and step counts.
 */
export const readPlannedStoryChains = async (
  initiativeId: string,
): Promise<PlannedStoryChain[]> => {
  const stories = await readStoriesOfSprint(initiativeId);
  const chains: PlannedStoryChain[] = [];
  for (const story of stories) {
    const chain = await readChainStatusesOf(story.ID);
    chains.push({
      storyId: story.storyId,
      position: story.position,
      tasks: chain.tasks.length,
      subtasks: chain.subtasks.length,
    });
  }
  return chains;
};

/**
 * Reads the members an advertised schema marks required, at the top level or on
 * the items of one array parameter.
 * @param tool The tool as `tools/list` returned it.
 * @param property The array parameter whose items are read; omitted for the top level.
 * @returns The required member names.
 */
export const readSchemaRequired = (tool: unknown, property?: string): string[] => {
  const schema =
    (tool as { inputSchema?: Record<string, unknown> } | undefined)?.inputSchema ?? {};
  if (!property) return (schema.required as string[] | undefined) ?? [];
  const properties = schema.properties as
    | Record<string, { items?: { required?: string[] } }>
    | undefined;
  return properties?.[property]?.items?.required ?? [];
};

/**
 * Reads the JSON type an advertised schema declares on one member of an array
 * parameter's items.
 * @param tool The tool as `tools/list` returned it.
 * @param property The array parameter.
 * @param member The member of its items.
 * @returns The declared type, or undefined when none is declared.
 */
export const readSchemaItemType = (
  tool: unknown,
  property: string,
  member: string,
): string | undefined => {
  const schema =
    (tool as { inputSchema?: Record<string, unknown> } | undefined)?.inputSchema ?? {};
  const properties = schema.properties as
    | Record<string, { items?: { properties?: Record<string, { type?: string }> } }>
    | undefined;
  return properties?.[property]?.items?.properties?.[member]?.type;
};
