// Drives ProjectViewService's write methods with no backend: an OData V4 model
// whose bound operations settle on command, and a page row that counts every
// re-read, whichever V4 call the service re-reads through.

import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";

import type { FakeOperation, OperationHarness } from "./types";

/**
 * Builds the page row stand-in. A re-read through the row (side effects or a
 * refresh) or through the whole model counts the same: the page reads again.
 * @param properties the row's values, keyed by property name
 * @param countReread called once per re-read
 * @param sideEffects collects each side-effect re-read's paths, in call order
 * @returns the fake row context
 */
const buildFakePageRow = (
  properties: Record<string, unknown>,
  countReread: () => void,
  sideEffects: unknown[],
): Context => {
  const row: Record<string, unknown> = {
    getObject: (path?: string) =>
      path === undefined ? properties : properties[path],
    getProperty: (path: string) => properties[path],
    refresh: () => {
      countReread();
    },
  };
  // Assigned, not literal methods: the names mirror the V4 Context API, which
  // the verb-first method-name rule rejects.
  row.requestObject = (path?: string) =>
    Promise.resolve(path === undefined ? properties : properties[path]);
  row.requestProperty = (path: string) => Promise.resolve(properties[path]);
  row.requestSideEffects = (paths: unknown) => {
    sideEffects.push(paths);
    countReread();
    return Promise.resolve();
  };
  return row as unknown as Context;
};

/**
 * Builds a recording OData V4 model plus the page row a write is made from.
 * Every bound operation settles together on resolveInvoke/rejectInvoke, and a
 * settlement made before the service reaches invoke() still applies.
 * @param properties the page row's values, keyed by property name
 * @returns the fake model, the page row, and switches that settle the operation
 */
export const buildOperationHarness = (
  properties: Record<string, unknown>,
): OperationHarness => {
  const counts = { rereads: 0 };
  const settle: {
    resolve: () => void;
    reject: (reason: Error) => void;
  } = { resolve: () => undefined, reject: () => undefined };
  const settled = new Promise<void>((resolve, reject) => {
    settle.resolve = resolve;
    settle.reject = reject;
  });
  // A rejection nobody awaited yet must not surface as an unhandled one.
  settled.catch(() => undefined);
  const countReread = (): void => {
    counts.rereads += 1;
  };
  const operations: FakeOperation[] = [];
  const sideEffects: unknown[] = [];
  const model = {
    bindContext: (path: string) => {
      const operation = {
        path,
        parameters: new Map<string, unknown>(),
        invokeCount: 0,
        setParameter: (name: string, value: unknown) => {
          operation.parameters.set(name, value);
          return operation;
        },
      } as FakeOperation;
      // Assigned, not declared: the verb-first method-name rule rejects the V4 API's names.
      operation.invoke = () => {
        operation.invokeCount += 1;
        return settled.then(() => undefined);
      };
      operations.push(operation);
      return operation;
    },
    refresh: countReread,
  } as unknown as ODataModel;
  return {
    model,
    operations,
    page: buildFakePageRow(properties, countReread, sideEffects),
    readRereadCount: () => counts.rereads,
    readSideEffects: () => sideEffects,
    rejectInvoke: message => {
      settle.reject(new Error(message));
    },
    resolveInvoke: () => {
      settle.resolve();
    },
  };
};
