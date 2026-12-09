import { randomUUID } from "node:crypto";
import cds from "@sap/cds";

import { STORE_TABLES } from "../../../shared/data/storeTables.js";

/**
 * Builds one story-scoped and one sprint-scoped Defect in the same workspace,
 * neither carrying a number, so the service must number both.
 * @param base The Defect columns both rows share.
 * @param world The workspace, story and sprint the rows are scoped by.
 * @returns The two rows, story-scoped first.
 */
export const buildBothScopedDefects = (
  base: Record<string, unknown>,
  world: { workspaceId: string; milestoneId: string; initiativeId: string },
): Record<string, unknown>[] => {
  return [
    { ...base, milestone_ID: world.milestoneId, workspace_ID: world.workspaceId },
    { ...base, initiative_ID: world.initiativeId, workspace_ID: world.workspaceId },
  ];
};

/**
 * One statement through the service, so the create handler sees one batch
 * the way a multi-row caller sends it.
 * @param rows The Defect columns, without IDs or numbers.
 * @returns Each row's stored number, in the order the rows were given.
 */
export const insertDefectsThroughService = async (
  rows: Record<string, unknown>[],
): Promise<number[]> => {
  const service = await cds.connect.to("TrackerService");
  const entries = rows.map(row => ({ ID: randomUUID(), ...row }));
  await service.run(INSERT.into("TrackerService.Defects").entries(entries));
  const stored = (await SELECT.from(STORE_TABLES.ENTITY.Defect)
    .columns("ID", "number")
    .where({ ID: { in: entries.map(entry => entry.ID) } })) as {
    ID: string;
    number: number;
  }[];
  return entries.map(
    entry => stored.find(row => row.ID === entry.ID)?.number ?? 0,
  );
};
