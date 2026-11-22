import { MigrationService } from "../../../../srv/modules/migration/migrationService.js";
import { SPRINT } from "../../migration/data/financialPlannerSnapshot.js";
import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { WORLD } from "../../../shared/data/world.js";
import { clearWorld } from "../../../shared/support/seedWorld.js";
import { connectTrackerService } from "../../../shared/support/trackerHarness.js";
import { BACKLOG_STORY_ID } from "../data/migrationStories.js";

/** The migrated workspace, addressed by the names the header reports in. */
export interface DayOneWorld {
  workspaceId: string;
  /** Each sprint's identifier, keyed by its full migrated name. */
  sprintIds: Record<string, string>;
  /** The one story the load leaves in Backlog, with its chain Not Started. */
  backlogMilestoneId: string;
  /** The migrated Active sprint the backlog story belongs to. */
  activeSprintId: string;
}

/**
 * Seeds the store exactly as cutover leaves it: the hierarchy load, then the
 * register seed, then the tie-out, each through the real conversion and with no
 * verb called after. A failed step fails the arrangement under its own name.
 * @returns The identifiers the header suites address the world by.
 */
export const seedDayOneWorld = async (): Promise<DayOneWorld> => {
  await clearWorld();
  const migration = new MigrationService(await connectTrackerService());
  await _arrangeStep("loadHierarchy", () => migration.loadHierarchy());
  await _arrangeStep("seedRegisters", () => migration.seedRegisters());
  await _arrangeStep("reconcile", () => migration.reconcile());
  return _readWorld();
};

/**
 * Seeds the legal intermediate where the hierarchy is loaded and the registers
 * are not: no Defect, no TestRun, no checkpoint narrative.
 * @returns The identifiers the header suites address the world by.
 */
export const seedHierarchyOnlyWorld = async (): Promise<DayOneWorld> => {
  await clearWorld();
  const migration = new MigrationService(await connectTrackerService());
  await _arrangeStep("loadHierarchy", () => migration.loadHierarchy());
  return _readWorld();
};

/**
 * Runs one conversion step, rethrowing its failure under the step's name, so an
 * arrangement that broke never reads as the assertion's failure.
 * @param name The conversion being arranged.
 * @param run The conversion to run.
 * @returns Resolves once the step committed.
 */
const _arrangeStep = async (
  name: string,
  run: () => Promise<unknown>,
): Promise<void> => {
  try {
    await run();
  } catch (error: unknown) {
    throw new Error(`Arranging ${name} failed: ${(error as Error).message}`);
  }
};

/**
 * Reads back the identifiers the load assigned.
 * @returns The migrated world's identifiers.
 */
const _readWorld = async (): Promise<DayOneWorld> => {
  const workspaces = (await SELECT.from(STORE_TABLES.ENTITY.Workspace)
    .columns("ID")
    .where({ slug: WORLD.WORKSPACE.slug })) as { ID: string }[];
  const workspaceId = workspaces[0].ID;
  const sprints = (await SELECT.from(STORE_TABLES.ENTITY.Initiative)
    .columns("ID", "name")
    .where({ workspace_ID: workspaceId })) as { ID: string; name: string }[];
  const sprintIds = Object.fromEntries(sprints.map(sprint => [sprint.name, sprint.ID]));
  const stories = (await SELECT.from(STORE_TABLES.ENTITY.Milestone)
    .columns("ID")
    .where({ storyId: BACKLOG_STORY_ID })) as { ID: string }[];
  return {
    workspaceId,
    sprintIds,
    backlogMilestoneId: stories[0].ID,
    activeSprintId: sprintIds[SPRINT.W1_S3],
  };
};
