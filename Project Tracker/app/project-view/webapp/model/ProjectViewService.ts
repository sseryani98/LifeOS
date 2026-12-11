import CoreMessaging from "sap/ui/core/Messaging";
import type Message from "sap/ui/core/message/Message";
import MessageType from "sap/ui/core/message/MessageType";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataContextBinding from "sap/ui/model/odata/v4/ODataContextBinding";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import {
  DIALOG_ACTION,
  INITIATIVE_SIDE_EFFECTS,
  PAGE_READ,
  PROJECT_VIEW,
  SPRINT_PLANNING,
  STORY_READ,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  PlanningSource,
  SideEffectPath,
  SprintPlan,
  SprintStory,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * Owns every OData V4 call the project view's controller
 * makes. The tables read for themselves; this class reads only what the
 * controller needs to bind them, and makes the custom dialogs' writes.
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
   * first row of the view is the page.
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
   * Reads the workspace's stories in the Stories table's order, so the
   * newest is last for the default.
   * @param page the page's project-view row
   * @returns each story's Milestone key and qualified reference
   */
  public async readStories(page: Context): Promise<StoryRow[]> {
    const contexts = await this.model
      .bindList(STORY_READ.NAVIGATION, page, undefined, undefined, {
        ...STORY_READ.PARAMETERS,
      })
      .requestContexts(0, Infinity);
    return contexts.map(context => {
      const { ID, story } = context.getObject() as StoryRow;
      return { ID, story };
    });
  }

  /**
   * Finds the story's own sprint-build Task, whose steps the Subtasks table lists.
   * @param milestoneId the story's Milestone key
   * @returns the Task's key, or null when the story has no build stage
   */
  public async readSprintBuildTaskId(milestoneId: string): Promise<string | null> {
    const [context] = await this.model
      .bindList(
        `${PROJECT_VIEW.MILESTONES_PATH}(${milestoneId})/${STORY_READ.TASKS_NAVIGATION}`,
        undefined,
        undefined,
        undefined,
        { ...STORY_READ.BUILD_TASK_PARAMETERS },
      )
      .requestContexts(0, 1);
    return (context?.getProperty("ID") as string | undefined) ?? null;
  }

  /**
   * Reads the story the page's next action names, the chain's default.
   * @param page the page's project-view row
   * @returns the story's qualified reference, or null when nothing is left to do
   */
  public async readNextActionStory(page: Context): Promise<string | null> {
    return (await page.requestProperty(PROJECT_VIEW.NEXT_ACTION_STORY)) as
      | string
      | null;
  }

  /**
   * Adds one story to the sprint picked as target, then re-reads what it
   * changed on the page. Its position and its author are the server's.
   * @param page the page's project-view row
   * @param initiativeId the sprint the story is added to
   * @param story the story's fields
   * @returns the warnings the save carried
   */
  public async addStory(
    page: Context,
    initiativeId: string,
    story: SprintStory,
  ): Promise<string[]> {
    return this._runWrite(
      page,
      `${PROJECT_VIEW.INITIATIVES_PATH}(ID=${initiativeId})/${DIALOG_ACTION.ADD_STORY}`,
      { ...story },
      INITIATIVE_SIDE_EFFECTS.ADD_STORY,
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
   * Completes the page's current sprint with its git facts. The open work it
   * warns about was named before the write, so its warning is dropped here.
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
      PROJECT_VIEW.CURRENT_INITIATIVE_ID,
    )) as string;
    await this._runWrite(
      page,
      `${PROJECT_VIEW.INITIATIVES_PATH}(ID=${initiativeId})/${DIALOG_ACTION.COMPLETE}`,
      { mergeCommit, tag },
      INITIATIVE_SIDE_EFFECTS.COMPLETE,
    );
  }

  /**
   * Plans a sprint into the page's own workspace, then re-reads what it
   * changed on the page, which then names the new sprint as current.
   * @param page the page's project-view row
   * @param plan the sprint's name, goal and branch, and its rows in order
   * @returns the warnings the save carried, such as open work left behind
   */
  public async submitSprintPlan(
    page: Context,
    plan: SprintPlan,
  ): Promise<string[]> {
    const workspaceId = (await page.requestProperty(PROJECT_VIEW.KEY)) as string;
    return this._runWrite(
      page,
      `${PROJECT_VIEW.WORKSPACES_PATH}(ID=${workspaceId})/${DIALOG_ACTION.PLAN_SPRINT}`,
      { ...plan },
      INITIATIVE_SIDE_EFFECTS.PLAN_SPRINT,
    );
  }

  /**
   * Invokes one bound operation, takes the warnings it carried off the message
   * model, so each is shown once by the caller and never by a later write,
   * then re-reads what it changed on the page. A failed re-read rejects under
   * its own key: the write stands, so it is no refusal.
   * @param page the page's project-view row
   * @param path the operation's deferred path
   * @param parameters the operation's parameters, by name
   * @param paths the page properties and tables the write changes
   * @returns the warnings' texts
   */
  private async _runWrite(
    page: Context,
    path: string,
    parameters: Record<string, unknown>,
    paths: readonly SideEffectPath[],
  ): Promise<string[]> {
    const operation = this.model.bindContext(path) as ODataContextBinding;
    for (const [name, value] of Object.entries(parameters)) {
      operation.setParameter(name, value);
    }
    const earlier = new Set(this._readMessages());
    await operation.invoke();
    const warnings = this._readMessages().filter(
      message =>
        !earlier.has(message) && message.getType() === MessageType.Warning,
    );
    CoreMessaging.removeMessages(warnings);
    await page.requestSideEffects([...paths]).catch(() => {
      throw new Error(DIALOG_ACTION.KEYS.REFRESH_FAILED);
    });
    return warnings.map(message => message.getMessage());
  }

  /**
   * Reads every message the UI5 message model holds.
   * @returns the messages
   */
  private _readMessages(): Message[] {
    return CoreMessaging.getMessageModel().getData() as Message[];
  }
}
