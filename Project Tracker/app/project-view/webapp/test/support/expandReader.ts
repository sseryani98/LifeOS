// Reads $expand as a tree, so a test addresses one navigation by path. A
// substring match could pass on a sibling navigation.

import type { ExpandNode } from "./types";

/**
 * Splits text on a separator that sits outside every parenthesis.
 * @param text the text to split
 * @param separator the one-character separator
 * @returns the parts, empty ones dropped
 */
const splitOutsideParentheses = (text: string, separator: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === separator && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts.filter(part => part !== "");
};

/**
 * Parses a $expand value into one node per navigation it names.
 * @param expand the $expand value
 * @returns the navigations by name
 */
const parseExpand = (expand: string): Record<string, ExpandNode> =>
  Object.fromEntries(
    splitOutsideParentheses(expand, ",").map(item => {
      const open = item.indexOf("(");
      const name = open === -1 ? item : item.slice(0, open);
      const options: Record<string, string> = {};
      const inner = open === -1 ? "" : item.slice(open + 1, item.lastIndexOf(")"));
      for (const option of splitOutsideParentheses(inner, ";")) {
        const equals = option.indexOf("=");
        options[option.slice(0, equals)] = option.slice(equals + 1);
      }
      const children = options.$expand ? parseExpand(options.$expand) : {};
      return [name, { options, children }];
    }),
  );

/**
 * Reads the query options one navigation of a $expand carries.
 * @param expand the $expand value
 * @param path the navigation names from the top level down
 * @returns the navigation's options, empty when the path is not expanded
 */
export const readExpandOptions = (
  expand: string,
  path: readonly string[],
): Record<string, string> => {
  const [first, ...rest] = path;
  const node = rest.reduce<ExpandNode | undefined>(
    (parent, name) => parent?.children[name],
    parseExpand(expand)[first],
  );
  return node?.options ?? {};
};

/**
 * Reads the properties one navigation of a $expand selects.
 * @param expand the $expand value
 * @param path the navigation names from the top level down
 * @returns the selected property names, empty when none are named
 */
export const readExpandSelect = (
  expand: string,
  path: readonly string[],
): string[] =>
  splitOutsideParentheses(readExpandOptions(expand, path).$select ?? "", ",");
