import { PAGE_READ } from "../../../../app/project-view/webapp/model/constants.js";

/**
 * Built from the parameters the page sends, so a `$select` that strips a sort
 * key fails here too. No `$orderby` on registers: any order asserted is the
 * service's.
 */
export const PAGE_READ_QUERY = `?$select=${PAGE_READ.PARAMETERS.$select}&$expand=${PAGE_READ.PARAMETERS.$expand}`;

/**
 * Columns the page never selects. For facts about the store only, never an
 * order: that is the page's.
 */
export const STORED_COLUMNS_EXPAND =
  "?$expand=initiatives($expand=milestones($expand=tasks($expand=step,subtasks($expand=step)))),defects,decisions,activities";
