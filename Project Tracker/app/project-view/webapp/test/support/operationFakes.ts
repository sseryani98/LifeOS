// Drives ProjectViewService's dialog writes with no backend: an OData V4 model
// whose bound operations settle on command and report their response messages
// to the message model as they land, and a page row that records every re-read.

import CoreMessaging from "sap/ui/core/Messaging";
import Message from "sap/ui/core/message/Message";
import MessageType from "sap/ui/core/message/MessageType";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";

import { PAGE_ROW, READ_FAILURE } from "../data/constants";

import { buildRowContext, normalizeKeyPath } from "./odataStoreFakes";
import type { FakeOperation, OperationHarness } from "./types";

/**
 * Builds a recording model plus the page row a write is made from. Every bound
 * operation settles together on resolveInvoke/rejectInvoke, even when settled
 * before the service reaches invoke(). Queued warnings reach the message model
 * just before invoke() resolves, so clearing them before the write clears nothing.
 * @param planningSource what a planning read of the page row answers
 * @returns the harness
 */
export const buildOperationHarness = (
  planningSource: object = {},
): OperationHarness => {
  const added: Message[] = [];
  const pending: string[] = [];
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
  const operations: FakeOperation[] = [];
  const reads: OperationHarness["reads"] = [];
  const sideEffects: unknown[][] = [];
  const refreshes = { count: 0 };
  const rereads = { fail: false };

  const page = buildRowContext(PAGE_ROW.PATH, {
    ID: PAGE_ROW.ID,
    currentInitiativeID: PAGE_ROW.CURRENT_INITIATIVE_ID,
  }) as unknown as Record<string, unknown>;
  page.requestSideEffects = (paths: unknown[]) => {
    sideEffects.push(paths);
    return rereads.fail ? Promise.reject(new Error(READ_FAILURE.MESSAGE)) : Promise.resolve();
  };
  page.refresh = () => {
    refreshes.count += 1;
  };

  /**
   * Builds a read binding that answers the planning snapshot fresh per request.
   * @param path the bound path
   * @param parameters the binding's query options
   * @returns the binding
   */
  const buildReadBinding = (path: string, parameters: Record<string, unknown>) => {
    const read = { path, parameters: { ...parameters }, requests: 0 };
    reads.push(read);
    const answer = (): Promise<unknown> => {
      read.requests += 1;
      return Promise.resolve(JSON.parse(JSON.stringify(planningSource)));
    };
    const binding: Record<string, unknown> = {};
    binding.requestObject = answer;
    binding.getBoundContext = () => {
      const context: Record<string, unknown> = { getPath: () => path };
      context.requestObject = answer;
      return context;
    };
    return binding;
  };

  const model: Record<string, unknown> = {
    bindContext: (path: string, context?: Context, parameters: Record<string, unknown> = {}) => {
      const absolute = normalizeKeyPath(
        context ? [context.getPath(), path].filter(Boolean).join("/") : path,
      );
      if (!absolute.endsWith("(...)")) return buildReadBinding(absolute, parameters);
      const operation = {
        path: absolute,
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
        return settled.then(() => {
          const messages = pending
            .splice(0)
            .map(text => new Message({ message: text, type: MessageType.Warning }));
          added.push(...messages);
          CoreMessaging.addMessages(messages);
        });
      };
      operations.push(operation);
      return operation;
    },
    refresh: () => {
      refreshes.count += 1;
    },
  };

  return {
    model: model as unknown as ODataModel,
    page: page as unknown as Context,
    operations,
    reads,
    sideEffects,
    countRefreshes: () => refreshes.count,
    rejectInvoke: message => {
      settle.reject(new Error(message));
    },
    resolveInvoke: (warnings = []) => {
      pending.push(...warnings);
      settle.resolve();
    },
    rejectSideEffects: () => {
      rereads.fail = true;
    },
    addPendingWarnings: warnings => {
      pending.push(...warnings);
    },
    addOtherMessage: (text, type) => {
      const message = new Message({ message: text, type });
      added.push(message);
      CoreMessaging.addMessages(message);
    },
    readMessageTexts: () =>
      (CoreMessaging.getMessageModel().getData() as Message[]).map(message => message.getMessage()),
    restore: () => {
      CoreMessaging.removeMessages(added);
    },
  };
};
