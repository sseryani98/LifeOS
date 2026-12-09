import { CHAIN } from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  ChainPageData,
  ChainSectionData,
  ChainStoryEntry,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Never leaves the chain with nothing selected: the reader's pick wins, then
 * the next action's story, then the newest.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class ChainStorySelector {
  private readonly source: ChainPageData;

  /**
   * @param source the page read, registers included
   */
  public constructor(source: ChainPageData) {
    this.source = source;
  }

  /**
   * Builds the model data the chain section and the registers render.
   * @param requested the story picked or carried in the route, if any
   * @returns the section's model data
   */
  public buildSection(requested?: string): ChainSectionData {
    const storyRef = this.resolveStory(requested);
    return {
      page: this.source,
      stories: this.listStories(),
      storyRef,
      milestone: this.findStory(storyRef ?? undefined) ?? null,
      failed: false,
    };
  }

  /**
   * Finds a story of this workspace by its qualified reference.
   * @param reference the `{workspace-slug}/{story-id}` wanted
   * @returns the story as the page read carries it, or undefined
   */
  public findStory(reference?: string): ChainStoryEntry | undefined {
    return this._listEntries().find(
      entry => this._formatEntryReference(entry) === reference,
    );
  }

  /**
   * Every place that keys a chain by story builds the key here, so none can
   * drift.
   * @param slug the workspace slug
   * @param storyId the story's ID
   * @returns the `{workspace-slug}/{story-id}` reference
   */
  public static formatStoryReference(slug: string, storyId: string): string {
    return `${slug}${CHAIN.STORY_SEPARATOR}${storyId}`;
  }

  /**
   * Oldest sprint first, story order within each, so the newest is last.
   * @returns the stories' qualified references
   */
  public listStories(): string[] {
    return this._listEntries().map(entry => this._formatEntryReference(entry));
  }

  /**
   * A stale bookmark falls back to the default. With no next action that is
   * the newest story: sprint position, then story position.
   * @param requested the story picked or carried in the route, if any
   * @returns the story's qualified reference, or null for a workspace with none
   */
  public resolveStory(requested?: string): string | null {
    if (this.findStory(requested)) return requested as string;
    const stories = this.listStories();
    return this.source.nextActionStory ?? stories[stories.length - 1] ?? null;
  }

  /**
   * Sorts by position at both levels: the read's array order is not trusted.
   * @returns every story, oldest first
   */
  private _listEntries(): ChainStoryEntry[] {
    return [...this.source.initiatives]
      .sort((left, right) => left.position - right.position)
      .flatMap(initiative =>
        [...initiative.milestones].sort(
          (left, right) => left.position - right.position,
        ),
      );
  }

  /**
   * Qualifies one of this workspace's stories.
   * @param entry the story
   * @returns the `{workspace-slug}/{story-id}` reference
   */
  private _formatEntryReference(entry: ChainStoryEntry): string {
    return ChainStorySelector.formatStoryReference(
      this.source.slug,
      entry.storyId,
    );
  }
}
