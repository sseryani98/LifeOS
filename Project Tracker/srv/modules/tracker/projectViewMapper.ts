import { REFERENCE } from "../shared/constants.js";

import { CRITICALITY, DISPLAY_TEXT } from "./constants.js";
import { SprintPlanningMapper } from "./sprintPlanningMapper.js";
import type {
  HealthReasonLine,
  NextActionFields,
  OpenSprintStageRow,
  PriorSprintOpenItem,
  ProjectViewPresentation,
  ProjectViewRow,
  StageFactRow,
  StoryStages,
} from "./types.js";

/** Shape translation between stage facts and the project view's sections. */
export class ProjectViewMapper {
  /**
   * Buckets a workspace's stages into stories, each carrying the positions the
   * candidate order ranks by.
   * @param stages The stages read, across any number of stories.
   * @returns One entry per story.
   */
  static groupStories(stages: StageFactRow[]): StoryStages[] {
    const stories = new Map<string, StoryStages>();
    for (const stage of stages) {
      const story = stories.get(stage.milestone_ID);
      if (story) story.tasks.push(stage);
      else stories.set(stage.milestone_ID, ProjectViewMapper._toStory(stage));
    }
    return [...stories.values()];
  }

  /**
   * Reads one code's colour from its domain's map.
   * @param byCode The domain's criticality per code.
   * @param code The code, null when there is nothing to colour.
   * @returns The criticality, neutral for an unmapped code, null for no code.
   */
  static toCriticality(
    byCode: Record<string, number>,
    code: unknown,
  ): number | null {
    if (code === null || code === undefined) return null;
    return byCode[String(code)] ?? CRITICALITY.NONE;
  }

  /**
   * Derives the view's colours and text cells from the values the read filled,
   * so the page renders each from an annotation and formats nothing.
   * @param row The project-view row, its sections and health already filled.
   * @returns The elements to set on the row.
   */
  static toPresentationFields(row: ProjectViewRow): ProjectViewPresentation {
    const failed = row.gateFailed as number | null | undefined;
    const openWork = row.priorSprintOpenWork as PriorSprintOpenItem[] | null | undefined;
    return {
      healthCriticality: ProjectViewMapper.toCriticality(CRITICALITY.HEALTH, row.health),
      gateCriticality:
        typeof failed === "number"
          ? failed > 0
            ? CRITICALITY.GATE.FAILED
            : CRITICALITY.GATE.PASSED
          : null,
      healthReasonsText: ProjectViewMapper._toReasonsText(
        row.healthReasons as HealthReasonLine[] | null | undefined,
      ),
      priorSprintOpenWorkText: openWork?.length
        ? SprintPlanningMapper.toOpenWorkSummary(openWork)
        : null,
    };
  }

  /**
   * Shapes open stages into the prior-sprint notice: one entry per story, in
   * the order the stages arrive.
   * @param stages The open stages of the Active sprints.
   * @returns Each sprint and story holding open work, once.
   */
  static toPriorSprintOpenWork(
    stages: OpenSprintStageRow[],
  ): PriorSprintOpenItem[] {
    const items = new Map<string, PriorSprintOpenItem>();
    for (const stage of stages) {
      const storyRef = ProjectViewMapper.toStoryReference(stage);
      items.set(storyRef, { initiativeName: stage.initiativeName, storyRef });
    }
    return [...items.values()];
  }

  /**
   * Shapes a resolved stage into the view's flat next-action elements.
   * @param task The resolved stage.
   * @param tier Its story's tier.
   * @returns The elements to set on the view row.
   */
  static toNextActionFields(
    task: StageFactRow,
    tier: number,
  ): NextActionFields {
    return {
      nextActionStory: ProjectViewMapper.toStoryReference(task),
      nextActionStepCode: task.step_code,
      nextActionLabel: task.stepName,
      nextActionDescription: task.stepDescription,
      nextActionKind: task.stepKind,
      nextActionKindCriticality: task.kindCriticality,
      nextActionDriver: task.driver,
      nextActionRequiresHuman: task.requiresHuman,
      nextActionStatus: task.status_code,
      nextActionStatusText: task.statusName,
      nextActionStatusCriticality: task.statusCriticality,
      nextActionTier: tier,
    };
  }

  /**
   * Builds the target a stage's events are filed under.
   * @param stage The stage.
   * @returns The `{workspace}/{story}#{stage}` target.
   */
  static toStageTarget(stage: StageFactRow): string {
    return `${ProjectViewMapper.toStoryReference(stage)}${REFERENCE.STAGE_SEPARATOR}${stage.step_code}`;
  }

  /**
   * Builds the workspace-qualified reference of a stage's story.
   * @param stage The stage.
   * @returns The `{workspace}/{story}` reference.
   */
  static toStoryReference(
    stage: Pick<StageFactRow, "workspaceSlug" | "storyId">,
  ): string {
    return `${stage.workspaceSlug}${REFERENCE.STORY_SEPARATOR}${stage.storyId}`;
  }

  /**
   * Lays the reason walk out one line per reason, each indented by its depth,
   * so the walk reads from the workspace down to the row that set it.
   * @param reasons The walk, outermost first.
   * @returns The walk as text, or null for a Healthy workspace.
   */
  private static _toReasonsText(
    reasons: HealthReasonLine[] | null | undefined,
  ): string | null {
    if (!reasons?.length) return null;
    return reasons
      .map(
        reason =>
          DISPLAY_TEXT.REASON_INDENT.repeat(reason.depth) +
          reason.target +
          DISPLAY_TEXT.REASON_SEPARATOR +
          reason.detail,
      )
      .join(DISPLAY_TEXT.LINE_BREAK);
  }

  /**
   * Opens a story bucket from its first stage.
   * @param stage The first stage read for the story.
   * @returns The story, holding that one stage.
   */
  private static _toStory(stage: StageFactRow): StoryStages {
    return {
      milestoneId: stage.milestone_ID,
      initiativePosition: stage.initiativePosition,
      milestonePosition: stage.milestonePosition,
      tasks: [stage],
    };
  }
}
