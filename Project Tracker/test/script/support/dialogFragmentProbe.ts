import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { MODULE_ROOT } from "./bannedControlsHarness.js";

/** A Dialog open or close tag under any prefix, the prefix and slash kept for the swap. */
const DIALOG_TAG = /<(\/?)((?:[\w-]+:)?)Dialog\b/g;

/**
 * Reads one of the module's view files as it stands on disk.
 * @param relativePath The file's path segments under the module root.
 * @returns Its text, or null when the module does not hold it.
 */
export const readModuleFragment = (
  relativePath: readonly string[],
): string | null => {
  const filePath = join(MODULE_ROOT, ...relativePath);
  return existsSync(filePath) ? readFileSync(filePath, "utf8") : null;
};

/**
 * Re-roots a fragment's Dialog as a VBox under the same prefix, so the same
 * controls sit on a page and the linter judges them without the carve-out.
 * @param text The fragment's text.
 * @returns The same fragment with every Dialog tag renamed.
 */
export const unwrapDialog = (text: string): string => {
  return text.replace(DIALOG_TAG, "<$1$2VBox");
};
