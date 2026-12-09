import { REGISTER_ORDER } from "./constants.js";
import type {
  ProjectViewRow,
  RegisterActivityRow,
  RegisterDecisionRow,
  RegisterDefectRow,
} from "./types.js";

/**
 * Every register ends on a stored key unique in the workspace, so two reads
 * always agree. The page and the project_view verb both sort through here.
 */
export class RegisterOrder {
  /**
   * Sorts in place: those arrays are the read's result.
   * @param row One project-view row.
   */
  static applyRegisterOrder(row: ProjectViewRow): void {
    row.defects?.sort(RegisterOrder.sortDefectPair);
    row.decisions?.sort(RegisterOrder.sortDecisionPair);
    row.activities?.sort(RegisterOrder.sortActivityPair);
  }

  /**
   * Newest event first by when it happened. Never by when it was written: the
   * migrated checkpoint was written after the migration row it predates.
   * @param left One Activity.
   * @param right Another Activity.
   * @returns Negative when the left row renders first.
   */
  static sortActivityPair(
    left: Pick<RegisterActivityRow, "ID" | "occurredAt">,
    right: Pick<RegisterActivityRow, "ID" | "occurredAt">,
  ): number {
    return (
      Date.parse(String(right.occurredAt)) -
        Date.parse(String(left.occurredAt)) ||
      RegisterOrder._sortIdPair(left.ID, right.ID)
    );
  }

  /**
   * Newest decision first; the migrated decisions all share one day, so the
   * stored ID breaks the tie.
   * @param left One Decision.
   * @param right Another Decision.
   * @returns Negative when the left row renders first.
   */
  static sortDecisionPair(
    left: Pick<RegisterDecisionRow, "ID" | "decidedAt">,
    right: Pick<RegisterDecisionRow, "ID" | "decidedAt">,
  ): number {
    return (
      Date.parse(String(right.decidedAt)) - Date.parse(String(left.decidedAt)) ||
      RegisterOrder._sortIdPair(left.ID, right.ID)
    );
  }

  /**
   * Open before Closed outranks severity, so an Open Medium sits above a
   * Closed High. The number breaks ties the same on every engine; the ID only
   * settles a read that left the number out.
   * @param left One Defect.
   * @param right Another Defect.
   * @returns Negative when the left row renders first.
   */
  static sortDefectPair(
    left: Pick<RegisterDefectRow, "ID" | "number" | "status_code" | "severity_code">,
    right: Pick<RegisterDefectRow, "ID" | "number" | "status_code" | "severity_code">,
  ): number {
    return (
      REGISTER_ORDER.STATUS_RANK.indexOf(String(left.status_code)) -
        REGISTER_ORDER.STATUS_RANK.indexOf(String(right.status_code)) ||
      REGISTER_ORDER.SEVERITY_RANK.indexOf(String(left.severity_code)) -
        REGISTER_ORDER.SEVERITY_RANK.indexOf(String(right.severity_code)) ||
      Number(left.number) - Number(right.number) ||
      RegisterOrder._sortIdPair(left.ID, right.ID)
    );
  }

  /**
   * Orders two stored IDs by code unit, the same on every engine and locale.
   * @param left One ID.
   * @param right Another ID.
   * @returns Negative when the left ID sorts first.
   */
  private static _sortIdPair(left: string, right: string): number {
    return Number(left > right) - Number(left < right);
  }
}
