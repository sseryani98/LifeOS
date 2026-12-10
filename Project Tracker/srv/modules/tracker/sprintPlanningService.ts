import { randomUUID } from "node:crypto";

import type cds from "@sap/cds";

import { MessagingUtility } from "../shared/messagingUtility.js";

import { HEADER_FORM, SPRINT_PLANNING } from "./constants.js";
import { ProjectViewMapper } from "./projectViewMapper.js";
import type { ProjectViewService } from "./projectViewService.js";
import { SprintPlanningDataService } from "./sprintPlanningDataService.js";
import { SprintPlanningMapper } from "./sprintPlanningMapper.js";
import { SprintPlanningValidator } from "./sprintPlanningValidator.js";
import { WorkspaceHeaderDataService } from "./workspaceHeaderDataService.js";
import { WorkspaceHeaderMapper } from "./workspaceHeaderMapper.js";
import type {
  PlanSprintDefaults,
  PriorSprintOpenItem,
  SprintPlanInput,
  SprintStoryInput,
  StoryTargetRow,
} from "./types.js";

/**
 * The planning dialog's writes. Each inserts through the service, so the
 * shared create-handlers judge every sprint and story row, and logs exactly one
 * Activity row as the one human, inside the action's own transaction: any
 * refused row rolls the whole write back, log row included.
 */
export class SprintPlanningService {
  private readonly data: SprintPlanningDataService;
  private readonly validator: SprintPlanningValidator;
  private readonly sections: ProjectViewService;
  private readonly header: WorkspaceHeaderDataService;

  /**
   * Wires the layer with its data access, its validator and the notice's source.
   * The current sprint is read through the header's own query, so the proposed
   * successor is always to the sprint the header shows.
   * @param srv The service every sprint and story insert dispatches through.
   * @param sections The project-view layer the prior-sprint notice comes from.
   */
  constructor(srv: cds.Service, sections: ProjectViewService) {
    this.data = new SprintPlanningDataService(srv);
    this.validator = new SprintPlanningValidator();
    this.sections = sections;
    this.header = new WorkspaceHeaderDataService();
  }

  /**
   * Refuses a story added to a sprint that does not exist, or to one that is
   * not Active, naming the Active sprints of its workspace.
   * @param req The Add Story request.
   */
  async checkStoryTarget(req: cds.Request): Promise<void> {
    const target = await this.data.readStoryTarget(this._readTargetKey(req));
    if (!target) {
      req.reject(HEADER_FORM.NOT_FOUND_STATUS, HEADER_FORM.KEYS.INITIATIVE_NOT_FOUND);
      return;
    }
    this.validator.validateAddStoryTarget(
      req,
      target.status_code,
      await this.data.readActiveInitiativeNames(target.workspaceId),
    );
  }

  /**
   * Proposes the next sprint: the current one's name with its last number
   * incremented, and a branch named after it.
   * @param req The defaults request, bound to the project view.
   * @returns The name and branch the dialog opens with.
   */
  async buildSprintDefaults(req: cds.Request): Promise<PlanSprintDefaults> {
    const current = await this.header.readCurrentInitiative(
      this._readTargetKey(req),
    );
    return SprintPlanningMapper.toSprintDefaults(current?.name);
  }

  /**
   * Plans a sprint: one Active sprint above every existing one, born with its
   * first story, and one log row. Open work on an earlier Active sprint warns
   * and never refuses.
   * @param req The Plan Sprint request, already validated.
   * @returns The created sprint.
   */
  async submitSprintPlan(req: cds.Request): Promise<Record<string, unknown>> {
    const workspaceId = this._readTargetKey(req);
    const plan = req.data as SprintPlanInput;
    await this.data.readLockedWorkspace(workspaceId);
    const openWork = await this.sections.listPriorSprintOpenWork(workspaceId);
    const initiativeId = randomUUID();
    await this.data.insertInitiative(
      SprintPlanningMapper.toInitiativeRow(
        initiativeId,
        plan,
        workspaceId,
        (await this.data.readHighestInitiativePosition(workspaceId)) +
          SPRINT_PLANNING.POSITION_GAP,
      ),
    );
    await this.data.insertMilestone(
      SprintPlanningMapper.toMilestoneRow(
        randomUUID(),
        plan,
        initiativeId,
        SPRINT_PLANNING.FIRST_STORY_POSITION,
      ),
    );
    await this.data.insertActivity(
      WorkspaceHeaderMapper.toActivityRow(
        SPRINT_PLANNING.KIND.SPRINT_PLANNED,
        await this.data.readWorkspaceSlug(workspaceId),
        workspaceId,
        { initiativeId, stories: [plan.storyId] },
      ),
    );
    if (openWork.length > 0) {
      this._raisePriorOpenWorkWarning(req, String(plan.name), openWork);
    }
    return this.data.readInitiative(initiativeId);
  }

  /**
   * Adds one story to an Active sprint, after its highest story, and logs it.
   * @param req The Add Story request, already validated.
   * @returns The created story.
   */
  async submitStory(req: cds.Request): Promise<Record<string, unknown>> {
    const initiativeId = this._readTargetKey(req);
    const story = req.data as SprintStoryInput;
    // checkStoryTarget has already refused a sprint that does not exist.
    const target = (await this.data.readStoryTarget(initiativeId)) as StoryTargetRow;
    const milestoneId = randomUUID();
    await this.data.insertMilestone(
      SprintPlanningMapper.toMilestoneRow(
        milestoneId,
        story,
        initiativeId,
        (await this.data.readHighestStoryPosition(initiativeId)) +
          SPRINT_PLANNING.POSITION_GAP,
      ),
    );
    await this.data.insertActivity(
      WorkspaceHeaderMapper.toActivityRow(
        SPRINT_PLANNING.KIND.STORY_ADDED,
        ProjectViewMapper.toStoryReference({
          workspaceSlug: target.slug,
          storyId: String(story.storyId),
        }),
        target.workspaceId,
        { initiativeId, milestoneId },
      ),
    );
    return this.data.readMilestone(milestoneId);
  }

  /**
   * Warns once that the plan landed beside open work, naming each sprint and
   * story and that the header now shows the new sprint.
   * @param req The Plan Sprint request.
   * @param name The planned sprint's name.
   * @param openWork The open stories of the earlier Active sprints.
   */
  private _raisePriorOpenWorkWarning(
    req: cds.Request,
    name: string,
    openWork: PriorSprintOpenItem[],
  ): void {
    req.warn({
      code: SPRINT_PLANNING.KEYS.PRIOR_INITIATIVE_OPEN,
      message: MessagingUtility.getText(
        SPRINT_PLANNING.KEYS.PRIOR_INITIATIVE_OPEN,
        [name, SprintPlanningMapper.toOpenWorkSummary(openWork)],
      ),
    });
  }

  /**
   * Reads the key of the row a bound action was called on.
   * @param req The action request.
   * @returns The row's identifier.
   */
  private _readTargetKey(req: cds.Request): string {
    return (req.params[req.params.length - 1] as { ID: string }).ID;
  }
}
