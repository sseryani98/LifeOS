import type { VerbContext } from "../../../../mcp/verbs/shared/types.js";

import { readRegisters, readVerbRegisters } from "./chainRegistersHarness.js";

/** Each register's row keys, in the order one reader answered them. */
export interface RegisterIds {
  defects: string[];
  decisions: string[];
  activities: string[];
}

/**
 * Reads each register's keys as the page's tables list them: one read per
 * table, in the sort its PresentationVariant declares.
 * @param workspaceId The workspace whose registers are read.
 * @returns The keys per register, in read order.
 */
export const readPageRegisterIds = async (
  workspaceId: string,
): Promise<RegisterIds> => {
  const view = await readRegisters(workspaceId);
  return {
    defects: view.defects.map(row => row.ID),
    decisions: view.decisions.map(row => row.ID),
    activities: view.activities.map(row => row.ID),
  };
};

/**
 * Reads each register's keys as the project_view verb answers them.
 * @param context The verb context the read runs under.
 * @returns The keys per register, in answered order.
 */
export const readVerbRegisterIds = async (
  context: VerbContext,
): Promise<RegisterIds> => {
  const view = await readVerbRegisters(context);
  return {
    defects: view.defects.map(row => row.ID),
    decisions: view.decisions.map(row => row.ID),
    activities: view.activities.map(row => row.ID),
  };
};
