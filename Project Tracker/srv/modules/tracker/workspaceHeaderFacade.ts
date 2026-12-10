import cds from "@sap/cds";

import { BaseFacade } from "../shared/baseFacade.js";
import { ENTITIES } from "../shared/constants.js";

import { HEADER_ACTIONS } from "./constants.js";
import type {
  ExpandedInitiativeRow,
  HealthQuery,
  MilestoneRow,
} from "./types.js";
import type { WorkspaceHeaderService } from "./workspaceHeaderService.js";
import type { WorkspaceHealthService } from "./workspaceHealthService.js";

/** Handler wiring for the workspace header's form and the per-node health reads. Registration only. */
export class WorkspaceHeaderFacade extends BaseFacade {
  private readonly header: WorkspaceHeaderService;
  private readonly health: WorkspaceHealthService;

  /**
   * Creates the facade bound to a CDS service and the header and health layers.
   * @param srv CDS application service to register handlers on.
   * @param header The header layer the form's actions delegate to.
   * @param health The health layer the sprint and story reads delegate to.
   */
  constructor(
    srv: cds.ApplicationService,
    header: WorkspaceHeaderService,
    health: WorkspaceHealthService,
  ) {
    super(srv, "workspaceHeader");
    this.header = header;
    this.health = health;
  }

  /** Registers every handler this facade owns. */
  registerHandlers(): void {
    this._registerFormIdentity();
    this._registerFormGuards();
    this._registerFormWrites();
    this._registerHealthReads();
  }

  /**
   * Registers the identity handler first, so it runs ahead of any statement a
   * guard or a write issues.
   */
  private _registerFormIdentity(): void {
    this.srv.before(
      [HEADER_ACTIONS.SAVE_FOCUS, HEADER_ACTIONS.ADD_NARRATIVE_ENTRY],
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleSetFormIdentity,
        "before-action",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.before(
      HEADER_ACTIONS.COMPLETE,
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleSetFormIdentity,
        "before-action",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
  }

  /** Registers the guards that refuse a form write before anything is written. */
  private _registerFormGuards(): void {
    this.srv.before(
      [HEADER_ACTIONS.SAVE_FOCUS, HEADER_ACTIONS.ADD_NARRATIVE_ENTRY],
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleCheckWorkspaceTarget,
        "before-action",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.before(
      HEADER_ACTIONS.ADD_NARRATIVE_ENTRY,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleCheckNarrativeEntry,
        "before-addNarrativeEntry",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.before(
      HEADER_ACTIONS.COMPLETE,
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleCheckCompletion,
        "before-complete",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
  }

  /** Registers the form's three writes. */
  private _registerFormWrites(): void {
    this.srv.on(
      HEADER_ACTIONS.SAVE_FOCUS,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleSaveFocus,
        "on-saveFocus",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.on(
      HEADER_ACTIONS.ADD_NARRATIVE_ENTRY,
      ENTITIES.PROJECT_VIEW,
      this.wrapHandler(
        this._handleAddNarrativeEntry,
        "on-addNarrativeEntry",
        "ProjectView",
        "tracker.handler.failed",
      ),
    );
    this.srv.on(
      HEADER_ACTIONS.COMPLETE,
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleCompleteInitiative,
        "on-complete",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
  }

  /** Registers the handlers that fill health on a sprint or a story read. */
  private _registerHealthReads(): void {
    this.srv.after(
      "READ",
      ENTITIES.INITIATIVE,
      this.wrapHandler(
        this._handleReadInitiativeHealth,
        "after-READ",
        "Initiatives",
        "tracker.handler.failed",
      ),
    );
    this.srv.after(
      "READ",
      ENTITIES.MILESTONE,
      this.wrapHandler(
        this._handleReadMilestoneHealth,
        "after-READ",
        "Milestones",
        "tracker.handler.failed",
      ),
    );
  }

  /**
   * Makes the form's writes Sandro's.
   * @returns Nothing; the request's identity is replaced.
   */
  private _handleSetFormIdentity = (): void => this.header.setFormIdentity();

  /**
   * Refuses a workspace write whose workspace does not exist.
   * @param req The focus or narrative entry request.
   * @returns Resolves once the workspace is found.
   */
  private _handleCheckWorkspaceTarget = (req: cds.Request): Promise<void> =>
    this.header.checkWorkspaceTarget(req);

  /**
   * Applies the narrative entry's kind and text rules.
   * @param req The narrative entry request.
   * @returns Nothing; errors accumulate on the request.
   */
  private _handleCheckNarrativeEntry = (req: cds.Request): void =>
    this.header.checkNarrativeEntry(req);

  /**
   * Applies the completion's status and git-fact rules.
   * @param req The completion request.
   * @returns Resolves once any error has accumulated on the request.
   */
  private _handleCheckCompletion = (req: cds.Request): Promise<void> =>
    this.header.checkCompletion(req);

  /**
   * Stores the focus and logs the change.
   * @param req The focus request.
   * @returns Resolves once both are written.
   */
  private _handleSaveFocus = (req: cds.Request): Promise<void> =>
    this.header.saveFocus(req);

  /**
   * Logs one narrative entry.
   * @param req The narrative entry request.
   * @returns Resolves once it is written.
   */
  private _handleAddNarrativeEntry = (req: cds.Request): Promise<void> =>
    this.header.addNarrativeEntry(req);

  /**
   * Completes a sprint, warning about open work.
   * @param req The completion request.
   * @returns The stories still holding open work.
   */
  private _handleCompleteInitiative = (req: cds.Request): Promise<string[]> =>
    this.header.submitInitiativeCompletion(req);

  /**
   * Fills each sprint's health on a sprint read.
   * @param rows The Initiative rows read.
   * @param req The read, whose columns say whether it asked for the band.
   * @returns Resolves once every row that asked for it carries its band.
   */
  private _handleReadInitiativeHealth = (
    rows: ExpandedInitiativeRow | ExpandedInitiativeRow[],
    req: cds.Request,
  ): Promise<void> =>
    this.health.applyInitiativeHealth(
      Array.isArray(rows) ? rows : [rows],
      req.query as HealthQuery,
    );

  /**
   * Fills each story's health on a story read.
   * @param rows The Milestone rows read.
   * @param req The read, whose columns say whether it asked for the band.
   * @returns Resolves once every row that asked for it carries its band.
   */
  private _handleReadMilestoneHealth = (
    rows: MilestoneRow | MilestoneRow[],
    req: cds.Request,
  ): Promise<void> =>
    this.health.applyMilestoneHealth(
      Array.isArray(rows) ? rows : [rows],
      req.query as HealthQuery,
    );
}
