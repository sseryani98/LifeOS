// Builds the journey's component launch: the page as its own component,
// never through another module's shell, optionally on a route hash.

import { PAGE } from "../data/page/constants";

/**
 * Builds the options iStartMyUIComponent opens the page with.
 * @param hash the route hash to open on, or none for a cold open
 * @returns the launch options
 */
export const buildStartOptions = (
  hash?: string,
): {
  componentConfig: { name: string; manifest: boolean };
  hash?: string;
  timeout: number;
} => ({
  componentConfig: { name: PAGE.COMPONENT, manifest: true },
  ...(hash === undefined ? {} : { hash }),
  timeout: PAGE.START_TIMEOUT_SECONDS,
});
