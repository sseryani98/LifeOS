import type Table from "sap/fe/macros/Table";
import type { VisContentType } from "sap/fe/navigation/PresentationVariant";
import { NEW_TABLE } from "com/financialplanner/csvimportwizard/model/constants";

/**
 * Shows or hides the New table's Card column through the table's presentation
 * variant: a card without supplementary cards, or a format without a
 * cardmember column, has no one to attribute a row to.
 */
export default class CardColumnVisibility {
  private _cardIndex: number | null = null;
  private readonly _table: Table;

  /**
   * @param table the New table's macros Table
   */
  public constructor(table: Table) {
    this._table = table;
  }

  /**
   * Keeps the Card entry in the variant's columns or leaves it out, keeping its
   * place and the table's sort and grouping.
   * @param visible whether the Card column shows
   * @returns resolves once the variant is applied
   */
  public async applyVisibility(visible: boolean): Promise<void> {
    const variant = await this._table.getPresentationVariant();
    const visualization = variant.getTableVisualization() ?? {};
    const content = [...((visualization.Content ?? []) as VisContentType[])];
    const index = content.findIndex(entry => entry.Value === NEW_TABLE.CARD_ENTRY);
    if (visible === index >= 0) {
      return;
    }
    if (visible) {
      content.splice(this._resolveInsertIndex(content), 0, { Value: NEW_TABLE.CARD_ENTRY });
    } else {
      this._cardIndex = index;
      content.splice(index, 1);
    }
    variant.setTableVisualization({ ...visualization, Content: content });
    await this._table.setPresentationVariant(variant);
  }

  /**
   * Where the Card entry goes back: where it was, else before the row actions.
   * @param content the variant's columns without the Card entry
   * @returns the index to insert at
   */
  private _resolveInsertIndex(content: VisContentType[]): number {
    const firstAction = content.findIndex(entry => entry.Value.startsWith(NEW_TABLE.ACTION_PREFIX));
    const fallback = firstAction >= 0 ? firstAction : content.length;
    return Math.min(this._cardIndex ?? fallback, content.length);
  }
}
