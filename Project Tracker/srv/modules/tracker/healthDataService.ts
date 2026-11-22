import { ENTITIES } from "../shared/constants.js";

import type {
  HealthActivityFact,
  HealthDefectFact,
  HealthFacts,
  HealthInitiativeFact,
  HealthMilestoneFact,
  HealthTaskFact,
  HealthTestRunFact,
} from "./types.js";

/** Every query the health read issues. No logic lives here, and nothing writes. */
export class HealthDataService {
  /**
   * Reads every row one workspace's health is computed from. Sprint and story
   * status are deliberately not selected: health is computed from defects,
   * runs and activity, never from a status.
   * @param workspaceId The workspace wanted.
   * @returns Its facts, runs newest first.
   */
  async readHealthFacts(workspaceId: string): Promise<HealthFacts> {
    const workspaces = (await SELECT.from(ENTITIES.WORKSPACE)
      .columns("slug")
      .where({ ID: workspaceId })) as { slug: string }[];
    const initiatives = (await SELECT.from(ENTITIES.INITIATIVE)
      .columns("ID", "name", "position")
      .where({ workspace_ID: workspaceId })) as HealthInitiativeFact[];
    const milestones = (await SELECT.from(ENTITIES.MILESTONE)
      .columns("ID", "storyId", "initiative_ID")
      .where({
        "initiative.workspace_ID": workspaceId,
      })) as HealthMilestoneFact[];
    const tasks = (await SELECT.from(ENTITIES.TASK)
      .columns(
        "ID",
        "milestone_ID",
        "step_code",
        "status_code",
        "kind_code as stepKind",
      )
      .where({
        "milestone.initiative.workspace_ID": workspaceId,
      })) as HealthTaskFact[];
    return {
      slug: workspaces[0]?.slug,
      initiatives,
      milestones,
      tasks,
      defects: await this._readDefects(workspaceId),
      testRuns: await this._readTestRuns(workspaceId),
      activities: await this._readActivities(workspaceId),
    };
  }

  /**
   * Reads the workspace each of the given sprints belongs to.
   * @param initiativeIds The sprints wanted.
   * @returns Each sprint's identifier with its workspace.
   */
  async readInitiativeWorkspaces(
    initiativeIds: string[],
  ): Promise<{ ID: string; workspaceId: string }[]> {
    return (await SELECT.from(ENTITIES.INITIATIVE)
      .columns("ID", "workspace_ID as workspaceId")
      .where({ ID: { in: initiativeIds } })) as {
      ID: string;
      workspaceId: string;
    }[];
  }

  /**
   * Reads the workspace each of the given stories belongs to.
   * @param milestoneIds The stories wanted.
   * @returns Each story's identifier with its workspace.
   */
  async readMilestoneWorkspaces(
    milestoneIds: string[],
  ): Promise<{ ID: string; workspaceId: string }[]> {
    return (await SELECT.from(ENTITIES.MILESTONE)
      .columns("ID", "initiative.workspace_ID as workspaceId")
      .where({ ID: { in: milestoneIds } })) as {
      ID: string;
      workspaceId: string;
    }[];
  }

  /**
   * Reads a workspace's Activity targets and times.
   * @param workspaceId The workspace wanted.
   * @returns Every entry's target and time.
   */
  private async _readActivities(
    workspaceId: string,
  ): Promise<HealthActivityFact[]> {
    return (await SELECT.from(ENTITIES.ACTIVITY)
      .columns("target", "occurredAt")
      .where({ workspace_ID: workspaceId })) as HealthActivityFact[];
  }

  /**
   * Reads a workspace's Defects, whatever their status.
   * @param workspaceId The workspace wanted.
   * @returns Its defects.
   */
  private async _readDefects(workspaceId: string): Promise<HealthDefectFact[]> {
    return (await SELECT.from(ENTITIES.DEFECT)
      .columns(
        "ID",
        "title",
        "severity_code",
        "status_code",
        "milestone_ID",
        "initiative_ID",
      )
      .where({ workspace_ID: workspaceId })) as HealthDefectFact[];
  }

  /**
   * Reads a workspace's runs, newest execution first, so the first run per
   * story is its most recent.
   * @param workspaceId The workspace wanted.
   * @returns Its runs.
   */
  private async _readTestRuns(
    workspaceId: string,
  ): Promise<HealthTestRunFact[]> {
    return (await SELECT.from(ENTITIES.TEST_RUN)
      .columns("ID", "task_ID", "failed", "linesPct", "branchesPct")
      .where({ workspace_ID: workspaceId })
      .orderBy("executedAt desc", "createdAt desc")) as HealthTestRunFact[];
  }
}
