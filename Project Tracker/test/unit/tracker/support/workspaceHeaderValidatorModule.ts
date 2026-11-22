import type cds from "@sap/cds";

/** One refusal a request carried, whichever way the validator raised it. */
export interface FormRefusal {
  status: number | undefined;
  key: string | undefined;
}

/** A request double that records every refusal raised on it. */
export interface FormRequestDouble {
  request: cds.Request;
  refusals: FormRefusal[];
}

/**
 * Builds a request double that records an accumulated error and an outright
 * rejection alike, so a spec asserts the status and key the form refused under
 * rather than which of the two calls raised it.
 * @param data The payload the request carries.
 * @returns The double and the refusals it collected.
 */
export const buildFormRequestDouble = (data: unknown): FormRequestDouble => {
  const refusals: FormRefusal[] = [];
  const request = {
    data,
    error: (detail: { code?: string; message?: string; status?: number }) => {
      refusals.push({
        status: detail.status,
        key: detail.code ?? detail.message,
      });
    },
    reject: (status: number, key: string) => {
      refusals.push({ status, key });
    },
    warn: () => undefined,
  } as unknown as cds.Request;
  return { request, refusals };
};
