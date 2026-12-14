// A New-table macros Table stand-in for CardColumnVisibility, applying a presentation
// variant: entries listed show in that order, and
// an entry left out of Content, or a grouping left out of the properties, is dropped.

import type CardColumnVisibility from "com/financialplanner/csvimportwizard/model/CardColumnVisibility";
import type Table from "sap/fe/macros/Table";
import PresentationVariant from "sap/fe/navigation/PresentationVariant";
import type { VisContentType } from "sap/fe/navigation/PresentationVariant";

import type { FakeMacroTable, TableOrdering } from "./types";

const loadState: { promise: Promise<typeof CardColumnVisibility> | null } = {
  promise: null,
};

/**
 * Loads CardColumnVisibility on first use, so a missing class fails each test by
 * name instead of stopping the whole unit entry from loading.
 * @returns the class
 */
export const loadCardColumnVisibility = (): Promise<typeof CardColumnVisibility> => {
  loadState.promise ??= new Promise((resolve, reject) => {
    sap.ui.require(
      ["com/financialplanner/csvimportwizard/model/CardColumnVisibility"],
      (loaded: typeof CardColumnVisibility) => resolve(loaded),
      (error: Error) => reject(new Error(`CardColumnVisibility did not load: ${error.message}`)),
    );
  });
  return loadState.promise;
};

/**
 * Builds the fake table, showing the given columns under the given ordering.
 * @param columns the visible column entries, in display order
 * @param ordering the table's GroupBy and SortOrder
 * @returns the table and what it recorded
 */
export const buildFakeMacroTable = (
  columns: readonly string[],
  ordering: TableOrdering,
): FakeMacroTable => {
  const state = {
    visible: [...columns],
    ordering: { ...ordering } as TableOrdering,
  };
  const table = {
    getPresentationVariant: async () => {
      const variant = new PresentationVariant();
      variant.setTableVisualization({
        Type: "LineItem",
        Content: state.visible.map(column => ({ Value: column })),
      });
      variant.setProperties({ ...state.ordering });
      return variant;
    },
    setPresentationVariant: async (variant: PresentationVariant) => {
      const content = (variant.getTableVisualization()?.Content ?? []) as VisContentType[];
      state.visible = content.map(entry => entry.Value);
      const properties = (variant.getProperties() ?? {}) as TableOrdering;
      state.ordering = { GroupBy: properties.GroupBy, SortOrder: properties.SortOrder };
    },
  } as unknown as Table;
  return {
    table,
    readVisibleColumns: () => [...state.visible],
    readOrdering: () => state.ordering,
  };
};
