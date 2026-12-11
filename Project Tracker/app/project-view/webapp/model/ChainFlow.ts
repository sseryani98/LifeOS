import type UI5Element from "sap/ui/core/Element";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";
import type ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import {
  CHAIN,
  PROJECT_VIEW,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  ChainHost,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Which story the chain shows and what its containers are bound to. A chain
 * failure is the chain's own strip, so every step resolves and the header
 * read stands.
 *
 * @namespace com.lifeos.projecttracker.projectview.model
 */
export default class ChainFlow {
  private readonly host: ChainHost;
  private readonly service: ProjectViewService;
  private readonly route: ChainRoute;
  private readonly chain: JSONModel;
  private latestStep = 0;

  /**
   * @param host the page controller, which owns the chain containers
   * @param service the data-access layer every read runs through
   * @param route the route the picked story is kept in
   * @param chain the chain's JSON model
   */
  public constructor(
    host: ChainHost,
    service: ProjectViewService,
    route: ChainRoute,
    chain: JSONModel,
  ) {
    this.host = host;
    this.service = service;
    this.route = route;
    this.chain = chain;
  }

  /**
   * Shows one story's chain and reflects it in the route.
   * @param row the story's Milestone key and qualified reference
   * @returns resolves once the chain is bound or its failure is shown
   */
  public async selectStory(row: StoryRow): Promise<void> {
    await this._runChainStep(step => this._selectRow(row, step));
  }

  /**
   * Shows the story a queue or completion row names. The stories are re-read,
   * so one added since the page opened is found too.
   * @param reference the row's `{workspace-slug}/{story-id}`
   * @param page the page's project-view row
   * @returns resolves once the chain is bound, at once for a story not found
   */
  public async selectStoryByReference(reference: string, page: Context): Promise<void> {
    await this._runChainStep(async step => {
      const row = (await this._readSelector(page)).findStory(reference);
      if (row && this._isLatestStep(step)) await this._selectRow(row, step);
    });
  }

  /**
   * Shows the route's story, else the default.
   * @param page the page's project-view row
   * @returns resolves once the chain is bound or its failure is shown
   */
  public async showDefaultStory(page: Context): Promise<void> {
    await this._runChainStep(async step => {
      const nextActionStory = await this.service.readNextActionStory(page);
      const selector = await this._readSelector(page);
      await this._showStory(
        selector.findStory(
          selector.resolveStory(this.route.readStory(), nextActionStory),
        ),
        step,
      );
    });
  }

  /**
   * Empties the chain, so no chain table reads against the page row.
   * @param failed whether the chain's failure strip shows
   */
  private _clearChain(failed: boolean): void {
    this.chain.setData({ ...CHAIN.DEFAULTS, failed });
    for (const id of [CHAIN.STORY_CONTAINER_ID, CHAIN.BUILD_TASK_CONTAINER_ID]) {
      this._detachContainer(this._readContainer(id));
    }
  }

  /**
   * Cuts one chain container loose from the page.
   * @param container the container to detach
   */
  private _detachContainer(container: UI5Element): void {
    // Unbinding first would let the chain read against the page row.
    container.setBindingContext(null as unknown as Context);
    container.unbindElement();
  }

  /**
   * Hands back one chain container of the page.
   * @param id the container's control id
   * @returns the container
   */
  private _readContainer(id: string): UI5Element {
    return this.host.byId(id) as UI5Element;
  }

  /**
   * Reports whether a chain step is still the newest one started. A slower
   * step that lands after a later pick would show another story than the
   * route names.
   * @param step the step's number
   * @returns true when no later step has started
   */
  private _isLatestStep(step: number): boolean {
    return step === this.latestStep;
  }

  /**
   * Reads the workspace's stories fresh, for finding one by reference.
   * @param page the page's project-view row
   * @returns the selector over the stories
   */
  private async _readSelector(page: Context): Promise<ChainStorySelector> {
    return new ChainStorySelector(await this.service.readStories(page));
  }

  /**
   * Runs one chain step, numbered so a later one supersedes it; a failure
   * clears the chain and raises its strip, unless a later step owns the chain.
   * @param work the chain step, given its number
   * @returns resolves once the step landed or its failure is shown
   */
  private async _runChainStep(work: (step: number) => Promise<void>): Promise<void> {
    this.latestStep += 1;
    const step = this.latestStep;
    try {
      await work(step);
    } catch {
      if (this._isLatestStep(step)) this._clearChain(true);
    }
  }

  /**
   * Writes the story into the route, then shows it.
   * @param row the story's Milestone key and qualified reference
   * @param step the chain step's number
   * @returns resolves once the chain is bound
   */
  private async _selectRow(row: StoryRow, step: number): Promise<void> {
    this.route.writeStory(row.story);
    await this._showStory(row, step);
  }

  /**
   * Binds the chain containers to a story's Milestone and its build Task; a
   * story with no build Task shows no Subtasks.
   * @param row the story, or undefined for a workspace with none
   * @param step the chain step's number
   * @returns resolves once both containers are bound, or a later step took over
   */
  private async _showStory(row: StoryRow | undefined, step: number): Promise<void> {
    if (!row) {
      this._clearChain(false);
      return;
    }
    const build = this._readContainer(CHAIN.BUILD_TASK_CONTAINER_ID);
    this._readContainer(CHAIN.STORY_CONTAINER_ID).bindElement({
      path: `${PROJECT_VIEW.MILESTONES_PATH}(${row.ID})`,
    });
    const buildTaskId = await this.service.readSprintBuildTaskId(row.ID);
    if (!this._isLatestStep(step)) return;
    this.chain.setData({ storyRef: row.story, buildTaskId, failed: false });
    if (buildTaskId) {
      build.bindElement({ path: `${PROJECT_VIEW.TASKS_PATH}(${buildTaskId})` });
    } else {
      this._detachContainer(build);
    }
  }
}
