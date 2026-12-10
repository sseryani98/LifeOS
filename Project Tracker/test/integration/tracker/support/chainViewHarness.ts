import { REFERENCE } from "../../../../srv/modules/shared/constants.js";
import {
  CHAIN_EXPAND_QUERY,
  STORED_COLUMNS_EXPAND,
} from "../data/chainRegisters.js";
import { PATHS } from "../data/writePayloads.js";

import type { RegistersView } from "./chainRegistersHarness.js";
import { readEntity } from "./odataHarness.js";

/** One workflow step under a stage, as the page's read carries it. */
export interface ChainSubtaskRow {
  ID: string;
  step_code: string;
  position: number;
  status_code: string;
  step: { code: string; name: string; description: string };
}

/** One materialised stage of a story's chain, as the page's read carries it. */
export interface ChainTaskRow {
  ID: string;
  step_code: string;
  kind_code: string;
  position: number;
  status_code: string;
  startedAt: string | null;
  completedAt: string | null;
  step: { code: string; name: string; description: string; driver: string };
  subtasks: ChainSubtaskRow[];
}

/** One story as the page's read carries it, with its whole chain. */
export interface ChainMilestone {
  ID: string;
  storyId: string;
  fricewType_code: string;
  description: string;
  shipsUi: boolean;
  position: number;
  tasks: ChainTaskRow[];
}

/** One sprint, as the page's read carries it, with its stories. */
export interface ChainInitiative {
  ID: string;
  name: string;
  position: number;
  milestones: ChainMilestone[];
}

/** The page's one read: every story's chain beside the registers. */
export interface ChainView extends RegistersView {
  nextActionStory: string | null;
  initiatives: ChainInitiative[];
}

/** Stored story columns plus derived status, which the page never selects. */
export interface StoredMilestone {
  ID: string;
  storyId: string;
  position: number;
  status: string | null;
  tasks: { step_code: string; kind_code: string; status_code: string }[];
}

/** The workspace's stored stories, read without the page's selects. */
export interface StoredChainView {
  slug: string;
  initiatives: {
    ID: string;
    position: number;
    milestones: StoredMilestone[];
  }[];
}

/**
 * Reads the whole chain in one expanded read, for facts about the stories and
 * their stages rather than about the requests the page sends.
 * @param workspaceId The workspace whose view is read.
 * @returns The view with every story's chain expanded.
 */
export const readChainView = async (
  workspaceId: string,
): Promise<ChainView> => {
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})${CHAIN_EXPAND_QUERY}`,
  );
  return view as unknown as ChainView;
};

/**
 * Reads the story columns the page leaves out, such as derived status, for
 * facts about the store.
 * @param workspaceId The workspace whose view is read.
 * @returns The view with every column of every expanded story.
 */
export const readStoredChain = async (
  workspaceId: string,
): Promise<StoredChainView> => {
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})${STORED_COLUMNS_EXPAND}`,
  );
  return view as unknown as StoredChainView;
};

/**
 * Lists every story the read carried, sprint by sprint, in read order.
 * @param view One read of the view.
 * @returns Every story in the workspace.
 */
export const milestonesOf = <Story>(view: {
  initiatives: { milestones: Story[] }[];
}): Story[] => {
  return view.initiatives.flatMap(initiative => initiative.milestones);
};

/**
 * Qualifies a story the way the page and the verbs address it, so a suite
 * compares references and never the bare stored story ID.
 * @param view The read the story came from, which carries its slug.
 * @param milestone The story.
 * @returns The `{workspace-slug}/{story-id}` reference.
 */
export const storyReferenceOf = (
  view: { slug: string },
  milestone: { storyId: string },
): string => {
  return `${view.slug}${REFERENCE.STORY_SEPARATOR}${milestone.storyId}`;
};

/**
 * Fails loudly on a missing story, so it never reads as an empty chain.
 * @param view One read of the view.
 * @param reference The `{workspace-slug}/{story-id}` wanted.
 * @returns The story with its chain.
 */
export const chainStoryOf = <Story extends { storyId: string }>(
  view: { slug: string; initiatives: { milestones: Story[] }[] },
  reference: string,
): Story => {
  const found = milestonesOf(view).find(
    milestone => storyReferenceOf(view, milestone) === reference,
  );
  if (!found) throw new Error(`Expected ${reference} on the view, read none`);
  return found;
};

/**
 * Finds one stage of a story's chain by its step code, failing loudly when the
 * chain lacks it.
 * @param story The story as read.
 * @param stage The stage's step code.
 * @returns The stage row.
 */
export const chainStageOf = (
  story: ChainMilestone,
  stage: string,
): ChainTaskRow => {
  const found = story.tasks.find(task => task.step_code === stage);
  if (!found)
    throw new Error(`Expected stage ${stage} on ${story.storyId}, read none`);
  return found;
};

/**
 * Highest sprint position, then story position: the page's fallback with no
 * next action.
 * @param view One read of the view.
 * @returns The newest story's qualified reference.
 */
export const newestStoryReferenceOf = (view: ChainView): string => {
  const ranked = view.initiatives
    .flatMap(initiative =>
      initiative.milestones.map(milestone => ({ initiative, milestone })),
    )
    .sort(
      (left, right) =>
        right.initiative.position - left.initiative.position ||
        right.milestone.position - left.milestone.position,
    );
  return storyReferenceOf(view, ranked[0].milestone);
};
