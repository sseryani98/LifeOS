import type cds from "@sap/cds";

/** One refusal a request carried, with the arguments its message is filled from. */
export interface PlanningRefusal {
  status: number | undefined;
  key: string | undefined;
  args: unknown[];
}

/** A request double that records every refusal raised on it. */
export interface PlanningRequestDouble {
  request: cds.Request;
  refusals: PlanningRefusal[];
}

/**
 * Builds a request double recording an accumulated error and an outright
 * rejection alike, arguments included, so a spec can check what a refusal names.
 * @param data The payload the request carries.
 * @returns The double and the refusals it collected.
 */
export const buildPlanningRequestDouble = (data: unknown): PlanningRequestDouble => {
  const refusals: PlanningRefusal[] = [];
  const request = {
    data,
    error: (detail: { code?: string; message?: string; status?: number; args?: unknown[] }) => {
      refusals.push({ status: detail.status, key: detail.code ?? detail.message, args: detail.args ?? [] });
    },
    reject: (status: number, key: string, args?: unknown[]) => {
      refusals.push({ status, key, args: args ?? [] });
    },
    warn: () => undefined,
  } as unknown as cds.Request;
  return { request, refusals };
};

/**
 * Reduces refusals to the status and key, for asserting what was refused apart from its wording.
 * @param refusals The refusals a double collected.
 * @returns Each refusal's status and key.
 */
export const refusalKeysOf = (refusals: PlanningRefusal[]): { status: number | undefined; key: string | undefined }[] => {
  return refusals.map(refusal => ({ status: refusal.status, key: refusal.key }));
};
