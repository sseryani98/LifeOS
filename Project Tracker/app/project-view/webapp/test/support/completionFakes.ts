// Calls the completion dialog's warning-strip formatter as its bound strip would.

import formatter from "com/lifeos/projecttracker/projectview/model/formatter";
import type ManagedObject from "sap/ui/base/ManagedObject";

/**
 * Builds a bound-strip stand-in carrying the incomplete-work formatter, with an
 * i18n bundle that echoes the key and its placeholder values.
 * @returns the fake strip with the formatter attached
 */
export const buildWarningStrip = (): ManagedObject & {
  formatIncompleteWorkText: (stories: unknown) => string;
} => {
  const strip = {
    getModel: () => ({
      getResourceBundle: () => ({
        getText: (key: string, args?: string[]) => (args ? `${key}:${args.join(",")}` : key),
      }),
    }),
  } as unknown as ManagedObject;
  const formatters = formatter as unknown as Record<string, (stories: unknown) => string>;
  return Object.assign(strip, {
    formatIncompleteWorkText: formatters.formatIncompleteWorkText,
  });
};
