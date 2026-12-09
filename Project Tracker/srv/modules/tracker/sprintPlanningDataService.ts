import type cds from "@sap/cds";

import { CODES, ENTITIES } from "../shared/constants.js";

import type { StoryTargetRow } from "./types.js";

/**
 * Every query the planning dialog issues. No logic lives here. The sprint and
 * story inserts run through the service rather than the database, so the shared
 * create-handlers judge every row the dialog writes, exactly as for the verb.
 */
export class SprintPlanningDataService {
  private readonly srv: cds.Service;

  /**
   * Binds the data access to the service the inserts dispatch through.
   * @param srv The service whose create-handlers every insert must meet.
   */
  constructor(srv: cds.Service) {
    this.srv = srv;
  }

  /**
   * Writes one Activity row.
   * @param row The Activity columns to write.
   * @returns Resolves once the row is written.
   */
  async insertActivity(row: Record<string, unknown>): Promise<void> {
    await INSERT.into(ENTITIES.ACTIVITY).entries(row);
  }

  /**
   * Creates one sprint through the service.
   * @param row The Initiative columns to write.
   * @returns Resolves once the row is written.
   */
  async insertInitiative(row: Record<string, unknown>): Promise<void> {
    await this.srv.run(INSERT.into(ENTITIES.INITIATIVE).entries(row));
  }

  /**
   * Creates one story through the service, which also gives it its chain.
   * @param row The Milestone columns to write.
   * @returns Resolves once the row and its chain are written.
   */
  async insertMilestone(row: Record<string, unknown>): Promise<void> {
    await this.srv.run(INSERT.into(ENTITIES.MILESTONE).entries(row));
  }

  /**
   * Reads a workspace row, locking it until the transaction ends. Two plans reading the
   * same highest position would otherwise both claim the next one, and the
   * later insert fails the unique position key.
   * @param workspaceId The workspace to lock.
   * @returns Resolves once the lock is held.
   */
  async readLockedWorkspace(workspaceId: string): Promise<void> {
    await SELECT.one
      .from(ENTITIES.WORKSPACE)
      .columns("ID")
      .where({ ID: workspaceId })
      .forUpdate();
  }

  /**
   * Reads the names of a workspace's Active sprints, in position order.
   * @param workspaceId The workspace wanted.
   * @returns The names.
   */
  async readActiveInitiativeNames(workspaceId: string): Promise<string[]> {
    const rows = (await SELECT.from(ENTITIES.INITIATIVE)
      .columns("name")
      .where({
        workspace_ID: workspaceId,
        status_code: CODES.INITIATIVE_STATUS.ACTIVE,
      })
      .orderBy("position")) as { name: string }[];
    return rows.map(row => row.name);
  }

  /**
   * Reads the highest sprint position of a workspace, zero when it holds none.
   * @param workspaceId The workspace wanted.
   * @returns The highest position.
   */
  async readHighestInitiativePosition(workspaceId: string): Promise<number> {
    const row = (await SELECT.one
      .from(ENTITIES.INITIATIVE)
      .columns("coalesce(max(position), 0) as highest")
      .where({ workspace_ID: workspaceId })) as { highest: number };
    return Number(row.highest);
  }

  /**
   * Reads the highest story position of a sprint, zero when it holds none.
   * @param initiativeId The sprint wanted.
   * @returns The highest position.
   */
  async readHighestStoryPosition(initiativeId: string): Promise<number> {
    const row = (await SELECT.one
      .from(ENTITIES.MILESTONE)
      .columns("coalesce(max(position), 0) as highest")
      .where({ initiative_ID: initiativeId })) as { highest: number };
    return Number(row.highest);
  }

  /**
   * Reads one sprint as the action returns it.
   * @param initiativeId The sprint wanted.
   * @returns The stored row.
   */
  async readInitiative(initiativeId: string): Promise<Record<string, unknown>> {
    return (await SELECT.one
      .from(ENTITIES.INITIATIVE)
      .where({ ID: initiativeId })) as Record<string, unknown>;
  }

  /**
   * Reads one story as the action returns it.
   * @param milestoneId The story wanted.
   * @returns The stored row.
   */
  async readMilestone(milestoneId: string): Promise<Record<string, unknown>> {
    return (await SELECT.one
      .from(ENTITIES.MILESTONE)
      .where({ ID: milestoneId })) as Record<string, unknown>;
  }

  /**
   * Reads the sprint Add Story targets, with its workspace.
   * @param initiativeId The sprint wanted.
   * @returns Its status and workspace, or undefined when no row exists.
   */
  async readStoryTarget(
    initiativeId: string,
  ): Promise<StoryTargetRow | undefined> {
    return (await SELECT.one
      .from(ENTITIES.INITIATIVE)
      .columns(
        "status_code",
        "workspace_ID as workspaceId",
        "workspace.slug as slug",
      )
      .where({ ID: initiativeId })) as StoryTargetRow | undefined;
  }

  /**
   * Reads the slug a workspace's Activity rows target.
   * @param workspaceId The workspace wanted, already known to exist.
   * @returns The slug.
   */
  async readWorkspaceSlug(workspaceId: string): Promise<string> {
    const row = (await SELECT.one
      .from(ENTITIES.WORKSPACE)
      .columns("slug")
      .where({ ID: workspaceId })) as { slug: string };
    return row.slug;
  }
}
