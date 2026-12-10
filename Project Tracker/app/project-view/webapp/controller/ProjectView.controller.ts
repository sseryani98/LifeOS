import Messaging from "com/lifeos/shared/Messaging";
import PageController from "sap/fe/core/PageController";
import type UI5Element from "sap/ui/core/Element";
import HashChanger from "sap/ui/core/routing/HashChanger";
import JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import ChainRoute from "com/lifeos/projecttracker/projectview/model/ChainRoute";
import ChainStorySelector from "com/lifeos/projecttracker/projectview/model/ChainStorySelector";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import {
  CHAIN,
  INITIATIVE_SIDE_EFFECTS,
  PAGE_ACTION,
  PROJECT_VIEW,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  RowPressEvent,
  SideEffectPath,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Project view page controller: wiring only. The header binds to the one
 * workspace row; every table reads for itself; every write is a bound action
 * in FE's generated dialog.
 *
 * @namespace com.lifeos.projecttracker.projectview.controller
 */
export default class ProjectView extends PageController {
  private readonly state = new JSONModel({ busy: true, readFailed: false });
  private readonly chain = new JSONModel({ ...CHAIN.DEFAULTS });
  private readonly messaging = new Messaging(this);
  private service?: ProjectViewService;
  private route?: ChainRoute;

  /**
   * Initialises the page state and starts the workspace read.
   */
  public onInit(): void {
    super.onInit();
    this.setModel(this.state, PROJECT_VIEW.UI_MODEL);
    this.setModel(this.chain, CHAIN.MODEL);
    this.service = new ProjectViewService(
      this.getAppComponent().getModel() as ODataModel,
    );
    this.route = new ChainRoute(
      this.getAppComponent().getRouter(),
      HashChanger.getInstance(),
    );
    void this._bindWorkspace(this.service);
  }

  /**
   * Writes a narrative entry against the page's workspace.
   */
  public onButtonAddNarrativeEntryPress(): void {
    void this._runPageAction(PAGE_ACTION.ADD_NARRATIVE_ENTRY);
  }

  /**
   * Adds a story to the current sprint.
   */
  public onButtonAddStoryPress(): void {
    void this._runInitiativeAction(
      PAGE_ACTION.ADD_STORY,
      INITIATIVE_SIDE_EFFECTS.ADD_STORY,
    );
  }

  /**
   * Completes the current sprint.
   */
  public onButtonCompleteInitiativePress(): void {
    void this._runInitiativeAction(
      PAGE_ACTION.COMPLETE,
      INITIATIVE_SIDE_EFFECTS.COMPLETE,
    );
  }

  /**
   * Edits the workspace focus; the dialog opens on the stored one.
   */
  public onButtonEditFocusPress(): void {
    void this._runPageAction(PAGE_ACTION.SAVE_FOCUS);
  }

  /**
   * Plans a sprint, with its first story, into the page's workspace.
   */
  public onButtonPlanSprintPress(): void {
    void this._runPageAction(PAGE_ACTION.PLAN_SPRINT);
  }

  /**
   * Shows the chain of the story a recently completed row belongs to.
   * @param event the table's row press
   */
  public onTableRecentCompletionsRowPress(event: RowPressEvent): void {
    void this._runChainStep(this._selectStoryByReference(event));
  }

  /**
   * Shows the chain of the pressed story.
   * @param event the Stories table's row press
   */
  public onTableStoriesRowPress(event: RowPressEvent): void {
    const row = event.getParameter("bindingContext");
    void this._runChainStep(
      this._selectStory({
        ID: row.getProperty("ID") as string,
        story: row.getProperty("story") as string,
      }),
    );
  }

  /**
   * Shows the chain of the story a queue row belongs to.
   * @param event the queue table's row press
   */
  public onTableTaskQueueRowPress(event: RowPressEvent): void {
    void this._runChainStep(this._selectStoryByReference(event));
  }

  /**
   * Binds the chain, then the page, or raises the page's one failure strip. A
   * store with no workspace leaves the page unbound, so every section reads empty.
   * @param service the data-access layer the read runs through
   * @returns resolves once the page is bound or the failure is shown
   */
  private async _bindWorkspace(service: ProjectViewService): Promise<void> {
    try {
      const page = await service.readWorkspace();
      if (page) {
        // The chain binds before the page context, or every table on the page fails.
        await this._runChainStep(this._showDefaultStory(service, page));
        this.getView()?.setBindingContext(page);
      }
    } catch {
      this.state.setProperty("/readFailed", true);
    } finally {
      this.state.setProperty("/busy", false);
    }
  }

  /**
   * Empties the chain, so no chain table reads against the page row.
   * @param failed whether the chain's failure strip shows
   */
  private _clearChain(failed: boolean): void {
    this.chain.setData({ ...CHAIN.DEFAULTS, failed });
    for (const id of [CHAIN.STORY_CONTAINER_ID, CHAIN.BUILD_TASK_CONTAINER_ID]) {
      this._detachContainer(this.byId(id) as UI5Element);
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
   * Hands back the page's workspace row.
   * @returns the view's binding context
   */
  private _readPage(): Context {
    return this.getView()?.getBindingContext() as Context;
  }

  /**
   * A chain failure is the chain's own strip: the header read stands.
   * @param work the chain step
   * @returns resolves once the step landed or its failure is shown
   */
  private async _runChainStep(work: Promise<void>): Promise<void> {
    try {
      await work;
    } catch {
      this._clearChain(true);
    }
  }

  /**
   * Invokes an Initiative action on the current sprint, then re-reads what it
   * changed on the page. A refusal or a cancel gets no message from the page; a
   * failed read around it does, or the button does nothing silently.
   * @param action the action's qualified name
   * @param paths the page properties and tables the action changes
   * @returns resolves once the action and the re-read settle
   */
  private async _runInitiativeAction(
    action: string,
    paths: readonly SideEffectPath[],
  ): Promise<void> {
    const service = this.service as ProjectViewService;
    const page = this._readPage();
    const initiative = await service
      .readCurrentInitiative(page)
      .catch(() => undefined);
    if (!initiative) {
      this.messaging.showError("currentInitiativeReadFailed");
      return;
    }
    if (!(await this._submitAction(action, initiative))) return;
    await service
      .refreshPage(page, paths)
      .catch(() => this.messaging.showError("pageRefreshFailed"));
  }

  /**
   * Invokes a page-row action; its declared side effects refresh the page.
   * @param action the action's qualified name
   * @returns resolves once the action settles
   */
  private async _runPageAction(action: string): Promise<void> {
    await this._submitAction(action, this._readPage());
  }

  /**
   * Shows one story's chain and reflects it in the route.
   * @param row the story's Milestone key and qualified reference
   * @returns resolves once the chain is bound
   */
  private async _selectStory(row: StoryRow): Promise<void> {
    this.route?.writeStory(row.story);
    await this._showStory(row);
  }

  /**
   * Shows the story a queue or completion row names, re-reading the stories
   * so one added since the page opened is found too.
   * @param event the row press
   * @returns resolves once the chain is bound, or at once for a story not found
   */
  private async _selectStoryByReference(event: RowPressEvent): Promise<void> {
    const storyRef = event
      .getParameter("bindingContext")
      .getProperty("story") as string;
    const row = new ChainStorySelector({
      nextActionStory: null,
      stories: await (this.service as ProjectViewService).readStories(
        this._readPage(),
      ),
    }).findStory(storyRef);
    if (row) await this._selectStory(row);
  }

  /**
   * Shows the route's story, else the default.
   * @param service the data-access layer the reads run through
   * @param page the page's project-view row
   * @returns resolves once the chain is bound
   */
  private async _showDefaultStory(
    service: ProjectViewService,
    page: Context,
  ): Promise<void> {
    const selector = new ChainStorySelector({
      nextActionStory: await service.readNextActionStory(page),
      stories: await service.readStories(page),
    });
    await this._showStory(
      selector.findStory(selector.resolveStory(this.route?.readStory())),
    );
  }

  /**
   * Binds the chain containers to a story's Milestone and its build Task; a
   * story with no build Task shows no Subtasks.
   * @param row the story, or undefined for a workspace with none
   * @returns resolves once both containers are bound
   */
  private async _showStory(row: StoryRow | undefined): Promise<void> {
    if (!row) {
      this._clearChain(false);
      return;
    }
    const build = this.byId(CHAIN.BUILD_TASK_CONTAINER_ID) as UI5Element;
    (this.byId(CHAIN.STORY_CONTAINER_ID) as UI5Element).bindElement({
      path: `${PROJECT_VIEW.MILESTONES_PATH}(${row.ID})`,
    });
    const buildTaskId = await (
      this.service as ProjectViewService
    ).readSprintBuildTaskId(row.ID);
    this.chain.setData({ storyRef: row.story, buildTaskId, failed: false });
    if (buildTaskId) {
      build.bindElement({ path: `${PROJECT_VIEW.TASKS_PATH}(${buildTaskId})` });
    } else {
      this._detachContainer(build);
    }
  }

  /**
   * Invokes an action through FE's generated dialog.
   * @param action the action's qualified name
   * @param contexts the row the action is bound to
   * @returns true once the action landed, false when it was refused or cancelled
   */
  private async _submitAction(action: string, contexts: Context): Promise<boolean> {
    try {
      await this.getExtensionAPI().getEditFlow().invokeAction(action, { contexts });
      return true;
    } catch {
      // The page adds no message of its own to a refusal or a cancel.
      return false;
    }
  }
}
