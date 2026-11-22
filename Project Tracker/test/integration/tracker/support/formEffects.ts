import type { ActivityState } from "../../../shared/support/readTracker.js";

import type { TableFootprint } from "./storeFootprint.js";

/**
 * Names every table whose footprint moved between two readings, sorted, so one
 * assertion states exactly what a form write touched.
 * @param before The footprint taken before the write.
 * @param after The footprint taken after it.
 * @returns The tables that gained, lost or rewrote a row.
 */
export const changedTablesBetween = (
  before: Record<string, TableFootprint>,
  after: Record<string, TableFootprint>,
): string[] => {
  return Object.keys(after)
    .filter(table => JSON.stringify(before[table]) !== JSON.stringify(after[table]))
    .sort();
};

/**
 * Lists the activity rows a later log reading holds that an earlier one did
 * not. The log is append-only, so the difference is what the write logged.
 * @param before The log read before the write.
 * @param after The log read after it.
 * @returns The rows written in between, oldest first.
 */
export const activitiesWrittenBetween = (
  before: ActivityState[],
  after: ActivityState[],
): ActivityState[] => {
  const remaining = before.map(row => JSON.stringify(row));
  return after.filter(row => {
    const index = remaining.indexOf(JSON.stringify(row));
    if (index === -1) return true;
    remaining.splice(index, 1);
    return false;
  });
};

/**
 * Joins the messages of every warning a success carried, so a spec can check
 * each named story is mentioned whether the action warned once or per story.
 * @param warnings The warnings a header action answered with.
 * @returns Their messages as one text.
 */
export const warningTextOf = (warnings: { message: string }[]): string => {
  return warnings.map(warning => warning.message).join("\n");
};
