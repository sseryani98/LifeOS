import { SPRINT } from "../../migration/data/financialPlannerSnapshot.js";
import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { PATHS } from "../data/writePayloads.js";

import { readEntity } from "./odataHarness.js";
import { seedDayOneWorld, type DayOneWorld } from "./seedDayOneWorld.js";

/** The migrated world, plus the Complete sprint Add Story must refuse. */
export interface SprintPlanningWorld extends DayOneWorld {
  completeSprintId: string;
}

/** One stored sprint, with every column the dialog writes or must leave alone. */
export interface StoredSprint {
  ID: string;
  name: string;
  goal: string | null;
  branch: string;
  status_code: string;
  position: number;
  mergeCommit: string | null;
  tag: string | null;
  modifiedAt: string;
}

/** One stored story, with every column the dialog writes. */
export interface StoredStory {
  ID: string;
  storyId: string;
  fricewType_code: string;
  description: string;
  shipsUi: boolean;
  position: number;
}

/** One entry of the on-open notice, as the project view carries it. */
export interface PriorSprintOpenItem {
  initiativeName: string;
  storyRef: string;
}

/**
 * Seeds the world every sprint-planning case starts from: the cutover load and
 * register seed, with the first sprint Complete and the third Active at position
 * 30 holding the one Backlog story. Clears the store first, so each call starts clean.
 * @returns The identifiers the cases address the world by.
 */
export const seedSprintPlanningWorld = async (): Promise<SprintPlanningWorld> => {
  const world = await seedDayOneWorld();
  return { ...world, completeSprintId: world.sprintIds[SPRINT.W1_S1] };
};

/**
 * Reads every sprint of a workspace as stored, lowest position first.
 * @param workspaceId The workspace to read.
 * @returns The stored sprints.
 */
export const readSprintsOf = async (workspaceId: string): Promise<StoredSprint[]> => {
  return (await SELECT.from(STORE_TABLES.ENTITY.Initiative)
    .columns(
      "ID",
      "name",
      "goal",
      "branch",
      "status_code",
      "position",
      "mergeCommit",
      "tag",
      "modifiedAt",
    )
    .where({ workspace_ID: workspaceId })
    .orderBy("position")) as StoredSprint[];
};

/**
 * Reads the stories of one sprint as stored, lowest position first.
 * @param initiativeId The sprint to read.
 * @returns The stored stories.
 */
export const readStoriesOfSprint = async (initiativeId: string): Promise<StoredStory[]> => {
  return (await SELECT.from(STORE_TABLES.ENTITY.Milestone)
    .columns("ID", "storyId", "fricewType_code", "description", "shipsUi", "position")
    .where({ initiative_ID: initiativeId })
    .orderBy("position")) as StoredStory[];
};

/**
 * Reads the stage and step statuses of one story's chain, so a case can assert
 * its size and that every row starts Not Started.
 * @param milestoneId The story to read.
 * @returns The status code of each stage and of each step.
 */
export const readChainStatusesOf = async (
  milestoneId: string,
): Promise<{ tasks: string[]; subtasks: string[] }> => {
  const tasks = (await SELECT.from(STORE_TABLES.ENTITY.Task)
    .columns("ID", "status_code")
    .where({ milestone_ID: milestoneId })) as { ID: string; status_code: string }[];
  if (tasks.length === 0) return { tasks: [], subtasks: [] };
  const subtasks = (await SELECT.from(STORE_TABLES.ENTITY.Subtask)
    .columns("status_code")
    .where({ task_ID: { in: tasks.map(task => task.ID) } })) as { status_code: string }[];
  return {
    tasks: tasks.map(task => task.status_code),
    subtasks: subtasks.map(subtask => subtask.status_code),
  };
};

/**
 * Reads the on-open notice off the project view, selecting it by name as the
 * page binding does. Left as the service answered it, so an element the view
 * does not yet declare reads as missing rather than as empty.
 * @param workspaceId The workspace, which is also the view's key.
 * @returns The notice's entries, or undefined when the view carries none.
 */
export const readPriorSprintOpenWork = async (
  workspaceId: string,
): Promise<PriorSprintOpenItem[] | undefined> => {
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})?$select=ID,priorSprintOpenWork`,
  );
  return view.priorSprintOpenWork as PriorSprintOpenItem[] | undefined;
};
