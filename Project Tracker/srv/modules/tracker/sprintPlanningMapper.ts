import { CODES } from "../shared/constants.js";

import { SPRINT_PLANNING } from "./constants.js";
import type {
  PlanSprintDefaults,
  PriorSprintOpenItem,
  SprintPlanInput,
  SprintStoryInput,
} from "./types.js";

/** Shape translation between the planning dialog's input and the rows it writes. */
export class SprintPlanningMapper {
  /**
   * Shapes Plan Sprint's facts into the sprint row: born Active with no git
   * facts, at the position the caller computed. A key the dialog left out stays
   * out, so the model's mandatory check sees it as missing.
   * @param initiativeId The new sprint's identifier.
   * @param plan The sprint facts sent.
   * @param workspaceId The workspace the dialog renders on.
   * @param position The sprint's position.
   * @returns The Initiative row to insert.
   */
  static toInitiativeRow(
    initiativeId: string,
    plan: SprintPlanInput,
    workspaceId: string,
    position: number,
  ): Record<string, unknown> {
    const { name, goal, branch } = plan;
    return {
      ID: initiativeId,
      ...SprintPlanningMapper._filterAbsent({ name, goal, branch }),
      status_code: CODES.INITIATIVE_STATUS.ACTIVE,
      position,
      workspace_ID: workspaceId,
    };
  }

  /**
   * Shapes one story row into the Milestone row. Ships UI is carried as sent —
   * absent or null included — because it has no default and the model refuses
   * a story without it.
   * @param milestoneId The new story's identifier.
   * @param story The story row sent.
   * @param initiativeId The sprint it belongs to.
   * @param position The story's position.
   * @returns The Milestone row to insert.
   */
  static toMilestoneRow(
    milestoneId: string,
    story: SprintStoryInput,
    initiativeId: string,
    position: number,
  ): Record<string, unknown> {
    const { storyId, fricewType, description, shipsUi } = story;
    return {
      ID: milestoneId,
      ...SprintPlanningMapper._filterAbsent({
        storyId,
        fricewType_code: fricewType,
        description,
        shipsUi,
      }),
      position,
      initiative_ID: initiativeId,
    };
  }

  /**
   * Proposes the next sprint from the current one's name. With no sprint yet
   * the name is left to type and the branch holds only its prefix.
   * @param current The current sprint's name, absent when there is none.
   * @returns The name and branch the dialog opens with.
   */
  static toSprintDefaults(current?: string): PlanSprintDefaults {
    const name = current ? SprintPlanningMapper.toSuccessorName(current) : "";
    return { name, branch: `${SPRINT_PLANNING.BRANCH_PREFIX}${name}` };
  }

  /**
   * Increments the last number in the first word of a sprint's name, as
   * arithmetic, so a ninth sprint's successor is the tenth. Every later word is
   * dropped.
   * @param current The current sprint's name.
   * @returns The successor's first word; that word unchanged when it holds no number.
   */
  static toSuccessorName(current: string): string {
    const [name] = current.trim().split(/\s/);
    return name.replace(/(\d+)(?!.*\d)/, digits => String(Number(digits) + 1));
  }

  /**
   * Writes the open work as one line per sprint, naming each story it holds.
   * @param items The open stories, in sprint order.
   * @returns The summary the warning carries.
   */
  static toOpenWorkSummary(items: PriorSprintOpenItem[]): string {
    const bySprint = new Map<string, string[]>();
    for (const item of items) {
      bySprint.set(item.initiativeName, [
        ...(bySprint.get(item.initiativeName) ?? []),
        item.storyRef,
      ]);
    }
    return [...bySprint]
      .map(
        ([name, stories]) =>
          `${name} (${stories.join(SPRINT_PLANNING.LIST_SEPARATOR)})`,
      )
      .join("; ");
  }

  /**
   * Keeps only the keys the input actually carried.
   * @param values The values by column.
   * @returns The same values, without the ones left undefined.
   */
  private static _filterAbsent(
    values: Record<string, unknown>,
  ): Record<string, unknown> {
    return Object.fromEntries(
      Object.entries(values).filter(([, value]) => value !== undefined),
    );
  }
}
