import { HEADER_FORM, HEADER_SECTIONS } from "./constants.js";
import type { CurrentInitiativeRow, GateRunRow } from "./types.js";

/** Shape translation between the header's rows and the view's flat elements. */
export class WorkspaceHeaderMapper {
  /**
   * Shapes an Activity row the header form writes, always as the one human.
   * @param kind The Activity kind code.
   * @param target What the entry is about.
   * @param workspaceId The workspace it belongs to.
   * @param payload What the entry carries.
   * @returns The row to insert.
   */
  static toActivityRow(
    kind: string,
    target: string,
    workspaceId: string,
    payload: Record<string, unknown>,
  ): Record<string, unknown> {
    return {
      kind_code: kind,
      actor_code: HEADER_FORM.ACTOR,
      target,
      payload: JSON.stringify(payload),
      occurredAt: new Date().toISOString(),
      workspace_ID: workspaceId,
    };
  }

  /**
   * Shapes the current sprint into section one's elements; none when no sprint
   * is Active, so the nulls the read already set stand and no status is invented.
   * @param current The current sprint, if any.
   * @returns The elements to set on the view row.
   */
  static toCurrentInitiativeFields(
    current: CurrentInitiativeRow | undefined,
  ): Record<string, unknown> {
    if (!current) return {};
    return {
      currentInitiativeID: current.ID,
      currentInitiativeName: current.name,
      currentInitiativeStatus: current.status_code,
      currentInitiativeStatusCriticality: current.statusCriticality,
    };
  }

  /**
   * Shapes the latest run into the gate tile's elements; none when the workspace
   * holds no run, so the read's nulls stand and the tile renders empty, not zeroed.
   * @param run The latest run, if any.
   * @returns The elements to set on the view row.
   */
  static toGateFields(run: GateRunRow | undefined): Record<string, unknown> {
    if (!run) return {};
    return {
      gateTotal: run.total,
      gatePassed: run.passed,
      gateFailed: run.failed,
      gateLinesPct: run.linesPct,
      gateBranchesPct: run.branchesPct,
      gateExecutedAt: run.executedAt,
      gateInitiativeName: run.taskInitiativeName ?? run.initiativeName,
    };
  }

  /**
   * Trims a Timestamp to the whole seconds a DateTime element carries.
   * @param stamp An ISO timestamp, if any.
   * @returns The same instant to the second, or null.
   */
  static toDateTime(stamp: string | undefined): string | null {
    return stamp
      ? `${new Date(stamp).toISOString().slice(0, HEADER_SECTIONS.SECOND_PRECISION_LENGTH)}Z`
      : null;
  }
}
