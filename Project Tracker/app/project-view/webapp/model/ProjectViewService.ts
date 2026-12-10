import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";
import {
  PAGE_READ,
  PROJECT_VIEW,
  STORY_READ,
} from "com/lifeos/projecttracker/projectview/model/constants";
import type {
  SideEffectPath,
  StoryRow,
} from "com/lifeos/projecttracker/projectview/model/types";

/**
 * ProjectViewService — owns every OData V4 call the project view's controller
 * makes. The tables read for themselves; this class reads only what the
 * controller needs to bind them.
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
   * Hands back the current Initiative's context, which its actions are
   * invoked on.
   * @param page the page's project-view row
   * @returns the Initiative's context
   */
  public async readCurrentInitiative(page: Context): Promise<Context> {
    const initiativeId = (await page.requestProperty(
      PROJECT_VIEW.CURRENT_INITIATIVE_ID,
    )) as string;
    return this.model
      .bindContext(`${PROJECT_VIEW.INITIATIVES_PATH}(${initiativeId})`)
      .getBoundContext() as Context;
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
   * Re-reads what an Initiative action changed on the page; its own side
   * effects can only name the Initiative.
   * @param page the page's project-view row
   * @param paths the page properties and tables the action changed
   * @returns resolves once the re-read lands
   */
  public async refreshPage(
    page: Context,
    paths: readonly SideEffectPath[],
  ): Promise<void> {
    await page.requestSideEffects([...paths]);
  }
}
