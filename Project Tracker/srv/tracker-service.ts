import cds from "@sap/cds";

import { ProjectViewService } from "./modules/tracker/projectViewService.js";
import { RegisterCellService } from "./modules/tracker/registerCellService.js";
import { SprintPlanningFacade } from "./modules/tracker/sprintPlanningFacade.js";
import { SprintPlanningService } from "./modules/tracker/sprintPlanningService.js";
import { TrackerFacade } from "./modules/tracker/trackerFacade.js";
import { WorkspaceHeaderFacade } from "./modules/tracker/workspaceHeaderFacade.js";
import { TrackerService as TrackerLogic } from "./modules/tracker/trackerService.js";
import { WorkspaceHeaderService } from "./modules/tracker/workspaceHeaderService.js";
import { WorkspaceHealthService } from "./modules/tracker/workspaceHealthService.js";

/** TrackerService — the one CAP service behind the verbs and the project view. */
export default class TrackerService extends cds.ApplicationService {
  /**
   * Registers every handler this service owns.
   * @returns Resolves once base service initialization completes.
   */
  async init(): Promise<void> {
    const sections = new ProjectViewService();
    const header = new WorkspaceHeaderService();
    const health = new WorkspaceHealthService();
    new TrackerFacade(
      this,
      new TrackerLogic(sections, header, health),
      sections,
      new RegisterCellService(),
    ).registerHandlers();
    new WorkspaceHeaderFacade(this, header, health).registerHandlers();
    new SprintPlanningFacade(
      this,
      new SprintPlanningService(this, sections),
      header,
    ).registerHandlers();
    return super.init();
  }
}
