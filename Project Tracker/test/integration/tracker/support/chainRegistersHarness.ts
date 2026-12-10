import { ProjectViewVerb } from "../../../../mcp/verbs/projectView.js";
import type { VerbContext } from "../../../../mcp/verbs/shared/types.js";
import { WORLD } from "../../../shared/data/world.js";
import {
  REGISTER_CONTEXT_SELECT,
  REGISTER_NAV,
  REGISTER_READ_OPTIONS,
  STORED_COLUMNS_EXPAND,
} from "../data/chainRegisters.js";
import { TABLE_SORT_ORDER } from "../data/projectViewMacros.js";
import { PATHS } from "../data/writePayloads.js";

import { readEntity } from "./odataHarness.js";
import { readTableRows } from "./tableReads.js";
import { expectSuccess } from "./verbHarness.js";

/** The sprint a register row links, as the page's read expands it. */
export interface SprintLink {
  ID: string;
  name: string;
}

/** One Defect's stored columns, as the expanded read returns them. */
export interface RegisterDefect {
  ID: string;
  number: number;
  severity_code: string;
  status_code: string;
  title: string;
  description: string;
  references: string | null;
  resolution: string | null;
  milestone_ID: string | null;
  initiative_ID: string | null;
  createdAt: string;
}

/** One Decision row, as the page's read selects it. */
export interface RegisterDecision {
  ID: string;
  decision: string;
  rationale: string | null;
  decidedAt: string;
  initiative: SprintLink | null;
}

/** One Activity row, as the page's read selects it. */
export interface RegisterActivity {
  ID: string;
  kind_code: string;
  actor_code: string;
  target: string;
  payload: string | null;
  occurredAt: string;
}

/** The three registers, each as its own table read returns it. */
export interface RegistersView {
  ID: string;
  slug: string;
  defects: RegisterDefect[];
  decisions: RegisterDecision[];
  activities: RegisterActivity[];
}

/** One Decision's stored columns, the two the page never renders included. */
export interface StoredDecision {
  ID: string;
  decision: string;
  rationale: string | null;
  context: string | null;
  options: string | null;
  decidedAt: string;
  initiative_ID: string | null;
  milestone_ID: string | null;
}

/** One Activity's stored columns, written-at as well as happened-at. */
export interface StoredActivity extends RegisterActivity {
  createdAt: string;
}

/** The workspace's stored columns, read without the page's selects. */
export interface StoredColumnsView {
  slug: string;
  decisions: StoredDecision[];
  activities: StoredActivity[];
}

/** The project_view verb's three registers, in the order it returns them. */
export interface VerbRegisters {
  defects: RegisterDefect[];
  decisions: StoredDecision[];
  activities: StoredActivity[];
}

/**
 * Reads the project_view verb's registers, so a suite can hold the agent's
 * order to the page's.
 * @param context The verb context the read runs under.
 * @returns The verb's three registers, as returned.
 */
export const readVerbRegisters = async (
  context: VerbContext,
): Promise<VerbRegisters> => {
  const answered = expectSuccess(
    await new ProjectViewVerb().run(context, {
      workspace: WORLD.WORKSPACE.slug,
    }),
  );
  return answered.view as VerbRegisters;
};

/**
 * Reads each register as its table does: its own navigation read, in the sort
 * its PresentationVariant declares. The order asserted is then what the rank
 * columns and that sort give, with no comparator behind them.
 * @param workspaceId The workspace whose view is read.
 * @returns The view's key and slug, with each register's rows in read order.
 */
export const readRegisters = async (
  workspaceId: string,
): Promise<RegistersView> => {
  const viewPath = `${PATHS.PROJECT_VIEW}(${workspaceId})`;
  const view = await readEntity(`${viewPath}${REGISTER_CONTEXT_SELECT}`);
  return {
    ID: String(view.ID),
    slug: String(view.slug),
    defects: await readTableRows<RegisterDefect>(
      `${viewPath}/${REGISTER_NAV.DEFECTS}`,
      TABLE_SORT_ORDER.DEFECTS,
      REGISTER_READ_OPTIONS.DEFECTS,
    ),
    decisions: await readTableRows<RegisterDecision>(
      `${viewPath}/${REGISTER_NAV.DECISIONS}`,
      TABLE_SORT_ORDER.DECISIONS,
      REGISTER_READ_OPTIONS.DECISIONS,
    ),
    activities: await readTableRows<RegisterActivity>(
      `${viewPath}/${REGISTER_NAV.ACTIVITIES}`,
      TABLE_SORT_ORDER.ACTIVITIES,
      REGISTER_READ_OPTIONS.ACTIVITIES,
    ),
  };
};

/**
 * Reads the stored columns the page's read leaves out, for facts about the
 * store rather than about what the page shows.
 * @param workspaceId The workspace whose view is read.
 * @returns The view with every column of every expanded row.
 */
export const readStoredColumns = async (
  workspaceId: string,
): Promise<StoredColumnsView> => {
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})${STORED_COLUMNS_EXPAND}`,
  );
  return view as unknown as StoredColumnsView;
};
