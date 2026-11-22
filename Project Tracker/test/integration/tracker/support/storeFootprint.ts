import { STORE_TABLES } from "../../../shared/data/storeTables.js";

/** One table's row count and its latest write, which together say whether anything was written. */
export interface TableFootprint {
  count: number;
  latestModifiedAt: string | null;
}

/** The sprint columns the header form may change, and nothing else. */
export interface InitiativeRow {
  status_code: string;
  mergeCommit: string | null;
  tag: string | null;
  modifiedAt: string;
}

/** The workspace columns the header form may change. */
export interface WorkspaceRow {
  currentFocus: string | null;
  modifiedAt: string;
}

/**
 * Reads every table's row count and latest write. Two equal footprints taken
 * around a step prove the step inserted, updated and deleted nothing.
 * @returns Each table's footprint, keyed by database-level name.
 */
export const readStoreFootprint = async (): Promise<Record<string, TableFootprint>> => {
  const footprint: Record<string, TableFootprint> = {};
  for (const table of Object.values(STORE_TABLES.ENTITY)) {
    const rows = (await SELECT.from(table).columns("modifiedAt")) as {
      modifiedAt: string | null;
    }[];
    const stamps = rows
      .map(row => row.modifiedAt)
      .filter((stamp): stamp is string => stamp !== null)
      .sort();
    footprint[table] = {
      count: rows.length,
      latestModifiedAt: stamps.length > 0 ? stamps[stamps.length - 1] : null,
    };
  }
  return footprint;
};

/**
 * Reads the columns of one sprint the completion action may write.
 * @param initiativeId The sprint wanted.
 * @returns Its status, git facts and last write.
 */
export const readInitiativeRow = async (initiativeId: string): Promise<InitiativeRow> => {
  const rows = (await SELECT.from(STORE_TABLES.ENTITY.Initiative)
    .columns("status_code", "mergeCommit", "tag", "modifiedAt")
    .where({ ID: initiativeId })) as InitiativeRow[];
  return rows[0];
};

/**
 * Reads the columns of one workspace the focus action may write.
 * @param workspaceId The workspace wanted.
 * @returns Its focus and last write.
 */
export const readWorkspaceRow = async (workspaceId: string): Promise<WorkspaceRow> => {
  const rows = (await SELECT.from(STORE_TABLES.ENTITY.Workspace)
    .columns("currentFocus", "modifiedAt")
    .where({ ID: workspaceId })) as WorkspaceRow[];
  return rows[0];
};
