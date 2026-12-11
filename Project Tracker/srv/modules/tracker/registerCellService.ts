import { MessagingUtility } from "../shared/messagingUtility.js";

import { DISPLAY_TEXT } from "./constants.js";
import { DisplayValues } from "./displayValues.js";
import { RegisterCellDataService } from "./registerCellDataService.js";
import type {
  DecisionCellRow,
  DefectCellRow,
  HealthQuery,
  RegisterLinkRow,
} from "./types.js";

/**
 * The register tables' text cells, composed on read so the page formats
 * nothing. The read selects no link columns, so each row's links are read
 * again by key.
 */
export class RegisterCellService {
  private readonly data: RegisterCellDataService;

  /** Wires the layer with its own data access. */
  constructor() {
    this.data = new RegisterCellDataService();
  }

  /**
   * Fills each Defect's padded number and its scope: the story, else the
   * sprint, else the workspace.
   * @param rows The Defect rows a read returned.
   * @param query The read, whose columns say which cells it asked for.
   */
  async applyDefectCells(
    rows: DefectCellRow[],
    query: HealthQuery,
  ): Promise<void> {
    const wantsNumber = this._isRequested(query, "numberText");
    const wantsScope = this._isRequested(query, "scope");
    if (rows.length === 0 || !(wantsNumber || wantsScope)) return;
    const links = this._mapById(
      await this.data.readDefectLinks(rows.map(row => row.ID)),
    );
    for (const row of rows) {
      const link = links.get(row.ID);
      if (!link) continue;
      if (wantsNumber) row.numberText = this._formatDefectNumber(link.number);
      if (wantsScope) row.scope = this._formatScope(link);
    }
  }

  /**
   * Fills each Decision's rationale, saying so when none was recorded, and its
   * target: the story, else the sprint, else the workspace.
   * @param rows The Decision rows a read returned.
   * @param query The read, whose columns say which cells it asked for.
   */
  async applyDecisionCells(
    rows: DecisionCellRow[],
    query: HealthQuery,
  ): Promise<void> {
    const wantsRationale = this._isRequested(query, "rationaleText");
    const wantsTarget = this._isRequested(query, "targetText");
    if (rows.length === 0 || !(wantsRationale || wantsTarget)) return;
    const links = this._mapById(
      await this.data.readDecisionLinks(rows.map(row => row.ID)),
    );
    for (const row of rows) {
      const link = links.get(row.ID);
      if (!link) continue;
      if (wantsRationale) {
        row.rationaleText =
          link.rationale ??
          MessagingUtility.getText(DISPLAY_TEXT.RATIONALE_NOT_RECORDED);
      }
      if (wantsTarget) row.targetText = this._formatScope(link);
    }
  }

  /**
   * Pads a stored number to the planner log's display form.
   * @param value The stored number.
   * @returns The display form, or null for no number.
   */
  private _formatDefectNumber(value: number | null | undefined): string | null {
    if (typeof value !== "number") return null;
    return (
      DISPLAY_TEXT.DEFECT_PREFIX +
      String(value).padStart(DISPLAY_TEXT.DEFECT_DIGITS, DISPLAY_TEXT.DEFECT_PAD)
    );
  }

  /**
   * Names the narrowest level a register row is linked to.
   * @param link The row's links.
   * @returns The story reference, else the sprint's name, else the workspace slug.
   */
  private _formatScope(link: RegisterLinkRow): string {
    if (link.storyId) {
      return DisplayValues.toStoryReference({
        workspaceSlug: link.workspaceSlug,
        storyId: link.storyId,
      });
    }
    return link.initiativeName ?? link.workspaceSlug;
  }

  /**
   * Keys link rows by their row's identifier.
   * @param links The rows read.
   * @returns The rows by identifier.
   */
  private _mapById(links: RegisterLinkRow[]): Map<string, RegisterLinkRow> {
    return new Map(links.map(link => [link.ID, link]));
  }

  /**
   * Tells whether a read asked for one column, by name or through `*`. A
   * column-less read is a verb's, which answers stored columns only.
   * @param query The read's query.
   * @param column The column wanted.
   * @returns True when the read selects it.
   */
  private _isRequested(query: HealthQuery, column: string): boolean {
    const columns = query.SELECT?.columns;
    if (!columns) return false;
    return columns.some(
      entry =>
        entry === "*" ||
        (typeof entry === "object" && entry.ref?.[0] === column),
    );
  }
}
