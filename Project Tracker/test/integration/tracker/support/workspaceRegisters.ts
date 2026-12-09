import { EXPECTED_DEFECTS } from "../../migration/data/financialPlannerSnapshot.js";
import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { ACTORS } from "../../../shared/data/world.js";

import type {
  RegisterActivity,
  RegisterDecision,
  RegisterDefect,
  StoredDecision,
} from "./chainRegistersHarness.js";
import type { DayOneWorld } from "./seedDayOneWorld.js";

/** One run of consecutive register rows sharing a status and a severity. */
export interface DefectBlock {
  status: string;
  severity: string;
  /** The rows' log IDs, sorted, so a block compares as a set. */
  logIds: string[];
}

/** What a Decision row renders, apart from its text and tie position. */
export interface DecisionFacts {
  decidedOn: string;
  sprint: string | undefined;
}

/** The two stored Decision columns the register never renders. */
export interface UnrenderedDecisionColumns {
  context: string | null;
  options: string | null;
}

/** The two cells a timeline row's machine or human label comes from. */
export interface TimelineEntry {
  kind: string;
  actor: string;
}

/**
 * Matched on description, so the name never comes from the number under
 * test. A Defect logged after cutover has no log ID and goes by its title.
 * @param defect One register row.
 * @returns The log ID, or the title of a row the log never held.
 */
export const logIdOf = (defect: RegisterDefect): string => {
  const migrated = EXPECTED_DEFECTS.find(
    expected => expected.description === defect.description,
  );
  return migrated ? migrated.logId : defect.title;
};

/**
 * Names every register row by its log ID, in register order.
 * @param defects The Defect register as read.
 * @returns One name per row, top to bottom.
 */
export const logIdsOf = (defects: RegisterDefect[]): string[] => {
  return defects.map(logIdOf);
};

/**
 * A status or severity that reappears opens a second block, so a misordered
 * register never compares equal.
 * @param defects The Defect register as read.
 * @returns The runs, each with its log IDs in register order.
 */
export const defectBlocksOf = (defects: RegisterDefect[]): DefectBlock[] => {
  return _groupRuns(defects).map(run => ({
    status: run[0].status_code,
    severity: run[0].severity_code,
    logIds: logIdsOf(run),
  }));
};

/**
 * Lists runs not in ascending number order, the register's last key.
 * @param defects The Defect register as read.
 * @returns The log IDs of each run out of number order, in register order.
 */
export const runsOutOfNumberOrder = (defects: RegisterDefect[]): string[][] => {
  return _groupRuns(defects)
    .filter(run => !_isAscending(run.map(row => row.number)))
    .map(run => logIdsOf(run));
};

/**
 * Tells, row by row, whether the register would render a resolution.
 * @param defects The Defect register as read.
 * @returns True where the row carries a non-blank resolution, top to bottom.
 */
export const resolutionPresenceOf = (defects: RegisterDefect[]): boolean[] => {
  return defects.map(defect => (defect.resolution ?? "").trim() !== "");
};

/**
 * Lists the resolution an Open row carries, which must be null rather than an
 * empty string or a placeholder.
 * @param defects The Defect register as read.
 * @returns The resolution value of every Open row, in register order.
 */
export const openResolutionsOf = (
  defects: RegisterDefect[],
): (string | null)[] => {
  return defects
    .filter(defect => defect.status_code === "Open")
    .map(defect => defect.resolution);
};

/**
 * Names the sprint each migrated Defect's Scope resolves to, keyed by log ID.
 * @param defects The Defect register as read.
 * @param world The world the sprint IDs came from.
 * @returns Sprint name by log ID; undefined where a row links no sprint.
 */
export const scopeSprintsOf = (
  defects: RegisterDefect[],
  world: DayOneWorld,
): Record<string, string | undefined> => {
  const nameOf = _sprintNamesById(world);
  return Object.fromEntries(
    defects.map(defect => [logIdOf(defect), nameOf.get(String(defect.initiative_ID))]),
  );
};

/**
 * The sprint each migrated Defect was recorded against, keyed by log ID, as the
 * snapshot transcribes it.
 * @returns Sprint name by log ID.
 */
export const expectedScopeSprints = (): Record<string, string> => {
  return Object.fromEntries(
    EXPECTED_DEFECTS.map(defect => [defect.logId, defect.initiative]),
  );
};

/**
 * Reduces each Decision to the facts every row shares, in register order, the
 * sprint named through the link the page expands.
 * @param decisions The Decision register as read.
 * @returns One fact set per row.
 */
export const decisionFactsOf = (decisions: RegisterDecision[]): DecisionFacts[] => {
  return decisions.map(decision => ({
    decidedOn: decision.decidedAt.slice(0, 10),
    sprint: decision.initiative?.name,
  }));
};

/**
 * Reduces each stored Decision to the two columns the register leaves out.
 * @param decisions The Decision rows as stored.
 * @returns One pair per row.
 */
export const unrenderedDecisionColumnsOf = (
  decisions: StoredDecision[],
): UnrenderedDecisionColumns[] => {
  return decisions.map(decision => ({
    context: decision.context,
    options: decision.options,
  }));
};

/**
 * Writes Activity rows that all happened at one instant, in the order given,
 * so a register that skips its ID tiebreak lists them as they were written.
 * @param workspaceId The workspace the rows belong to.
 * @param tied The rows' IDs, plus the kind, target and instant they share.
 * @param tied.ids The stored IDs, in write order.
 * @param tied.kind The Activity kind code every row carries.
 * @param tied.target What every row is about.
 * @param tied.occurredAt The instant every row happened at.
 * @returns Resolves once every row is stored.
 */
export const seedTiedActivities = async (
  workspaceId: string,
  tied: { ids: readonly string[]; kind: string; target: string; occurredAt: string },
): Promise<void> => {
  for (const activityId of tied.ids) {
    await INSERT.into(STORE_TABLES.ENTITY.Activity).entries({
      ID: activityId,
      kind_code: tied.kind,
      actor_code: ACTORS.SANDRO,
      target: tied.target,
      occurredAt: tied.occurredAt,
      workspace_ID: workspaceId,
    });
  }
};

/**
 * Keeps the rows a suite seeded, in the order the register listed them.
 * @param rows The register as read.
 * @param ids The seeded rows wanted.
 * @returns Those rows, in register order.
 */
export const rowsWithIds = <Row extends { ID: string }>(
  rows: Row[],
  ids: readonly string[],
): Row[] => {
  return rows.filter(row => ids.includes(row.ID));
};

/**
 * Lists the decision text of every row whose rationale is null.
 * @param decisions The Decision register as read.
 * @returns The texts, in register order.
 */
export const unrecordedRationalesOf = (decisions: RegisterDecision[]): string[] => {
  return decisions
    .filter(decision => decision.rationale === null)
    .map(decision => decision.decision);
};

/**
 * Counts blank, non-null rationales: a blank reads as a load failure, not a
 * reason never recorded.
 * @param decisions The Decision register as read.
 * @returns The number of blank, non-null rationales.
 */
export const blankRationaleCountOf = (decisions: RegisterDecision[]): number => {
  return decisions.filter(
    decision => decision.rationale !== null && decision.rationale.trim() === "",
  ).length;
};

/**
 * Lists the stored IDs of a register's rows, in register order.
 * @param rows The rows as read.
 * @returns Their IDs, top to bottom.
 */
export const idsOf = (rows: { ID: string }[]): string[] => {
  return rows.map(row => row.ID);
};

/**
 * Lists the same IDs in ascending order, the tiebreak every register states.
 * @param rows The rows as read.
 * @returns Their IDs, ascending.
 */
export const ascendingIdsOf = (rows: { ID: string }[]): string[] => {
  return idsOf(rows).sort();
};

/**
 * Reduces the timeline to kind and actor per row, in register order.
 * @param activities The Activity register as read.
 * @returns One entry per row, top to bottom.
 */
export const timelineOf = (activities: RegisterActivity[]): TimelineEntry[] => {
  return activities.map(activity => ({
    kind: activity.kind_code,
    actor: activity.actor_code,
  }));
};

/**
 * Finds the one timeline row of a kind, failing loudly when the read lacks it.
 * @param activities The Activity register as read.
 * @param kind The kind wanted.
 * @returns The row.
 */
export const activityOfKind = <Row extends RegisterActivity>(
  activities: Row[],
  kind: string,
): Row => {
  const found = activities.find(activity => activity.kind_code === kind);
  if (!found) throw new Error(`Expected a ${kind} row on the timeline, read none`);
  return found;
};

/**
 * Lists the kind of every row missing one of the four cells every row renders.
 * @param activities The Activity register as read.
 * @returns The kinds of the incomplete rows; empty when every row is whole.
 */
export const incompleteTimelineRowsOf = (activities: RegisterActivity[]): string[] => {
  return activities
    .filter(
      activity =>
        !activity.occurredAt || !activity.kind_code || !activity.actor_code || !activity.target,
    )
    .map(activity => activity.kind_code);
};

/**
 * Splits register rows into runs of one status and severity, in register order.
 * @param defects The Defect register as read.
 * @returns The runs.
 */
const _groupRuns = (defects: RegisterDefect[]): RegisterDefect[][] => {
  const runs: RegisterDefect[][] = [];
  for (const defect of defects) {
    const current = runs.at(-1);
    const continues =
      current !== undefined &&
      current[0].status_code === defect.status_code &&
      current[0].severity_code === defect.severity_code;
    if (continues) current.push(defect);
    else runs.push([defect]);
  }
  return runs;
};

/**
 * Tells whether a list of numbers is strictly ascending.
 * @param numbers The numbers in register order.
 * @returns True when every number is greater than the one before it.
 */
const _isAscending = (numbers: number[]): boolean => {
  return numbers.every((value, index) => index === 0 || value > numbers[index - 1]);
};

/**
 * Inverts the world's sprint IDs so a row's link reads as the sprint name.
 * @param world The world the sprint IDs came from.
 * @returns Sprint name by ID.
 */
const _sprintNamesById = (world: DayOneWorld): Map<string, string> => {
  return new Map(Object.entries(world.sprintIds).map(([name, id]) => [id, name]));
};
