import CoreMessaging from "sap/ui/core/Messaging";
import type Message from "sap/ui/core/message/Message";
import MessageType from "sap/ui/core/message/MessageType";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataContextBinding from "sap/ui/model/odata/v4/ODataContextBinding";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import {
  HEADER_ACTION,
  PAGE_READ,
  PLANNING_ACTION,
  PROJECT_VIEW,
  SPRINT_PLANNING,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  ChainPageData,
  PlanningSource,
  SprintPlan,
  SprintStory,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * ProjectViewService — owns every OData V4 call the project view makes.
 */
export default class ProjectViewService {
  private readonly model: ODataModel;

  /**
   * @param model the app's default TrackerService OData V4 model
   */
  public constructor(model: ODataModel) {
    this.model = model;
  }

  /**
   * Reads the workspace the page renders. Slice 1 holds one workspace, so the
   * first row of the view is the page. The chain and registers ride on this
   * read, so neither section makes its own call.
   * @returns the workspace's context, or undefined when the store holds none
   */
  public async readWorkspace(): Promise<Context | undefined> {
    const [context] = await this.model
      .bindList(PROJECT_VIEW.PATH, undefined, undefined, undefined, {
        ...PAGE_READ.PARAMETERS,
      })
      .requestContexts(0, 1);
    return context;
  }

  /**
   * Fetches nothing new: the page read already holds chains and registers.
   * @param page the page's project-view row
   * @returns the row with its chains and registers
   */
  public async readChainSource(page: Context): Promise<ChainPageData> {
    return (await page.requestObject()) as ChainPageData;
  }

  /**
   * Writes one narrative entry against the page's workspace, then re-reads the
   * page. The server writes as the human; the page never names an actor.
   * @param page the page's project-view row
   * @param kind the narrative kind code
   * @param text the entry's text
   * @returns resolves once the entry is written and the page re-read
   */
  public async addNarrativeEntry(
    page: Context,
    kind: string,
    text: string,
  ): Promise<void> {
    await this._runOperation(
      page,
      `${PROJECT_VIEW.WORKSPACES_PATH}(ID=${await this._readWorkspaceId(page)})/${HEADER_ACTION.ADD_NARRATIVE_ENTRY}`,
      { kind, text },
    );
  }

  /**
   * Adds one story to the sprint picked as target, then re-reads the page. Its
   * position and its author are the server's, so neither is sent.
   * @param page the page's project-view row
   * @param initiativeId the sprint the story is added to
   * @param story the story's fields
   * @returns resolves once the story is added and the page re-read
   */
  public async addStory(
    page: Context,
    initiativeId: string,
    story: SprintStory,
  ): Promise<void> {
    await this._runOperation(
      page,
      `${PROJECT_VIEW.INITIATIVES_PATH}(ID=${initiativeId})/${PLANNING_ACTION.ADD_STORY}`,
      { ...story },
    );
  }

  /**
   * Reads what the planning dialog pre-fills from, fresh on every open: the
   * current sprint, every sprint with its story IDs, and the open work notice.
   * @param page the page's project-view row
   * @returns the planning snapshot
   */
  public async readPlanningSource(page: Context): Promise<PlanningSource> {
    return (await this.model
      .bindContext(page.getPath(), undefined, {
        ...SPRINT_PLANNING.SOURCE_PARAMETERS,
      })
      .requestObject()) as PlanningSource;
  }

  /**
   * Plans a sprint into the page's own workspace, then re-reads the page, which
   * then names the new sprint as current.
   * @param page the page's project-view row
   * @param plan the sprint's name, goal and branch, and its rows in order
   * @returns the warnings the save carried, such as open work left behind
   */
  public async submitSprintPlan(
    page: Context,
    plan: SprintPlan,
  ): Promise<string[]> {
    await this._runOperation(
      page,
      `${PROJECT_VIEW.WORKSPACES_PATH}(ID=${await this._readWorkspaceId(page)})/${PLANNING_ACTION.PLAN_SPRINT}`,
      { ...plan },
    );
    return this._clearWarnings();
  }

  /**
   * Stores the page's workspace focus, then re-reads the page. An empty focus
   * is sent as it is: clearing is a legal save.
   * @param page the page's project-view row
   * @param currentFocus the new focus
   * @returns resolves once the focus is stored and the page re-read
   */
  public async saveFocus(page: Context, currentFocus: string): Promise<void> {
    await this._runOperation(
      page,
      `${PROJECT_VIEW.WORKSPACES_PATH}(ID=${await this._readWorkspaceId(page)})/${HEADER_ACTION.SAVE_FOCUS}`,
      { currentFocus },
    );
  }

  /**
   * Completes the page's current sprint with its git facts, then re-reads the
   * page, which then names the next sprint as current.
   * @param page the page's project-view row
   * @param mergeCommit the merge commit
   * @param tag the tag
   * @returns resolves once the sprint is complete and the page re-read
   */
  public async submitInitiativeCompletion(
    page: Context,
    mergeCommit: string,
    tag: string,
  ): Promise<void> {
    const initiativeId = (await page.requestProperty(
      PROJECT_VIEW.CURRENT_INITIATIVE_KEY,
    )) as string;
    await this._runOperation(
      page,
      `${PROJECT_VIEW.INITIATIVES_PATH}(ID=${initiativeId})/${HEADER_ACTION.COMPLETE}`,
      { mergeCommit, tag },
    );
  }

  /**
   * Invokes one bound operation with its parameters and, once it lands,
   * re-reads the page row and everything bound beneath it.
   * @param page the page's project-view row
   * @param path the operation's deferred path
   * @param parameters the operation's parameters, by name
   * @returns resolves once the operation landed and the page re-read
   */
  private async _runOperation(
    page: Context,
    path: string,
    parameters: Record<string, unknown>,
  ): Promise<void> {
    const operation = this.model.bindContext(path) as ODataContextBinding;
    for (const [name, value] of Object.entries(parameters)) {
      operation.setParameter(name, value);
    }
    await operation.invoke();
    await page.requestSideEffects([{ $NavigationPropertyPath: "" }]);
  }

  /**
   * Takes the warnings a write carried off the message model, so each is shown
   * once, by the caller, and not again on the next write.
   * @returns the warnings' texts
   */
  private _clearWarnings(): string[] {
    const warnings = (
      CoreMessaging.getMessageModel().getData() as Message[]
    ).filter(message => message.getType() === MessageType.Warning);
    CoreMessaging.removeMessages(warnings);
    return warnings.map(message => message.getMessage());
  }

  /**
   * Reads the page's workspace key; the view row's key is the workspace's own.
   * @param page the page's project-view row
   * @returns the workspace identifier
   */
  private async _readWorkspaceId(page: Context): Promise<string> {
    return (await page.requestProperty(PROJECT_VIEW.KEY)) as string;
  }
}
