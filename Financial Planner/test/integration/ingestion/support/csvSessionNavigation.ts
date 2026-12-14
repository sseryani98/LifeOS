// Edits staged rows the way the wizard's New table does: through the session's
// bucket navigation rather than the row's own entity set.

import type { HttpVerbs } from "./csvSession.js";

const SERVICE = "/service/transactionSvcs";

/**
 * PATCHes a New row through its session's newRows navigation; a refusal is
 * returned as its status, never thrown.
 * @param http The cds.test HTTP verbs.
 * @param sessionId The row's session.
 * @param rowId The row.
 * @param changes The written values.
 * @returns The response status.
 */
export const patchNewRowOfSession = async (
  http: HttpVerbs,
  sessionId: string,
  rowId: string,
  changes: Record<string, unknown>,
): Promise<number> =>
  http
    .PATCH(`${SERVICE}/ImportSessions(${sessionId})/newRows(${rowId})`, changes)
    .then(
      response => response.status,
      (thrown: { response: { status: number } }) => thrown.response.status,
    );
