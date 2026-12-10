import { TABLE_PAGE_SIZE } from "../data/projectViewMacros.js";

import { readCollection } from "./odataHarness.js";
import type { SortKey } from "./serviceAnnotations.js";

/**
 * Renders a declared sort as the `$orderby` a table sends for it.
 * @param sort The sort keys, in precedence order.
 * @returns The option's value, `asc` and `desc` written out.
 */
export const orderByOf = (sort: readonly SortKey[]): string => {
  return sort
    .map(key => `${key.property} ${key.descending ? "desc" : "asc"}`)
    .join(",");
};

/**
 * Reads one table the way the page's building block does: its own list read,
 * in its declared default sort, paged. With no sort it sends no `$orderby`,
 * which is how a handler-ordered table is read.
 * @param path The collection or navigation path, service prefix included.
 * @param sort The table's default sort, or null for none.
 * @param options Further query options (`$select`, `$expand`), without a leading `&`.
 * @returns The rows in the order the service returned them.
 */
export const readTableRows = async <Row>(
  path: string,
  sort: readonly SortKey[] | null,
  options = "",
): Promise<Row[]> => {
  const query = [
    sort ? `$orderby=${orderByOf(sort)}` : "",
    `$top=${TABLE_PAGE_SIZE}`,
    options,
  ].filter(part => part !== "");
  const rows = await readCollection(`${path}?${query.join("&")}`);
  return rows as unknown as Row[];
};
