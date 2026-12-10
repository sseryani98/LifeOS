// Drives the page controller with no FE runtime and no backend: the page and
// story reads are stubbed on the service, every control byId hands out records
// its bindings, and the FE edit flow records each action it is asked to invoke.

import ProjectView from "com/lifeos/projecttracker/projectview/controller/ProjectView.controller";
import ProjectViewService from "com/lifeos/projecttracker/projectview/model/ProjectViewService";
import DialogManager from "com/lifeos/shared/DialogManager";
import Messaging from "com/lifeos/shared/Messaging";
import PageController from "sap/fe/core/PageController";
import type UI5Element from "sap/ui/core/Element";
import HashChanger from "sap/ui/core/routing/HashChanger";
import type JSONModel from "sap/ui/model/json/JSONModel";
import type Context from "sap/ui/model/odata/v4/Context";

import { PAGE_ROW, PAGE_STATE, SPRINT_BUILD_TASK } from "../data/constants";

import { buildFakeRouter } from "./chainRouteFakes";
import { buildRowContext, buildStoryRows, normalizeKeyPath } from "./odataStoreFakes";

/**
 * Lets every fire-and-forget read the controller started settle.
 * @returns resolves on the next macrotask
 */
export const flushPendingWork = (): Promise<void> =>
  new Promise(resolve => {
    setTimeout(resolve, 0);
  });

/**
 * Builds a Stories table's row press on one story row.
 * @param row the pressed story row
 * @param row.ID the story's Milestone key
 * @param row.story the story's qualified reference
 * @returns the event, as the handler reads it
 */
export const buildStoryRowPress = (row: { ID: string; story: string }): never =>
  ({
    getParameter: (name: string) =>
      name === "bindingContext"
        ? buildRowContext(`${PAGE_ROW.PATH}/stories(${row.ID})`, { ...row })
        : undefined,
    getSource: () => ({}),
  }) as never;

/**
 * Builds the controller and runs its init. Call restore() in afterEach.
 * @param options how the store and the route answer
 * @param options.hash the hash the page opened on
 * @param options.workspace "present", "empty", or a message the page read fails with
 * @param options.nextActionStory the story the page row's next action names
 * @param options.storiesFailure a message the stories read fails with, or null
 * @param options.initiativeFailure a message the current sprint's read fails with, or null
 * @param options.refreshFailure a message the page's re-read fails with, or null
 * @param options.stories the workspace's stories, by default every story row
 * @returns the harness
 */
export const buildPageController = (options: {
  hash: string;
  workspace?: string;
  nextActionStory?: string | null;
  storiesFailure?: string | null;
  initiativeFailure?: string | null;
  refreshFailure?: string | null;
  stories?: Array<{ ID: string; story: string }>;
}) => {
  const timeline: string[] = [];
  const hashWrites: Array<{ hash: string; direction: string }> = [];
  const actions: Array<{ name: string; contexts: string[] }> = [];
  const messages: string[] = [];
  const dialogsOpened: string[] = [];
  const refreshes = { count: 0 };
  const sideEffectCalls: unknown[][] = [];
  const models = new Map<string, unknown>();
  const elements = new Map<string, Record<string, unknown>>();
  const harness = {
    frameworkInits: 0,
    controller: undefined as unknown as ProjectView,
    timeline,
    hashWrites,
    actions,
    messages,
    dialogsOpened,
    viewContexts: [] as string[],
    countRefreshes: () => refreshes.count,
    sideEffectCalls,
    readPageState: () => models.get(PAGE_STATE.MODEL) as JSONModel,
    readChain: () => models.get("chain") as JSONModel,
    resolveActions: () => undefined as void,
    rejectActions: (_message: string) => undefined as void,
    restore: () => undefined as void,
  };

  const appModel: Record<string, unknown> = {
    bindContext: (path: string, context?: Context) => {
      const absolute = context ? `${context.getPath()}/${path}` : path;
      return {
        getBoundContext: () => buildRowContext(absolute, {}),
      };
    },
    refresh: () => {
      refreshes.count += 1;
    },
  };

  const pageRow = {
    ID: PAGE_ROW.ID,
    nextActionStory:
      options.nextActionStory === undefined
        ? PAGE_ROW.NEXT_ACTION_STORY
        : options.nextActionStory,
    currentInitiativeID: PAGE_ROW.CURRENT_INITIATIVE_ID,
  };
  const page = buildRowContext(PAGE_ROW.PATH, pageRow) as unknown as Record<
    string,
    unknown
  >;
  page.getModel = () => appModel;
  page.refresh = () => {
    refreshes.count += 1;
  };
  // Recorded apart from the hand refreshes: what a re-read names is the contract.
  page.requestSideEffects = (paths: unknown[]) => {
    sideEffectCalls.push(paths);
    return options.refreshFailure
      ? Promise.reject(new Error(options.refreshFailure))
      : Promise.resolve();
  };
  const readPageProperty = page.requestProperty as (name: string) => Promise<unknown>;
  page.requestProperty = (name: string) =>
    options.initiativeFailure && name === "currentInitiativeID"
      ? Promise.reject(new Error(options.initiativeFailure))
      : readPageProperty(name);

  // Any control the controller looks up records what it is bound to; a method
  // the recorder does not model is a no-op, so styling calls cannot break a test.
  const readElement = (id: string) => {
    const existing = elements.get(id);
    if (existing) return existing;
    const known: Record<string, unknown> = { getId: () => id };
    const recordBinding = (path: string | null) => {
      if (path) timeline.push(`bind ${normalizeKeyPath(path)}`);
      else timeline.push(`unbind ${id}`);
    };
    known.bindElement = (info: string | { path: string }) => {
      recordBinding(typeof info === "string" ? info : info.path);
    };
    known.bindObject = known.bindElement;
    known.setBindingContext = (context?: Context | null) => {
      recordBinding(context ? context.getPath() : null);
    };
    known.unbindElement = () => {
      recordBinding(null);
    };
    known.unbindObject = known.unbindElement;
    known.scrollToSection = () => undefined;
    const element = new Proxy(known, {
      get: (target, name) => {
        if (typeof name !== "string" || name === "then") return undefined;
        return name in target ? target[name] : () => undefined;
      },
    });
    elements.set(id, element);
    return element;
  };

  const bound: { context?: Context } = {};
  const view = {
    getBindingContext: () => bound.context,
    getModel: (name?: string) => models.get(name ?? "") ?? (name ? undefined : appModel),
    setBindingContext: (context: Context) => {
      bound.context = context;
      harness.viewContexts.push(normalizeKeyPath(context.getPath()));
      timeline.push(`view ${normalizeKeyPath(context.getPath())}`);
    },
    setModel: (model: unknown, name?: string) => {
      models.set(name ?? "", model);
    },
  };
  // Assigned, not a literal method: the name mirrors the View API.
  (view as Record<string, unknown>).byId = (id: string) => readElement(id);

  const deferred: {
    promise?: Promise<unknown>;
    resolve?: (value: unknown) => void;
    reject?: (error: Error) => void;
  } = {};
  deferred.promise = new Promise((resolve, reject) => {
    deferred.resolve = resolve;
    deferred.reject = reject;
  });
  // The page answers cancel and refusal itself; an unobserved rejection here is not the test's.
  deferred.promise.catch(() => undefined);
  harness.resolveActions = () => {
    deferred.resolve?.(undefined);
  };
  harness.rejectActions = (message: string) => {
    deferred.reject?.(new Error(message));
  };
  const editFlow: Record<string, unknown> = {};
  editFlow.invokeAction = (
    name: string,
    parameters?: { contexts?: Context | Context[] },
  ) => {
    actions.push({
      name,
      contexts: [parameters?.contexts ?? []]
        .flat()
        .map(context => normalizeKeyPath(context.getPath())),
    });
    return deferred.promise;
  };

  const pageProto = PageController.prototype;
  const serviceProto = ProjectViewService.prototype as unknown as Record<string, unknown>;
  const dialogProto = DialogManager.prototype as unknown as Record<string, unknown>;
  const messagingProto = Messaging.prototype as unknown as Record<string, unknown>;
  const stubbed = {
    service: ["readWorkspace", "readStories", "readSprintBuildTaskId"],
    dialog: ["open", "openWithModel"],
    messaging: ["showToast", "showConfirm", "showError", "showSuccess", "showWarning"],
  };
  const originals = new Map<string, unknown>();
  for (const name of stubbed.service) originals.set(`service.${name}`, serviceProto[name]);
  for (const name of stubbed.dialog) originals.set(`dialog.${name}`, dialogProto[name]);
  for (const name of stubbed.messaging) originals.set(`messaging.${name}`, messagingProto[name]);
  const originalInit = pageProto.onInit;
  const hashChanger = HashChanger.getInstance();

  pageProto.onInit = () => {
    harness.frameworkInits += 1;
  };
  serviceProto.readWorkspace = () => {
    const workspace = options.workspace ?? "present";
    if (workspace === "present") return Promise.resolve(page);
    if (workspace === "empty") return Promise.resolve(undefined);
    return Promise.reject(new Error(workspace));
  };
  serviceProto.readStories = () =>
    options.storiesFailure
      ? Promise.reject(new Error(options.storiesFailure))
      : Promise.resolve(options.stories ?? buildStoryRows());
  serviceProto.readSprintBuildTaskId = (milestoneId: string) =>
    Promise.resolve(SPRINT_BUILD_TASK.BY_MILESTONE[milestoneId] ?? null);
  for (const name of stubbed.dialog) {
    dialogProto[name] = (fragment: string) => {
      dialogsOpened.push(String(fragment));
      return Promise.resolve();
    };
  }
  for (const name of stubbed.messaging) {
    messagingProto[name] = (key: string) => {
      messages.push(`${name}:${key}`);
      return Promise.resolve(false);
    };
  }
  // An own property shadows the prototype's, so the real hash never moves.
  hashChanger.replaceHash = (next: string, direction?: string) => {
    hashWrites.push({ hash: next, direction: String(direction) });
  };

  harness.restore = () => {
    pageProto.onInit = originalInit;
    for (const name of stubbed.service) {
      const original = originals.get(`service.${name}`);
      if (original === undefined) Reflect.deleteProperty(serviceProto, name);
      else serviceProto[name] = original;
    }
    for (const name of stubbed.dialog) dialogProto[name] = originals.get(`dialog.${name}`);
    for (const name of stubbed.messaging) messagingProto[name] = originals.get(`messaging.${name}`);
    Reflect.deleteProperty(hashChanger, "replaceHash");
  };

  const extensionApi = {
    getEditFlow: () => editFlow,
    refresh: () => {
      refreshes.count += 1;
      return Promise.resolve();
    },
  };
  const controller = new ProjectView("ProjectView");
  Object.assign(controller, {
    getView: () => view,
    getExtensionAPI: () => extensionApi,
    getAppComponent: () => ({
      getModel: () => appModel,
      getRouter: () => buildFakeRouter({ hash: options.hash }),
    }),
    onInit: ProjectView.prototype.onInit,
  });
  controller.byId = (id: string) => readElement(id) as unknown as UI5Element;
  harness.controller = controller;
  controller.onInit();
  return harness;
};
