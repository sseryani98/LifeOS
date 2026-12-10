// Calls the page's formatters as a bound control would, with no view behind it.

import formatter from "com/lifeos/projecttracker/projectview/model/formatter";
import type ManagedObject from "sap/ui/base/ManagedObject";

import type { FormatterHost } from "./types";

/**
 * Builds a bound-control stand-in carrying the text formatters, called as the
 * view calls them, with an i18n bundle that echoes the key, and any
 * placeholder values after it, so what a formatter resolved is observable.
 * @returns the fake control with the text formatters attached
 */
export const buildFormatterHost = (): FormatterHost => {
  const control = {
    getModel: () => ({
      getResourceBundle: () => ({
        getText: (key: string, args?: string[]) =>
          args ? `${key}:${args.join(",")}` : key,
      }),
    }),
  } as unknown as ManagedObject;
  return Object.assign(control, {
    formatTierText: formatter.formatTierText,
  });
};
