// A recording OData V4 model over an in-memory store: each list read answers
// only the rows its path and filter select, so a read that asks for the wrong
// rows gets the wrong rows back instead of passing on a canned answer.

import type Context from "sap/ui/model/odata/v4/Context";
import type ODataModel from "sap/ui/model/odata/v4/ODataModel";

import {
  PAGE_ROW,
  SPRINT_BUILD_TASK,
  STORY_ORDER,
  WORKSPACE_ROW_PATH,
} from "../data/constants";

/**
 * Writes a keyed path one way, `/Set(key)`, so `(ID=key)` and quoted keys
 * compare equal to it.
 * @param path the path as a binding or context carries it
 * @returns the path with every key segment bare
 */
export const normalizeKeyPath = (path: string): string =>
  path.replace(/\((?:ID=)?'?([^()']+)'?\)/g, "($1)");

/**
 * Builds a row context as a list binding hands it out.
 * @param path the row's path
 * @param row the row's properties
 * @returns the fake context
 */
export const buildRowContext = (
  path: string,
  row: Record<string, unknown>,
): Context => {
  const context: Record<string, unknown> = {
    getPath: () => path,
    getObject: () => ({ ...row }),
    getProperty: (name: string) => row[name],
  };
  // Assigned, not literal methods: the names mirror the V4 context API.
  context.requestObject = () => Promise.resolve({ ...row });
  context.requestProperty = (name: string | string[]) =>
    Promise.resolve(
      Array.isArray(name) ? name.map(each => row[each]) : row[name],
    );
  return context as unknown as Context;
};

/**
 * Reads the equality conditions of a `$filter` string.
 * @param text the `$filter` option, if any
 * @returns one [property, value] pair per `eq` condition joined by `and`
 */
const readTextConditions = (text: unknown): Array<[string, string]> =>
  String(text ?? "")
    .split(/\s+and\s+/i)
    .map(part => /^\(?\s*([\w/]+)\s+eq\s+'?([^')]+?)'?\s*\)?$/.exec(part.trim()))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(match => [match[1], match[2]]);

/**
 * Reads the equality conditions of Filter objects, nested multi-filters included.
 * @param filters the binding's Filter argument
 * @returns one [property, value] pair per leaf filter
 */
const readFilterConditions = (filters: unknown): Array<[string, string]> =>
  [filters].flat().flatMap(item => {
    const filter = item as {
      getFilters?: () => unknown[] | undefined;
      getPath?: () => string;
      getValue1?: () => unknown;
    } | undefined;
    const nested = filter?.getFilters?.();
    if (nested?.length) return readFilterConditions(nested);
    return filter?.getPath ? [[filter.getPath(), String(filter.getValue1?.())]] : [];
  }) as Array<[string, string]>;

/**
 * Reads the equality conditions a read filters on, from either form.
 * @param parameters the binding's query options
 * @param filters the binding's Filter argument
 * @returns one [property, value] pair per condition
 */
const readConditions = (
  parameters: Record<string, unknown>,
  filters: unknown,
): Array<[string, string]> => [
  ...readTextConditions(parameters.$filter),
  ...readFilterConditions(filters),
];

/**
 * Reads the order a read asked for, from `$orderby` or from Sorter objects.
 * @param parameters the binding's query options
 * @param sorters the binding's Sorter argument
 * @returns one "property asc|desc" entry per sort key, in order
 */
export const readRequestedOrder = (
  parameters: Record<string, unknown>,
  sorters: unknown,
): string[] => {
  if (typeof parameters.$orderby === "string") {
    return parameters.$orderby.split(",").map(entry => {
      const [property, direction] = entry.trim().split(/\s+/);
      return `${property} ${direction ?? "asc"}`;
    });
  }
  return [sorters]
    .flat()
    .filter(Boolean)
    .map(sorter => {
      const { sPath, bDescending } = sorter as { sPath: string; bDescending: boolean };
      return `${sPath} ${bDescending ? "desc" : "asc"}`;
    });
};

/**
 * Builds the model over a store. A `/ProjectView` read answers the page rows,
 * a `…/stories` read the story rows, and a task read the task rows of the
 * Milestone its path names, each narrowed by the read's equality filters.
 * @param store the rows the store holds
 * @param store.pages the project-view rows, as contexts
 * @param store.stories the story rows the stories navigation holds
 * @param store.tasks the task rows, each keyed to its Milestone
 * @returns the model, every read it saw, and a switch to fail the next read
 */
export const buildStoreModel = (store: {
  pages: Context[];
  stories: Record<string, unknown>[];
  tasks: Record<string, unknown>[];
}) => {
  const reads: Array<{
    kind: string;
    path: string;
    parameters: Record<string, unknown>;
    order: string[];
    start?: number;
    length?: number;
  }> = [];
  const failure: { message: string | null } = { message: null };

  const answerRows = (path: string, conditions: Array<[string, string]>) => {
    if (path === "/ProjectView") return store.pages;
    const milestone = /^\/Milestones\(([^()]+)\)\/tasks$/.exec(path);
    const source = path.endsWith("/stories")
      ? store.stories
      : store.tasks.filter(
        row => path === "/Tasks" || row.milestone_ID === milestone?.[1],
      );
    return source
      .filter(row =>
        conditions.every(([property, value]) => String(row[property]) === value),
      )
      .map(row =>
        buildRowContext(`${path}(${String(row.ID)})`, row),
      );
  };

  const model: Record<string, unknown> = {
    bindList: (
      path: string,
      context?: Context,
      sorters?: unknown,
      filters?: unknown,
      parameters: Record<string, unknown> = {},
    ) => {
      const absolute = normalizeKeyPath(
        context ? `${context.getPath()}/${path}` : path,
      );
      const read: (typeof reads)[number] = {
        kind: "list",
        path: absolute,
        parameters: { ...parameters },
        order: readRequestedOrder(parameters, sorters),
      };
      reads.push(read);
      const binding: Record<string, unknown> = {};
      binding.requestContexts = (start = 0, length = Infinity) => {
        read.start = start;
        read.length = length;
        const message = failure.message;
        failure.message = null;
        if (message !== null) return Promise.reject(new Error(message));
        const rows = answerRows(absolute, readConditions(parameters, filters));
        return Promise.resolve(rows.slice(start, start + length));
      };
      return binding;
    },
    bindContext: (path: string, context?: Context, parameters = {}) => {
      const absolute = normalizeKeyPath(context ? `${context.getPath()}/${path}` : path);
      reads.push({
        kind: "context",
        path: absolute,
        parameters: { ...parameters },
        order: [],
      });
      const binding: Record<string, unknown> = {};
      binding.requestObject = () => Promise.resolve({});
      binding.getBoundContext = () => buildRowContext(absolute, {});
      return binding;
    },
  };
  return {
    model: model as unknown as ODataModel,
    reads,
    rejectNextRead: (message: string) => {
      failure.message = message;
    },
  };
};

/**
 * Builds the stories the stories navigation returns, fresh per test.
 * @returns the rows in the server's order, newest last
 */
export const buildStoryRows = (): Array<{ ID: string; story: string }> =>
  STORY_ORDER.ROWS.map(row => ({ ...row }));

/**
 * Builds the store a service test reads from: two workspace rows, one
 * workspace's stories, and the task rows the build-Task lookup must narrow.
 * @returns the recording model over the store
 */
export const buildServiceStore = () =>
  buildStoreModel({
    pages: [
      buildRowContext(WORKSPACE_ROW_PATH.FIRST, {}),
      buildRowContext(WORKSPACE_ROW_PATH.SECOND, {}),
    ],
    stories: buildStoryRows(),
    tasks: SPRINT_BUILD_TASK.STORE.map(row => ({ ...row })),
  });

/**
 * Builds an empty store: no workspace, no story, no task.
 * @returns the recording model over the empty store
 */
export const buildEmptyStore = () =>
  buildStoreModel({ pages: [], stories: [], tasks: [] });

/**
 * Builds the page row a relative read hangs off.
 * @param properties the row's virtual properties beyond its key
 * @returns the page's context
 */
export const buildPageRow = (properties: Record<string, unknown> = {}): Context =>
  buildRowContext(PAGE_ROW.PATH, { ID: PAGE_ROW.ID, ...properties });

/**
 * Builds a page row that records every side-effects request made on it.
 * @returns the page's context and the path lists it was asked to re-read
 */
export const buildReReadPageRow = () => {
  const calls: unknown[][] = [];
  const page = buildPageRow() as unknown as Record<string, unknown>;
  page.requestSideEffects = (paths: unknown[]) => {
    calls.push(paths);
    return Promise.resolve();
  };
  return { page: page as unknown as Context, calls };
};
