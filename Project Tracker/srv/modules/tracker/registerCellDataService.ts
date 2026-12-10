import { ENTITIES } from "../shared/constants.js";

import type { RegisterLinkRow } from "./types.js";

/** Every query the register tables' text cells issue. No logic lives here. */
export class RegisterCellDataService {
  /**
   * Reads each Defect's number and the links its scope is named from.
   * @param defectIds The Defects wanted.
   * @returns One row per Defect found.
   */
  async readDefectLinks(defectIds: string[]): Promise<RegisterLinkRow[]> {
    return (await SELECT.from(ENTITIES.DEFECT)
      .columns(
        "ID",
        "number",
        "milestone.storyId as storyId",
        "initiative.name as initiativeName",
        "workspace.slug as workspaceSlug",
      )
      .where({ ID: { in: defectIds } })) as RegisterLinkRow[];
  }

  /**
   * Reads each Decision's rationale and the links its target is named from.
   * @param decisionIds The Decisions wanted.
   * @returns One row per Decision found.
   */
  async readDecisionLinks(decisionIds: string[]): Promise<RegisterLinkRow[]> {
    return (await SELECT.from(ENTITIES.DECISION)
      .columns(
        "ID",
        "rationale",
        "milestone.storyId as storyId",
        "initiative.name as initiativeName",
        "workspace.slug as workspaceSlug",
      )
      .where({ ID: { in: decisionIds } })) as RegisterLinkRow[];
  }
}
