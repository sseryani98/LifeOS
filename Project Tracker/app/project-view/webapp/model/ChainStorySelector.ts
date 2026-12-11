import type { StoryRow } from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Never leaves the chain with nothing selected: the reader's pick wins, then
 * the next action's story, then the newest.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class ChainStorySelector {
  private readonly stories: StoryRow[];

  /**
   * @param stories the workspace's stories in the server's order
   */
  public constructor(stories: StoryRow[]) {
    this.stories = stories;
  }

  /**
   * Finds a story of this workspace by its qualified reference.
   * @param reference the `{workspace-slug}/{story-id}` wanted
   * @returns the story's row, or undefined
   */
  public findStory(reference?: string | null): StoryRow | undefined {
    return this.stories.find(row => row.story === reference);
  }

  /**
   * A stale or foreign bookmark falls back to the default. With no next action
   * that is the newest story, the last in sprint-then-story order.
   * @param requested the story picked or carried in the route, if any
   * @param nextActionStory the story the page row's next action names, or null
   * @returns the story's qualified reference, or null for a workspace with none
   */
  public resolveStory(
    requested: string | undefined,
    nextActionStory: string | null,
  ): string | null {
    const newest = this.stories[this.stories.length - 1]?.story;
    return (
      [requested, nextActionStory, newest].find(reference =>
        this.findStory(reference),
      ) ?? null
    );
  }
}
