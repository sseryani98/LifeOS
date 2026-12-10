import cds from "@sap/cds";

import { BaseFacade } from "../shared/baseFacade.js";
import { ENTITIES } from "../shared/constants.js";

import { SPRINT_PLANNING } from "./constants.js";
import type { SprintPlanningService } from "./sprintPlanningService.js";
import type { PlanSprintDefaults } from "./types.js";
import type { WorkspaceHeaderService } from "./workspaceHeaderService.js";

/** Handler wiring for the planning dialog's actions and its defaults. Registration only. */
export class SprintPlanningFacade extends BaseFacade {
  private readonly planning: SprintPlanningService;
  private readonly header: WorkspaceHeaderService;

  /**
   * Creates the facade bound to a CDS service and the planning and header layers.
   * @param srv CDS application service to register handlers on.
   * @param planning The planning layer the planning actions delegate to.
   * @param header The header layer owning the form identity and workspace check.
   */
  constructor(
    srv: cds.ApplicationService,
    planning: SprintPlanningService,
    header: WorkspaceHeaderService,
  ) {
    super(srv, "sprintPlanning");
    this.planning = planning;
    this.header = header;
  }

  /** Registers every handler this facade owns. */
  registerHandlers(): void {
    this._registerFormIdentity();
    this._registerFormGuards();
    this._registerFormWrites();
  }

  /**
   * Registers the identity handler first, so it runs ahead of any statement a
   * guard or a write issues.
   */
  private _registerFormIdentity(): void {
    this.srv.before(
      SPRINT_PLANNING.ACTIONS.PLAN_SPRINT,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleSetFormIdentity,
        "before-planSprint",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.before(
      SPRINT_PLANNING.ACTIONS.ADD_STORY,
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleSetFormIdentity,
        "before-addStory",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
  }

  /** Registers the guards that refuse a planning write before anything is written. */
  private _registerFormGuards(): void {
    this.srv.before(
      SPRINT_PLANNING.ACTIONS.PLAN_SPRINT,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleCheckWorkspaceTarget,
        "before-planSprint",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.before(
      SPRINT_PLANNING.ACTIONS.ADD_STORY,
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleCheckStoryTarget,
        "before-addStory",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
  }

  /** Registers the dialog's two writes and the defaults it opens with. */
  private _registerFormWrites(): void {
    this.srv.on(
      SPRINT_PLANNING.ACTIONS.PLAN_SPRINT,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handlePlanSprint,
        "on-planSprint",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.on(
      SPRINT_PLANNING.ACTIONS.PLAN_SPRINT_DEFAULTS,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleProposeSprintDefaults,
        "on-planSprintDefaults",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.on(
      SPRINT_PLANNING.ACTIONS.ADD_STORY,
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleAddStory,
        "on-addStory",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
  }

  /**
   * Makes the dialog's writes Sandro's.
   * @returns Nothing; the request's identity is replaced.
   */
  private _handleSetFormIdentity = (): void => this.header.setFormIdentity();

  /**
   * Refuses a plan into a workspace that does not exist.
   * @param req The Plan Sprint request.
   * @returns Resolves once the workspace is found.
   */
  private _handleCheckWorkspaceTarget = (req: cds.Request): Promise<void> =>
    this.header.checkWorkspaceTarget(req);

  /**
   * Refuses a story added to a sprint that does not exist or is not Active.
   * @param req The Add Story request.
   * @returns Resolves once any error has accumulated on the request.
   */
  private _handleCheckStoryTarget = (req: cds.Request): Promise<void> =>
    this.planning.checkStoryTarget(req);

  /**
   * Plans the sprint and its stories.
   * @param req The Plan Sprint request.
   * @returns The created sprint.
   */
  private _handlePlanSprint = (
    req: cds.Request,
  ): Promise<Record<string, unknown>> => this.planning.submitSprintPlan(req);

  /**
   * Proposes the next sprint's name and branch.
   * @param req The defaults request.
   * @returns The name and branch the dialog opens with.
   */
  private _handleProposeSprintDefaults = (
    req: cds.Request,
  ): Promise<PlanSprintDefaults> => this.planning.buildSprintDefaults(req);

  /**
   * Adds the story to its sprint.
   * @param req The Add Story request.
   * @returns The created story.
   */
  private _handleAddStory = (
    req: cds.Request,
  ): Promise<Record<string, unknown>> => this.planning.submitStory(req);
}
