// Drives ChainFlow with no FE runtime and no backend: the host's controls
// record every binding in one timeline, and the service answers the data
// folder's stories and build Tasks, or fails on command.

import ChainFlow from "com/lifeos/projecttracker/projectview/model/ChainFlow";
import type ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import type { ChainHost } from "com/lifeos/projecttracker/projectview/model/types";
import type UI5Element from "sap/ui/core/Element";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";

import { PAGE_ROW, SPRINT_BUILD_TASK } from "../data/constants";

import { buildChainRoute } from "./chainRouteFakes";
import { buildRowContext, buildStoryRows, normalizeKeyPath } from "./odataStoreFakes";
import type { ChainFlowHarness } from "./types";

/**
 * Builds a flow over one route hash and one workspace's stories.
 * @param options how the route and the store answer
 * @param options.hash the hash the page opened on
 * @param options.nextActionStory the story the page row's next action names
 * @param options.stories the workspace's stories, by default every story row
 * @param options.storiesFailure a message the stories read fails with, or null
 * @param options.buildTaskFailure a message the build-Task read fails with, or null
 * @param options.holdStories whether the first stories read waits for resolveHeld()
 * @param options.holdBuildTaskFor a Milestone whose build-Task read waits for resolveHeld()
 * @returns the harness
 */
export const buildChainFlow = (options: {
  hash: string;
  nextActionStory?: string | null;
  stories?: Array<{ ID: string; story: string }>;
  storiesFailure?: string | null;
  buildTaskFailure?: string | null;
  holdStories?: boolean;
  holdBuildTaskFor?: string;
}): ChainFlowHarness => {
  const timeline: string[] = [];
  const storyReads = { count: 0 };
  const store = { stories: options.stories ?? buildStoryRows() };
  const held: { resolveHeld: (failure?: string) => void } = { resolveHeld: () => undefined };
  const holdRead = <T>(answer: () => T): Promise<T> =>
    new Promise((resolve, reject) => {
      held.resolveHeld = (failure?: string) => {
        if (failure) reject(new Error(failure));
        else resolve(answer());
      };
    });
  const elements = new Map<string, UI5Element>();
  const readElement = (id: string): UI5Element => {
    const existing = elements.get(id);
    if (existing) return existing;
    const element: Record<string, unknown> = {};
    element.bindElement = (info: { path: string }) => {
      timeline.push(`bind ${normalizeKeyPath(info.path)}`);
    };
    element.setBindingContext = (context: Context | null) => {
      timeline.push(context ? `context ${context.getPath()}` : `context null ${id}`);
    };
    element.unbindElement = () => {
      timeline.push(`unbind ${id}`);
    };
    elements.set(id, element as unknown as UI5Element);
    return element as unknown as UI5Element;
  };
  const service: Record<string, unknown> = {
    readNextActionStory: () =>
      Promise.resolve(
        options.nextActionStory === undefined
          ? PAGE_ROW.NEXT_ACTION_STORY
          : options.nextActionStory,
      ),
    readStories: () => {
      storyReads.count += 1;
      const answer = () => store.stories.map(row => ({ ...row }));
      if (options.holdStories && storyReads.count === 1) return holdRead(answer);
      return options.storiesFailure
        ? Promise.reject(new Error(options.storiesFailure))
        : Promise.resolve(answer());
    },
    readSprintBuildTaskId: (milestoneId: string) =>
      milestoneId === options.holdBuildTaskFor
        ? holdRead(() => SPRINT_BUILD_TASK.BY_MILESTONE[milestoneId] ?? null)
        : options.buildTaskFailure
        ? Promise.reject(new Error(options.buildTaskFailure))
        : Promise.resolve(SPRINT_BUILD_TASK.BY_MILESTONE[milestoneId] ?? null),
  };
  const { route, writes } = buildChainRoute(options.hash);
  const chain = new JSONModel({});
  const host: Record<string, unknown> = {};
  // Assigned, not a literal method: the name mirrors the Controller API.
  host.byId = (id: string) => readElement(id);
  return {
    flow: new ChainFlow(
      host as unknown as ChainHost,
      service as unknown as ProjectViewService,
      route,
      chain,
    ),
    page: buildRowContext(PAGE_ROW.PATH, {}),
    chain,
    timeline,
    hashWrites: writes,
    countStoryReads: () => storyReads.count,
    addStory: (row: { ID: string; story: string }) => {
      store.stories = [...store.stories, row];
    },
    resolveHeld: (failure?: string) => {
      held.resolveHeld(failure);
    },
  };
};
