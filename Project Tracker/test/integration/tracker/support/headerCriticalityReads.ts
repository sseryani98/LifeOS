import {
  GATE_STATUS_SELECT,
  HEADER_ENTITY,
  HEADER_STATUS_VALUE,
  HEALTH_REASONS_TEXT,
} from "../data/headerCriticality.js";
import { PATHS } from "../data/writePayloads.js";

import { dataPointCriticalityOf } from "./headerRegisterAnnotations.js";
import { readEntity } from "./odataHarness.js";

/** The header's two statuses, each with the criticality its DataPoint reads. */
export interface HeaderStatuses {
  health: unknown;
  healthCriticality: unknown;
  initiativeStatus: unknown;
  initiativeStatusCriticality: unknown;
}

/** One line of the reason walk's text, its indent apart from its words. */
export interface ReasonLine {
  indent: number;
  body: string;
}

/**
 * Reads the header's statuses as the page's one context read does: the view by
 * key with no `$expand`, selecting each status and the criticality its
 * DataPoint names. Values are left as read, so an undeclared column stays
 * undefined rather than reading as null.
 * @param workspaceId The workspace whose header is read.
 * @returns Both statuses and their criticalities.
 */
export const readHeaderStatuses = async (
  workspaceId: string,
): Promise<HeaderStatuses> => {
  const healthPath = dataPointCriticalityOf(
    HEADER_ENTITY,
    HEADER_STATUS_VALUE.HEALTH,
  );
  const initiativePath = dataPointCriticalityOf(
    HEADER_ENTITY,
    HEADER_STATUS_VALUE.INITIATIVE_STATUS,
  );
  const select = [
    HEADER_STATUS_VALUE.HEALTH,
    healthPath,
    HEADER_STATUS_VALUE.INITIATIVE_STATUS,
    initiativePath,
  ].join(",");
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})?$select=${select}`,
  );
  return {
    health: view[HEADER_STATUS_VALUE.HEALTH],
    healthCriticality: view[healthPath],
    initiativeStatus: view[HEADER_STATUS_VALUE.INITIATIVE_STATUS],
    initiativeStatusCriticality: view[initiativePath],
  };
};

/**
 * Reads the gate KPI tag's two cells, the failed count and the colour it takes,
 * as the header's one context read selects them. Values are left as read.
 * @param workspaceId The workspace whose header is read.
 * @returns The failed count and the gate's criticality.
 */
export const readGateStatus = async (
  workspaceId: string,
): Promise<{ gateFailed: unknown; gateCriticality: unknown }> => {
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})?$select=${GATE_STATUS_SELECT}`,
  );
  return { gateFailed: view.gateFailed, gateCriticality: view.gateCriticality };
};

/**
 * Reads the reason walk's text cell alone, as a header field binding it would.
 * @param workspaceId The workspace whose header is read.
 * @returns The cell as read; undefined when the column is not served.
 */
export const readHealthReasonsText = async (
  workspaceId: string,
): Promise<unknown> => {
  const view = await readEntity(
    `${PATHS.PROJECT_VIEW}(${workspaceId})?$select=${HEALTH_REASONS_TEXT}`,
  );
  return view[HEALTH_REASONS_TEXT];
};

/**
 * Splits the reason walk's text into lines, each with its leading indent
 * measured, so depth can be asserted without fixing the indent's width.
 * @param text The cell as read.
 * @returns One entry per non-empty line, in order.
 */
export const reasonLinesOf = (text: unknown): ReasonLine[] => {
  if (typeof text !== "string") {
    throw new Error(`The reason walk's text is not a string: ${String(text)}`);
  }
  return text
    .split(/\r?\n/)
    .filter(line => line.trim() !== "")
    .map(line => ({
      indent: line.length - line.trimStart().length,
      body: line.trim(),
    }));
};
