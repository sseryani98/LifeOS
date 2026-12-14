// A V4 ODataModel stand-in for CsvImportWizardService: it records every bound
// operation (path, parent context, parameters, invokes), every list create, and
// every refresh in one ordered event log. No backend.

import type Filter from "sap/ui/model/Filter";
import FilterOperator from "sap/ui/model/FilterOperator";
import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";

import type {
  BoundOperation,
  CreatedReference,
  EntityRow,
  FakeODataModel,
  FakeSessionContext,
} from "./types";

/**
 * Normalises bindList's filter argument to an array.
 * @param filters one filter, an array of them, or none
 * @returns the filters as an array
 */
const toFilterList = (filters: unknown): Filter[] => {
  if (!filters) {
    return [];
  }
  return Array.isArray(filters) ? (filters as Filter[]) : [filters as Filter];
};

/**
 * Evaluates one filter against a row; only EQ and nested AND/OR are understood.
 * @param filter the filter
 * @param row the entity row
 * @returns whether the row passes
 */
const matchesFilter = (filter: Filter, row: EntityRow): boolean => {
  const nested = filter.getFilters();
  if (nested) {
    return filter.isAnd()
      ? nested.every(inner => matchesFilter(inner, row))
      : nested.some(inner => matchesFilter(inner, row));
  }
  return (
    filter.getOperator() === FilterOperator.EQ &&
    row[filter.getPath() as string] === filter.getValue1()
  );
};

/**
 * Applies a filter list: filters on one path are OR-ed, filters on different
 * paths AND-ed.
 * @param filters the binding's filters
 * @param row the entity row
 * @returns whether the row passes
 */
const matchesFilters = (filters: Filter[], row: EntityRow): boolean => {
  const byPath = new Map<string, Filter[]>();
  filters.forEach((filter, index) => {
    const key = filter.getPath() ?? `nested-${index}`;
    byPath.set(key, [...(byPath.get(key) ?? []), filter]);
  });
  return [...byPath.values()].every(group =>
    group.some(filter => matchesFilter(filter, row)),
  );
};

/**
 * Builds a read-only context over one entity row.
 * @param entitySet the row's entity set
 * @param row the entity row
 * @returns the context
 */
export const buildRowContext = (entitySet: string, row: EntityRow): Context =>
  ({
    getPath: () => `${entitySet}(${String(row.ID)})`,
    getObject: () => row,
    getProperty: (name: string) => row[name],
  }) as unknown as Context;

/**
 * Builds the fake model. An answered path hands out its queued results in order;
 * a failed path rejects its invoke. An invoke resolves without a return value
 * context, so the service never relies on one.
 * @returns the fake model and its recordings
 */
export const buildFakeODataModel = (): FakeODataModel => {
  const answers = new Map<string, unknown[]>();
  const failures = new Map<string, string>();
  const entities = new Map<string, readonly object[]>();
  const operations: BoundOperation[] = [];
  const creates: CreatedReference[] = [];
  const events: string[] = [];
  const takeAnswer = (path: string): unknown => answers.get(path)?.shift();
  const model = {
    bindContext: (path: string, parent?: Context) => {
      const operation: BoundOperation = { path, parent, parameters: {}, invokeCount: 0 };
      operations.push(operation);
      const state: { result: unknown } = { result: undefined };
      const boundContext: Record<string, unknown> = { getObject: () => state.result };
      // invoke/requestObject are assigned, not declared: the verb-first method-name rule rejects the V4 API's names.
      boundContext.requestObject = async () => state.result;
      const binding: Record<string, unknown> = {
        setParameter: (name: string, value: unknown) => {
          operation.parameters[name] = value;
          return binding;
        },
        getBoundContext: () => boundContext,
      };
      binding.invoke = async () => {
        operation.invokeCount += 1;
        events.push(`invoke ${path}`);
        const failure = failures.get(path);
        if (failure) {
          throw new Error(failure);
        }
        state.result = takeAnswer(path);
        return undefined;
      };
      return binding;
    },
    bindList: (entitySet: string, ...listArguments: unknown[]) => {
      // bindList(path, context, sorters, filters): only the filters matter to a lookup.
      const listState = { filters: toFilterList(listArguments[2]) };
      const binding: Record<string, unknown> = {
        create: (data: object) => {
          creates.push({ entitySet, data });
          const created = takeAnswer(entitySet);
          const context: Record<string, unknown> = { getObject: () => created };
          context.created = async () => undefined;
          context.requestObject = async () => created;
          return context;
        },
        filter: (nextFilters: unknown) => {
          listState.filters = toFilterList(nextFilters);
          return binding;
        },
      };
      binding.requestContexts = async (start = 0, length = Infinity) =>
        ((entities.get(entitySet) ?? []) as EntityRow[])
          .filter(row => matchesFilters(listState.filters, row))
          .slice(start, start + length)
          .map(row => buildRowContext(entitySet, row));
      return binding;
    },
    refresh: () => {
      events.push("refresh model");
    },
  } as unknown as ODataModel;
  return {
    model,
    operations,
    creates,
    events,
    stubAnswer: (path, ...results) => {
      answers.set(path, [...(answers.get(path) ?? []), ...results]);
    },
    stubFailure: (path, message) => {
      failures.set(path, message);
    },
    stubEntities: (entitySet, rows) => {
      entities.set(entitySet, rows);
    },
  };
};

/**
 * Builds the session context the page is bound to. Its own refresh, its binding's
 * refresh and requestRefresh all log "refresh session" on the model's event log.
 * @param fake the fake model whose event log it writes to
 * @param path the session's canonical path
 * @returns the context and what it recorded
 */
export const buildFakeSessionContext = (
  fake: FakeODataModel,
  path: string,
): FakeSessionContext => {
  const propertyWrites: [string, unknown][] = [];
  const sideEffectRequests: unknown[] = [];
  const logRefresh = (): void => {
    fake.events.push("refresh session");
  };
  const binding = { refresh: logRefresh };
  const context: Record<string, unknown> = {
    getPath: () => path,
    getBinding: () => binding,
    getModel: () => fake.model,
    refresh: logRefresh,
    setProperty: async (name: string, value: unknown) => {
      propertyWrites.push([name, value]);
    },
  };
  context.requestRefresh = async () => {
    logRefresh();
  };
  context.requestSideEffects = async (paths: unknown) => {
    sideEffectRequests.push(paths);
  };
  return { context: context as unknown as Context, propertyWrites, sideEffectRequests };
};
