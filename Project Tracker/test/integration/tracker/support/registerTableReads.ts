import { readFileSync } from "node:fs";
import { join } from "node:path";

import { STORE_TABLES } from "../../../shared/data/storeTables.js";
import { REGISTER_NAV } from "../data/chainRegisters.js";
import {
  ACTIVITY_CELL_SELECT,
  DECISION_CELL_SELECT,
  DEFECT_CELL_SELECT,
  DEFECT_CODE_COLUMN,
  REGISTER_ENTITY,
} from "../data/registerTables.js";
import { PATHS } from "../data/writePayloads.js";

import { lineItemCriticalityOf } from "./headerRegisterAnnotations.js";
import { readTableRows } from "./tableReads.js";

/** The runtime message bundle the service localises from. */
const MESSAGES_FILE = join(
  __dirname,
  "..",
  "..",
  "..",
  "..",
  "srv",
  "_i18n",
  "messages.properties",
);

/** One Defect row as its table shows it, each status with its colour. */
export interface DefectCells {
  ID: string;
  numberText: unknown;
  scope: unknown;
  severity_code: string;
  status_code: string;
  severityCriticality: unknown;
  statusCriticality: unknown;
}

/** One Decision row as its table shows it. */
export interface DecisionCells {
  ID: string;
  decision: string;
  rationale: string | null;
  rationaleText: unknown;
  targetText: unknown;
}

/** A Defect row written straight to the store, outside any verb. */
export interface UnscopedDefect {
  ID: string;
  number: number;
  severity: string;
  status: string;
  title: string;
  description: string;
}

/**
 * Reads the Defect table's cells the way its building block does: its own read
 * of the view's navigation, the shown columns plus the criticality each
 * status column's LineItem names. No sort: these assertions are about cells.
 * @param workspaceId The workspace whose register is read.
 * @returns Every row, criticalities under fixed names.
 */
export const readDefectCells = async (
  workspaceId: string,
): Promise<DefectCells[]> => {
  const severityPath = lineItemCriticalityOf(
    REGISTER_ENTITY.DEFECTS,
    DEFECT_CODE_COLUMN.SEVERITY.column,
  );
  const statusPath = lineItemCriticalityOf(
    REGISTER_ENTITY.DEFECTS,
    DEFECT_CODE_COLUMN.STATUS.column,
  );
  const rows = await readTableRows<Record<string, unknown>>(
    `${PATHS.PROJECT_VIEW}(${workspaceId})/${REGISTER_NAV.DEFECTS}`,
    null,
    `$select=${DEFECT_CELL_SELECT},${severityPath},${statusPath}`,
  );
  return rows.map(row => ({
    ID: String(row.ID),
    numberText: row.numberText,
    scope: row.scope,
    severity_code: String(row.severity_code),
    status_code: String(row.status_code),
    severityCriticality: row[severityPath],
    statusCriticality: row[statusPath],
  }));
};

/**
 * Reads the Defect register as an OData client that sends no `$select` does:
 * every column, the text cells included.
 * @param workspaceId The workspace whose register is read.
 * @returns Every row, as read.
 */
export const readDefectsUnselected = async (
  workspaceId: string,
): Promise<DefectCells[]> => {
  return readTableRows<DefectCells>(
    PATHS.DEFECTS,
    null,
    `$filter=workspace_ID eq ${workspaceId}`,
  );
};

/**
 * Reads the Decision register as an OData client that sends no `$select` does.
 * @param workspaceId The workspace whose register is read.
 * @returns Every row, as read.
 */
export const readDecisionsUnselected = async (
  workspaceId: string,
): Promise<DecisionCells[]> => {
  return readTableRows<DecisionCells>(
    PATHS.DECISIONS,
    null,
    `$filter=workspace_ID eq ${workspaceId}`,
  );
};

/**
 * Reads the Decision table's cells through the view's navigation.
 * @param workspaceId The workspace whose register is read.
 * @returns Every row, as read.
 */
export const readDecisionCells = async (
  workspaceId: string,
): Promise<DecisionCells[]> => {
  return readTableRows<DecisionCells>(
    `${PATHS.PROJECT_VIEW}(${workspaceId})/${REGISTER_NAV.DECISIONS}`,
    null,
    DECISION_CELL_SELECT,
  );
};

/**
 * Reads the colour every Activity row carries, keyed by the kind of actor that
 * wrote it. Throws when one kind reads two colours, which no rule allows.
 * @param workspaceId The workspace whose timeline is read.
 * @returns The criticality per actor kind present on the timeline.
 */
export const readActorCriticalities = async (
  workspaceId: string,
): Promise<Record<string, unknown>> => {
  const rows = await readTableRows<{
    actorCriticality: unknown;
    actor: { kind_code: string } | null;
  }>(
    `${PATHS.PROJECT_VIEW}(${workspaceId})/${REGISTER_NAV.ACTIVITIES}`,
    null,
    ACTIVITY_CELL_SELECT,
  );
  return _collectByCode(
    rows.map(row => [String(row.actor?.kind_code), row.actorCriticality]),
  );
};

/**
 * Reduces rows to one criticality per code. Throws when a code reads two,
 * since a colour that varies within a code is no mapping at all.
 * @param rows The rows read.
 * @param codeKey The code column.
 * @param criticalityKey The criticality column.
 * @returns The criticality per code present.
 */
export const criticalityByCode = (
  rows: DefectCells[],
  codeKey: "severity_code" | "status_code",
  criticalityKey: "severityCriticality" | "statusCriticality",
): Record<string, unknown> => {
  return _collectByCode(rows.map(row => [row[codeKey], row[criticalityKey]]));
};

/**
 * Pairs each Defect's displayed number with its displayed scope.
 * @param rows The rows read.
 * @returns Scope by displayed number.
 */
export const scopeByNumberText = (
  rows: DefectCells[],
): Record<string, unknown> => {
  return Object.fromEntries(rows.map(row => [String(row.numberText), row.scope]));
};

/**
 * Pairs each Decision with the target cell it shows.
 * @param rows The rows read.
 * @returns Target text by decision text.
 */
export const targetTextByDecision = (
  rows: DecisionCells[],
): Record<string, unknown> => {
  return Object.fromEntries(rows.map(row => [row.decision, row.targetText]));
};

/**
 * Lists the target cells of every Decision but the named ones.
 * @param rows The rows read.
 * @param excluded The decision texts to leave out.
 * @returns The remaining rows' target cells, in read order.
 */
export const targetTextsExcept = (
  rows: DecisionCells[],
  excluded: readonly string[],
): unknown[] => {
  return rows
    .filter(row => !excluded.includes(row.decision))
    .map(row => row.targetText);
};

/**
 * Lists the Decisions with a recorded rationale whose cell shows anything else.
 * @param rows The rows read.
 * @returns The decision texts that mismatch; empty when every cell is right.
 */
export const recordedRationaleMismatchesOf = (rows: DecisionCells[]): string[] => {
  return rows
    .filter(row => row.rationale !== null && row.rationaleText !== row.rationale)
    .map(row => row.decision);
};

/**
 * Lists the rationale cells of the Decisions that recorded no rationale.
 * @param rows The rows read.
 * @returns Each such row's cell, as read.
 */
export const unrecordedRationaleTextsOf = (rows: DecisionCells[]): unknown[] => {
  return rows.filter(row => row.rationale === null).map(row => row.rationaleText);
};

/**
 * Reads every text in the service's runtime message bundle, so a cell can be
 * held to coming from there without the spec naming the key.
 * @returns The bundle's values.
 */
export const readServiceMessageTexts = (): string[] => {
  return readFileSync(MESSAGES_FILE, "utf8")
    .split(/\r?\n/)
    .filter(line => line.includes("=") && !line.trimStart().startsWith("#"))
    .map(line => line.slice(line.indexOf("=") + 1).trim());
};

/**
 * Writes a Defect linking neither a story nor a sprint. No verb leaves one,
 * so it goes straight to the store.
 * @param workspaceId The workspace it belongs to.
 * @param defect The row's key, number, codes and text.
 * @returns Resolves once the row is stored.
 */
export const seedUnscopedDefect = async (
  workspaceId: string,
  defect: UnscopedDefect,
): Promise<void> => {
  await INSERT.into(STORE_TABLES.ENTITY.Defect).entries({
    ID: defect.ID,
    number: defect.number,
    severity_code: defect.severity,
    status_code: defect.status,
    title: defect.title,
    description: defect.description,
    workspace_ID: workspaceId,
  });
};

/**
 * Folds code/criticality pairs into one value per code, refusing a code that
 * reads two different values.
 * @param pairs The pairs, in read order.
 * @returns The criticality per code.
 */
const _collectByCode = (pairs: [string, unknown][]): Record<string, unknown> => {
  const byCode: Record<string, unknown> = {};
  for (const [code, criticality] of pairs) {
    if (code in byCode && byCode[code] !== criticality) {
      throw new Error(
        `Code ${code} reads two criticalities: ${String(byCode[code])} and ${String(criticality)}`,
      );
    }
    byCode[code] = criticality;
  }
  return byCode;
};
