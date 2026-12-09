import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";
import formatter from "com/lifeos/projecttracker/projectview/model/formatter";

import { CHAIN_SOURCE, CHAIN_SPRINT } from "../data/constants";

import { buildFormatterHost } from "./projectViewFakes";
import type { ChainFormatterHost, ChainSource } from "./types";

/**
 * Builds a fresh copy of the page snapshot, so no test sees another's edits.
 * @param overrides snapshot values to replace, such as the next action's story
 * @returns the snapshot the selector reads
 */
export const buildChainSource = (
  overrides: Partial<ChainSource> = {},
): ChainSource => ({
  ...(JSON.parse(JSON.stringify(CHAIN_SOURCE)) as ChainSource),
  ...overrides,
});

/**
 * Adds one empty sprint, planned last, after the snapshot's sprints.
 * @returns fresh copies of the sprints, the empty one last
 */
export const buildInitiativesWithNewestEmpty =
  (): ChainSource["initiatives"] => [
    ...buildChainSource().initiatives,
    JSON.parse(
      JSON.stringify(CHAIN_SPRINT.NEWEST_EMPTY),
    ) as ChainSource["initiatives"][number],
  ];

/**
 * Builds the selector over a fresh page snapshot.
 * @param overrides snapshot values to replace
 * @returns the selector
 */
export const buildChainStorySelector = (
  overrides: Partial<ChainSource> = {},
): ChainStorySelector => new ChainStorySelector(buildChainSource(overrides));

/**
 * Bound-control stand-in over a bundle that echoes the key, so a test can
 * assert the i18n key.
 * @returns the fake control with the text formatters attached
 */
export const buildChainFormatterHost = (): ChainFormatterHost =>
  Object.assign(buildFormatterHost(), {
    formatActorText: formatter.formatActorText,
    formatRationaleText: formatter.formatRationaleText,
  });
