import { REFERENCE } from "../../../../srv/modules/shared/constants.js";
import { HEADER_EXPAND } from "../data/workspaceHealth.js";
import { PATHS } from "../data/writePayloads.js";

import { readEntity } from "./odataHarness.js";

/** One line of the health reason walk, as the page binds it. */
export interface HealthReasonItem {
  depth: number;
  signal: string;
  band: string;
  targetKind: string;
  target: string;
  detail: string;
}

/** One story as the header's expand carries it. */
export interface HealthMilestone {
  ID: string;
  storyId: string;
  health: string | null;
}

/** One sprint as the header's expand carries it, with its stories. */
export interface HealthInitiative {
  ID: string;
  name: string;
  position: number;
  status_code: string;
  mergeCommit: string | null;
  tag: string | null;
  health: string | null;
  milestones: HealthMilestone[];
}

/** The header's four sections and the health tree under them, from one read. */
export interface WorkspaceHeaderView {
  ID: string;
  slug: string;
  currentFocus: string | null;
  currentFocusChangedAt: string | null;
  currentInitiativeID: string | null;
  currentInitiativeName: string | null;
  currentInitiativeStatus: string | null;
  currentInitiativeIncompleteStories: string[] | null;
  health: string | null;
  healthSummary: string | null;
  healthReasons: HealthReasonItem[] | null;
  gateTotal: number | null;
  gatePassed: number | null;
  gateFailed: number | null;
  gateLinesPct: number | string | null;
  gateBranchesPct: number | string | null;
  gateExecutedAt: string | null;
  gateInitiativeName: string | null;
  initiatives: HealthInitiative[];
}

/** A reason item reduced to what an order or membership assertion compares. */
export interface ReasonKey {
  depth: number;
  signal: string;
  band: string;
  target: string;
}

/**
 * Reads the header by key, with every sprint and its stories expanded, so each
 * node's band can be asserted.
 * @param workspaceId The workspace whose header is read.
 * @returns The header and its health tree.
 */
export const readWorkspaceHeader = async (
  workspaceId: string,
): Promise<WorkspaceHeaderView> => {
  const view = await readEntity(`${PATHS.PROJECT_VIEW}(${workspaceId})${HEADER_EXPAND}`);
  return view as unknown as WorkspaceHeaderView;
};

/**
 * Finds one sprint on a header read by its name, failing loudly when it is not
 * there so a missing node never reads as a wrong band.
 * @param view One header read.
 * @param name The sprint's full name.
 * @returns The sprint as the read carried it.
 */
export const initiativeOf = (
  view: WorkspaceHeaderView,
  name: string,
): HealthInitiative => {
  const found = view.initiatives.find(initiative => initiative.name === name);
  if (!found) throw new Error(`No sprint named "${name}" on the header read`);
  return found;
};

/**
 * Finds one story on a header read by its qualified reference.
 * @param view One header read.
 * @param reference The story as `{slug}/{storyId}`.
 * @returns The story as the read carried it.
 */
export const milestoneOf = (
  view: WorkspaceHeaderView,
  reference: string,
): HealthMilestone => {
  const storyId = reference.slice(reference.indexOf(REFERENCE.STORY_SEPARATOR) + 1);
  for (const initiative of view.initiatives) {
    const found = initiative.milestones.find(story => story.storyId === storyId);
    if (found) return found;
  }
  throw new Error(`No story "${reference}" on the header read`);
};

/**
 * Reads every story's band, keyed by qualified reference, so one assertion can
 * state the whole tree.
 * @param view One header read.
 * @returns Each story's band.
 */
export const milestoneBandsOf = (
  view: WorkspaceHeaderView,
): Record<string, string | null> => {
  const bands: Record<string, string | null> = {};
  for (const initiative of view.initiatives) {
    for (const story of initiative.milestones) {
      bands[`${view.slug}${REFERENCE.STORY_SEPARATOR}${story.storyId}`] = story.health;
    }
  }
  return bands;
};

/**
 * Reads every sprint's band, keyed by name.
 * @param view One header read.
 * @returns Each sprint's band.
 */
export const initiativeBandsOf = (
  view: WorkspaceHeaderView,
): Record<string, string | null> => {
  return Object.fromEntries(
    view.initiatives.map(initiative => [initiative.name, initiative.health]),
  );
};

/**
 * Reduces the reason walk to depth, signal, band and target, in read order, so
 * the walk's shape is asserted apart from its prose.
 * @param view One header read.
 * @returns One key per reason item; empty when the read carried none.
 */
export const reasonKeysOf = (view: WorkspaceHeaderView): ReasonKey[] => {
  return (view.healthReasons ?? []).map(item => ({
    depth: item.depth,
    signal: item.signal,
    band: item.band,
    target: item.target,
  }));
};

/**
 * Reads the details of every reason item a signal produced, in read order.
 * @param view One header read.
 * @param signal The signal wanted.
 * @returns The items' details.
 */
export const reasonDetailsOf = (
  view: WorkspaceHeaderView,
  signal: string,
): string[] => {
  return (view.healthReasons ?? [])
    .filter(item => item.signal === signal)
    .map(item => item.detail);
};
