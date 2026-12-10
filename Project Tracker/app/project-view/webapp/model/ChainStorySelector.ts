import type {
  ChainStorySource,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Never leaves the chain with nothing selected: the reader's pick wins, then
 * the next action's story, then the newest.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class ChainStorySelector {
  private readonly source: ChainStorySource;

  /**
   * @param source the next action's story and the workspace's stories in the server's order
   */
  public constructor(source: ChainStorySource) {
    this.source = source;
  }

  /**
   * Finds a story of this workspace by its qualified reference.
   * @param reference the `{workspace-slug}/{story-id}` wanted
   * @returns the story's row, or undefined
   */
  public findStory(reference?: string | null): StoryRow | undefined {
    return this.source.stories.find(row => row.story === reference);
  }

  /**
   * A stale or foreign bookmark falls back to the default. With no next action
   * that is the newest story, the last in sprint-then-story order.
   * @param requested the story picked or carried in the route, if any
   * @returns the story's qualified reference, or null for a workspace with none
   */
  public resolveStory(requested?: string): string | null {
    const { nextActionStory, stories } = this.source;
    const newest = stories[stories.length - 1]?.story;
    return (
      [requested, nextActionStory, newest].find(reference =>
        this.findStory(reference),
      ) ?? null
    );
  }
}
